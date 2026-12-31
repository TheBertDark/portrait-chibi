---
title: DarkJake
sidebar_label: DarkJake
sidebar_position: 1001
hide_title: true
hide_table_of_contents: true
---

import '../src/css/homepage.css';

<div className="hero-section">
  <div className="hero-background">
    <div className="hero-gradient"></div>
    <div className="hero-grid-pattern"></div>
  </div>

  <div className="hero-content">
    <div className="hero-badge">✦ Theorycraft &amp; Gaming Tools</div>

    <div className="hero-avatar">
      <img src="/portrait-chibi/img/logo.webp" alt="DarkJake Avatar" className="avatar-image" />
      <div className="avatar-glow"></div>
    </div>

    <h1 className="hero-title">
      <span className="gradient-text">DarkJake</span>
      <span className="hero-subtitle">#6238</span>
    </h1>

    <div className="hero-description">
      Architect by profession, developer by passion. Building fast, visual tools and theorycraft experiences for the Genshin Impact community.
    </div>

    <div className="hero-buttons">
      <a href="/portrait-chibi/portraits" className="btn btn-primary"><span>✨</span><span>Open Portrait Studio</span></a>
      <a href="#tools" className="btn btn-secondary"><span>🛠️</span><span>Explore Tools</span></a>
      <a href="https://discord.gg/YENa4TDxhu" className="btn btn-secondary" target="_blank" rel="noreferrer"><span>💬</span><span>Join Discord</span></a>
    </div>
  </div>
</div>

