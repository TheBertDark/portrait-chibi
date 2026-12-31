import React, { useEffect, useRef, useState } from 'react'
import { PortraitIcon } from '.'

let fontLoadPromise: Promise<void> | null = null

async function loadCanvasFont() {
  if (typeof document === 'undefined' || !document.fonts) return
  if (!fontLoadPromise) {
    fontLoadPromise = (async () => {
      try {
        await document.fonts.load('700 16px "Outfit"')
      } catch {
        // Fallback silently to system sans-serif if offline
      }
    })()
  }
  await fontLoadPromise
}

const framePad = 36 // Padding around portrait frame
const portraitPad = 12 // Padding around image
const spacing = 29 // Spacing between portrait frames
const portraitSize = 256 // 256 for GI, 128 for HSR
const elementalSizeMultiplier = 1 / 4
const lineOffset = 3
const noteExtraWidth = 20
const noteHeight = 45
const noteFont = 'bold 25px "Arial"'

const imageCache = new Map<string, Promise<HTMLImageElement | null>>()

interface PreviewProps {
  active: PortraitIcon[]
  selectedIndex: number | null
  onSelect: (i: number) => void
  onUndo: () => void
  canUndo: boolean
  onClear: () => void
  background: boolean
  setBackground: (v: boolean) => void
  portraitPadding: boolean
  setPortraitPadding: (v: boolean) => void
  showRefinementNumbers: boolean
  setShowRefinementNumbers: (v: boolean) => void
  showWatermark: boolean
  setShowWatermark: (v: boolean) => void
  watermarkText: string
  setWatermarkText: (v: string) => void
  onStartTour: () => void
}

