(() => {
  const THEME_KEY = 'folio_theme';
  const LANG_KEY = 'folio_lang';

  function getRoot() {
    return document.body?.dataset?.root || '.';
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  }

  function setTheme(nextTheme) {
    const theme = nextTheme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);

    const toggleBtn = document.getElementById('themeToggle');
    if (toggleBtn) {
      toggleBtn.innerHTML =
        theme === 'light'
          ? '<i class="ri-moon-line" aria-hidden="true"></i>'
          : '<i class="ri-sun-line" aria-hidden="true"></i>';
    }
    return theme;
  }

  function getLang() {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'th';
  }

  function setLang(nextLang) {
    const lang = nextLang === 'en' ? 'en' : 'th';
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);

    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.textContent = lang === 'th' ? 'EN' : 'TH';
    }
    return lang;
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function pick(obj, lang = getLang()) {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      return obj[lang] || obj.th || obj.en || '';
    }
    return obj ?? '';
  }

  function resolveAssetUrl(relPath) {
    if (!relPath) return '';
    if (/^(https?:)?\/\//i.test(relPath) || relPath.startsWith('mailto:')) {
      return relPath;
    }
    const root = getRoot().replace(/\/+$/, '');
    const clean = relPath.replace(/^\/+/, '').replace(/ /g, '%20');
    return `${root}/${clean}`;
  }

  async function loadPortfolioData() {
    if (window.FolioSupabase?.isConfigured()) {
      try {
        const cloudData = await window.FolioSupabase.fetchPortfolio();
        if (cloudData && Array.isArray(cloudData.projects) && cloudData.projects.length > 0) {
          return cloudData;
        }
      } catch (err) {
        console.warn('[portfolio] Supabase load failed, falling back to local data:', err.message);
      }
    }

    const root = getRoot().replace(/\/+$/, '');
    const endpoints = ['/api/portfolio', `${root}/data/portfolio.json`];

    for (const url of endpoints) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const json = await res.json();
        if (json && Array.isArray(json.projects) && Array.isArray(json.skills)) {
          return json;
        }
      } catch (_err) {
        // Try next source
      }
    }
    throw new Error('Could not load portfolio data from Supabase, /api/portfolio, or data/portfolio.json');
  }

  function showToast(message) {
    let toast = document.getElementById('appToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'appToast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="ri-check-line" aria-hidden="true"></i><span>${escapeHTML(message)}</span>`;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function setupReveals(scope = document) {
    const items = scope.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((el) => observer.observe(el));
  }

  function setupSpotlightCards(scope = document) {
    scope.querySelectorAll('.spotlight-card').forEach((card) => {
      if (card.dataset.spotlightBound) return;
      card.dataset.spotlightBound = '1';
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  function setupNavigation() {
    const menuBtn = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        const opened = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(opened));
        menuBtn.innerHTML = opened
          ? '<i class="ri-close-line" aria-hidden="true"></i>'
          : '<i class="ri-menu-3-line" aria-hidden="true"></i>';
      });
      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.innerHTML = '<i class="ri-menu-3-line" aria-hidden="true"></i>';
        });
      });
    }
  }

  function initSharedControls(onLangChange) {
    setTheme(getTheme());
    setLang(getLang());
    setupNavigation();

    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        setTheme(getTheme() === 'dark' ? 'light' : 'dark');
      });
    }

    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const next = setLang(getLang() === 'th' ? 'en' : 'th');
        if (typeof onLangChange === 'function') onLangChange(next);
      });
    }
  }

  window.FolioCore = {
    getRoot,
    getTheme,
    setTheme,
    getLang,
    setLang,
    escapeHTML,
    pick,
    resolveAssetUrl,
    loadPortfolioData,
    showToast,
    setupReveals,
    setupSpotlightCards,
    initSharedControls
  };
})();
