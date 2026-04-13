import React, { useState, useEffect } from 'react'

import CharSelector from './CharSelector'
import Preview from './Preview'

import { findFuzzyBestCandidates } from '@site/src/utils/fuzzy'
import TabItem from '@theme/TabItem'
import Tabs from '@theme/Tabs'
import { CheckboxInput } from '../../common/input/CheckboxInput'
import filename from '@site/src/utils/filename'

import '../../../css/custom.css'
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

const elements = [{
  name: "Anemo",
  path: "/portrait-chibi/img/elements/anemo.png",
}, {
  name: "Cryo",
  path: "/portrait-chibi/img/elements/cryo.png",
}, {
  name: "Dendro",
  path: "/portrait-chibi/img/elements/dendro.png",
}, {
  name: "Electro",
  path: "/portrait-chibi/img/elements/electro.png",
}, {
  name: "Geo",
  path: "/portrait-chibi/img/elements/geo.png",
}, {
  name: "Hydro",
  path: "/portrait-chibi/img/elements/hydro.png",
}, {
  name: "Pyro",
  path: "/portrait-chibi/img/elements/pyro.png"
}]

const travelers = [{
  name: "Aether",
  path: "/portrait-chibi/img/characters/icon/Aether.png",
}, {
  name: "Lumine",
  path: "/portrait-chibi/img/characters/icon/Lumine.png",
}]
const localStorageKey = "portrait-generator-custom-icons"

