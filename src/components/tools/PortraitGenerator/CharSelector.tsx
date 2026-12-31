import React from 'react'
import { PortraitIcon } from '.'

interface CharSelectorProps {
  icons: PortraitIcon[]
  onClick: (icon: PortraitIcon, multi: boolean, note: boolean) => void
}

const CharSelector = React.memo(function CharSelector({ icons, onClick }: CharSelectorProps) {
  return (
    <div className="pg-icon-grid">
      {icons.map((icon) => {
        const { name, path, elementalIcon, rarityClass } = icon
        const displayName = name.replace(/_/g, ' ')
        const cardRarityModifier = rarityClass
          ? `pg-icon-card--${rarityClass.replace('bg-', '')}`
          : ''

        return (
          <button
            key={name}
            type="button"
            className={`pg-icon-card ${cardRarityModifier}`}
            title={displayName}
            aria-label={displayName}
            onClick={(e) => onClick(icon, e.shiftKey, e.altKey)}
          >
            <div className={`pg-icon-img-wrap ${rarityClass || ''}`}>
              <img alt={displayName} src={path} loading="lazy" className="pg-icon-img" />
              {elementalIcon && (
                <img
                  src={elementalIcon.path}
                  alt={elementalIcon.name}
                  className="pg-icon-element"
                />
              )}
            </div>
            <span className="pg-icon-label">{displayName}</span>
          </button>
        )
      })}
    </div>
  )
})

export default CharSelector
