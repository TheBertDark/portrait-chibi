import React, { useEffect, useState, useCallback } from 'react'

export interface TourStep {
  target: string
  title: string
  description: string
  tip?: string
}

const TOUR_STORAGE_KEY = 'portrait-studio-tour-seen-v1'

const TOUR_STEPS: TourStep[] = [
  {
    target: '[data-tour="preview-stage"]',
    title: 'Live Portrait Preview',
    description:
      'Your team card updates here in real time. Click any portrait directly on the canvas to select that slot for editing.',
    tip: 'Supports up to 8 slots per card.',
  },
  {
    target: '[data-tour="preview-actions"]',
    title: 'Instant Export & Controls',
    description:
      'Copy PNG pastes directly into Discord or chats, and Download PNG saves the full-resolution image. Use Undo or Clear anytime.',
    tip: 'Toggle Background, Padding, Refinement badges, or Pin preview right below the canvas.',
  },
  {
    target: '[data-tour="roster-slots"]',
    title: 'Team Roster & Slot Inspector',
    description:
      'Manage your team without memorizing shortcuts: reorder slots, add constellation notes (C0, C2+, Flex), tweak R1–R5, or remove artifacts.',
  },
  {
    target: '[data-tour="click-mode"]',
    title: 'Auto Equip vs. Multi-Icon Split',
    description:
      'In Auto mode, clicking weapons or artifacts equips them onto your selected slot. Switch to Split / Attach to combine up to 4 icons in one slot.',
    tip: 'Power shortcut: Hold Shift + Click to split or attach anytime.',
  },
  {
    target: '[data-tour="catalog-search"]',
    title: 'Quick Fuzzy Search',
    description:
      'Start typing any character, weapon, or artifact name and press Enter to add the top match instantly.',
    tip: 'Use Shift + Enter to split/equip, or Ctrl + 1–5 to switch default weapon refinement.',
  },
  {
    target: '[data-tour="catalog-tabs"]',
    title: 'Unified Catalog & Filters',
    description:
      'Switch cleanly between Characters (filtered by Element), Weapons (by Type + R1–R5), Artifacts (5★–3★), Elements, and Misc.',
  },
]

interface GuidedTourProps {
  open: boolean
  onClose: () => void
  onAutoStart: () => void
}

interface RectBox {
  top: number
  left: number
  width: number
  height: number
}