export default function PortraitGenerator({
  charIcons, artiIcons, weaponIcons
}: {
  charIcons: Record<string, string[]>,
  artiIcons: Record<string, string[]>,
  weaponIcons: Record<string, string[]>
}) {
  const [active, setActive] = useState([{
    name: "Jake",
    path: `/portrait-chibi/img/characters/icon/Jake.png`,
    note: "C2+",
    artifacts: [{
      name: "Crimson Witch of Flames",
      path: `/portrait-chibi/img/artifacts/icon/Crimson_Witch_of_Flames.png`
    }],
    weapon: {
      name: "Staff_of_Homa",
      path: `/portrait-chibi/img/weapons/icon_ascended/Staff_of_Homa.png`,
      refinement: 5,
      rarity: "5_star"
    }
  }] as PortraitIcon[])
  const [custom, setCustom] = useState([] as PortraitIcon[])
  const [background, setBackground] = useState(true)
  const [portraitPadding, setPortraitPadding] = useState(true)
  const [names, setNames] = useState(false)
  const [search, setSearch] = useState("")
  const [selectedRefinement, setSelectedRefinement] = useState(1)
  const [showRefinementNumbers, setShowRefinementNumbers] = useState(true)

  // Atajos de teclado para refinamientos
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl + 1-5 para cambiar refinamiento rápidamente
      if (event.ctrlKey && event.key >= '1' && event.key <= '5') {
        event.preventDefault();
        const refinementLevel = parseInt(event.key);
        setSelectedRefinement(refinementLevel);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const iconsMisc = [
    {
      name: "Flex slot",
      path: "/portrait-chibi/img/characters/Flex.png",
    },
    ...travelers
  ]

  const iconsChar = Object.entries(charIcons).sort((a, b) => a[0].localeCompare(b[0])).map(([element, icons]) => ({
    element,
    chars: icons.sort().map(name => ({
      name,
      path: `/portrait-chibi/img/characters/icon/${filename(name)}.png`
    })),
    travelerIcons: elements.filter(x => x.name == element).flatMap(relevant => travelers.map(traveler => ({
      ...traveler,
      name: `${traveler.name} (${relevant.name})`,
      elementalIcon: relevant
    })))
  }))

  const iconsArtifacts = Object.entries(artiIcons).sort((a, b) => a[0].localeCompare(b[0])).map(([level, icons]) => ({
    level,
    icons: icons.map(name => ({
      name,
      path: `/portrait-chibi/img/artifacts/icon/${filename(name)}.png`,
      full: true
    }))
  }))

  // Función para obtener la clase de rareza basada en el nombre del arma
  const getWeaponRarity = (weaponName: string): string => {
    for (const [type, rarities] of Object.entries(weaponIcons)) {
      if (rarities['1_star']?.includes(weaponName)) return 'bg-rarityFirst'
      if (rarities['2_star']?.includes(weaponName)) return 'bg-raritySecond'
      if (rarities['3_star']?.includes(weaponName)) return 'bg-rarityThird'
      if (rarities['4_star']?.includes(weaponName)) return 'bg-rarityFourth'
      if (rarities['5_star']?.includes(weaponName)) return 'bg-rarityFifth'
    }
    return '' // Sin clase si no se encuentra
  }

  const iconsWeapons = Object.entries(weaponIcons).sort((a, b) => a[0].localeCompare(b[0])).map(([type, rarities]) => ({
    type,
    icons: [
      // Armas de 5 estrellas (primero)
      ...(rarities['5_star'] || []).map(name => ({
        name,
        path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
        rarity: '5_star',
        rarityClass: 'bg-rarityFifth'
      })),
      // Armas de 4 estrellas
      ...(rarities['4_star'] || []).map(name => ({
        name,
        path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
        rarity: '4_star',
        rarityClass: 'bg-rarityFourth'
      })),
      // Armas de 3 estrellas
      ...(rarities['3_star'] || []).map(name => ({
        name,
        path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
        rarity: '3_star',
        rarityClass: 'bg-rarityThird'
      })),
      // Armas de 2 estrellas
      ...(rarities['2_star'] || []).map(name => ({
        name,
        path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
        rarity: '2_star',
        rarityClass: 'bg-raritySecond'
      })),
      // Armas de 1 estrella (último)
      ...(rarities['1_star'] || []).map(name => ({
        name,
        path: `/portrait-chibi/img/weapons/icon_ascended/${filename(name)}.png`,
        rarity: '1_star',
        rarityClass: 'bg-rarityFirst'
      }))
    ]
  }))

  const allIcons: PortraitIcon[] = [
    ...iconsChar.flatMap(x => [...x.chars, ...x.travelerIcons]),
    ...elements,
    ...iconsArtifacts.flatMap(x => x.icons),
    ...iconsWeapons.flatMap(x => x.icons),
    ...iconsMisc,
    ...custom
  ]

  const matches = findFuzzyBestCandidates(allIcons.map(x => x.name), search, 8)
  const searchMatches = search.length == 0 ? [] : matches.flatMap(m => allIcons.filter(x => m == x.name)).filter((v, i, a) => a.indexOf(v) == i)

  function add(icon: PortraitIcon, multi: boolean, note: boolean) {
    if (note) {
      const note = prompt("Note text", "C1+")
      icon = {
        ...icon,
        note
      }
    }
    // Identificar si es artefacto o arma
    const isArtifact = icon.path.includes('/artifacts/icon/')
    const isWeapon = icon.path.includes('/weapons/icon_ascended/')
    if (multi) {
      if (!active[active.length - 1]) {
        setActive([icon])
        return
      }
      const last = { ...active[active.length - 1] }
      const isMainArtifact = last.path.includes('/artifacts/icon/')
      const isMainWeapon = last.path.includes('/weapons/icon_ascended/')

      if (isArtifact && !isMainArtifact && !isMainWeapon) {
        // Agregar artefacto (pueden ser varios) como badges
        if (!last.artifacts) last.artifacts = []
        last.artifacts.push(icon)
        setActive([...active.slice(0, active.length - 1), last])
        return
      } else if (isWeapon && !isMainArtifact && !isMainWeapon) {
        // Solo un arma, reemplaza si ya hay y aplica refinamiento
        last.weapon = { ...icon, refinement: selectedRefinement }
        setActive([...active.slice(0, active.length - 1), last])
        return
      }

      // Para cualquier otro caso (personajes, o si el principal es un artefacto y agregamos artefacto/arma)
      // se divide el slot usando 'others'
      if (!last.others) last.others = []
      if (last.others.length < 3) {
        last.others.push(icon)
        setActive([...active.slice(0, active.length - 1), last])
        return
      }
    }
    if (active.length < 8)
      setActive([...active, icon])
  }
  function pop() {
    const last = active[active.length - 1]
    if (last.others) {
      last.others.pop()
      if (last.others.length == 0)
        delete last.others
    } else
      active.pop()
    setActive([...active])
  }

  return <div>
    <Preview
      active={active}
      remove={(i: number) => setActive([...active.slice(0, i), ...active.slice(i + 1)])}
      background={background}
      portraitPadding={portraitPadding}
      names={names}
      showRefinementNumbers={showRefinementNumbers}
    />

    <label>
      Quick input: <input type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => {
        if (e.key == "Enter" && searchMatches.length > 0) {
          add(searchMatches[0], e.shiftKey, e.altKey)
          setSearch("")
          return
        }
        console.log(e)
        if (e.key == "Backspace" && e.shiftKey && search.length == 0 && active.length > 0) {
          pop()
        }
      }} />
    </label> (Enter to add, Shift+Enter to add to multi, Shift+Backspace on empty search bar to pop last addition)
    <div>
      {searchMatches.length > 0 && <CharSelector
        icons={searchMatches}
        onClick={add}
      />}
    </div>

    <h2>Characters</h2>
    <Tabs>
      {iconsChar.map(({ element, chars, travelerIcons }) => {
        return <TabItem key={element} value={element} label={element}>
          <CharSelector
            icons={chars}
            onClick={add}
          />
          {travelerIcons?.length > 0 && <CharSelector
            icons={travelerIcons}
            onClick={add}
          />}
        </TabItem>
      })}
    </Tabs>

    <h2>Elements</h2>
    <CharSelector icons={elements} onClick={add} />

    <h2>Artifacts</h2>
    <Tabs>
      {iconsArtifacts.map(({ level, icons }) => {
        return <TabItem key={level} value={level} label={level + "★"}>
          <CharSelector
            icons={icons}
            onClick={add}
          />
        </TabItem>
      })}
    </Tabs>

    <h2>Weapons</h2>
    
    {/* Controles de refinamiento junto a Weapons para mayor visibilidad */}
    <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#14161A', borderRadius: '8px', border: '1px solid #033261ff' }}>
      <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#a2acb6ff' }}>Weapon Refinement</h4>
      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
        Selected refinement for new weapons: <strong>R{selectedRefinement}</strong>
      </label>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
        {[1, 2, 3, 4, 5].map(level => (
          <button
            key={level}
            onClick={() => setSelectedRefinement(level)}
            style={{
              padding: '8px 12px',
              border: selectedRefinement === level ? '2px solid #007acc' : '1px solid #ccc',
              borderRadius: '6px',
              backgroundColor: selectedRefinement === level 
                ? (level === 5 ? '#ffd700' : '#007acc') 
                : '#f5f5f5',
              color: selectedRefinement === level 
                ? (level === 5 ? '#000' : '#fff') 
                : '#333',
              cursor: 'pointer',
              fontWeight: selectedRefinement === level ? 'bold' : 'normal',
              fontSize: '14px',
              minWidth: '40px',
              boxShadow: level === 5 && selectedRefinement === level 
                ? '0 0 8px rgba(255, 215, 0, 0.5)' 
                : 'none'
            }}
          >
            R{level}
          </button>
        ))}
      </div>
      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px' }}>
        <CheckboxInput set={setShowRefinementNumbers} value={showRefinementNumbers} />
        {' '}Show refinement numbers on weapons
      </label>
      <p style={{ fontSize: '12px', color: '#b5b0b0ff', margin: '0' }}>
         💡 Use <strong>Shift + click</strong> on weapon icons to apply the selected refinement level<br/>
         ⌨️ Quick shortcuts: <strong>Ctrl + 1-5</strong> to change refinement level
       </p>
    </div>
    
    <Tabs>
      {iconsWeapons.map(({ type, icons }) => {
        return <TabItem key={type} value={type} label={type}>
          <CharSelector
            icons={icons}
            onClick={add}
          />
        </TabItem>
      })}
    </Tabs>

    <h2>Misc</h2>
    <CharSelector icons={iconsMisc} onClick={add} />

    {custom.length > 0 && <>
      <h2>Custom</h2>
      <CharSelector icons={custom} onClick={add} onCtrlClick={icon => {
        if (!confirm(`Are you sure you want to delete ${icon.name}`))
          return
        setCustom(custom.filter(x => x != icon))
      }} />
    </>}

    <h2>Settings</h2>
    <label>
      Use background: <CheckboxInput set={setBackground} value={background} />
    </label> <br/>
    <label>
      Portrait padding: <CheckboxInput set={setPortraitPadding} value={portraitPadding} />
    </label> <br/>
  </div>
}