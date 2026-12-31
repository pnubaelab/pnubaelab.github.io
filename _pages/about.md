---
layout: about
title: About
permalink: /
subtitle:

# profile:
#   align: right
#   image: bae.jpg
#   image_circular: false # crops the image to make it circular
#   more_info: >
#     <p>Room 602</p>
#     <p>10th Engineering Building</p>
#     <p>Pusan National university</p>

selected_papers: true # includes a list of papers marked as "selected={true}"
social: true # includes social icons at the bottom of the page

announcements:
  enabled: true # includes a list of news items
  scrollable: true # adds a vertical scroll bar if there are more than 3 news items
  limit: 5 # leave blank to include all the news in the `_news` folder

latest_posts:
  enabled: false
  scrollable: false # adds a vertical scroll bar if there are more than 3 new posts items
  limit: 3 # leave blank to include all the blog posts
---

<style>
.hero-section {
  position: relative;
  margin: -24px 0 28px;
  aspect-ratio: 3 / 1; /* same as the film */
  overflow: hidden;
  background: url('{{ "/assets/img/baelab-film-poster.jpg" | relative_url | bust_file_cache }}') center / cover;
}

.hero-loop,
.hero-film {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-film {
  position: absolute;
  inset: 0;
  visibility: hidden;
}

/* The whole picture is the on/off switch. */
.hero-play {
  position: absolute;
  inset: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.hero-play:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -6px;
}

.hero-section.is-film .hero-film {
  visibility: visible;
}

.hero-colon {
  color: #ff0000;
  font-size: 1.6em;
  line-height: 0; /* keep the big dot from stretching the heading line */
  /* The font draws its period above the baseline; set it down on the line. */
  position: relative;
  top: 0.06em;
}

.section-container {
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 40px;
  margin: 60px 0;
}

.info-card {
  background: #fff;
  border-radius: 8px;
  padding: 40px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  border: 1px solid #e9ecef;
  transition: all 0.3s ease;
}

.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
}

.card-title {
  font-family: 'KorailJang', sans-serif;
  font-size: 1.8rem;
  font-weight: 800;
  color: #333 !important;
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card-content {
  font-family: 'Noto Serif', 'Noto Serif KR', 'Noto Serif JP', 'Noto Serif SC', serif;
  font-size: 1rem;
  line-height: 1.6;
  color: #444 !important;
}

.card-content p {
  color: #444 !important;
}


.highlight-box {
  padding: 20px;
  margin: 20px 0 40px 0;
  text-align: center;
}

/* Intro: headline, then a lead sentence a step above the body text */
.about-text { padding:0; margin-bottom:30px; }
.highlight-box.doc-intro { text-align:left; padding:0; margin:28px 0 36px 0; }
.highlight-box.doc-intro .doc-heading { font-family:'KorailJang', sans-serif; font-size:clamp(2.2rem, 5.6vw, 3.15rem); line-height:1.05; font-weight:800; margin:0 0 12px 0; letter-spacing:0; text-transform:none; text-wrap:balance; }
.highlight-box.doc-intro .doc-body { font-size:1.25rem; line-height:1.5; margin:0; }

/* Sections: stacked, set apart by space and type size alone */
.about-text .doc-section { margin:0 0 32px 0; }
.about-text .doc-section h2 { font-family:'KorailJang', sans-serif; font-size:1.6rem; line-height:1.2; margin:0 0 8px 0; }
.about-text .doc-section p { margin:0; line-height:1.65; color:color-mix(in srgb, var(--global-text-color) 62%, var(--global-bg-color)); }
.about-text .doc-section p.scope-text { font-size:1.12rem; line-height:1.7; text-wrap:pretty; }
.about-text .doc-section strong { color:var(--global-text-color); font-weight:600; }
.about-text .doc-section p.contact-note-line { margin-top:10px; color:var(--global-text-color); }

/* The logo strip around this text is 8px wider than the photo on phones. */
@media (max-width: 768px) {
  .about-text { padding:0 8px; }
}

.highlight-text {
  font-family: 'KorailJang', sans-serif;
  font-size: clamp(1.4rem, 4vw, 2.1rem);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0;
}

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 40px 0;
  place-items: center;
}

.tech-item {
  background: #fff;
  border: 1px solid #e9ecef;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  color: #333;
  font-family: 'KorailJang', sans-serif;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: -0.5px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 80px;
}

.tech-item:hover {
  background: #f8f9fa;
  transform: translateY(-3px);
}

/* Logo strip under hero */
.logo-strip {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 24px 36px;
  padding: 0 20px 24px 20px; /* remove top padding to close the gap */
  margin: 0 -20px 20px -20px; /* match hero-section width */
  background: transparent; /* make container transparent */
  border-top: none;
  border-bottom: none;
}

.logo-item img {
  height: 42px;
  max-width: 200px;
  width: auto;
  object-fit: contain;
}

.logo-item.smartchain {
  background: #ffffff; /* white background as requested */
  padding: 2px 6px; /* tighter padding */
  border-radius: 0; /* sharp corners */
  border: none;
}

/* make white logo text appear gray on white background */
.logo-item.smartchain img {
  filter: grayscale(100%) brightness(0.4);
}