export default function GuidedTour({ open, onClose, onAutoStart }: GuidedTourProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [targetRect, setTargetRect] = useState<RectBox | null>(null)
  const [viewport, setViewport] = useState({ width: 1280, height: 800 })

  // Auto-launch once on first visit
  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_STORAGE_KEY)) {
        const timer = window.setTimeout(() => {
          onAutoStart()
        }, 550)
        return () => window.clearTimeout(timer)
      }
    } catch {
      // Ignore storage access errors in private mode
    }
  }, [onAutoStart])

  const finishTour = useCallback(() => {
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, '1')
    } catch {
      // Ignore storage errors
    }
    setStepIndex(0)
    onClose()
  }, [onClose])

  const step = TOUR_STEPS[stepIndex]

  const measureTarget = useCallback(() => {
    if (!open || !step) return
    setViewport({ width: window.innerWidth, height: window.innerHeight })
    const el = document.querySelector(step.target)
    if (!el) {
      setTargetRect(null)
      return
    }
    const r = el.getBoundingClientRect()
    const pad = 8
    setTargetRect({
      top: Math.max(8, r.top - pad),
      left: Math.max(8, r.left - pad),
      width: Math.min(window.innerWidth - 16, r.width + pad * 2),
      height: r.height + pad * 2,
    })
  }, [open, step])

  // Scroll target into view when step changes
  useEffect(() => {
    if (!open || !step) return
    const el = document.querySelector(step.target)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
    }
    measureTarget()
    const settleTimer = window.setTimeout(measureTarget, 320)
    return () => window.clearTimeout(settleTimer)
  }, [open, step, measureTarget])

  // Keep spotlight aligned on scroll / resize
  useEffect(() => {
    if (!open) return
    window.addEventListener('scroll', measureTarget, { passive: true })
    window.addEventListener('resize', measureTarget)
    return () => {
      window.removeEventListener('scroll', measureTarget)
      window.removeEventListener('resize', measureTarget)
    }
  }, [open, measureTarget])

  // Keyboard navigation (Esc, Left, Right)
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        finishTour()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        if (stepIndex < TOUR_STEPS.length - 1) setStepIndex((i) => i + 1)
        else finishTour()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (stepIndex > 0) setStepIndex((i) => i - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, stepIndex, finishTour])

  if (!open || !step) return null

  // Calculate smart popover placement clamped within viewport
  const cardWidth = Math.min(360, viewport.width - 24)
  const estimatedCardHeight = 225
  let cardTop = Math.max(24, (viewport.height - estimatedCardHeight) / 2)
  let cardLeft = Math.max(12, (viewport.width - cardWidth) / 2)

  if (targetRect) {
    const spaceBelow = viewport.height - (targetRect.top + targetRect.height)
    const spaceAbove = targetRect.top

    if (spaceBelow >= estimatedCardHeight + 16) {
      cardTop = targetRect.top + targetRect.height + 14
    } else if (spaceAbove >= estimatedCardHeight + 16) {
      cardTop = targetRect.top - estimatedCardHeight - 14
    } else {
      cardTop = Math.max(16, Math.min(viewport.height - estimatedCardHeight - 16, targetRect.top + 16))
    }

    const centeredLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2
    cardLeft = Math.max(12, Math.min(viewport.width - cardWidth - 12, centeredLeft))
  }

  const isLast = stepIndex === TOUR_STEPS.length - 1

  return (
    <div className="pg-tour-root" role="dialog" aria-modal="true" aria-label={step.title}>
      {/* Clickable backdrop to dismiss */}
      <div className="pg-tour-backdrop" onClick={finishTour} />

      {/* Spotlight cutout ring */}
      {targetRect && (
        <div
          className="pg-tour-spotlight"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
          }}
        />
      )}

      {/* Floating Tour Popover */}
      <div
        className="pg-tour-card"
        style={{
          top: `${cardTop}px`,
          left: `${cardLeft}px`,
          width: `${cardWidth}px`,
        }}
      >
        <div className="pg-tour-header">
          <span className="pg-tour-step-badge">
            Step {stepIndex + 1} / {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            className="pg-tour-close"
            onClick={finishTour}
            aria-label="Close tour"
            title="Skip tour (Esc)"
          >
            ✕
          </button>
        </div>

        <h4 className="pg-tour-title">{step.title}</h4>
        <p className="pg-tour-desc">{step.description}</p>
        {step.tip && <div className="pg-tour-tip">💡 {step.tip}</div>}

        <div className="pg-tour-footer">
          <div className="pg-tour-dots" aria-hidden="true">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.target}
                type="button"
                className={`pg-tour-dot ${idx === stepIndex ? 'pg-tour-dot--active' : ''}`}
                onClick={() => setStepIndex(idx)}
                tabIndex={-1}
              />
            ))}
          </div>

          <div className="pg-tour-nav">
            {stepIndex > 0 ? (
              <button
                type="button"
                className="pg-btn pg-btn--sm"
                onClick={() => setStepIndex((i) => i - 1)}
              >
                ← Back
              </button>
            ) : (
              <button type="button" className="pg-btn pg-btn--sm" onClick={finishTour}>
                Skip
              </button>
            )}
            <button
              type="button"
              className="pg-btn pg-btn--sm pg-btn--primary"
              onClick={() => {
                if (isLast) finishTour()
                else setStepIndex((i) => i + 1)
              }}
            >
              {isLast ? 'Finish ✓' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