export default function Preview({
  active,
  selectedIndex,
  onSelect,
  onUndo,
  canUndo,
  onClear,
  background,
  setBackground,
  portraitPadding,
  setPortraitPadding,
  showRefinementNumbers,
  setShowRefinementNumbers,
  showWatermark,
  setShowWatermark,
  watermarkText,
  setWatermarkText,
  onStartTour,
}: PreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [hovering, setHovering] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')

  const effectiveFramePad = background ? framePad : 0
  const effectivePortraitPad = portraitPadding ? portraitPad : 0
  const frameSize = portraitSize + 2 * effectivePortraitPad
  const totalWidth =
    active.length > 0
      ? effectiveFramePad * 2 + frameSize * active.length + spacing * (active.length - 1)
      : 0
  const totalHeight = 2 * effectiveFramePad + 2 * effectivePortraitPad + portraitSize

  function getName(x: PortraitIcon): string {
    return `${x.name}${x.others ? '+' + x.others.map((o) => getName(o)).join('+') : ''}`
  }
  const list = active.map((x) => getName(x)).join(' - ')

  useEffect(() => {
    let cancelled = false

    async function initializeCanvas() {
      if (active.length === 0 || !canvasRef.current) return

      await loadCanvasFont()
      if (cancelled || !canvasRef.current) return

      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      canvas.width = totalWidth
      canvas.height = totalHeight

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'

      if (background) {
        ctx.fillStyle = '#121212'
        ctx.strokeStyle = '#000000'
      } else {
        ctx.clearRect(0, 0, totalWidth, totalHeight)
        ctx.fillStyle = 'transparent'
        ctx.strokeStyle = 'transparent'
      }
      roundRect(ctx, 0, 0, totalWidth, totalHeight, 19)

      for (let i = 0; i < active.length; i++) {
        if (cancelled) return
        const leftBorder = effectiveFramePad + i * (frameSize + spacing)
        if (background) {
          ctx.save()
          const cx = leftBorder + frameSize / 2
          const cy = effectiveFramePad + (portraitSize + 2 * effectivePortraitPad) / 2
          const radius = Math.max(frameSize, portraitSize + 2 * effectivePortraitPad) * 0.6
          const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius)
          grad.addColorStop(0, 'rgba(25,27,36,0.98)')
          grad.addColorStop(0.5, 'rgba(34,37,54,0.92)')
          grad.addColorStop(1, 'rgba(10,12,20,0.88)')
          ctx.fillStyle = grad
          ctx.shadowColor = 'rgba(0,0,0,0.5)'
          ctx.shadowBlur = 16
          roundRect(
            ctx,
            leftBorder,
            effectiveFramePad,
            frameSize,
            portraitSize + 2 * effectivePortraitPad,
            16
          )
          ctx.shadowBlur = 0
          ctx.restore()
        }

        const icon = active[i]
        const x = leftBorder + effectivePortraitPad
        const y = effectiveFramePad + effectivePortraitPad
        await drawIcon(ctx, icon, x, y, portraitSize)

        // Artifacts
        if (icon.artifacts && icon.artifacts.length > 0) {
          const badgeSize = 64
          let baseX: number
          let baseY: number
          if (icon.artifacts.length === 1) {
            baseX = x + portraitSize - badgeSize + 4
            baseY = y - 4
            const art = icon.artifacts[0]
            const artImg = await loadImage(art.path)
            if (artImg) {
              ctx.save()
              const grad = ctx.createLinearGradient(baseX, baseY, baseX + badgeSize, baseY + badgeSize)
              grad.addColorStop(0, 'rgba(30,30,40,0.93)')
              grad.addColorStop(0.6, 'rgba(50,50,70,0.85)')
              grad.addColorStop(1, 'rgba(20,20,30,0.88)')
              ctx.fillStyle = grad
              ctx.shadowColor = 'rgba(0,0,0,0.4)'
              ctx.shadowBlur = 8
              roundRect(ctx, baseX, baseY, badgeSize, badgeSize, 8)
              ctx.shadowBlur = 0
              ctx.clip()
              ctx.drawImage(artImg, baseX + 7, baseY + 7, badgeSize - 14, badgeSize - 14)
              ctx.restore()
            }
          } else {
            const overlap = 16
            const totalArtWidth = badgeSize + (icon.artifacts.length - 1) * (badgeSize - overlap)
            baseX = x + portraitSize - totalArtWidth + 4
            baseY = y - 4

            for (let j = 0; j < icon.artifacts.length; j++) {
              const art = icon.artifacts[j]
              const artImg = await loadImage(art.path)
              if (!artImg) continue
              const badgeX = baseX + j * (badgeSize - overlap)
              const badgeY = baseY + j * 8

              ctx.save()
              let grad: CanvasGradient
              if (j === 0) {
                grad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeSize, badgeY + badgeSize)
                grad.addColorStop(0, 'rgba(30,30,40,0.93)')
                grad.addColorStop(0.6, 'rgba(50,50,70,0.85)')
                grad.addColorStop(1, 'rgba(80,80,110,0.65)')
              } else {
                grad = ctx.createLinearGradient(
                  badgeX,
                  badgeY,
                  badgeX + badgeSize * 1.3,
                  badgeY + badgeSize * 0.2
                )
                grad.addColorStop(0, 'rgba(30,30,40,0.0)')
                grad.addColorStop(0.05, 'rgba(30,30,40,0.0)')
                grad.addColorStop(0.25, 'rgba(50,50,70,0.85)')
                grad.addColorStop(1, 'rgba(80,80,110,0.65)')
              }

              ctx.fillStyle = grad
              ctx.shadowColor = 'rgba(0,0,0,0.4)'
              ctx.shadowBlur = 8

              ctx.beginPath()
              ctx.moveTo(badgeX + 12, badgeY)
              ctx.lineTo(badgeX + badgeSize - 12, badgeY)
              ctx.quadraticCurveTo(badgeX + badgeSize, badgeY, badgeX + badgeSize, badgeY + 12)
              ctx.lineTo(badgeX + badgeSize, badgeY + badgeSize - 12)
              ctx.quadraticCurveTo(
                badgeX + badgeSize,
                badgeY + badgeSize,
                badgeX + badgeSize - 12,
                badgeY + badgeSize
              )
              ctx.lineTo(badgeX + 12, badgeY + badgeSize)
              ctx.quadraticCurveTo(badgeX, badgeY + badgeSize, badgeX, badgeY + badgeSize - 12)
              ctx.lineTo(badgeX, badgeY + 12)
              ctx.quadraticCurveTo(badgeX, badgeY, badgeX + 12, badgeY)
              ctx.closePath()

              ctx.fill()
              ctx.shadowBlur = 0
              ctx.clip()

              ctx.drawImage(artImg, badgeX + 7, badgeY + 7, badgeSize - 14, badgeSize - 14)
              ctx.restore()
            }
          }
        }

        // Weapon (bottom-left)
        if (icon.weapon) {
          const weaponImg = await loadImage(icon.weapon.path)
          if (weaponImg) {
            const badgeSize = 64
            const badgeX = x - 4
            const badgeY = y + portraitSize - badgeSize + 4
            ctx.save()
            const grad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeSize, badgeY + badgeSize)
            grad.addColorStop(0, 'rgba(30,30,40,0.93)')
            grad.addColorStop(0.6, 'rgba(50,50,70,0.85)')
            grad.addColorStop(1, 'rgba(20,20,30,0.88)')
            ctx.fillStyle = grad
            ctx.shadowColor = 'rgba(0,0,0,0.4)'
            ctx.shadowBlur = 8
            roundRect(ctx, badgeX, badgeY, badgeSize, badgeSize, 8)
            ctx.shadowBlur = 0

            if (icon.weapon.rarity) {
              const rarityColors = getRarityBorderColors(icon.weapon.rarity)
              if (rarityColors) {
                ctx.lineWidth = 3
                const borderGrad = ctx.createLinearGradient(
                  badgeX,
                  badgeY,
                  badgeX + badgeSize,
                  badgeY + badgeSize
                )
                borderGrad.addColorStop(0, rarityColors.borderColor1)
                borderGrad.addColorStop(0.5, rarityColors.borderColor2)
                borderGrad.addColorStop(1, rarityColors.borderColor3)
                ctx.strokeStyle = borderGrad
                ctx.stroke()
              }
            }

            ctx.shadowBlur = 0
            ctx.clip()
            ctx.drawImage(weaponImg, badgeX + 7, badgeY + 7, badgeSize - 14, badgeSize - 14)
            ctx.restore()

            if (showRefinementNumbers) {
              const refinement = icon.weapon.refinement || 1
              const numberSize = 14
              const numberX = badgeX + 2
              const numberY = badgeY + 2
              const numberBgWidth = 18
              const numberBgHeight = 16

              ctx.save()
              if (refinement === 5) {
                ctx.fillStyle = '#E0855D'
                ctx.shadowColor = 'rgba(224, 133, 93, 0.7)'
                ctx.shadowBlur = 4
                roundRect(ctx, numberX, numberY, numberBgWidth, numberBgHeight, 3)
                ctx.shadowBlur = 0
              } else {
                const gradient = ctx.createLinearGradient(
                  numberX,
                  numberY,
                  numberX + numberBgWidth,
                  numberY + numberBgHeight
                )
                gradient.addColorStop(0, '#0E0810')
                gradient.addColorStop(1, '#291636')
                ctx.fillStyle = gradient
                ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
                ctx.shadowBlur = 2
                roundRect(ctx, numberX, numberY, numberBgWidth, numberBgHeight, 3)
                ctx.shadowBlur = 0
              }

              ctx.fillStyle = refinement === 5 ? '#F9EF6A' : '#FFFFFF'
              ctx.font = `bold ${numberSize}px Arial`
              ctx.textAlign = 'center'
              ctx.textBaseline = 'middle'
              ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
              ctx.shadowBlur = 2
              ctx.shadowOffsetX = 1
              ctx.shadowOffsetY = 1

              ctx.fillText(
                refinement.toString(),
                numberX + numberBgWidth / 2,
                numberY + numberBgHeight / 2
              )
              ctx.restore()
            }
          }
        }
      }

      if (!cancelled && canvasRef.current && showWatermark && watermarkText.trim().length > 0) {
        addFooterToCanvas(canvasRef.current, watermarkText.trim())
      }
    }

    initializeCanvas()
    return () => {
      cancelled = true
    }
  }, [
    active,
    background,
    effectivePortraitPad,
    showRefinementNumbers,
    showWatermark,
    watermarkText,
    totalWidth,
    totalHeight,
  ])

  function handleDownload() {
    if (!canvasRef.current || active.length === 0) return
    const link = document.createElement('a')
    link.download = `DarkJake ${list}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
  }

  async function handleCopy() {
    if (!canvasRef.current || active.length === 0) return
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob((b) => resolve(b), 'image/png')
      )
      if (!blob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
        throw new Error('Clipboard image copy unavailable')
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      setCopyStatus('copied')
      setTimeout(() => setCopyStatus('idle'), 2000)
    } catch {
      setCopyStatus('error')
      setTimeout(() => setCopyStatus('idle'), 2400)
    }
  }

  return (
    <section
      className={`pg-preview-wrapper ${pinned ? 'pg-preview-wrapper--sticky' : ''}`}
      aria-label="Portrait Preview Studio"
    >
      <div className="pg-preview-header">
        <div className="pg-preview-title-group">
          <span className="pg-preview-badge">LIVE PREVIEW</span>
          <span className="pg-preview-count">
            {active.length} / 8 slots
            {selectedIndex !== null && active[selectedIndex]
              ? ` • Editing #${selectedIndex + 1} (${active[selectedIndex].name})`
              : ''}
          </span>
        </div>

        <div className="pg-preview-actions" data-tour="preview-actions">
          <button
            type="button"
            className="pg-btn pg-btn--sm"
            onClick={onStartTour}
            title="Start interactive guided tour"
          >
            ✦ Tour
          </button>
          <button
            type="button"
            className="pg-btn pg-btn--sm"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo last change"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            className="pg-btn pg-btn--sm pg-btn--danger"
            onClick={onClear}
            disabled={active.length === 0}
            title="Clear all portraits"
          >
            ✕ Clear
          </button>
          <button
            type="button"
            className="pg-btn pg-btn--sm pg-btn--cyan"
            onClick={handleCopy}
            disabled={active.length === 0}
            title="Copy PNG to clipboard"
          >
            {copyStatus === 'copied'
              ? '✓ Copied!'
              : copyStatus === 'error'
              ? 'Copy unsupported'
              : '⧉ Copy PNG'}
          </button>
          <button
            type="button"
            className="pg-btn pg-btn--sm pg-btn--primary"
            onClick={handleDownload}
            disabled={active.length === 0}
            title={`Download as "DarkJake ${list}.png"`}
          >
            ⬇ Download PNG
          </button>
        </div>
      </div>

      <div className="pg-canvas-stage" data-tour="preview-stage">
        {active.length === 0 ? (
          <div className="pg-empty-stage">
            <span className="pg-empty-stage-icon">✨</span>
            <p>
              <strong>Your team canvas is empty.</strong> Pick characters, weapons, or artifacts
              below to build your Portrait Card.
            </p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="pg-canvas"
            onClick={(e) => {
              const i = getIndex(effectiveFramePad, effectivePortraitPad, frameSize, e)
              if (i >= 0 && i < active.length) onSelect(i)
            }}
            onMouseMove={(e) => {
              const i = getIndex(effectiveFramePad, effectivePortraitPad, frameSize, e)
              const shouldHover = i >= 0 && i < active.length
              if (shouldHover !== hovering) setHovering(shouldHover)
            }}
            style={{
              cursor: hovering ? 'pointer' : 'default',
            }}
            title="Click a portrait slot to select it in the editor"
          />
        )}
      </div>

      <div className="pg-preview-footer">
        <div className="pg-toggles">
          <label className={`pg-toggle-chip ${background ? 'pg-toggle-chip--active' : ''}`}>
            <input
              type="checkbox"
              checked={background}
              onChange={(e) => setBackground(e.target.checked)}
            />
            Background
          </label>
          <label className={`pg-toggle-chip ${portraitPadding ? 'pg-toggle-chip--active' : ''}`}>
            <input
              type="checkbox"
              checked={portraitPadding}
              onChange={(e) => setPortraitPadding(e.target.checked)}
            />
            Padding
          </label>
          <label
            className={`pg-toggle-chip ${showRefinementNumbers ? 'pg-toggle-chip--active' : ''}`}
          >
            <input
              type="checkbox"
              checked={showRefinementNumbers}
              onChange={(e) => setShowRefinementNumbers(e.target.checked)}
            />
            Refinement badges
          </label>
          <label className={`pg-toggle-chip ${pinned ? 'pg-toggle-chip--active' : ''}`}>
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            Pin preview
          </label>
          <label className={`pg-toggle-chip ${showWatermark ? 'pg-toggle-chip--active' : ''}`}>
            <input
              type="checkbox"
              checked={showWatermark}
              onChange={(e) => setShowWatermark(e.target.checked)}
            />
            Footer text
          </label>
        </div>

        {showWatermark ? (
          <div className="pg-watermark-control">
            <input
              type="text"
              className="pg-watermark-input"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="Custom footer text..."
              aria-label="Canvas footer text"
              maxLength={48}
            />
            {watermarkText !== 'Powered By DarkJake' && (
              <button
                type="button"
                className="pg-btn pg-btn--sm"
                onClick={() => setWatermarkText('Powered By DarkJake')}
                title="Reset to default: Powered By DarkJake"
              >
                ↺
              </button>
            )}
          </div>
        ) : (
          <span className="pg-preview-count">Footer text hidden</span>
        )}
      </div>
    </section>
  )
}