<div className="content-section" id="tools">
  <div className="container">
    <h2 className="section-title">My Tools &amp; Projects</h2>
    <div className="tools-grid">
      <div className="tool-card tool-card--featured">
        <div className="tool-preview tool-preview--studio">
          <div className="tool-preview-mini-roster">
            <img src="/portrait-chibi/img/characters/icon/Jake.png" alt="Jake Chibi" className="tool-mini-char" />
            <img src="/portrait-chibi/img/weapons/icon_ascended/Staff_of_Homa.png" alt="Staff of Homa" className="tool-mini-badge tool-mini-weapon" />
            <img src="/portrait-chibi/img/artifacts/icon/Crimson_Witch_of_Flames.png" alt="Crimson Witch" className="tool-mini-badge tool-mini-art" />
          </div>
          <span className="tool-badge">You are here</span>
        </div>
        <div className="tool-card-body">
          <h3>Portrait Cards Studio</h3>
          <p className="tool-desc">
            Build clean Genshin Impact team cards with chibi portraits, weapons, R1–R5 refinements, artifacts, notes, and instant PNG export.
          </p>
          <a href="/portrait-chibi/portraits" className="tool-link tool-link--primary"><span>Launch Studio →</span></a>
        </div>
      </div>

      <div className="tool-card">
        <div className="tool-preview">
          <img src="/portrait-chibi/img/khaenri-samplecard.png" alt="Khaenri Online Preview" className="tool-preview-img" />
          <span className="tool-badge tool-badge--cyan">Web App</span>
        </div>
        <div className="tool-card-body">
          <h3>Khaenri Online</h3>
          <p className="tool-desc">
            Create character build cards, simulate stats and gear on characters you don&apos;t own yet, and generate full team showcase cards.
          </p>
          <a href="https://www.khaenri.online/" className="tool-link" target="_blank" rel="noreferrer"><span>Visit khaenri.online ↗</span></a>
        </div>
      </div>

      <div className="tool-card">
        <div className="tool-preview">
          <img src="/portrait-chibi/img/gcsimtogo.png" alt="gcsim to Multi-Opt Preview" className="tool-preview-img" />
          <span className="tool-badge tool-badge--cyan">Optimizer</span>
        </div>
        <div className="tool-card-body">
          <h3>gcsim to Multi-Opt</h3>
          <p className="tool-desc">
            Convert gcsim team simulations directly into Genshin Optimizer multi-optimization target configs in seconds.
          </p>
          <a href="https://thebertdark.github.io/gcsim-to-multiopt/" className="tool-link" target="_blank" rel="noreferrer"><span>Open Converter ↗</span></a>
        </div>
      </div>
    </div>

    <h2 className="section-title" id="about">About Me</h2>
    <div className="skills-grid">
      <div className="skill-card">
        <div className="skill-card-head">
          <div className="skill-icon">🏗️</div>
          <span className="skill-tag">Design</span>
        </div>
        <h3>Architecture</h3>
        <p className="skill-desc">Professional architect with a keen eye for spatial structure, balance, and clean design.</p>
      </div>

      <div className="skill-card">
        <div className="skill-card-head">
          <div className="skill-icon">💻</div>
          <span className="skill-tag">Engineering</span>
        </div>
        <h3>Development</h3>
        <p className="skill-desc">Full-stack developer focused on crafting smooth, interactive web applications.</p>
      </div>

      <div className="skill-card">
        <div className="skill-card-head">
          <div className="skill-icon">🤖</div>
          <span className="skill-tag">AI Workflows</span>
        </div>
        <h3>AI &amp; Machine Learning</h3>
        <p className="skill-desc">Exploring AI image generation workflows and modern machine learning tools.</p>
      </div>

      <div className="skill-card">
        <div className="skill-card-head">
          <div className="skill-icon">🎮</div>
          <span className="skill-tag">Theorycraft</span>
        </div>
        <h3>Gaming Tools</h3>
        <p className="skill-desc">Designing practical generators and utilities tailored for theorycrafters and players.</p>
      </div>
    </div>

    <div className="stats-section">
      <h2 className="section-title">GitHub Statistics</h2>
      <div className="stats-container">
        <img
          src="https://github-readme-stats.vercel.app/api?username=TheBertDark&count_private=true&show_icons=true&theme=tokyonight"
          alt="DarkJake's GitHub stats"
          className="github-stats"
        />
      </div>
    </div>

    <div className="contact-section">
      <h2 className="section-title">Get In Touch</h2>
      <div className="contact-grid">
        <div className="contact-card">
          <div className="contact-icon">💬</div>
          <h4>Discord</h4>
          <p className="contact-desc">Find me as <strong>DarkJake#6238</strong> or <strong>.darkjake</strong></p>
          <a href="https://discord.gg/YENa4TDxhu" className="contact-link" target="_blank" rel="noreferrer"><span>Join Server</span></a>
        </div>

        <div className="contact-card">
          <div className="contact-icon">📺</div>
          <h4>YouTube</h4>
          <p className="contact-desc">Subscribe for tutorials, showcases, and gaming content</p>
          <a href="https://www.youtube.com/channel/UCD3WTgiVRYHquaeXrojhyTg" className="contact-link" target="_blank" rel="noreferrer"><span>Subscribe</span></a>
        </div>

        <div className="contact-card">
          <div className="contact-icon">🎵</div>
          <h4>TikTok</h4>
          <p className="contact-desc">Follow for quick tips, edits, and entertainment</p>
          <a href="https://www.tiktok.com/@animadogi" className="contact-link" target="_blank" rel="noreferrer"><span>Follow</span></a>
        </div>

        <div className="contact-card">
          <div className="contact-icon">☕</div>
          <h4>Support</h4>
          <p className="contact-desc">Buy me a coffee to support ongoing updates</p>
          <a href="https://ko-fi.com/darkjake" className="contact-link contact-link--primary" target="_blank" rel="noreferrer"><span>Ko-fi</span></a>
        </div>
      </div>
    </div>

    <div className="fun-fact">
      <div className="fun-fact-content">
        <span className="fun-fact-icon">⚡</span>
        <p><strong>Fun fact:</strong> I have a lot of free time and get bored easily — that's why I program for fun and to challenge my mind!</p>
      </div>
    </div>
  </div>
</div>
