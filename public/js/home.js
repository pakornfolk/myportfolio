(() => {
  const {
    getLang,
    escapeHTML,
    pick,
    resolveAssetUrl,
    loadPortfolioData,
    showToast,
    setupReveals,
    setupSpotlightCards,
    initSharedControls
  } = window.FolioCore;

  const DEFAULT_CONTACT_ORDER = ['line', 'email', 'github', 'instagram', 'tiktok', 'phone'];

  function formatTelHref(phone) {
    const raw = String(phone || '').trim();
    if (!raw) return '#';
    const hasPlus = raw.startsWith('+');
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '#';
    if (!hasPlus && digits.startsWith('0') && (digits.length === 9 || digits.length === 10)) {
      return `tel:+66${digits.slice(1)}`;
    }
    return `tel:${hasPlus ? '+' : ''}${digits}`;
  }

  function normalizeContactOrder(order) {
    const list = Array.isArray(order) ? order : [];
    const unique = [];
    list.forEach((key) => {
      if (DEFAULT_CONTACT_ORDER.includes(key) && !unique.includes(key)) {
        unique.push(key);
      }
    });
    DEFAULT_CONTACT_ORDER.forEach((key) => {
      if (!unique.includes(key)) unique.push(key);
    });
    return unique;
  }

  const UI_COPY = {
    th: {
      navWork: 'ผลงาน',
      navAbout: 'เกี่ยวกับ',
      navSkills: 'ทักษะ',
      navJourney: 'การฝึกงาน',
      navContact: 'ติดต่อ',
      viewWork: 'ดูผลงาน',
      chatLine: 'พูดคุยผ่าน LINE',
      statProjects: 'โปรเจกต์ทั้งหมด',
      statLive: 'เว็บที่เปิดใช้งานจริง',
      statYear: 'คณะ ICT ม.มหิดล',
      workKicker: '01 / SELECTED WORK',
      workTitle: 'ผลงานที่ลงมือทำ',
      workSubtitle: 'รวมงานเว็บไซต์จริง งานฝึกงาน และโปรเจกต์มหาวิทยาลัย กดดูรายละเอียดหรือเปิดเดโม่แต่ละชิ้นได้ครับ',
      filterAll: 'ทั้งหมด',
      filterSpotlight: 'แนะนำ',
      filterPersonal: 'ส่วนตัว / งานจริง',
      filterCompetition: 'การแข่งขัน',
      filterUniversity: 'มหาวิทยาลัย',
      filterInternship: 'ฝึกงาน',
      showingOf: 'แสดง {shown} จาก {total} โปรเจกต์',
      showingFeaturedOf: 'แสดงผลงานแนะนำ {shown} ชิ้น จากทั้งหมด {total} โปรเจกต์',
      showingAllDone: 'แสดงครบทั้ง {total} โปรเจกต์แล้ว',
      loadMore: 'ดูเพิ่มเติม (+{count})',
      viewAllCount: 'ดูผลงานทั้งหมด ({total})',
      collapseBtn: 'ย่อกลับ',
      detailsBtn: 'รายละเอียด',
      liveDemo: 'เปิดเว็บจริง',
      slidesDeck: 'สไลด์นำเสนอ',
      certificateBtn: 'เกียรติบัตร',
      docSummary: 'เอกสารสรุป',
      certificateSectionTitle: 'วุฒิบัตร / เกียรติบัตรการเข้าร่วม',
      openFullImage: 'เปิดภาพขนาดเต็ม',
      sourceCode: 'GitHub',
      figmaProto: 'Figma',
      pdfReport: 'รายงาน PDF',
      featuresTitle: 'ขอบเขตงานและสิ่งที่ทำ',
      learningsTitle: 'สิ่งที่ได้เรียนรู้',
      aboutKicker: '02 / ABOUT & EDUCATION',
      eduLabel: 'การศึกษา',
      skillsKicker: '03 / TECH STACK',
      skillsTitle: 'เครื่องมือและเทคโนโลยีที่ใช้',
      skillsSubtitle: 'เทคโนโลยีที่ได้ใช้จริงทั้งจากงานลูกค้า การฝึกงาน และโปรเจกต์ในรายวิชา',
      journeyKicker: '04 / INTERNSHIP JOURNEY',
      journeyTitle: 'เส้นทางการฝึกงาน',
      journeySubtitle: 'บันทึกประสบการณ์ฝึกงานที่ผ่านมา และพื้นที่เตรียมไว้สำหรับปี 3 และปี 4',
      viewInternship: 'ดูรายละเอียดฝึกงาน',
      viewRoadmap: 'ดูหน้าเตรียมความพร้อม',
      internSitesCount: '{count} เว็บไซต์จริง',
      internSitesCountSingular: '1 เว็บไซต์จริง',
      contactKicker: '05 / CONTACT',
      contactTitle: 'พูดคุยหรือติดต่อร่วมงาน',
      contactDesc: 'หากสนใจดูโปรเจกต์เพิ่มเติมหรือสอบถามเรื่องฝึกงานและงานพัฒนาเว็บ สามารถทักมาได้ทุกช่องทางครับ',
      copyEmail: 'คัดลอกอีเมลแล้ว',
      backTop: 'กลับขึ้นด้านบน',
      adminLink: 'จัดการข้อมูล (Admin)',
      gitfor: 'Github สำหรับเว็บไซต์นี้',
      viewingNow: 'กำลังดู {count} คน',
      totalVisits: 'เข้าชม {count} ครั้ง'
    },
    en: {
      navWork: 'Projects',
      navAbout: 'About',
      navSkills: 'Skills',
      navJourney: 'Internships',
      navContact: 'Contact',
      viewWork: 'Explore Projects',
      chatLine: 'Chat on LINE',
      statProjects: 'Total Projects',
      statLive: 'Live Production Sites',
      statYear: 'ICT Mahidol University',
      workKicker: '01 / SELECTED WORK',
      workTitle: 'Projects & Live Demos',
      workSubtitle: 'A collection of live client sites, internship portals, and university projects. Open any card for details or live links.',
      filterAll: 'All',
      filterSpotlight: 'Featured',
      filterPersonal: 'Personal / Live',
      filterCompetition: 'Competitions',
      filterUniversity: 'University',
      filterInternship: 'Internship',
      showingOf: 'Showing {shown} of {total} projects',
      showingFeaturedOf: 'Showing {shown} featured out of {total} total projects',
      showingAllDone: 'Showing all {total} projects',
      loadMore: 'Load more (+{count})',
      viewAllCount: 'View all projects ({total})',
      collapseBtn: 'Show less',
      detailsBtn: 'Details',
      liveDemo: 'Live Demo',
      slidesDeck: 'Pitch Slides',
      certificateBtn: 'Certificate',
      docSummary: 'Full Doc',
      certificateSectionTitle: 'Certificate & Recognition',
      openFullImage: 'Open full size',
      sourceCode: 'GitHub',
      figmaProto: 'Figma',
      pdfReport: 'PDF Report',
      featuresTitle: 'What Was Built',
      learningsTitle: 'Key Takeaways',
      aboutKicker: '02 / ABOUT & EDUCATION',
      eduLabel: 'Education',
      skillsKicker: '03 / TECH STACK',
      skillsTitle: 'Tools & Technologies',
      skillsSubtitle: 'Technologies used across live websites, internship tasks, and university coursework.',
      journeyKicker: '04 / INTERNSHIP JOURNEY',
      journeyTitle: 'Internship Roadmap',
      journeySubtitle: 'Completed experience alongside dedicated Coming Soon spaces for Year 3 and Year 4.',
      viewInternship: 'View Internship Page',
      viewRoadmap: 'View Roadmap',
      internSitesCount: '{count} live sites',
      internSitesCountSingular: '1 live site',
      contactKicker: '05 / CONTACT',
      contactTitle: 'Let us connect',
      contactDesc: 'Feel free to reach out about internships, full-stack web projects, or collaboration opportunities.',
      copyEmail: 'Email copied to clipboard',
      backTop: 'Back to top',
      adminLink: 'Manage (Admin)',
      gitfor: 'Github for this website',
      viewingNow: '{count} viewing now',
      totalVisitsSingular: '{count} visit',
      totalVisits: '{count} visits'
    }
  };

  let state = {
    portfolio: null,
    filter: 'spotlight',
    pageSize: 4,
    visibleLimit: 4,
    visitor: {
      ready: false,
      viewingNow: 0,
      targetTotal: 0,
      displayedTotal: 0,
      animatedOnce: false,
      rafId: 0
    }
  };

  function t(key) {
    const lang = getLang();
    return UI_COPY[lang]?.[key] || UI_COPY.en[key] || key;
  }

  function formatCopy(key, vars = {}) {
    return Object.entries(vars).reduce(
      (str, [k, v]) => str.replace(`{${k}}`, String(v)),
      t(key)
    );
  }

  function applyStaticCopy() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (key) el.textContent = t(key);
    });
  }

  function renderHeroAndAbout() {
    const lang = getLang();
    const { profile, projects } = state.portfolio;

    document.getElementById('heroBadge').textContent = pick(profile.badge, lang);
    document.getElementById('heroGreeting').textContent = pick(profile.heroGreeting, lang);
    document.getElementById('heroName').textContent = pick(profile.heroName, lang);
    document.getElementById('heroDesc').textContent = pick(profile.heroDesc, lang);

    const avatar = document.getElementById('heroAvatar');
    if (avatar) {
      avatar.src = resolveAssetUrl(profile.avatar || 'assets/images/profile.jpg');
    }

    const contacts = profile.contacts || {};
    const lineBtn = document.getElementById('heroLineBtn');
    if (lineBtn && contacts.lineUrl) {
      lineBtn.href = contacts.lineUrl;
    }
    const heroGh = document.getElementById('heroGithubBtn');
    const heroMail = document.getElementById('heroEmailBtn');
    const heroIg = document.getElementById('heroInstagramBtn');
    const portraitName = document.getElementById('portraitName');
    if (heroGh && contacts.githubUrl) heroGh.href = contacts.githubUrl;
    if (heroMail && contacts.email) heroMail.href = `mailto:${contacts.email}`;
    if (heroIg && contacts.instagramUrl) heroIg.href = contacts.instagramUrl;
    if (portraitName) portraitName.textContent = (pick(profile.fullName, 'en') || 'PAKORNKIAT VONMA').toUpperCase();

    const highlightsEl = document.getElementById('heroHighlights');
    highlightsEl.innerHTML = (profile.heroHighlights || [])
      .map((item) => `<span><i class="ri-terminal-line" aria-hidden="true"></i>${escapeHTML(item)}</span>`)
      .join('');

    const liveCount = projects.filter((p) => Boolean(p.links?.live)).length;
    document.getElementById('statProjectsVal').textContent = String(projects.length);
    document.getElementById('statLiveVal').textContent = `${liveCount}+`;
    document.getElementById('statYearVal').textContent = lang === 'th' ? 'ปี 3' : 'Year 3';

    document.getElementById('aboutTitle').textContent = pick(profile.aboutTitle, lang);
    document.getElementById('aboutP1').textContent = pick(profile.aboutP1, lang);
    document.getElementById('aboutP2').textContent = pick(profile.aboutP2, lang);
    document.getElementById('aboutTags').innerHTML = (profile.aboutTags || [])
      .map((tag) => `<span class="chip">${escapeHTML(tag)}</span>`)
      .join('');

    const edu = profile.education || {};
    document.getElementById('eduPeriod').textContent = pick(edu.period, lang);
    document.getElementById('eduSchool').textContent = pick(edu.school, lang);
    document.getElementById('eduFaculty').textContent = pick(edu.faculty, lang);
    document.getElementById('eduDesc').textContent = pick(edu.desc, lang);

    const contactLineBtn = document.getElementById('contactLineBtn');
    if (contactLineBtn && contacts.lineUrl) contactLineBtn.href = contacts.lineUrl;

    const lineTile = document.getElementById('contactLineTile');
    const lineVal = document.getElementById('contactLineVal');
    if (lineTile) {
      if ('lineUrl' in contacts) lineTile.hidden = !contacts.lineUrl;
      if (contacts.lineUrl) lineTile.href = contacts.lineUrl;
    }
    if (lineVal) {
      lineVal.textContent = contacts.lineId ? `ID: ${contacts.lineId}` : 'LINE';
    }

    const emailTile = document.getElementById('contactEmailTile');
    const emailVal = document.getElementById('contactEmailVal');
    if (emailTile && 'email' in contacts) {
      emailTile.hidden = !contacts.email;
    }
    if (emailVal) emailVal.textContent = contacts.email || '';

    const ghTile = document.getElementById('contactGithubTile');
    const ghVal = document.getElementById('contactGithubVal');
    if (ghTile) {
      if ('githubUrl' in contacts) ghTile.hidden = !contacts.githubUrl;
      if (contacts.githubUrl) ghTile.href = contacts.githubUrl;
    }
    if (ghVal && contacts.githubUrl) {
      ghVal.textContent = contacts.githubUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    }

    const igTile = document.getElementById('contactInstagramTile');
    const igVal = document.getElementById('contactInstagramVal');
    if (igTile) {
      if ('instagramUrl' in contacts) igTile.hidden = !contacts.instagramUrl;
      if (contacts.instagramUrl) igTile.href = contacts.instagramUrl;
    }
    if (igVal && contacts.instagramUrl) {
      const handle = contacts.instagramUrl.replace(/\/$/, '').split('/').pop();
      igVal.textContent = handle ? `@${handle}` : contacts.instagramUrl;
    }

    const tiktokTile = document.getElementById('contactTiktokTile');
    const tiktokVal = document.getElementById('contactTiktokVal');
    if (tiktokTile && 'tiktokUrl' in contacts) {
      tiktokTile.hidden = !contacts.tiktokUrl;
      if (contacts.tiktokUrl) {
        tiktokTile.href = contacts.tiktokUrl;
        if (tiktokVal) {
          const fallbackHandle = contacts.tiktokUrl.split('?')[0].replace(/\/$/, '').split('/').pop();
          tiktokVal.textContent = contacts.tiktokLabel || fallbackHandle || contacts.tiktokUrl;
        }
      }
    }

    const telTile = document.getElementById('contactTelTile');
    const telVal = document.getElementById('contactTelVal');
    if (telTile && 'phone' in contacts) {
      telTile.hidden = !contacts.phone;
      if (contacts.phone) {
        telTile.href = formatTelHref(contacts.phone);
        if (telVal) telVal.textContent = contacts.phone;
      }
    }

    const channelsBox = document.querySelector('.contact-channels');
    if (channelsBox) {
      const tileMap = {
        line: lineTile,
        email: emailTile,
        github: ghTile,
        instagram: igTile,
        tiktok: tiktokTile,
        phone: telTile
      };
      normalizeContactOrder(contacts.order).forEach((key) => {
        if (tileMap[key]) channelsBox.appendChild(tileMap[key]);
      });
    }
  }

  function renderFilters() {
    const projects = state.portfolio.projects;
    const filters = [
      { id: 'spotlight', label: t('filterSpotlight'), count: projects.filter((p) => p.isSpotlight).length },
      { id: 'all', label: t('filterAll'), count: projects.length },
      { id: 'personal', label: t('filterPersonal'), count: projects.filter((p) => p.groupType === 'personal').length },
      { id: 'competition', label: t('filterCompetition'), count: projects.filter((p) => p.groupType === 'competition').length },
      { id: 'internship', label: t('filterInternship'), count: projects.filter((p) => p.groupType === 'internship').length },
      { id: 'university', label: t('filterUniversity'), count: projects.filter((p) => p.groupType === 'university').length }
    ];

    const bar = document.getElementById('filterBar');
    bar.innerHTML = filters
      .map(
        (f) => `
        <button type="button" class="filter-btn ${state.filter === f.id ? 'active' : ''}" data-filter="${f.id}" aria-pressed="${state.filter === f.id}">
          ${escapeHTML(f.label)}
          <span>${String(f.count).padStart(2, '0')}</span>
        </button>`
      )
      .join('');

    bar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter;
        state.visibleLimit = state.pageSize;
        renderFilters();
        renderProjects();
      });
    });
  }

  function buildDemoPreview(project) {
    const type = project.previewType || 'browser';
    const style = project.previewStyle || 'sky';
    const icon = project.icon || 'ri-window-line';
    const headline = project.previewHeadline || pick(project.title, getLang());
    const subline = project.previewSubline || (project.tech || []).slice(0, 3).join(' · ');
    const address = project.addressUrl || project.kind || 'project-demo';

    const typeBadges = {
      browser: 'WEB',
      mobile: 'APP',
      api: 'API / QA',
      iot: 'IOT',
      competition: 'COMPETITION'
    };

    const certUrl = project.links?.certificate ? resolveAssetUrl(project.links.certificate) : '';
    const extraMarkup =
      type === 'mobile'
        ? `<div class="demo-phone-shell" aria-hidden="true"><span></span><span></span><span></span><span></span></div>`
        : type === 'competition'
        ? `${certUrl ? `<div class="demo-cert-frame" aria-hidden="true"><img src="${escapeHTML(certUrl)}" alt="" loading="lazy" /></div>` : ''}
           <div class="demo-mini-bars">${(project.tech || [])
             .slice(0, 3)
             .map((tech) => `<span>${escapeHTML(tech)}</span>`)
             .join('')}</div>`
        : type === 'api' || type === 'iot'
        ? `<div class="demo-mini-bars">${(project.tech || [])
            .slice(0, 3)
            .map((tech) => `<span>${escapeHTML(tech)}</span>`)
            .join('')}</div>`
        : '';

    return `
      <div class="demo-frame type-${escapeHTML(type)} style-${escapeHTML(style)}">
        <div class="demo-topbar">
          <span class="demo-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="demo-address">${escapeHTML(address)}</span>
          <span class="demo-type-tag">${typeBadges[type] || 'DEMO'}</span>
        </div>
        <div class="demo-canvas">
          <div class="demo-canvas-head">
            <span class="demo-icon-badge"><i class="${escapeHTML(icon)}" aria-hidden="true"></i></span>
            <span class="demo-subline">${escapeHTML(subline)}</span>
          </div>
          <div class="demo-headline">${escapeHTML(headline)}</div>
          ${extraMarkup}
          <i class="${escapeHTML(icon)} demo-watermark" aria-hidden="true"></i>
        </div>
      </div>
    `;
  }

  function renderProjectsPagination(visibleCount, filteredTotal, allTotal) {
    const box = document.getElementById('projectsPagination');
    if (!box) return;

    const remaining = Math.max(0, filteredTotal - visibleCount);

    if (remaining > 0) {
      const nextStep = Math.min(state.pageSize, remaining);
      const pct = Math.round((visibleCount / filteredTotal) * 100);
      box.innerHTML = `
        <div class="pagination-meta">
          <span>${escapeHTML(formatCopy('showingOf', { shown: visibleCount, total: filteredTotal }))}</span>
          <div class="pagination-progress" aria-hidden="true">
            <span class="pagination-progress-fill" style="width:${pct}%"></span>
          </div>
        </div>
        <div class="pagination-actions">
          <button type="button" class="btn btn-primary" id="loadMoreProjectsBtn">
            <i class="ri-add-circle-line" aria-hidden="true"></i>
            ${escapeHTML(formatCopy('loadMore', { count: nextStep }))}
          </button>
          ${
            remaining > state.pageSize
              ? `<button type="button" class="btn btn-secondary" id="viewAllFilteredBtn">
                  <i class="ri-layout-grid-line" aria-hidden="true"></i>
                  ${escapeHTML(formatCopy('viewAllCount', { total: filteredTotal }))}
                </button>`
              : ''
          }
          ${
            visibleCount > state.pageSize
              ? `<button type="button" class="btn btn-ghost" id="collapseProjectsBtn">
                  <i class="ri-arrow-up-s-line" aria-hidden="true"></i>
                  ${escapeHTML(t('collapseBtn'))}
                </button>`
              : ''
          }
        </div>
      `;

      document.getElementById('loadMoreProjectsBtn')?.addEventListener('click', () => {
        state.visibleLimit += state.pageSize;
        renderProjects();
      });
      document.getElementById('viewAllFilteredBtn')?.addEventListener('click', () => {
        state.visibleLimit = filteredTotal;
        renderProjects();
      });
      document.getElementById('collapseProjectsBtn')?.addEventListener('click', () => {
        state.visibleLimit = state.pageSize;
        renderProjects();
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    if (state.filter === 'spotlight' && allTotal > filteredTotal) {
      const pct = Math.round((filteredTotal / allTotal) * 100);
      box.innerHTML = `
        <div class="pagination-meta">
          <span>${escapeHTML(formatCopy('showingFeaturedOf', { shown: filteredTotal, total: allTotal }))}</span>
          <div class="pagination-progress" aria-hidden="true">
            <span class="pagination-progress-fill" style="width:${pct}%"></span>
          </div>
        </div>
        <div class="pagination-actions">
          <button type="button" class="btn btn-secondary" id="switchAllProjectsBtn">
            <i class="ri-apps-2-line" aria-hidden="true"></i>
            ${escapeHTML(formatCopy('viewAllCount', { total: allTotal }))}
          </button>
        </div>
      `;
      document.getElementById('switchAllProjectsBtn')?.addEventListener('click', () => {
        state.filter = 'all';
        state.visibleLimit = allTotal;
        renderFilters();
        renderProjects();
      });
      return;
    }

    if (filteredTotal > state.pageSize) {
      box.innerHTML = `
        <div class="pagination-meta">
          <span>${escapeHTML(formatCopy('showingAllDone', { total: filteredTotal }))}</span>
          <div class="pagination-progress" aria-hidden="true">
            <span class="pagination-progress-fill" style="width:100%"></span>
          </div>
        </div>
        <div class="pagination-actions">
          <button type="button" class="btn btn-ghost" id="collapseProjectsBtn">
            <i class="ri-arrow-up-s-line" aria-hidden="true"></i>
            ${escapeHTML(t('collapseBtn'))}
          </button>
        </div>
      `;
      document.getElementById('collapseProjectsBtn')?.addEventListener('click', () => {
        state.visibleLimit = state.pageSize;
        renderProjects();
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    box.innerHTML = '';
  }

  function renderProjects() {
    const lang = getLang();
    const all = state.portfolio.projects;
    const filtered = all
      .filter((p) => {
        if (state.filter === 'all') return true;
        if (state.filter === 'spotlight') return Boolean(p.isSpotlight);
        return p.groupType === state.filter;
      })
      .sort((a, b) => {
        if (state.filter !== 'spotlight') {
          const spotDiff = Number(Boolean(b.isSpotlight)) - Number(Boolean(a.isSpotlight));
          if (spotDiff !== 0) return spotDiff;
        }
        return Number(a.sortOrder || 0) - Number(b.sortOrder || 0);
      });

    const visible = filtered.slice(0, state.visibleLimit);
    document.getElementById('projectCounter').textContent = `${String(visible.length).padStart(2, '0')} / ${String(filtered.length).padStart(2, '0')}`;

    const grid = document.getElementById('projectsGrid');
    grid.innerHTML = visible
      .map((p, idx) => {
        const links = p.links || {};
        const primaryAction = links.live
          ? `<a class="card-action-btn is-primary" href="${escapeHTML(resolveAssetUrl(links.live))}" target="_blank" rel="noopener noreferrer"><i class="ri-external-link-line" aria-hidden="true"></i>${escapeHTML(t('liveDemo'))}</a>`
          : links.slides
          ? `<a class="card-action-btn is-primary" href="${escapeHTML(resolveAssetUrl(links.slides))}" target="_blank" rel="noopener noreferrer"><i class="ri-slideshow-3-line" aria-hidden="true"></i>${escapeHTML(t('slidesDeck'))}</a>`
          : links.figma
          ? `<a class="card-action-btn is-primary" href="${escapeHTML(resolveAssetUrl(links.figma))}" target="_blank" rel="noopener noreferrer"><i class="ri-palette-line" aria-hidden="true"></i>${escapeHTML(t('figmaProto'))}</a>`
          : links.report
          ? `<a class="card-action-btn is-primary" href="${escapeHTML(resolveAssetUrl(links.report))}" target="_blank" rel="noopener noreferrer"><i class="ri-file-pdf-2-line" aria-hidden="true"></i>${escapeHTML(t('pdfReport'))}</a>`
          : '';

        const certAction = links.certificate
          ? `<a class="card-action-btn" href="${escapeHTML(resolveAssetUrl(links.certificate))}" target="_blank" rel="noopener noreferrer"><i class="ri-award-line" aria-hidden="true"></i>${escapeHTML(t('certificateBtn'))}</a>`
          : '';

        const githubAction = links.github
          ? `<a class="card-action-btn" href="${escapeHTML(links.github)}" target="_blank" rel="noopener noreferrer"><i class="ri-github-fill" aria-hidden="true"></i>${escapeHTML(t('sourceCode'))}</a>`
          : '';

        return `
          <article class="spotlight-card card-enter" style="--delay:${Math.min(idx * 40, 200)}ms">
            ${buildDemoPreview(p)}
            <div class="project-body">
              <div class="project-meta-row">
                <span>${escapeHTML(pick(p.category, lang))}</span>
                ${p.isSpotlight ? `<span class="spotlight-badge"><i class="ri-star-fill" aria-hidden="true"></i>Featured</span>` : ''}
              </div>
              <h3 class="project-title">${escapeHTML(pick(p.title, lang))}</h3>
              <p class="project-desc">${escapeHTML(pick(p.desc, lang))}</p>
              <div class="chips">
                ${(p.tech || []).map((item) => `<span class="chip">${escapeHTML(item)}</span>`).join('')}
              </div>
              <div class="project-actions">
                <button type="button" class="card-action-btn" data-open-project="${escapeHTML(p.id)}">
                  <i class="ri-eye-line" aria-hidden="true"></i>
                  ${escapeHTML(t('detailsBtn'))}
                </button>
                <div class="project-link-group">
                  ${primaryAction}
                  ${certAction}
                  ${githubAction}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openProject));
    });
    setupSpotlightCards(grid);
    renderProjectsPagination(visible.length, filtered.length, all.length);
  }

  function formatBulletItem(text) {
    const raw = String(text ?? '');
    const colonIdx = raw.indexOf(':');
    if (colonIdx > 0 && colonIdx <= 40 && !raw.slice(0, colonIdx).includes('http')) {
      const prefix = escapeHTML(raw.slice(0, colonIdx + 1));
      const rest = escapeHTML(raw.slice(colonIdx + 1));
      return `<strong>${prefix}</strong>${rest}`;
    }
    return escapeHTML(raw);
  }

  function openProjectModal(projectId) {
    const lang = getLang();
    const project = state.portfolio.projects.find((p) => p.id === projectId);
    if (!project) return;

    window.FolioVisitor?.trackProjectView(projectId);

    const links = project.links || {};
    const features = pick(project.features, lang);
    const learnings = pick(project.learnings, lang);

    const linkButtons = [
      ['live', 'liveDemo', 'ri-external-link-line', 'btn-primary'],
      ['slides', 'slidesDeck', 'ri-slideshow-3-line', links.live ? 'btn-secondary' : 'btn-primary'],
      ['certificate', 'certificateBtn', 'ri-award-line', 'btn-secondary'],
      ['github', 'sourceCode', 'ri-github-fill', 'btn-secondary'],
      ['figma', 'figmaProto', 'ri-palette-line', 'btn-secondary'],
      ['report', 'pdfReport', 'ri-file-pdf-2-line', 'btn-secondary'],
      ['doc', 'docSummary', 'ri-file-text-line', 'btn-secondary']
    ]
      .filter(([key]) => Boolean(links[key]))
      .map(
        ([key, labelKey, iconClass, btnClass]) =>
          `<a class="btn ${btnClass}" href="${escapeHTML(resolveAssetUrl(links[key]))}" target="_blank" rel="noopener noreferrer"><i class="${iconClass}" aria-hidden="true"></i>${escapeHTML(t(labelKey))}</a>`
      )
      .join('');

    const certShowcase = links.certificate
      ? `
        <div class="dialog-cert-showcase">
          <div class="dialog-cert-head">
            <h3 class="dialog-section-title" style="margin:0"><i class="ri-award-line" aria-hidden="true"></i>${escapeHTML(t('certificateSectionTitle'))}</h3>
            <a class="dialog-cert-zoom" href="${escapeHTML(resolveAssetUrl(links.certificate))}" target="_blank" rel="noopener noreferrer">
              <i class="ri-fullscreen-line" aria-hidden="true"></i>${escapeHTML(t('openFullImage'))}
            </a>
          </div>
          <a class="dialog-cert-frame" href="${escapeHTML(resolveAssetUrl(links.certificate))}" target="_blank" rel="noopener noreferrer">
            <img src="${escapeHTML(resolveAssetUrl(links.certificate))}" alt="${escapeHTML(pick(project.title, lang))} — ${escapeHTML(t('certificateBtn'))}" loading="lazy" />
          </a>
        </div>
      `
      : '';

    const dialogBody = document.getElementById('dialogBody');
    dialogBody.innerHTML = `
      <div class="dialog-head">
        <span class="status-pill is-accent">${escapeHTML(pick(project.category, lang))}</span>
        <button type="button" class="dialog-close" id="dialogCloseBtn" aria-label="Close">
          <i class="ri-close-line" aria-hidden="true"></i>
        </button>
      </div>
      <h2>${escapeHTML(pick(project.title, lang))}</h2>
      <p class="dialog-desc">${escapeHTML(pick(project.desc, lang))}</p>
      <div class="chips">${(project.tech || []).map((x) => `<span class="chip">${escapeHTML(x)}</span>`).join('')}</div>
      ${certShowcase}
      ${
        Array.isArray(features) && features.length
          ? `<h3 class="dialog-section-title"><i class="ri-checkbox-circle-line" aria-hidden="true"></i>${escapeHTML(t('featuresTitle'))}</h3><ul class="dialog-list">${features.map((f) => `<li>${formatBulletItem(f)}</li>`).join('')}</ul>`
          : ''
      }
      ${
        Array.isArray(learnings) && learnings.length
          ? `<h3 class="dialog-section-title"><i class="ri-lightbulb-line" aria-hidden="true"></i>${escapeHTML(t('learningsTitle'))}</h3><ul class="dialog-list">${learnings.map((l) => `<li>${formatBulletItem(l)}</li>`).join('')}</ul>`
          : ''
      }
      ${linkButtons ? `<div class="dialog-links">${linkButtons}</div>` : ''}
    `;

    const dialog = document.getElementById('projectDialog');
    document.getElementById('dialogCloseBtn').addEventListener('click', () => dialog.close());
    dialog.showModal();
  }

  function renderSkills() {
    const lang = getLang();
    const grid = document.getElementById('skillsGrid');
    grid.innerHTML = state.portfolio.skills
      .map(
        (group, idx) => `
        <article class="skill-card reveal visible" style="--delay:${Math.min(idx * 40, 200)}ms">
          <div class="skill-card-head">
            <span class="skill-icon"><i class="${escapeHTML(group.icon || 'ri-code-s-slash-line')}" aria-hidden="true"></i></span>
            <h3>${escapeHTML(pick(group.title, lang))}</h3>
          </div>
          <div class="skill-tags">
            ${(group.items || []).map((item) => `<span>${escapeHTML(item)}</span>`).join('')}
          </div>
        </article>
      `
      )
      .join('');
  }

  function renderInternships() {
    const lang = getLang();
    const grid = document.getElementById('journeyGrid');
    const urls = {
      'year-2': 'internship/index.html',
      'year-3': 'internship/year-3/index.html',
      'year-4': 'internship/year-4/index.html'
    };

    grid.innerHTML = state.portfolio.internships
      .map((item) => {
        const isDone = item.status === 'completed';
        const href = urls[item.id] || `internship/index.html?id=${encodeURIComponent(item.id)}`;
        const periodText = pick(item.period, lang);
        const roleText = pick(item.role, lang);
        const siteCount = Array.isArray(item.websites) ? item.websites.length : 0;

        const metaHtml = periodText || roleText
          ? `<div class="journey-meta">
              ${periodText ? `<span class="journey-meta-item is-period"><i class="ri-calendar-line" aria-hidden="true"></i><span>${escapeHTML(periodText)}</span></span>` : ''}
              ${roleText ? `<span class="journey-meta-item"><i class="ri-briefcase-4-line" aria-hidden="true"></i><span>${escapeHTML(roleText)}</span></span>` : ''}
            </div>`
          : '';

        const sitesBadge = siteCount > 0
          ? `<span class="chip">${escapeHTML(formatCopy(siteCount === 1 ? 'internSitesCountSingular' : 'internSitesCount', { count: siteCount }))}</span>`
          : '';

        return `
          <a class="journey-card ${isDone ? '' : 'is-coming-soon'}" href="${href}">
            <div class="journey-card-top">
              <span class="journey-year">YEAR ${item.yearNumber}</span>
              <span class="status-pill ${isDone ? 'is-done' : 'is-soon'}">
                <span class="pulse-dot" aria-hidden="true"></span>
                ${escapeHTML(pick(item.badge, lang))}
              </span>
            </div>
            <h3>${escapeHTML(pick(item.title, lang))}</h3>
            <p class="journey-org">${escapeHTML(pick(item.organization, lang))}</p>
            ${metaHtml}
            <p class="journey-summary">${escapeHTML(pick(item.summary, lang))}</p>
            <div class="journey-footer">
              <span class="journey-cta">
                ${escapeHTML(isDone ? t('viewInternship') : t('viewRoadmap'))}
                <i class="ri-arrow-right-up-line" aria-hidden="true"></i>
              </span>
              ${sitesBadge}
            </div>
          </a>
        `;
      })
      .join('');
  }

  function renderVisitorBadge() {
    const badge = document.getElementById('heroVisitorBadge');
    if (!badge || !state.visitor.ready) return;

    const lang = getLang();
    const dot = document.getElementById('visitorLiveDot');
    const liveEl = document.getElementById('visitorLiveText');
    const sepEl = document.getElementById('visitorSep');
    const totalEl = document.getElementById('visitorTotalText');

    const viewingNow = Math.max(0, Number(state.visitor.viewingNow || 0));
    const shownTotal = Math.max(0, Math.round(state.visitor.displayedTotal));
    const formattedTotal = shownTotal.toLocaleString('en-US');

    if (viewingNow > 0) {
      dot.hidden = false;
      liveEl.hidden = false;
      sepEl.hidden = false;
      liveEl.textContent = formatCopy('viewingNow', { count: viewingNow.toLocaleString('en-US') });
    } else {
      dot.hidden = true;
      liveEl.hidden = true;
      sepEl.hidden = true;
    }

    const totalKey = lang === 'en' && shownTotal === 1 ? 'totalVisitsSingular' : 'totalVisits';
    totalEl.textContent = formatCopy(totalKey, { count: formattedTotal });
    badge.hidden = false;
  }

  function animateVisitorTotal(target) {
    const v = state.visitor;
    v.targetTotal = Math.max(0, Number(target || 0));

    if (v.rafId) {
      cancelAnimationFrame(v.rafId);
      v.rafId = 0;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || v.animatedOnce || v.targetTotal === 0) {
      v.displayedTotal = v.targetTotal;
      v.animatedOnce = true;
      renderVisitorBadge();
      return;
    }

    v.animatedOnce = true;
    const startVal = 0;
    const duration = 950;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      v.displayedTotal = Math.round(startVal + (v.targetTotal - startVal) * eased);
      renderVisitorBadge();
      if (progress < 1) {
        v.rafId = requestAnimationFrame(step);
      } else {
        v.displayedTotal = v.targetTotal;
        v.rafId = 0;
        renderVisitorBadge();
      }
    };

    v.rafId = requestAnimationFrame(step);
  }

  function setupVisitorBadge() {
    if (!window.FolioVisitor) return;
    window.FolioVisitor.init({
      onUpdate: (stats) => {
        if (!stats.ready) return;
        state.visitor.ready = true;
        state.visitor.viewingNow = stats.viewingNow;
        if (!state.visitor.animatedOnce) {
          animateVisitorTotal(stats.total);
        } else {
          state.visitor.targetTotal = stats.total;
          if (!state.visitor.rafId) {
            state.visitor.displayedTotal = stats.total;
          }
          renderVisitorBadge();
        }
      }
    });
  }

  function renderAll() {
    applyStaticCopy();
    renderHeroAndAbout();
    renderFilters();
    renderProjects();
    renderSkills();
    renderInternships();
    renderVisitorBadge();
  }

  function setupInteractions() {
    const dialog = document.getElementById('projectDialog');
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });

    const emailBtn = document.getElementById('contactEmailTile');
    emailBtn.addEventListener('click', async () => {
      const email = state.portfolio?.profile?.contacts?.email;
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`${t('copyEmail')}: ${email}`);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  async function init() {
    initSharedControls(() => renderAll());
    setupReveals();
    setupVisitorBadge();
    try {
      state.portfolio = await loadPortfolioData();
      const settings = state.portfolio.profile?.projectSettings || {};
      const pageSize = Math.max(2, Number(settings.pageSize || 4));
      const hasFeatured = (state.portfolio.projects || []).some((p) => p.isSpotlight);
      const preferred = settings.defaultFilter === 'all' ? 'all' : 'spotlight';

      state.pageSize = pageSize;
      state.visibleLimit = pageSize;
      state.filter = preferred === 'spotlight' && !hasFeatured ? 'all' : preferred;

      renderAll();
      setupInteractions();
    } catch (err) {
      document.getElementById('projectsGrid').innerHTML =
        `<p role="alert">${escapeHTML(err.message)}</p>`;
    }
  }

  init();
})();
