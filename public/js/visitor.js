(() => {
  const IGNORE_KEY = 'folio_ignore_tracking';
  const SESSION_ID_KEY = 'folio_visit_session_id';
  const REF_TAG_KEY = 'folio_ref_tag';

  let latestStats = { total: 0, viewingNow: 0, ready: false };
  let presenceCount = null;
  let listeners = [];
  let viewedProjects = new Set();
  let heartbeatTimer = null;
  let leavePresence = null;
  let initialized = false;
  let transport = null; // 'supabase' | 'api'

  function isIgnored() {
    try {
      return localStorage.getItem(IGNORE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function isAutomatedBot() {
    try {
      if (navigator.webdriver) return true;
      if (document.visibilityState === 'prerender') return true;
      const ua = navigator.userAgent || '';
      if (!ua) return true;
      return /HeadlessChrome|PhantomJS|Playwright|Puppeteer|Lighthouse|Chrome-Lighthouse|PageSpeed|Netlify|GTmetrix|Pingdom|UptimeRobot|StatusCake|bingpreview|facebookexternalhit|twitterbot|discordbot|linkedinbot|slackbot|whatsapp|telegrambot|applebot|googlebot|yandexbot|baiduspider|duckduckbot|semrushbot|ahrefsbot|mj12bot|petalbot|bytespider|\bbot\b|crawler|spider|prerender/i.test(ua);
    } catch {
      return false;
    }
  }

  function getSessionId() {
    try {
      let id = sessionStorage.getItem(SESSION_ID_KEY);
      if (!id) {
        id = typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(SESSION_ID_KEY, id);
      }
      return id;
    } catch {
      return `v-${Date.now().toString(36)}`;
    }
  }

  function sanitizeRef(raw) {
    return String(raw || '')
      .trim()
      .replace(/[^\w.\-@/ก-๙]/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  function getRefTag() {
    try {
      const params = new URLSearchParams(window.location.search);
      const explicit = sanitizeRef(params.get('ref') || params.get('utm_source') || '');
      if (explicit) {
        sessionStorage.setItem(REF_TAG_KEY, explicit);
        return explicit;
      }
      const cached = sessionStorage.getItem(REF_TAG_KEY);
      if (cached) return cached;

      if (document.referrer) {
        const refUrl = new URL(document.referrer);
        if (refUrl.host && refUrl.host !== window.location.host) {
          const host = sanitizeRef(refUrl.hostname.replace(/^www\./, ''));
          if (host) {
            sessionStorage.setItem(REF_TAG_KEY, host);
            return host;
          }
        }
      }
    } catch {
      // Ignore URL/storage parse errors
    }
    return 'direct';
  }

  function getDeviceType() {
    const ua = navigator.userAgent || '';
    if (/iPad|Tablet/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
      return 'Tablet';
    }
    if (/Mobi|Android|iPhone|iPod/i.test(ua)) {
      return 'Mobile';
    }
    return 'Desktop';
  }

  function notify(partial) {
    latestStats = { ...latestStats, ...partial };
    listeners.forEach((fn) => {
      try {
        fn({ ...latestStats });
      } catch {
        // Ignore subscriber errors
      }
    });
  }

  async function apiStats(path, method = 'GET', body = null) {
    const opts = { method, cache: 'no-store' };
    if (body) {
      opts.headers = { 'Content-Type': 'application/json' };
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(path, opts);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      total: Number(data?.total || 0),
      active: Number(data?.active || 0)
    };
  }

  async function sendTrack(projectId = null) {
    const payload = {
      sessionId: getSessionId(),
      refTag: getRefTag(),
      deviceType: getDeviceType(),
      entryPath: window.location.pathname || '/',
      projectId
    };

    if (window.FolioSupabase?.isConfigured()) {
      try {
        const res = await window.FolioSupabase.trackVisit(payload);
        transport = 'supabase';
        return res;
      } catch {
        // Fall back to local API if Supabase RPC isn't deployed yet
      }
    }

    const res = await apiStats('/api/visitors/track', 'POST', payload);
    transport = 'api';
    return res;
  }

  async function fetchReadOnlyStats() {
    if (window.FolioSupabase?.isConfigured()) {
      try {
        const res = await window.FolioSupabase.getVisitStats();
        transport = 'supabase';
        return res;
      } catch {
        // Fall back to local API
      }
    }

    const res = await apiStats('/api/visitors/stats');
    transport = 'api';
    return res;
  }

  function setupPresence(ignored) {
    if (!window.FolioSupabase?.isConfigured() || transport !== 'supabase') return;
    if (leavePresence) return;

    leavePresence = window.FolioSupabase.joinVisitorPresence({
      sessionId: getSessionId(),
      trackSelf: !ignored,
      onSync: (count) => {
        presenceCount = Math.max(0, Number(count || 0));
        notify({ viewingNow: presenceCount, ready: true });
      }
    });
  }

  function setupHeartbeat(ignored) {
    if (ignored || heartbeatTimer) return;
    heartbeatTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendTrack(null).then((res) => {
          notify({
            total: res.total,
            viewingNow: presenceCount !== null ? presenceCount : res.active,
            ready: true
          });
        }).catch(() => {});
      }
    }, 45000);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        sendTrack(null).catch(() => {});
      }
    });
  }

  async function init({ onUpdate } = {}) {
    if (typeof onUpdate === 'function') {
      listeners.push(onUpdate);
      if (latestStats.ready) onUpdate({ ...latestStats });
    }
    if (initialized) return latestStats;
    initialized = true;

    const ignored = isIgnored();
    const bot = isAutomatedBot();
    const skipTrack = ignored || bot;
    try {
      const stats = skipTrack ? await fetchReadOnlyStats() : await sendTrack(null);
      notify({
        total: stats.total,
        viewingNow: stats.active,
        ready: true
      });
      if (!bot) {
        setupPresence(ignored);
        setupHeartbeat(ignored);
      }
    } catch {
      // Analytics backend not deployed yet — stay silent without breaking UI
    }
    return latestStats;
  }

  async function trackProjectView(projectId) {
    if (!projectId || isIgnored() || isAutomatedBot()) return;
    if (viewedProjects.has(projectId)) return;
    viewedProjects.add(projectId);
    try {
      const stats = await sendTrack(projectId);
      notify({ total: stats.total, ready: true });
    } catch {
      // Ignore if backend unavailable
    }
  }

  window.FolioVisitor = {
    IGNORE_KEY,
    isIgnored,
    isAutomatedBot,
    init,
    trackProjectView,
    getStats: () => ({ ...latestStats })
  };
})();