function getRarityBorderColors(rarity: string) {
  if (rarity === '1_star') {
    return {
      borderColor1: 'rgba(149,152,154,0.9)',
      borderColor2: 'rgba(129,132,134,0.8)',
      borderColor3: 'rgba(89,92,94,0.7)',
    }
  } else if (rarity === '2_star') {
    return {
      borderColor1: 'rgba(110,171,142,0.9)',
      borderColor2: 'rgba(90,151,122,0.8)',
      borderColor3: 'rgba(50,111,82,0.7)',
    }
  } else if (rarity === '3_star') {
    return {
      borderColor1: 'rgba(110,155,193,0.9)',
      borderColor2: 'rgba(89,135,173,0.8)',
      borderColor3: 'rgba(69,115,153,0.7)',
    }
  } else if (rarity === '4_star') {
    return {
      borderColor1: 'rgba(168,132,207,0.9)',
      borderColor2: 'rgba(148,112,187,0.8)',
      borderColor3: 'rgba(128,92,167,0.7)',
    }
  } else if (rarity === '5_star') {
    return {
      borderColor1: 'rgba(220,144,56,0.9)',
      borderColor2: 'rgba(200,124,36,0.8)',
      borderColor3: 'rgba(180,104,16,0.7)',
    }
  }
  return null
}

