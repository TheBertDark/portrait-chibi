import React from 'react'
import { PortraitIcon } from '.'

interface SlotBarProps {
  active: PortraitIcon[]
  selectedIndex: number | null
  onSelect: (index: number) => void
  onRemove: (index: number) => void
  onMove: (index: number, direction: -1 | 1) => void
  onUpdateSlot: (index: number, updater: (slot: PortraitIcon) => PortraitIcon) => void
  clickMode: 'auto' | 'attach'
  setClickMode: (mode: 'auto' | 'attach') => void
}

const NOTE_PRESETS = ['C0', 'C1+', 'C2+', 'C6', 'Flex']

export default function SlotBar({
  active,
  selectedIndex,
  onSelect,
  onRemove,
  onMove,
  onUpdateSlot,
  clickMode,
  setClickMode,
}: SlotBarProps) {
  const selectedSlot =
    selectedIndex !== null && active[selectedIndex] ? active[selectedIndex] : null

  return (
    <section className="pg-panel" aria-label="Team Slots and Inspector" data-tour="roster-slots">
      <div className="pg-panel-header">
        <h3 className="pg-panel-title">
          Team Roster
          <span className="pg-cat-count">{active.length}/8</span>
        </h3>

        <div className="pg-mode-switch" role="group" aria-label="Click behavior mode" data-tour="click-mode">
          <button
            type="button"
            className={`pg-mode-btn ${clickMode === 'auto' ? 'pg-mode-btn--active' : ''}`}
            onClick={() => setClickMode('auto')}
            title="Characters add new slots; weapons & artifacts equip on the selected slot"
          >
            Auto (Add / Equip)
          </button>
          <button
            type="button"
            className={`pg-mode-btn ${clickMode === 'attach' ? 'pg-mode-btn--active' : ''}`}
            onClick={() => setClickMode('attach')}
            title="Click any icon to split or attach onto the selected slot (same as Shift+Click)"
          >
            Split / Attach to Slot
          </button>
        </div>
      </div>

      {active.length === 0 ? (
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--studio-text-muted)' }}>
          No slots yet. Select a character from the catalog below to get started.
        </p>
      ) : (
        <div className="pg-slot-strip">
          {active.map((slot, idx) => {
            const isSelected = idx === selectedIndex
            return (
              <div
                key={`${slot.name}-${idx}`}
                className={`pg-slot-card ${isSelected ? 'pg-slot-card--selected' : ''}`}
                onClick={() => onSelect(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect(idx)
                  }
                }}
              >
                <img src={slot.path} alt={slot.name} className="pg-slot-thumb" />
                <div className="pg-slot-meta">
                  <span className="pg-slot-name">
                    #{idx + 1} {slot.name}
                  </span>
                  <div className="pg-slot-tags">
                    {slot.note && <span className="pg-mini-tag">{slot.note}</span>}
                    {slot.weapon && (
                      <span className="pg-mini-tag pg-mini-tag--gold">
                        R{slot.weapon.refinement || 1}
                      </span>
                    )}
                    {slot.artifacts && slot.artifacts.length > 0 && (
                      <span className="pg-mini-tag pg-mini-tag--muted">
                        {slot.artifacts.length} Art.
                      </span>
                    )}
                    {slot.others && slot.others.length > 0 && (
                      <span className="pg-mini-tag pg-mini-tag--muted">
                        +{slot.others.length} Split
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="pg-slot-remove"
                  aria-label={`Remove ${slot.name}`}
                  title="Remove slot"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemove(idx)
                  }}
                >
                  ×
                </button>
              </div>
            )
          })}
        </div>
      )}

      {selectedSlot && selectedIndex !== null && (
        <div className="pg-inspector">
          {/* Slot Order & Actions */}
          <div className="pg-inspector-block">
            <span className="pg-inspector-label">
              Slot #{selectedIndex + 1} — {selectedSlot.name}
            </span>
            <div className="pg-chip-row">
              <button
                type="button"
                className="pg-btn pg-btn--sm"
                disabled={selectedIndex === 0}
                onClick={() => onMove(selectedIndex, -1)}
                title="Move slot left"
              >
                ← Left
              </button>
              <button
                type="button"
                className="pg-btn pg-btn--sm"
                disabled={selectedIndex === active.length - 1}
                onClick={() => onMove(selectedIndex, 1)}
                title="Move slot right"
              >
                Right →
              </button>
              <button
                type="button"
                className="pg-btn pg-btn--sm pg-btn--danger"
                onClick={() => onRemove(selectedIndex)}
              >
                Delete Slot
              </button>
            </div>
            {selectedSlot.others && selectedSlot.others.length > 0 && (
              <div className="pg-chip-row" style={{ marginTop: '0.25rem' }}>
                {selectedSlot.others.map((other, oIdx) => (
                  <span key={`${other.name}-${oIdx}`} className="pg-attached-item">
                    <img src={other.path} alt={other.name} />
                    <span>{other.name}</span>
                    <button
                      type="button"
                      className="pg-attached-remove"
                      title="Remove split icon"
                      onClick={() =>
                        onUpdateSlot(selectedIndex, (s) => {
                          const nextOthers = (s.others || []).filter((_, i) => i !== oIdx)
                          return {
                            ...s,
                            others: nextOthers.length > 0 ? nextOthers : undefined,
                          }
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Note Editor */}
          <div className="pg-inspector-block">
            <span className="pg-inspector-label">Constellation / Note</span>
            <input
              type="text"
              className="pg-input"
              placeholder="e.g. C2+, Favonius, Flex..."
              value={selectedSlot.note || ''}
              onChange={(e) => {
                const value = e.target.value
                onUpdateSlot(selectedIndex, (s) => ({
                  ...s,
                  note: value.length > 0 ? value : undefined,
                }))
              }}
            />
            <div className="pg-chip-row">
              {NOTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`pg-chip ${selectedSlot.note === preset ? 'pg-chip--active' : ''}`}
                  onClick={() =>
                    onUpdateSlot(selectedIndex, (s) => ({
                      ...s,
                      note: s.note === preset ? undefined : preset,
                    }))
                  }
                >
                  {preset}
                </button>
              ))}
              {selectedSlot.note && (
                <button
                  type="button"
                  className="pg-chip"
                  onClick={() =>
                    onUpdateSlot(selectedIndex, (s) => ({
                      ...s,
                      note: undefined,
                    }))
                  }
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Weapon & Refinement Editor */}
          <div className="pg-inspector-block">
            <span className="pg-inspector-label">Equipped Weapon</span>
            {selectedSlot.weapon ? (
              <>
                <div className="pg-chip-row">
                  <span className="pg-attached-item">
                    <img src={selectedSlot.weapon.path} alt={selectedSlot.weapon.name} />
                    <span>{selectedSlot.weapon.name.replace(/_/g, ' ')}</span>
                    <button
                      type="button"
                      className="pg-attached-remove"
                      title="Remove weapon"
                      onClick={() =>
                        onUpdateSlot(selectedIndex, (s) => ({
                          ...s,
                          weapon: undefined,
                        }))
                      }
                    >
                      ×
                    </button>
                  </span>
                </div>
                <div className="pg-chip-row">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <button
                      key={level}
                      type="button"
                      className={`pg-ref-btn ${level === 5 ? 'pg-ref-btn--r5' : ''} ${
                        (selectedSlot.weapon?.refinement || 1) === level ? 'pg-ref-btn--active' : ''
                      }`}
                      onClick={() =>
                        onUpdateSlot(selectedIndex, (s) =>
                          s.weapon
                            ? { ...s, weapon: { ...s.weapon, refinement: level } }
                            : s
                        )
                      }
                    >
                      R{level}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <span style={{ fontSize: '0.78rem', color: 'var(--studio-text-muted)' }}>
                Click any weapon in the catalog below to equip it on this slot.
              </span>
            )}
          </div>

          {/* Artifacts Editor */}
          <div className="pg-inspector-block">
            <span className="pg-inspector-label">
              Artifacts ({selectedSlot.artifacts?.length || 0})
            </span>
            {selectedSlot.artifacts && selectedSlot.artifacts.length > 0 ? (
              <div className="pg-chip-row">
                {selectedSlot.artifacts.map((art, aIdx) => (
                  <span key={`${art.name}-${aIdx}`} className="pg-attached-item">
                    <img src={art.path} alt={art.name} />
                    <span>{art.name}</span>
                    <button
                      type="button"
                      className="pg-attached-remove"
                      title="Remove artifact"
                      onClick={() =>
                        onUpdateSlot(selectedIndex, (s) => {
                          const nextArts = (s.artifacts || []).filter((_, i) => i !== aIdx)
                          return {
                            ...s,
                            artifacts: nextArts.length > 0 ? nextArts : undefined,
                          }
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <span style={{ fontSize: '0.78rem', color: 'var(--studio-text-muted)' }}>
                Click any artifact set below to add 2pc / 4pc badges.
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
