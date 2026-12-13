(() => {
  const {
    getLang,
    escapeHTML,
    pick,
    loadPortfolioData,
    setupReveals,
    initSharedControls
  } = window.FolioCore;

  const COPY = {
    th: {
      backPortfolio: 'กลับหน้าหลัก',
      viewSites: 'ดูเว็บไซต์ที่ร่วมพัฒนา',
      allProjects: 'ดูโปรเจกต์ทั้งหมด',
      periodLabel: 'ช่วงเวลา',
      roleLabel: 'บทบาท / เป้าหมาย',
      orgLabel: 'สถานที่ / หน่วยงาน',
      statusLabel: 'สถานะ',
      highlightsKicker: '01 / HIGHLIGHTS',
      highlightsTitle: 'สิ่งที่ได้ลงมือทำ',
      highlightsSub: 'หน้าที่หลักระหว่างการฝึกงานกับหน่วยงานจริงภายในมหาวิทยาลัย',
      sitesKicker: '02 / LIVE WEBSITES',
      sitesTitle: 'เว็บไซต์ที่ได้ร่วมพัฒนา',
      sitesSub: 'เว็บไซต์จริงที่เปิดใช้งานอยู่ สามารถกดเข้าไปดูหน้าเว็บของหน่วยงานได้ครับ',
      visitSite: 'เข้าชมเว็บไซต์',
      roadmapKicker: '01 / PREPARATION ROADMAP',
      roadmapTitle: 'สิ่งที่เตรียมไว้สำหรับการฝึกงานช่วงนี้',
      roadmapSub: 'วางเป้าหมายสายงานและเครื่องมือหลักไว้ล่วงหน้า พร้อมอัปเดตผลงานจริงเมื่อเริ่มฝึกงาน',
      chaptersKicker: 'ALL INTERNSHIP CHAPTERS',
      chaptersTitle: 'เส้นทางการฝึกงานทั้งหมด',
      stepReady: 'เตรียมทักษะหลักแล้ว',
      stepWaiting: 'กำลังเปิดรับ / รอสถานที่ฝึกงาน',
      stepArchive: 'พร้อมอัปเดตจากหน้า Admin'
    },
    en: {
      backPortfolio: 'Back to Portfolio',
      viewSites: 'Explore Live Websites',
      allProjects: 'View All Projects',
      periodLabel: 'Period',
      roleLabel: 'Role / Target',
      orgLabel: 'Organization',
      statusLabel: 'Status',
      highlightsKicker: '01 / HIGHLIGHTS',
      highlightsTitle: 'What I Worked On',
      highlightsSub: 'Key responsibilities during the internship across web updates and IT support.',
      sitesKicker: '02 / LIVE WEBSITES',
      sitesTitle: 'Live Websites Contributed To',
      sitesSub: 'Published university sites worked on during this internship.',
      visitSite: 'Visit Website',
      roadmapKicker: '01 / PREPARATION ROADMAP',
      roadmapTitle: 'Planned Focus & Readiness',
      roadmapSub: 'Target roles and engineering skills prepared ahead of this internship period.',
      chaptersKicker: 'ALL INTERNSHIP CHAPTERS',
      chaptersTitle: 'Internship Timeline',
      stepReady: 'Core Stack Ready',
      stepWaiting: 'Awaiting Placement',
      stepArchive: 'Ready to Publish via Admin'
    }
  };

  let portfolio = null;

  function t(key) {
    const lang = getLang();
    return COPY[lang]?.[key] || COPY.en[key] || key;
  }

  function getChapterRoute(root, id) {
    if (id === 'year-2') return `${root}/internship/index.html`;
    if (id === 'year-3') return `${root}/internship/year-3/index.html`;
    if (id === 'year-4') return `${root}/internship/year-4/index.html`;
    return `${root}/internship/index.html?id=${encodeURIComponent(id)}`;
  }

  function renderChapterSwitcher(activeId) {
    const lang = getLang();
    const root = document.body.dataset.root || '..';

    return `
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-kicker">${escapeHTML(t('chaptersKicker'))}</span>
              <h2 class="section-title">${escapeHTML(t('chaptersTitle'))}</h2>
            </div>
          </div>
          <div class="chapters-grid">
            ${portfolio.internships
              .map((item) => {
                const isCurrent = item.id === activeId;
                const isDone = item.status === 'completed';
                return `
                  <a class="chapter-link-card ${isCurrent ? 'is-current' : ''}" href="${getChapterRoute(root, item.id)}">
                    <div class="journey-card-top">
                      <span class="journey-year">YEAR ${item.yearNumber}</span>
                      <span class="status-pill ${isDone ? 'is-done' : 'is-soon'}">${escapeHTML(pick(item.badge, lang))}</span>
                    </div>
                    <h3>${escapeHTML(pick(item.title, lang))}</h3>
                    <small>${escapeHTML(pick(item.organization, lang))}</small>
                  </a>
                `;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderWebsitesSection(chapter) {
    const lang = getLang();
    const sites = chapter.websites || [];
    if (!sites.length) return '';

    const orgLabel = pick(chapter.organization, lang) || 'INTERNSHIP';
    return `
      <section class="section section-muted" id="websites">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="section-kicker">${escapeHTML(t('sitesKicker'))}</span>
              <h2 class="section-title">${escapeHTML(t('sitesTitle'))}</h2>
              <p class="section-subtitle">${escapeHTML(t('sitesSub'))}</p>
            </div>
          </div>
          <div class="sites-grid">
            ${sites
              .map(
                (site) => `
              <article class="site-card">
                <div class="demo-frame style-${escapeHTML(site.style || 'sky')}">
                  <div class="demo-topbar">
                    <span class="demo-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                    <span class="demo-address">${escapeHTML(site.domain || site.url || '')}</span>
                  </div>
                  <div class="demo-canvas">
                    <div class="demo-canvas-head">
                      <span class="demo-icon-badge"><i class="${escapeHTML(site.icon || 'ri-global-line')}" aria-hidden="true"></i></span>
                      <span class="demo-subline">${escapeHTML(site.tagline || '')}</span>
                    </div>
                    <div class="demo-headline">${escapeHTML(site.headline || site.brand || pick(site.title, lang))}</div>
                    <i class="${escapeHTML(site.icon || 'ri-global-line')} demo-watermark" aria-hidden="true"></i>
                  </div>
                </div>
                <div class="site-card-body">
                  <span class="pillar-code">${escapeHTML(site.code || '01')} / ${escapeHTML(site.kicker || orgLabel)}</span>
                  <h3>${escapeHTML(pick(site.title, lang))}</h3>
                  <p>${escapeHTML(pick(site.description, lang))}</p>
                  ${
                    site.url
                      ? `<a class="btn btn-primary" href="${escapeHTML(site.url)}" target="_blank" rel="noopener noreferrer">
                          <i class="ri-external-link-line" aria-hidden="true"></i>
                          ${escapeHTML(t('visitSite'))}
                        </a>`
                      : ''
                  }
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderCompleted(chapter) {
    const lang = getLang();
    const root = document.body.dataset.root || '..';
    const highlights = chapter.highlights || [];
    const websites = chapter.websites || [];

    return `
      <section class="intern-hero">
        <div class="container">
          <div class="intern-hero-top">
            <span class="status-pill is-done">
              <span class="pulse-dot" aria-hidden="true"></span>
              ${escapeHTML(pick(chapter.badge, lang))}
            </span>
            <span class="chip">${escapeHTML(pick(chapter.termLabel, lang))}</span>
          </div>
          <h1>${escapeHTML(pick(chapter.title, lang))} · <em>${escapeHTML(pick(chapter.organization, lang))}</em></h1>
          <p class="intern-lead">${escapeHTML(pick(chapter.summary, lang))}</p>
          <div class="intern-actions">
            ${
              websites.length
                ? `<a class="btn btn-primary" href="#websites">
                    <i class="ri-global-line" aria-hidden="true"></i>
                    ${escapeHTML(t('viewSites'))}
                  </a>`
                : ''
            }
            <a class="btn btn-secondary" href="${root}/index.html#projects">
              <i class="ri-folder-3-line" aria-hidden="true"></i>
              ${escapeHTML(t('allProjects'))}
            </a>
          </div>
          <div class="intern-meta-grid">
            <div class="intern-meta-card"><small>${escapeHTML(t('periodLabel'))}</small><strong>${escapeHTML(pick(chapter.period, lang))}</strong></div>
            <div class="intern-meta-card"><small>${escapeHTML(t('roleLabel'))}</small><strong>${escapeHTML(pick(chapter.role, lang))}</strong></div>
            <div class="intern-meta-card"><small>${escapeHTML(t('orgLabel'))}</small><strong>${escapeHTML(pick(chapter.organization, lang))}</strong></div>
            <div class="intern-meta-card"><small>${escapeHTML(t('statusLabel'))}</small><strong>${escapeHTML(pick(chapter.badge, lang))}</strong></div>
          </div>
        </div>
      </section>

      ${
        highlights.length
          ? `<section class="section">
              <div class="container">
                <div class="section-header">
                  <div>
                    <span class="section-kicker">${escapeHTML(t('highlightsKicker'))}</span>
                    <h2 class="section-title">${escapeHTML(t('highlightsTitle'))}</h2>
                    <p class="section-subtitle">${escapeHTML(t('highlightsSub'))}</p>
                  </div>
                </div>
                <div class="pillars-grid">
                  ${highlights
                    .map(
                      (h) => `
                    <article class="pillar-card">
                      <span class="pillar-code">${escapeHTML(h.code || '')}</span>
                      <div class="pillar-icon"><i class="${escapeHTML(h.icon || 'ri-check-double-line')}" aria-hidden="true"></i></div>
                      <h3>${escapeHTML(pick(h.title, lang))}</h3>
                      <p>${escapeHTML(pick(h.desc, lang))}</p>
                    </article>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </section>`
          : ''
      }

      ${renderWebsitesSection(chapter)}

      ${renderChapterSwitcher(chapter.id)}
    `;
  }

  function renderComingSoon(chapter) {
    const lang = getLang();
    const root = document.body.dataset.root || '../..';
    const notes = chapter.roadmapNotes || [];

    return `
      <section class="intern-hero">
        <div class="container">
          <div class="coming-blueprint">
            <div class="coming-blueprint-grid">
              <div class="coming-year-badge">
                <small>INTERNSHIP</small>
                <strong>0${chapter.yearNumber}</strong>
              </div>
              <div>
                <div class="intern-hero-top">
                  <span class="status-pill is-soon">
                    <span class="pulse-dot" aria-hidden="true"></span>
                    ${escapeHTML(pick(chapter.badge, lang))}
                  </span>
                  <span class="chip">${escapeHTML(pick(chapter.termLabel, lang))}</span>
                </div>
                <h1>${escapeHTML(pick(chapter.title, lang))}</h1>
                <p class="intern-lead">${escapeHTML(pick(chapter.summary, lang))}</p>
                <div class="intern-actions">
                  <a class="btn btn-primary" href="${root}/internship/index.html">
                    <i class="ri-briefcase-4-line" aria-hidden="true"></i>
                    Year 2 Showcase
                  </a>
                  <a class="btn btn-secondary" href="${root}/index.html">
                    <i class="ri-arrow-left-line" aria-hidden="true"></i>
                    ${escapeHTML(t('backPortfolio'))}
                  </a>
                </div>
              </div>
            </div>
            <div class="coming-progress-track">
              <div class="coming-step"><i class="ri-checkbox-circle-line" aria-hidden="true"></i><span>${escapeHTML(t('stepReady'))}</span></div>
              <div class="coming-step is-active"><i class="ri-time-line" aria-hidden="true"></i><span>${escapeHTML(t('stepWaiting'))}</span></div>
              <div class="coming-step"><i class="ri-edit-box-line" aria-hidden="true"></i><span>${escapeHTML(t('stepArchive'))}</span></div>
            </div>
          </div>

          <div class="intern-meta-grid">
            <div class="intern-meta-card"><small>${escapeHTML(t('periodLabel'))}</small><strong>${escapeHTML(pick(chapter.period, lang))}</strong></div>
            <div class="intern-meta-card"><small>${escapeHTML(t('roleLabel'))}</small><strong>${escapeHTML(pick(chapter.role, lang))}</strong></div>
            <div class="intern-meta-card"><small>${escapeHTML(t('orgLabel'))}</small><strong>${escapeHTML(pick(chapter.organization, lang))}</strong></div>
            <div class="intern-meta-card"><small>${escapeHTML(t('statusLabel'))}</small><strong>${escapeHTML(pick(chapter.badge, lang))}</strong></div>
          </div>
        </div>
      </section>

      ${
        notes.length
          ? `<section class="section section-muted">
              <div class="container">
                <div class="section-header">
                  <div>
                    <span class="section-kicker">${escapeHTML(t('roadmapKicker'))}</span>
                    <h2 class="section-title">${escapeHTML(t('roadmapTitle'))}</h2>
                    <p class="section-subtitle">${escapeHTML(t('roadmapSub'))}</p>
                  </div>
                </div>
                <div class="pillars-grid">
                  ${notes
                    .map(
                      (note) => `
                    <article class="pillar-card">
                      <span class="pillar-code">${escapeHTML(note.code || '')}</span>
                      <div class="pillar-icon"><i class="${escapeHTML(note.icon || 'ri-compass-3-line')}" aria-hidden="true"></i></div>
                      <h3>${escapeHTML(pick(note.title, lang))}</h3>
                      <p>${escapeHTML(pick(note.desc, lang))}</p>
                    </article>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </section>`
          : ''
      }

      ${renderWebsitesSection(chapter)}

      ${renderChapterSwitcher(chapter.id)}
    `;
  }

  function renderPage() {
    const queryId = new URLSearchParams(window.location.search).get('id');
    const chapterId = queryId || document.body.dataset.internship || 'year-2';
    const chapter = portfolio.internships.find((i) => i.id === chapterId) || portfolio.internships[0];
    document.getElementById('backNavLabel').textContent = t('backPortfolio');

    const rootEl = document.getElementById('internshipMain');
    rootEl.innerHTML = chapter.status === 'completed' ? renderCompleted(chapter) : renderComingSoon(chapter);
    setupReveals(rootEl);
  }

  async function init() {
    initSharedControls(() => renderPage());
    window.FolioVisitor?.init();
    try {
      portfolio = await loadPortfolioData();
      renderPage();
    } catch (err) {
      document.getElementById('internshipMain').innerHTML =
        `<div class="container section"><p role="alert">${escapeHTML(err.message)}</p></div>`;
    }
  }

  init();
})();