/* reusable white box for specified logos */
.logo-item.boxed {
  background: #ffffff;
  padding: 2px 6px; /* tighter padding */
  border-radius: 0; /* sharp corners */
  border: none;
}

/* Theme-based grayscale toggle for specific logos (PNU, DS) */
.logo-item.pnu .only-dark,
.logo-item.ds .only-dark {
  filter: grayscale(0%) brightness(1);
}

@media (max-width: 768px) {
  .hero-section {
    margin: -20px 0 24px;
  }

  .section-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .info-card {
    padding: 30px;
  }
  
  .tech-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
  }

  .logo-strip {
    gap: 16px 20px;
    padding: 0 12px 16px 12px; /* remove top padding on mobile */
    margin: 0 -20px 16px -20px; /* match hero-section width on mobile */
  }

  .logo-item img {
    height: 32px;
    max-width: 160px;
  }
}
</style>

<div class="hero-section">
  <h1 class="sr-only">BAE LAB: Bigdata Analytics Engineering Lab, Pusan National University</h1>
  <video class="hero-loop" src="{{ '/assets/video/baelab-film-loop.mp4' | relative_url | bust_file_cache }}" autoplay muted loop playsinline aria-hidden="true" tabindex="-1"></video>
  <video class="hero-film" data-src="https://zomezome.com/baelab.mp4" muted playsinline preload="none" aria-label="BAE LAB research film"></video>
  <button type="button" class="hero-play" aria-label="BAE LAB research film (2 min 43 s)" aria-pressed="false"></button>
</div>

<script src="{{ '/assets/js/hero-film.js' | relative_url | bust_file_cache }}" defer></script>
<!-- Partner/affiliation logos -->
<div class="logo-strip">
  <div class="logo-item">
    <a href="https://www.pusan.ac.kr/eng/Main.do" target="_blank" rel="noopener">
    <img class="only-light" src="{{ '/assets/img/logo_pnub.png' | relative_url }}" alt="Pusan National University logo (light)">
    <img class="only-dark" src="{{ '/assets/img/logo_pnud.png' | relative_url }}" alt="Pusan National University logo (dark)">
    </a>
  </div>
  <div class="logo-item">
  <a href="https://ds.pusan.ac.kr/ds/index.do" target="_blank" rel="noopener">
    <img class="only-light" src="{{ '/assets/img/logo_dsb.png' | relative_url }}" alt="DS logo (light)">
    <img class="only-dark" src="{{ '/assets/img/logo_dsd.png' | relative_url }}" alt="DS logo (dark)">
    </a>
  </div>
  <div class="logo-item">
  <a href="https://scsc.pusan.ac.kr/scsc/index.do" target="_blank" rel="noopener">
      <img class="only-light" src="{{ '/assets/img/logo_scsc.png' | relative_url }}" alt="SCSC logo (light)">
      <img class="only-dark" src="{{ '/assets/img/logo_scsc1.png' | relative_url }}" alt="SCSC logo (dark)">
  </a>
  </div>
  <div class="logo-item">
  <a href="https://https://smartchain.kr/" target="_blank" rel="noopener">
    <img class="only-light" src="{{ '/assets/img/logo_smartchain.png' | relative_url }}" alt="Smart Chain logo(light)">
    <img class="only-dark" src="{{ '/assets/img/logo_smartchain1.png' | relative_url }}" alt="Smart Chain logo (dark)">
    </a>
  </div>

<div class="section-container about-text">
    <div class="highlight-box doc-intro">
      <h2 class="doc-heading">From Raw Signals to Operational Intelligence<span class="hero-colon">.</span></h2>
      <p class="doc-body">We turn the complexity of real-world industry into intelligent, resilient systems.</p>
    </div>
    <section class="doc-section">
      <h2>Research Scope</h2>
      <p class="scope-text">
        We study how <strong>ports</strong>, <strong>shipyards</strong>, <strong>factories</strong>,
        <strong>services</strong>, and <strong>defense</strong> really run.
        <strong>Deep learning</strong> and <strong>time-series modeling</strong> are at our core. We use them
        to forecast, explain, and optimize complex operations. Around that core, we bring together
        large-scale data engineering, <strong>generative AI</strong>, <strong>process mining</strong>, and
        <strong>simulation-guided RL/OR</strong>. With partners in academia and industry worldwide, we take our
        research <strong>into the field</strong>.
      </p>
    </section>

    <section class="doc-section">
      <h2>Contact & Location</h2>
      <div>
        <p><strong>Room 409, 10th Engineering Building, Pusan National University</strong></p>
        <p>
          2, Busandaehak-ro 63beon-gil, Geumjeong-gu, Busan 46241, Republic of Korea ·
          <a href="https://www.google.com/maps/search/?api=1&amp;query=Pusan+National+University+10th+Engineering+Building" target="_blank" rel="noopener" aria-label="Open the lab location in Google Maps" style="white-space:nowrap;">Map ↗</a>
        </p>
        <p>Email: <a href="mailto:hrbae@pusan.ac.kr">hrbae@pusan.ac.kr</a></p>
        <p class="contact-note-line">We welcome inquiries from prospective graduate students and research partners.</p>
      </div>
    </section>
</div>

</div>

{% include visitor_dashboard.liquid %}
