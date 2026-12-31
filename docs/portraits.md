---
title: Portrait Cards Studio
sidebar_label: Portrait Studio
hide_title: true
hide_table_of_contents: true
---

import PortraitGenerator from '@site/src/components/tools/PortraitGenerator'
import charIcons from '@site/src/data/character_icons.json'
import artiIcons from '@site/src/data/artifact_icons.json'
import weaponIcons from '@site/src/data/weapon_icons.json'

<div className="pg-page-header">
  <div>
    <h1 style={{ marginBottom: 0 }}>Portrait Cards Studio</h1>
    <p className="pg-page-subtitle">
      Build clean Genshin Impact team cards with chibi portraits, weapons, refinements, artifacts, and notes.
    </p>
  </div>
</div>

<div className="pg-guide-card">
  <div className="pg-guide-header">
    <h2 className="pg-guide-title">How to Use</h2>
    <span className="pg-guide-browser-tip">
      Chromium browsers recommended for best PNG quality
    </span>
  </div>
  <ul className="pg-guide-list">
    <li>
      <span className="pg-guide-bullet">▸</span>
      <span><strong>Add to team:</strong> Click any character below to add them (up to 8 slots).</span>
    </li>
    <li>
      <span className="pg-guide-bullet">▸</span>
      <span><strong>Weapons &amp; Artifacts:</strong> Select a slot and click a weapon or artifact (or <kbd className="pg-kbd">Shift</kbd>+<kbd className="pg-kbd">Click</kbd>). Multiple artifacts supported. <span className="new-feature">new</span></span>
    </li>
    <li>
      <span className="pg-guide-bullet">▸</span>
      <span><strong>Multi-icon split:</strong> Use <em>Split / Attach</em> mode or <kbd className="pg-kbd">Shift</kbd>+<kbd className="pg-kbd">Click</kbd> to combine up to 4 icons in one slot.</span>
    </li>
    <li>
      <span className="pg-guide-bullet">▸</span>
      <span><strong>Notes &amp; Refinements:</strong> Edit notes &amp; <kbd className="pg-kbd">R1</kbd>–<kbd className="pg-kbd">R5</kbd> in the Slot Inspector, or use <kbd className="pg-kbd">Alt</kbd>+<kbd className="pg-kbd">Click</kbd> / <kbd className="pg-kbd">Ctrl</kbd>+<kbd className="pg-kbd">1–5</kbd>.</span>
    </li>
    <li>
      <span className="pg-guide-bullet">▸</span>
      <span><strong>Inspect &amp; Reorder:</strong> Click any portrait in the preview to select, reorder, or remove it.</span>
    </li>
    <li>
      <span className="pg-guide-bullet">▸</span>
      <span><strong>Export:</strong> Use <strong>Copy PNG</strong> or <strong>Download PNG</strong> right in the preview toolbar.</span>
    </li>
  </ul>
</div>

<PortraitGenerator charIcons={charIcons} artiIcons={artiIcons} weaponIcons={weaponIcons} />

<div className="pg-support-bar">
  <div className="pg-support-brand">
    <img src="/portrait-chibi/img/logo.webp" alt="DarkJake" className="pg-support-avatar" />
    <div className="pg-support-copy">
      <span className="pg-support-eyebrow">✦ Creator • DarkJake</span>
      <h3 className="pg-support-title">Enjoying Portrait Cards Studio?</h3>
      <p className="pg-support-desc">
        Help keep new characters, weapons, and studio features updated — or hang out with the community.
      </p>
    </div>
  </div>
  <div className="pg-support-links">
    <a className="pg-support-link pg-support-link--kofi" href="https://ko-fi.com/darkjake" target="_blank" rel="noreferrer"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.5 4h-13C4.67 4 4 4.67 4 5.5v8.25C4 17.2 6.8 20 10.25 20h2.5c3.1 0 5.68-2.26 6.16-5.22A4.25 4.25 0 0 0 22 10.75C22 8.4 20.1 6.5 17.75 6.5H19V5.5c0-.83-.67-1.5-1.5-1.5h1zm-.75 8.5v-4h.25a2.25 2.25 0 0 1 0 4.5h-.25v-.5zM11.5 15.5l-2.6-2.45a1.95 1.95 0 0 1 2.6-2.9 1.95 1.95 0 0 1 2.6 2.9l-2.6 2.45z" /></svg><span>Support on Ko-fi</span></a>
    <a className="pg-support-link pg-support-link--youtube" href="https://www.youtube.com/channel/UCD3WTgiVRYHquaeXrojhyTg" target="_blank" rel="noreferrer"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" /></svg><span>YouTube</span></a>
    <a className="pg-support-link pg-support-link--tiktok" href="https://www.tiktok.com/@animadogi" target="_blank" rel="noreferrer"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.7h-3.1v13.1a2.6 2.6 0 1 1-1.9-2.5V9.4a5.7 5.7 0 1 0 5 5.7V8.5a7.9 7.9 0 0 0 4.6 1.5V6.9a4.8 4.8 0 0 1-.8-.2z" /></svg><span>TikTok</span></a>
    <a className="pg-support-link pg-support-link--discord" href="https://discord.gg/YENa4TDxhu" target="_blank" rel="noreferrer"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.2a18.3 18.3 0 0 0-5.6 0L8.6 3A19.8 19.8 0 0 0 3.7 4.4C.6 9.1-.2 13.7.2 18.2a19.9 19.9 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-.9l.5-.4a14 14 0 0 0 12 0l.5.4a12.8 12.8 0 0 1-2 .9l1.3 2.1a19.9 19.9 0 0 0 6-3c.5-5.2-.8-9.7-3.5-13.8zM8.1 15.4c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4zm7.8 0c-1.2 0-2.1-1.1-2.1-2.4s.9-2.4 2.1-2.4 2.2 1.1 2.1 2.4c0 1.3-.9 2.4-2.1 2.4z" /></svg><span>Discord</span></a>
  </div>
</div>