function addFooterToCanvas(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx || !text) return

  ctx.save()
  ctx.font = '700 16px "Outfit", system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const centerX = canvas.width / 2
  const y = canvas.height - 17

  // Crisp cyan-to-sky gradient with subtle depth shadow
  const textWidth = ctx.measureText(text).width
  const grad = ctx.createLinearGradient(centerX - textWidth / 2, y, centerX + textWidth / 2, y)
  grad.addColorStop(0, '#38bdf8')
  grad.addColorStop(0.5, '#7dd3fc')
  grad.addColorStop(1, '#38bdf8')

  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)'
  ctx.shadowBlur = 6
  ctx.shadowOffsetY = 1
  ctx.fillStyle = grad
  ctx.fillText(text, centerX, y)
  ctx.restore()
}

function loadImage(path: string): Promise<HTMLImageElement | null> {
  const cached = imageCache.get(path)
  if (cached) return cached

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = path
  })
  imageCache.set(path, promise)
  return promise
}

async function drawIcon(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  x: number,
  y: number,
  size: number
) {
  const baseImage = await loadImage(icon.path)
  if (!baseImage) return

  if (icon.others && icon.others.length > 0) {
    if (icon.others.length === 1) {
      await drawTopHalf(ctx, icon, baseImage, x, y, size)

      const secondIcon = icon.others[0]
      const second = await loadImage(secondIcon.path)
      if (second) await drawBottomHalf(ctx, secondIcon, second, x, y, size)

      drawDiagonal(ctx, x, y, size)
    } else if (icon.others.length === 2) {
      await drawYTopLeft(ctx, icon, baseImage, x, y, size)

      const secondIcon = icon.others[0]
      const second = await loadImage(secondIcon.path)
      if (second) await drawYTopRight(ctx, secondIcon, second, x, y, size)

      const thirdIcon = icon.others[1]
      const third = await loadImage(thirdIcon.path)
      if (third) await drawYBottom(ctx, thirdIcon, third, x, y, size)

      drawYLines(ctx, x, y, size)
    } else {
      await drawTopCenter(ctx, icon, baseImage, x, y, size)

      const secondIcon = icon.others[0]
      const second = await loadImage(secondIcon.path)
      if (second) await drawLeftCenter(ctx, secondIcon, second, x, y, size)

      const thirdIcon = icon.others[1]
      const third = await loadImage(thirdIcon.path)
      if (third) await drawRightCenter(ctx, thirdIcon, third, x, y, size)

      const fourthIcon = icon.others[2]
      const fourth = await loadImage(fourthIcon.path)
      if (fourth) await drawBottomCenter(ctx, fourthIcon, fourth, x, y, size)

      drawDiagonal(ctx, x, y, size)
      drawTLDiagonal(ctx, x, y, size)
    }
  } else {
    await drawImg(ctx, icon, baseImage, x, y, size)

    if (icon.note) {
      let noteX: number
      let noteY: number
      ctx.font = noteFont
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const w = ctx.measureText(icon.note).width + noteExtraWidth
      const prevTextAlign = ctx.textAlign

      if (icon.artifacts && icon.artifacts.length > 0) {
        noteX = x + portraitPad / 2 - 12
        noteY = y - portraitPad / 2 + 2
        ctx.save()
        const grad = ctx.createLinearGradient(noteX, noteY, noteX + w, noteY + noteHeight)
        grad.addColorStop(0, 'rgba(0,122,174,0.98)')
        grad.addColorStop(0.6, 'rgba(0,160,255,0.92)')
        grad.addColorStop(1, 'rgba(30,80,180,0.75)')
        ctx.fillStyle = grad
        ctx.shadowColor = 'rgba(0,0,0,0.7)'
        ctx.shadowBlur = 16
        roundRect(ctx, noteX, noteY, w, noteHeight)
        ctx.shadowBlur = 0
        ctx.restore()
        ctx.fillStyle = '#FFFFFF'
        ctx.fillText(icon.note, noteX + w / 2, noteY + noteHeight / 2)
      } else {
        noteX = x + portraitPad / 2 + size
        noteY = y - portraitPad / 2
        ctx.save()
        const grad = ctx.createLinearGradient(noteX - w, noteY, noteX, noteY + noteHeight)
        grad.addColorStop(0, 'rgba(0,122,174,0.98)')
        grad.addColorStop(0.6, 'rgba(0,160,255,0.92)')
        grad.addColorStop(1, 'rgba(30,80,180,0.75)')
        ctx.fillStyle = grad
        ctx.shadowColor = 'rgba(0,0,0,0.7)'
        ctx.shadowBlur = 16
        roundRect(ctx, noteX - w, noteY, w, noteHeight)
        ctx.shadowBlur = 0
        ctx.restore()
        ctx.fillStyle = '#FFFFFF'
        ctx.fillText(icon.note, noteX - w / 2, noteY + noteHeight / 2)
      }
      ctx.textAlign = prevTextAlign
    }
  }
}

