import React, { useState, useEffect, useMemo, useCallback } from 'react'

import CharSelector from './CharSelector'
import Preview from './Preview'
import SlotBar from './SlotBar'
import GuidedTour from './GuidedTour'

import { findFuzzyBestCandidates } from '@site/src/utils/fuzzy'
import filename from '@site/src/utils/filename'

export interface PortraitIcon {
  name: string
  path: string
  full?: boolean
  elementalIcon?: {
    name: string
    path: string
  }
  note?: string
  others?: PortraitIcon[]
  artifacts?: PortraitIcon[]
  weapon?: PortraitIcon & { refinement?: number }
  rarity?: string
  rarityClass?: string
  refinement?: number
}

const elements = [
  { name: 'Anemo', path: '/portrait-chibi/img/elements/anemo.png', color: 'var(--el-anemo)' },
  { name: 'Cryo', path: '/portrait-chibi/img/elements/cryo.png', color: 'var(--el-cryo)' },
  { name: 'Dendro', path: '/portrait-chibi/img/elements/dendro.png', color: 'var(--el-dendro)' },
  { name: 'Electro', path: '/portrait-chibi/img/elements/electro.png', color: 'var(--el-electro)' },
  { name: 'Geo', path: '/portrait-chibi/img/elements/geo.png', color: 'var(--el-geo)' },
  { name: 'Hydro', path: '/portrait-chibi/img/elements/hydro.png', color: 'var(--el-hydro)' },
  { name: 'Pyro', path: '/portrait-chibi/img/elements/pyro.png', color: 'var(--el-pyro)' },
]

const travelers = [
  { name: 'Aether', path: '/portrait-chibi/img/characters/icon/Aether.png' },
  { name: 'Lumine', path: '/portrait-chibi/img/characters/icon/Lumine.png' },
]

type CatalogCategory = 'characters' | 'weapons' | 'artifacts' | 'elements' | 'misc'