async function drawImg(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  baseImage: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  ctx.drawImage(baseImage, x, y, size, size)
  if (icon.elementalIcon) {
    const elementalImage = await loadImage(icon.elementalIcon.path)
    if (elementalImage) {
      ctx.drawImage(
        elementalImage,
        x,
        y,
        size * elementalSizeMultiplier,
        size * elementalSizeMultiplier
      )
    }
  }
}

async function drawBottomHalf(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x + size, y)
  ctx.lineTo(x + size, y + size)
  ctx.lineTo(x, y + size)
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + half, y + half, half)
  }
  ctx.restore()
}

async function drawTopHalf(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + size, y)
  ctx.lineTo(x, y + size)
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x, y, half)
  }
  ctx.restore()
}

async function drawTopCenter(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const s = size * 0.375
  const pad = size * 0.025
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + size, y)
  ctx.lineTo(x + half, y + half)
  ctx.lineTo(x, y)
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + half - s / 2, y + pad, s)
  }
  ctx.restore()
}

async function drawLeftCenter(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const s = size * 0.375
  const pad = size * 0.025
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x, y + size)
  ctx.lineTo(x + half, y + half)
  ctx.lineTo(x, y)
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + pad, y + half - s / 2, s)
  }
  ctx.restore()
}