export default function PortraitGenerator({
  charIcons,
  artiIcons,
  weaponIcons,
}: {
  charIcons: Record<string, string[]>
  artiIcons: Record<string, string[]>
  weaponIcons: Record<string, Record<string, string[]>>
}) {
  const [active, setActive] = useState<PortraitIcon[]>([
    {
      name: 'Jake',
      path: '/portrait-chibi/img/characters/icon/Jake.png',
      note: 'C2+',
      artifacts: [
        {
          name: 'Crimson Witch of Flames',
          path: '/portrait-chibi/img/artifacts/icon/Crimson_Witch_of_Flames.png',
        },
      ],
      weapon: {
        name: 'Staff_of_Homa',
        path: '/portrait-chibi/img/weapons/icon_ascended/Staff_of_Homa.png',
        refinement: 5,
        rarity: '5_star',
      },
    },
  ])
  const [history, setHistory] = useState<PortraitIcon[][]>([])
  const [selectedIndex, setSelectedIndex] = useState<number | null>(0)
  const [clickMode, setClickMode] = useState<'auto' | 'attach'>('auto')

  const [background, setBackground] = useState(true)
  const [portraitPadding, setPortraitPadding] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedRefinement, setSelectedRefinement] = useState(1)
  const [showRefinementNumbers, setShowRefinementNumbers] = useState(true)
  const [showWatermark, setShowWatermark] = useState(true)
  const [watermarkText, setWatermarkText] = useState('Powered By DarkJake')
  const [tourOpen, setTourOpen] = useState(false)
  const openTour = useCallback(() => setTourOpen(true), [])
  const closeTour = useCallback(() => setTourOpen(false), [])

  // Unified catalog navigation state
  const [activeCategory, setActiveCategory] = useState<CatalogCategory>('characters')
  const [selectedElement, setSelectedElement] = useState<string>('Anemo')
  const [selectedWeaponType, setSelectedWeaponType] = useState<string>('Bow')
  const [selectedArtifactStar, setSelectedArtifactStar] = useState<string>('5')

  // Keyboard shortcuts for refinement (Ctrl + 1..5)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key >= '1' && event.key <= '5') {
        event.preventDefault()
        setSelectedRefinement(parseInt(event.key, 10))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const iconsMisc: PortraitIcon[] = useMemo(
    () => [{ name: 'Flex slot', path: '/portrait-chibi/img/characters/Flex.png' }, ...travelers],
    []
  )

  const iconsChar = useMemo(
    () =>
      Object.entries(charIcons)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([element, icons]) => ({
          element,
          chars: [...icons].sort().map((name) => ({
            name,
            path: `/portrait-chibi/img/characters/icon/${filename(name)}.png`,
          })),
          travelerIcons: elements
            .filter((x) => x.name === element)
            .flatMap((relevant) =>
              travelers.map((traveler) => ({
                ...traveler,
                name: `${traveler.name} (${relevant.name})`,
                elementalIcon: { name: relevant.name, path: relevant.path },
              }))
            ),
        })),
    [charIcons]
  )

  const iconsArtifacts = useMemo(
    () =>
      Object.entries(artiIcons)
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .map(([level, icons]) => ({
          level,
          icons: icons.map((name) => ({
            name,
            path: `/portrait-chibi/img/artifacts/icon/${filename(name)}.png`,
            full: true,
          })),
        })),
    [artiIcons]
  )

  const iconsWeapons = useMemo(
    () =>
      Object.entries(weaponIcons)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([type, rarities]) => ({
          type,
          icons: [
            ...(rarities['5_star'] || []).map((name) => ({
              name,
              path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
              rarity: '5_star',
              rarityClass: 'bg-rarityFifth',
            })),
            ...(rarities['4_star'] || []).map((name) => ({
              name,
              path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
              rarity: '4_star',
              rarityClass: 'bg-rarityFourth',
            })),
            ...(rarities['3_star'] || []).map((name) => ({
              name,
              path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
              rarity: '3_star',
              rarityClass: 'bg-rarityThird',
            })),
            ...(rarities['2_star'] || []).map((name) => ({
              name,
              path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
              rarity: '2_star',
              rarityClass: 'bg-raritySecond',
            })),
            ...(rarities['1_star'] || []).map((name) => ({
              name,
              path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
              rarity: '1_star',
              rarityClass: 'bg-rarityFirst',
            })),
          ],
        })),
    [weaponIcons]
  )

  const allIcons: PortraitIcon[] = useMemo(
    () => [
      ...iconsChar.flatMap((x) => [...x.chars, ...x.travelerIcons]),
      ...elements.map(({ name, path }) => ({ name, path })),
      ...iconsArtifacts.flatMap((x) => x.icons),
      ...iconsWeapons.flatMap((x) => x.icons),
      ...iconsMisc,
    ],
    [iconsChar, iconsArtifacts, iconsWeapons, iconsMisc]
  )

  const searchMatches = useMemo(() => {
    if (search.trim().length === 0) return []
    const matches = findFuzzyBestCandidates(
      allIcons.map((x) => x.name),
      search.trim(),
      12
    )
    return matches
      .flatMap((m) => allIcons.filter((x) => m === x.name))
      .filter((v, i, a) => a.indexOf(v) === i)
  }, [allIcons, search])

  const commitActive = useCallback(
    (next: PortraitIcon[], nextSelected?: number | null) => {
      setHistory((prev) => [...prev.slice(-19), active])
      setActive(next)
      if (nextSelected !== undefined) {
        setSelectedIndex(nextSelected)
      }
    },
    [active]
  )

  function handleUndo() {
    if (history.length === 0) return
    const previous = history[history.length - 1]
    setHistory((prev) => prev.slice(0, -1))
    setActive(previous)
    setSelectedIndex(previous.length > 0 ? Math.min(selectedIndex ?? 0, previous.length - 1) : null)
  }

  function handleClear() {
    if (active.length === 0) return
    commitActive([], null)
  }

  function removeSlot(index: number) {
    const next = [...active.slice(0, index), ...active.slice(index + 1)]
    let nextSelected: number | null = selectedIndex
    if (next.length === 0) {
      nextSelected = null
    } else if (selectedIndex !== null) {
      if (selectedIndex === index) {
        nextSelected = Math.min(index, next.length - 1)
      } else if (selectedIndex > index) {
        nextSelected = selectedIndex - 1
      }
    }
    commitActive(next, nextSelected)
  }

  function moveSlot(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= active.length) return
    const next = [...active]
    const temp = next[index]
    next[index] = next[target]
    next[target] = temp
    commitActive(next, target)
  }

  function updateSlot(index: number, updater: (slot: PortraitIcon) => PortraitIcon) {
    if (!active[index]) return
    const next = active.map((slot, i) => (i === index ? updater(slot) : slot))
    commitActive(next)
  }

  const add = useCallback(
    (icon: PortraitIcon, multi: boolean, note: boolean) => {
      let iconToAdd = { ...icon }
      if (note) {
        const noteText = prompt('Note text', 'C1+')
        if (noteText) {
          iconToAdd = { ...iconToAdd, note: noteText }
        }
      }

      const isArtifact = iconToAdd.path.includes('/artifacts/icon/')
      const isWeapon = iconToAdd.path.includes('/weapons/icon_ascended/')
      const targetIdx =
        selectedIndex !== null && active[selectedIndex] ? selectedIndex : active.length - 1
      const targetSlot = targetIdx >= 0 ? active[targetIdx] : null

      const isTargetMainArtifact = targetSlot?.path.includes('/artifacts/icon/')
      const isTargetMainWeapon = targetSlot?.path.includes('/weapons/icon_ascended/')

      // Auto mode: weapons & artifacts equip cleanly onto the selected character slot without requiring Shift
      const shouldAttach =
        multi ||
        clickMode === 'attach' ||
        (clickMode === 'auto' &&
          (isArtifact || isWeapon) &&
          targetSlot !== null &&
          !isTargetMainArtifact &&
          !isTargetMainWeapon)

      if (shouldAttach) {
        if (!targetSlot) {
          commitActive([iconToAdd], 0)
          return
        }

        const updated: PortraitIcon = {
          ...targetSlot,
          artifacts: targetSlot.artifacts ? [...targetSlot.artifacts] : undefined,
          others: targetSlot.others ? [...targetSlot.others] : undefined,
        }

        if (isArtifact && !isTargetMainArtifact && !isTargetMainWeapon) {
          updated.artifacts = [...(updated.artifacts || []), iconToAdd]
          const next = active.map((s, i) => (i === targetIdx ? updated : s))
          commitActive(next, targetIdx)
          return
        }

        if (isWeapon && !isTargetMainArtifact && !isTargetMainWeapon) {
          updated.weapon = { ...iconToAdd, refinement: selectedRefinement }
          const next = active.map((s, i) => (i === targetIdx ? updated : s))
          commitActive(next, targetIdx)
          return
        }

        const currentOthers = updated.others || []
        if (currentOthers.length < 3) {
          updated.others = [...currentOthers, iconToAdd]
          const next = active.map((s, i) => (i === targetIdx ? updated : s))
          commitActive(next, targetIdx)
          return
        }
      }

      if (active.length < 8) {
        const next = [...active, iconToAdd]
        commitActive(next, next.length - 1)
      }
    },
    [active, clickMode, commitActive, selectedIndex, selectedRefinement]
  )

  function pop() {
    if (active.length === 0) return
    const lastIdx = active.length - 1
    const last = { ...active[lastIdx] }
    if (last.others && last.others.length > 0) {
      const nextOthers = last.others.slice(0, -1)
      last.others = nextOthers.length > 0 ? nextOthers : undefined
      commitActive([...active.slice(0, lastIdx), last], lastIdx)
    } else {
      const next = active.slice(0, lastIdx)
      commitActive(next, next.length > 0 ? next.length - 1 : null)
    }
  }

  const currentCharGroup = iconsChar.find((c) => c.element === selectedElement) || iconsChar[0]
  const currentWeaponGroup =
    iconsWeapons.find((w) => w.type === selectedWeaponType) || iconsWeapons[0]
  const currentArtifactGroup =
    iconsArtifacts.find((a) => a.level === selectedArtifactStar) || iconsArtifacts[0]

  const totalCharCount = iconsChar.reduce((sum, g) => sum + g.chars.length, 0)
  const totalWeaponCount = iconsWeapons.reduce((sum, g) => sum + g.icons.length, 0)
  const totalArtifactCount = iconsArtifacts.reduce((sum, g) => sum + g.icons.length, 0)

  return (
    <div className="pg-studio">
      {/* 1. Sticky Live Preview Stage with Action Toolbar */}
      <Preview
        active={active}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onUndo={handleUndo}
        canUndo={history.length > 0}
        onClear={handleClear}
        background={background}
        setBackground={setBackground}
        portraitPadding={portraitPadding}
        setPortraitPadding={setPortraitPadding}
        showRefinementNumbers={showRefinementNumbers}
        setShowRefinementNumbers={setShowRefinementNumbers}
        showWatermark={showWatermark}
        setShowWatermark={setShowWatermark}
        watermarkText={watermarkText}
        setWatermarkText={setWatermarkText}
        onStartTour={openTour}
      />

      {/* 2. Interactive Team Roster & Slot Inspector */}
      <SlotBar
        active={active}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onRemove={removeSlot}
        onMove={moveSlot}
        onUpdateSlot={updateSlot}
        clickMode={clickMode}
        setClickMode={setClickMode}
      />

      {/* 3. Unified Catalog with Quick Fuzzy Search */}
      <section className="pg-panel" aria-label="Icon Catalog">
        <div className="pg-search-bar" data-tour="catalog-search">
          <div className="pg-search-input-wrap">
            <span className="pg-search-icon" aria-hidden="true">
              🔍
            </span>
            <input
              type="text"
              className="pg-search-input"
              placeholder="Quick search characters, weapons, artifacts, elements..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchMatches.length > 0) {
                  add(searchMatches[0], e.shiftKey, e.altKey)
                  setSearch('')
                  return
                }
                if (e.key === 'Backspace' && e.shiftKey && search.length === 0 && active.length > 0) {
                  pop()
                }
              }}
            />
            {search.length > 0 && (
              <button
                type="button"
                className="pg-search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="pg-kbd-hints">
          <span>
            <kbd className="pg-kbd">Enter</kbd> Add top match
          </span>
          <span>
            <kbd className="pg-kbd">Shift</kbd>+<kbd className="pg-kbd">Click</kbd> Split / Attach
          </span>
          <span>
            <kbd className="pg-kbd">Alt</kbd>+<kbd className="pg-kbd">Click</kbd> Add with note
          </span>
          <span>
            <kbd className="pg-kbd">Ctrl</kbd>+<kbd className="pg-kbd">1-5</kbd> Refinement (R
            {selectedRefinement})
          </span>
        </div>

        {search.trim().length > 0 ? (
          <div style={{ marginTop: '1rem' }}>
            <div className="pg-subfilters" style={{ marginTop: 0 }}>
              <span className="pg-inspector-label">
                Search results ({searchMatches.length})
              </span>
            </div>
            {searchMatches.length > 0 ? (
              <CharSelector icons={searchMatches} onClick={add} />
            ) : (
              <p style={{ color: 'var(--studio-text-muted)', fontSize: '0.88rem', margin: 0 }}>
                No matches found for &ldquo;{search}&rdquo;.
              </p>
            )}
          </div>
        ) : (
          <>
            {/* Main Category Tabs */}
            <div className="pg-cat-tabs" role="tablist" aria-label="Catalog categories" data-tour="catalog-tabs">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'characters'}
                className={`pg-cat-tab ${activeCategory === 'characters' ? 'pg-cat-tab--active' : ''}`}
                onClick={() => setActiveCategory('characters')}
              >
                Characters <span className="pg-cat-count">{totalCharCount}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'weapons'}
                className={`pg-cat-tab ${activeCategory === 'weapons' ? 'pg-cat-tab--active' : ''}`}
                onClick={() => setActiveCategory('weapons')}
              >
                Weapons <span className="pg-cat-count">{totalWeaponCount}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'artifacts'}
                className={`pg-cat-tab ${activeCategory === 'artifacts' ? 'pg-cat-tab--active' : ''}`}
                onClick={() => setActiveCategory('artifacts')}
              >
                Artifacts <span className="pg-cat-count">{totalArtifactCount}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'elements'}
                className={`pg-cat-tab ${activeCategory === 'elements' ? 'pg-cat-tab--active' : ''}`}
                onClick={() => setActiveCategory('elements')}
              >
                Elements <span className="pg-cat-count">{elements.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'misc'}
                className={`pg-cat-tab ${activeCategory === 'misc' ? 'pg-cat-tab--active' : ''}`}
                onClick={() => setActiveCategory('misc')}
              >
                Misc <span className="pg-cat-count">{iconsMisc.length}</span>
              </button>
            </div>

            {/* Category Views */}
            {activeCategory === 'characters' && (
              <div>
                <div className="pg-subfilters">
                  <div className="pg-pill-group">
                    {iconsChar.map(({ element }) => {
                      const elMeta = elements.find((e) => e.name === element)
                      return (
                        <button
                          key={element}
                          type="button"
                          className={`pg-filter-pill ${
                            selectedElement === element ? 'pg-filter-pill--active' : ''
                          }`}
                          style={
                            elMeta
                              ? ({ '--pill-color': elMeta.color } as React.CSSProperties)
                              : undefined
                          }
                          onClick={() => setSelectedElement(element)}
                        >
                          {elMeta && <img src={elMeta.path} alt="" />}
                          {element}
                        </button>
                      )
                    })}
                  </div>
                </div>
                {currentCharGroup && (
                  <CharSelector
                    icons={[...currentCharGroup.chars, ...currentCharGroup.travelerIcons]}
                    onClick={add}
                  />
                )}
              </div>
            )}

            {activeCategory === 'weapons' && (
              <div>
                <div className="pg-subfilters">
                  <div className="pg-pill-group">
                    {iconsWeapons.map(({ type }) => (
                      <button
                        key={type}
                        type="button"
                        className={`pg-filter-pill ${
                          selectedWeaponType === type ? 'pg-filter-pill--active' : ''
                        }`}
                        onClick={() => setSelectedWeaponType(type)}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  <div className="pg-refinement-bar" aria-label="Default weapon refinement">
                    <span className="pg-refinement-label">New Weapon Refinement:</span>
                    {[1, 2, 3, 4, 5].map((level) => (
                      <button
                        key={level}
                        type="button"
                        className={`pg-ref-btn ${level === 5 ? 'pg-ref-btn--r5' : ''} ${
                          selectedRefinement === level ? 'pg-ref-btn--active' : ''
                        }`}
                        onClick={() => setSelectedRefinement(level)}
                      >
                        R{level}
                      </button>
                    ))}
                  </div>
                </div>
                {currentWeaponGroup && (
                  <CharSelector icons={currentWeaponGroup.icons} onClick={add} />
                )}
              </div>
            )}

            {activeCategory === 'artifacts' && (
              <div>
                <div className="pg-subfilters">
                  <div className="pg-pill-group">
                    {iconsArtifacts.map(({ level }) => (
                      <button
                        key={level}
                        type="button"
                        className={`pg-filter-pill ${
                          selectedArtifactStar === level ? 'pg-filter-pill--active' : ''
                        }`}
                        style={{ '--pill-color': 'var(--studio-gold)' } as React.CSSProperties}
                        onClick={() => setSelectedArtifactStar(level)}
                      >
                        {level}★ Artifacts
                      </button>
                    ))}
                  </div>
                </div>
                {currentArtifactGroup && (
                  <CharSelector icons={currentArtifactGroup.icons} onClick={add} />
                )}
              </div>
            )}

            {activeCategory === 'elements' && (
              <div style={{ marginTop: '0.9rem' }}>
                <CharSelector
                  icons={elements.map(({ name, path }) => ({ name, path }))}
                  onClick={add}
                />
              </div>
            )}

            {activeCategory === 'misc' && (
              <div style={{ marginTop: '0.9rem' }}>
                <CharSelector icons={iconsMisc} onClick={add} />
              </div>
            )}
          </>
        )}
      </section>

      <GuidedTour open={tourOpen} onClose={closeTour} onAutoStart={openTour} />
    </div>
  )
}