async function drawRightCenter(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const s = size * 0.375
  const pad = size * 0.025
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x + size, y)
  ctx.lineTo(x + size, y + size)
  ctx.lineTo(x + half, y + half)
  ctx.lineTo(x + size, y)
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + size - s - pad, y + half - s / 2, s)
  }
  ctx.restore()
}

async function drawBottomCenter(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const s = size * 0.375
  const pad = size * 0.025
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y + size)
  ctx.lineTo(x + size, y + size)
  ctx.lineTo(x + half, y + half)
  ctx.lineTo(x, y + size)
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + half - s / 2, y + size - s - pad, s)
  }
  ctx.restore()
}

// True 120° radial Y-split geometry:
// Center at (0.5, 0.48); lower rays at ±30° below horizontal hit side edges at y = 0.48 + 0.5 * tan(30°) ≈ 0.7687
const yJunctionRatio = 0.48
const ySideEdgeRatio = yJunctionRatio + 0.5 * Math.tan(Math.PI / 6)

async function drawYTopLeft(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const yMid = y + size * yJunctionRatio
  const yEdge = y + size * ySideEdgeRatio
  const s = size * 0.44
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + half, y)
  ctx.lineTo(x + half, yMid)
  ctx.lineTo(x, yEdge)
  ctx.closePath()
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + size * 0.03, y + size * 0.08, s)
  }
  ctx.restore()
}

async function drawYTopRight(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const yMid = y + size * yJunctionRatio
  const yEdge = y + size * ySideEdgeRatio
  const s = size * 0.44
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x + half, y)
  ctx.lineTo(x + size, y)
  ctx.lineTo(x + size, yEdge)
  ctx.lineTo(x + half, yMid)
  ctx.closePath()
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + size - s - size * 0.03, y + size * 0.08, s)
  }
  ctx.restore()
}

async function drawYBottom(
  ctx: CanvasRenderingContext2D,
  icon: PortraitIcon,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
) {
  const half = size / 2
  const yMid = y + size * yJunctionRatio
  const yEdge = y + size * ySideEdgeRatio
  const s = size * 0.44
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x, yEdge)
  ctx.lineTo(x + half, yMid)
  ctx.lineTo(x + size, yEdge)
  ctx.lineTo(x + size, y + size)
  ctx.lineTo(x, y + size)
  ctx.closePath()
  ctx.clip()
  if (icon.full) {
    await drawImg(ctx, icon, img, x, y, size)
  } else {
    await drawImg(ctx, icon, img, x + half - s / 2, y + size - s - size * 0.02, s)
  }
  ctx.restore()
}

function drawYLines(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const half = size / 2
  const yMid = y + size * yJunctionRatio
  const yEdge = y + size * ySideEdgeRatio
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + half, y + lineOffset)
  ctx.lineTo(x + half, yMid)
  ctx.moveTo(x + half, yMid)
  ctx.lineTo(x + lineOffset, yEdge)
  ctx.moveTo(x + half, yMid)
  ctx.lineTo(x + size - lineOffset, yEdge)
  ctx.stroke()
}

function drawDiagonal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + lineOffset, y + size - lineOffset)
  ctx.lineTo(x + size - lineOffset, y + lineOffset)
  ctx.stroke()
}

function drawTLDiagonal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x + lineOffset, y + lineOffset)
  ctx.lineTo(x + size - lineOffset, y + size - lineOffset)
  ctx.stroke()
}

function getIndex(
  effectiveFramePad: number,
  effectivePortraitPad: number,
  frameSize: number,
  e: React.MouseEvent<HTMLCanvasElement, MouseEvent>
) {
  const canvas = e.currentTarget
  const rect = canvas.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return -1

  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  const x = (e.clientX - rect.left) * scaleX
  const y = (e.clientY - rect.top) * scaleY

  if (y < effectiveFramePad || y > effectiveFramePad + frameSize) return -1

  const i = Math.floor((x - effectiveFramePad) / (frameSize + spacing))
  const leftBorder = effectiveFramePad + i * (frameSize + spacing)

  const xMin = leftBorder
  const xMax = xMin + portraitSize + effectivePortraitPad * 2

  if (i < 0 || x < xMin || x > xMax) return -1
  return i
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 5
) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
  ctx.fill()
}
