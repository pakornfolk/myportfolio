(() => {
  const { escapeHTML, resolveAssetUrl, showToast, initSharedControls } = window.FolioCore;
  const TOKEN_KEY = 'folio_admin_token';

  const STYLES = ['sky', 'amber', 'rose', 'emerald', 'cyan', 'indigo', 'violet'];
  const DEFAULT_CONTACT_ORDER = ['line', 'email', 'github', 'instagram', 'tiktok', 'phone'];
  const CONTACT_CHANNEL_META = {
    line: { label: 'LINE', icon: 'ri-chat-smile-2-line' },
    email: { label: 'Email', icon: 'ri-mail-send-line' },
    github: { label: 'GitHub', icon: 'ri-github-fill' },
    instagram: { label: 'Instagram', icon: 'ri-instagram-line' },
    tiktok: { label: 'TikTok', icon: 'ri-tiktok-line' },
    phone: { label: 'Tel (เบอร์โทร)', icon: 'ri-phone-line' }
  };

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

  const EMPTY_PROJECT = {
    id: '',
    groupType: 'personal',
    kind: 'Personal',
    isSpotlight: false,
    icon: 'ri-window-line',
    previewType: 'browser',
    previewStyle: 'sky',
    previewHeadline: '',
    previewSubline: '',
    addressUrl: '',
    category: { th: '', en: '' },
    title: { th: '', en: '' },
    desc: { th: '', en: '' },
    tech: [],
    features: { th: [], en: [] },
    learnings: { th: [], en: [] },
    links: { live: '', github: '', figma: '', report: '', slides: '', certificate: '', doc: '' },
    sortOrder: 0
  };

  let portfolio = null;
  let activeTab = 'projects';
  let projectSearch = '';
  let projectFilter = 'all';
  let selectedProjectId = null;
  let draftProject = null;

  let selectedSkillId = null;

  let selectedInternshipId = 'year-2';
  let internSubTab = 'websites'; // 'general' | 'websites' | 'highlights' | 'roadmap'
  let editingWebsiteIdx = -1; // -1 = none/new when showWebsiteForm is true
  let showWebsiteForm = false;
  let editingHighlightIdx = -1;
  let showHighlightForm = false;
  let editingRoadmapIdx = -1;
  let showRoadmapForm = false;

  const IGNORE_TRACKING_KEY = 'folio_ignore_tracking';
  let visitorSessions = [];
  let visitorStatsSummary = { total: 0, active: 0 };
  let visitorsLoading = false;
  let visitorsLoaded = false;
  let visitorsError = '';
  let visitorRefFilter = 'all';
  let hrTagDraft = 'resume';
  let showArchivedVisitorLogs = false;

  function isSupabaseMode() {
    return Boolean(window.FolioSupabase?.isConfigured());
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  }

  async function apiFetch(url, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      setToken('');
      renderAuthGate();
      throw new Error(data.error || 'Session expired. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  async function refreshData() {
    if (isSupabaseMode()) {
      portfolio = await window.FolioSupabase.fetchPortfolio();
    } else {
      portfolio = await apiFetch('/api/portfolio');
    }
    portfolio.internships = (portfolio.internships || []).sort(
      (a, b) => Number(a.yearNumber || 0) - Number(b.yearNumber || 0)
    );
  }

  function splitLines(val) {
    return String(val || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function splitCsv(val) {
    return String(val || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function iconFieldHtml(name, label, value, fallback = 'ri-window-line') {
    const cls = escapeHTML(value || fallback);
    return `
      <div class="form-field">
        <label>${escapeHTML(label)}</label>
        <div class="icon-input-wrap">
          <span class="icon-preview-box" data-icon-preview="${escapeHTML(name)}"><i class="${cls}" aria-hidden="true"></i></span>
          <input name="${escapeHTML(name)}" value="${cls}" data-icon-input="${escapeHTML(name)}" placeholder="${escapeHTML(fallback)}" />
        </div>
      </div>
    `;
  }

  function renderAuthGate() {
    const supabaseActive = isSupabaseMode();
    document.getElementById('adminApp').innerHTML = `
      <div class="login-card">
        <span class="section-kicker"><i class="ri-shield-keyhole-line" aria-hidden="true"></i>ADMIN CMS</span>
        <h1>Portfolio Management</h1>
        <p>${
          supabaseActive
            ? 'Sign in with your Supabase Admin Email & Password to manage all portfolio content.'
            : 'Sign in with your local admin password to manage projects, internships, skills, and profile.'
        }</p>
        <form id="loginForm" class="form-field">
          ${
            supabaseActive
              ? `<label for="adminEmail">Admin Email</label>
                 <input id="adminEmail" type="email" required autocomplete="email" placeholder="admin@example.com" />`
              : ''
          }
          <label for="adminPassword">Admin Password</label>
          <input id="adminPassword" type="password" required autocomplete="current-password" placeholder="Enter admin password" />
          <div id="loginError"></div>
          <button type="submit" class="btn btn-primary" style="margin-top:8px">
            <i class="ri-login-box-line" aria-hidden="true"></i>Sign In
          </button>
        </form>
      </div>
    `;

    document.getElementById('loginForm').addEventListener('submit', async (event) => {
      event.preventDefault();
      const password = document.getElementById('adminPassword').value;
      const errBox = document.getElementById('loginError');
      errBox.innerHTML = '';
      try {
        if (supabaseActive) {
          const email = document.getElementById('adminEmail').value.trim();
          await window.FolioSupabase.signIn(email, password);
        } else {
          const res = await apiFetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ password })
          });
          setToken(res.token);
        }
        await bootDashboard();
      } catch (err) {
        errBox.innerHTML = `<div class="inline-error">${escapeHTML(err.message)}</div>`;
      }
    });
  }

  // ==================== 1. PROJECTS TAB ====================
  function renderProjectsTab() {
    const projects = portfolio.projects || [];
    if (!selectedProjectId && projects.length) {
      selectedProjectId = projects[0].id;
    }

    const filtered = projects.filter((p) => {
      const matchesGroup = projectFilter === 'all' || p.groupType === projectFilter;
      const q = projectSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (p.title?.en || '').toLowerCase().includes(q) ||
        (p.title?.th || '').toLowerCase().includes(q) ||
        (p.id || '').toLowerCase().includes(q) ||
        (p.tech || []).some((t) => t.toLowerCase().includes(q));
      return matchesGroup && matchesSearch;
    });

    const isNew = selectedProjectId === '__new__' || !projects.some((p) => p.id === selectedProjectId);
    const editing = isNew
      ? draftProject || { ...EMPTY_PROJECT, sortOrder: projects.length + 1 }
      : projects.find((p) => p.id === selectedProjectId);

    return `
      <div class="admin-grid">
        <aside class="admin-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <strong>โปรเจกต์ (${projects.length})</strong>
            <button type="button" class="btn btn-primary" id="newProjectBtn" style="padding:8px 12px">
              <i class="ri-add-line" aria-hidden="true"></i>เพิ่มโปรเจกต์
            </button>
          </div>
          <div class="admin-search-bar">
            <input id="projectSearchInput" type="search" value="${escapeHTML(projectSearch)}" placeholder="ค้นหาชื่อ / ID / tech..." />
            <select id="projectFilterSelect" aria-label="Filter projects">
              <option value="all" ${projectFilter === 'all' ? 'selected' : ''}>ทั้งหมด</option>
              <option value="personal" ${projectFilter === 'personal' ? 'selected' : ''}>Personal</option>
              <option value="competition" ${projectFilter === 'competition' ? 'selected' : ''}>Competition</option>
              <option value="university" ${projectFilter === 'university' ? 'selected' : ''}>University</option>
              <option value="internship" ${projectFilter === 'internship' ? 'selected' : ''}>Internship</option>
            </select>
          </div>
          <div class="admin-list">
            ${
              filtered.length
                ? filtered
                    .map(
                      (p) => `
                  <button type="button" class="admin-list-item ${p.id === selectedProjectId ? 'active' : ''}" data-select-project="${escapeHTML(p.id)}">
                    <div>
                      <strong>${escapeHTML(p.title.en || p.title.th)}</strong>
                      <small>#${Number(p.sortOrder || 0)} · ${escapeHTML(p.groupType)} · ${escapeHTML(p.id)}</small>
                    </div>
                    <i class="${escapeHTML(p.icon || 'ri-window-line')}" aria-hidden="true"></i>
                  </button>
                `
                    )
                    .join('')
                : '<div class="empty-hint">ไม่พบโปรเจกต์ที่ค้นหา</div>'
            }
          </div>
        </aside>

        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>${isNew ? 'เพิ่มโปรเจกต์ใหม่' : `แก้ไข: ${escapeHTML(editing.title.en || editing.title.th)}`}</h2>
            ${
              !isNew
                ? `<button type="button" class="btn btn-secondary" id="duplicateProjectBtn" style="padding:8px 12px">
                    <i class="ri-file-copy-line" aria-hidden="true"></i>ทำสำเนา
                  </button>`
                : ''
            }
          </div>
          <form id="projectForm" class="form-grid">
            <div class="form-field">
              <label>Project ID (slug)</label>
              <input name="id" value="${escapeHTML(editing.id)}" ${isNew ? '' : 'readonly'} placeholder="เว้นว่างเพื่อสร้างอัตโนมัติ" />
            </div>
            <div class="form-field">
              <label>หมวดหมู่หลัก (Group)</label>
              <select name="groupType">
                <option value="personal" ${editing.groupType === 'personal' ? 'selected' : ''}>Personal / Live</option>
                <option value="competition" ${editing.groupType === 'competition' ? 'selected' : ''}>Competition (การแข่งขัน)</option>
                <option value="university" ${editing.groupType === 'university' ? 'selected' : ''}>University</option>
                <option value="internship" ${editing.groupType === 'internship' ? 'selected' : ''}>Internship</option>
              </select>
            </div>
            <div class="form-field">
              <label>Kind Tag (เช่น Personal, QA, DevOps, IoT)</label>
              <input name="kind" value="${escapeHTML(editing.kind || 'Personal')}" />
            </div>
            <div class="form-field">
              <label>ลำดับการแสดงผล (Order)</label>
              <input name="sortOrder" type="number" value="${Number(editing.sortOrder || 0)}" />
            </div>
            <div class="form-field">
              <label>ชื่อโปรเจกต์ (TH)</label>
              <input name="titleTh" required value="${escapeHTML(editing.title?.th || '')}" />
            </div>
            <div class="form-field">
              <label>ชื่อโปรเจกต์ (EN)</label>
              <input name="titleEn" required value="${escapeHTML(editing.title?.en || '')}" />
            </div>
            <div class="form-field">
              <label>ป้ายหมวดหมู่ (TH)</label>
              <input name="categoryTh" required value="${escapeHTML(editing.category?.th || '')}" />
            </div>
            <div class="form-field">
              <label>ป้ายหมวดหมู่ (EN)</label>
              <input name="categoryEn" required value="${escapeHTML(editing.category?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>คำอธิบาย (TH)</label>
              <textarea name="descTh" rows="3" required>${escapeHTML(editing.desc?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>คำอธิบาย (EN)</label>
              <textarea name="descEn" rows="3" required>${escapeHTML(editing.desc?.en || '')}</textarea>
            </div>
            <div class="form-field">
              <label>รูปแบบกรอบเดโม่ (Frame Type)</label>
              <select name="previewType">
                <option value="browser" ${editing.previewType === 'browser' ? 'selected' : ''}>Browser Window</option>
                <option value="mobile" ${editing.previewType === 'mobile' ? 'selected' : ''}>Mobile App</option>
                <option value="api" ${editing.previewType === 'api' ? 'selected' : ''}>API / QA Console</option>
                <option value="iot" ${editing.previewType === 'iot' ? 'selected' : ''}>IoT Hardware</option>
                <option value="competition" ${editing.previewType === 'competition' ? 'selected' : ''}>Competition / Certificate Showcase</option>
              </select>
            </div>
            <div class="form-field">
              <label>โทนสีเดโม่ (Accent Style)</label>
              <select name="previewStyle">
                ${STYLES.map((s) => `<option value="${s}" ${editing.previewStyle === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            ${iconFieldHtml('icon', 'ไอคอน Remix / FontAwesome (เช่น ri-car-line)', editing.icon, 'ri-window-line')}
            <div class="form-field">
              <label>โดเมน / แถบ Address ด้านบนเดโม่</label>
              <input name="addressUrl" value="${escapeHTML(editing.addressUrl || '')}" placeholder="example.netlify.app" />
            </div>
            <div class="form-field">
              <label>หัวข้อใหญ่บนกรอบเดโม่ (Preview Headline)</label>
              <input name="previewHeadline" value="${escapeHTML(editing.previewHeadline || '')}" />
            </div>
            <div class="form-field">
              <label>หัวข้อย่อยบนกรอบเดโม่ (Preview Subline)</label>
              <input name="previewSubline" value="${escapeHTML(editing.previewSubline || '')}" placeholder="REACT · NODE.JS · MYSQL" />
            </div>
            <div class="form-field full">
              <label>Tech Stack (คั่นด้วยเครื่องหมายจุลภาค , )</label>
              <input name="tech" value="${escapeHTML((editing.tech || []).join(', '))}" data-chip-input="projectTechPreview" />
              <div class="chip-preview-row" id="projectTechPreview">
                ${(editing.tech || []).map((t) => `<span class="chip">${escapeHTML(t)}</span>`).join('')}
              </div>
            </div>
            <div class="form-field">
              <label>ขอบเขตงาน / สิ่งที่ทำ (TH, บรรทัดละ 1 ข้อ)</label>
              <textarea name="featuresTh" rows="3">${escapeHTML((editing.features?.th || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>Features (EN, one per line)</label>
              <textarea name="featuresEn" rows="3">${escapeHTML((editing.features?.en || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>สิ่งที่ได้เรียนรู้ (TH, บรรทัดละ 1 ข้อ)</label>
              <textarea name="learningsTh" rows="3">${escapeHTML((editing.learnings?.th || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>Learnings (EN, one per line)</label>
              <textarea name="learningsEn" rows="3">${escapeHTML((editing.learnings?.en || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>Live Demo URL</label>
              <input name="live" value="${escapeHTML(editing.links?.live || '')}" />
            </div>
            <div class="form-field">
              <label>GitHub URL</label>
              <input name="github" value="${escapeHTML(editing.links?.github || '')}" />
            </div>
            <div class="form-field">
              <label>Figma URL</label>
              <input name="figma" value="${escapeHTML(editing.links?.figma || '')}" />
            </div>
            <div class="form-field">
              <label>PDF Report URL / Path</label>
              <input name="report" value="${escapeHTML(editing.links?.report || '')}" />
            </div>
            <div class="form-field">
              <label>Slides URL / Path (สไลด์นำเสนอ)</label>
              <input name="slides" value="${escapeHTML(editing.links?.slides || '')}" placeholder="assets/competitions/..." />
            </div>
            <div class="form-field">
              <label>Certificate Image URL / Path (รูปเกียรติบัตร)</label>
              <input name="certificate" value="${escapeHTML(editing.links?.certificate || '')}" placeholder="assets/competitions/c1.png" />
            </div>
            <div class="form-field full">
              <label>Document URL / Path (.md / เอกสาร)</label>
              <input name="doc" value="${escapeHTML(editing.links?.doc || '')}" placeholder="assets/competitions/MindBloom_Content.md" />
            </div>
            <div class="form-field full">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" name="isSpotlight" style="width:auto" ${editing.isSpotlight ? 'checked' : ''} />
                แสดงในหมวด "แนะนำ" (Featured / Spotlight)
              </label>
            </div>
            <div class="form-actions full">
              <div>
                ${!isNew ? `<button type="button" class="btn btn-danger" id="deleteProjectBtn"><i class="ri-delete-bin-line" aria-hidden="true"></i>ลบโปรเจกต์</button>` : ''}
              </div>
              <button type="submit" class="btn btn-primary">
                <i class="ri-save-3-line" aria-hidden="true"></i>${isNew ? 'สร้างโปรเจกต์ใหม่' : 'บันทึกการแก้ไข'}
              </button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  // ==================== 2. INTERNSHIPS & SUB-WEBSITES TAB ====================
  function getInternshipPageUrl(id) {
    if (id === 'year-2') return '../internship/index.html';
    if (id === 'year-3') return '../internship/year-3/index.html';
    if (id === 'year-4') return '../internship/year-4/index.html';
    return `../internship/index.html?id=${encodeURIComponent(id)}`;
  }

  function renderInternshipGeneralForm(current, isNewChapter) {
    return `
      <form id="internshipForm" class="form-grid">
        <div class="form-field">
          <label>Chapter ID (เช่น year-2, year-3, year-5)</label>
          <input name="id" value="${escapeHTML(current.id || '')}" ${isNewChapter ? '' : 'readonly'} placeholder="year-5" />
        </div>
        <div class="form-field">
          <label>ชั้นปี (Year Number)</label>
          <input name="yearNumber" type="number" min="1" max="10" required value="${Number(current.yearNumber || 1)}" />
        </div>
        <div class="form-field">
          <label>สถานะ (Status)</label>
          <select name="status">
            <option value="completed" ${current.status === 'completed' ? 'selected' : ''}>Completed (ฝึกเสร็จแล้ว)</option>
            <option value="coming_soon" ${current.status === 'coming_soon' ? 'selected' : ''}>Coming Soon (รออัปเดต)</option>
          </select>
        </div>
        <div class="form-field">
          <label>ป้ายกำกับสถานะ (Badge TH)</label>
          <input name="badgeTh" value="${escapeHTML(current.badge?.th || '')}" placeholder="เสร็จสิ้นแล้ว / Coming Soon" />
        </div>
        <div class="form-field">
          <label>Status Badge (EN)</label>
          <input name="badgeEn" value="${escapeHTML(current.badge?.en || '')}" placeholder="Completed / Coming Soon" />
        </div>
        <div class="form-field">
          <label>เทอม / ป้ายย่อย (Term Label TH)</label>
          <input name="termTh" value="${escapeHTML(current.termLabel?.th || '')}" placeholder="ปี 3 · 2570" />
        </div>
        <div class="form-field">
          <label>Term Label (EN)</label>
          <input name="termEn" value="${escapeHTML(current.termLabel?.en || '')}" placeholder="Year 3 · 2027" />
        </div>
        <div class="form-field">
          <label>หัวข้อการฝึกงาน (Title TH)</label>
          <input name="titleTh" required value="${escapeHTML(current.title?.th || '')}" />
        </div>
        <div class="form-field">
          <label>Internship Title (EN)</label>
          <input name="titleEn" required value="${escapeHTML(current.title?.en || '')}" />
        </div>
        <div class="form-field">
          <label>ช่วงเวลา (Period TH)</label>
          <input name="periodTh" value="${escapeHTML(current.period?.th || '')}" />
        </div>
        <div class="form-field">
          <label>Period (EN)</label>
          <input name="periodEn" value="${escapeHTML(current.period?.en || '')}" />
        </div>
        <div class="form-field">
          <label>สถานที่ / หน่วยงาน (Organization TH)</label>
          <input name="orgTh" value="${escapeHTML(current.organization?.th || '')}" />
        </div>
        <div class="form-field">
          <label>Organization (EN)</label>
          <input name="orgEn" value="${escapeHTML(current.organization?.en || '')}" />
        </div>
        <div class="form-field">
          <label>บทบาท / ตำแหน่ง (Role TH)</label>
          <input name="roleTh" value="${escapeHTML(current.role?.th || '')}" />
        </div>
        <div class="form-field">
          <label>Role (EN)</label>
          <input name="roleEn" value="${escapeHTML(current.role?.en || '')}" />
        </div>
        <div class="form-field full">
          <label>สรุปภาพรวม (Summary TH)</label>
          <textarea name="summaryTh" rows="3">${escapeHTML(current.summary?.th || '')}</textarea>
        </div>
        <div class="form-field full">
          <label>Summary (EN)</label>
          <textarea name="summaryEn" rows="3">${escapeHTML(current.summary?.en || '')}</textarea>
        </div>
        <div class="form-actions full">
          <div>
            ${!isNewChapter ? `<button type="button" class="btn btn-danger" id="deleteInternshipBtn"><i class="ri-delete-bin-line" aria-hidden="true"></i>ลบปีฝึกงานนี้</button>` : ''}
          </div>
          <button type="submit" class="btn btn-primary">
            <i class="ri-save-3-line" aria-hidden="true"></i>${isNewChapter ? 'สร้างปีฝึกงานใหม่' : 'บันทึกข้อมูลหลัก'}
          </button>
        </div>
      </form>
    `;
  }

  function renderInternshipWebsitesSection(current) {
    const sites = current.websites || [];
    const isEditingExisting = editingWebsiteIdx >= 0 && editingWebsiteIdx < sites.length;
    const siteDraft = isEditingExisting
      ? sites[editingWebsiteIdx]
      : {
          code: String(sites.length + 1).padStart(2, '0'),
          style: 'emerald',
          icon: 'ri-global-line',
          domain: '',
          brand: '',
          menu: 'HOME · ABOUT · CONTACT',
          kicker: current.organization?.en || 'INTERNSHIP',
          headline: '',
          tagline: '',
          title: { th: '', en: '' },
          description: { th: '', en: '' },
          url: ''
        };

    return `
      <div class="admin-panel-head" style="margin-bottom:12px">
        <div>
          <strong>เว็บไซต์ย่อยในหน้าฝึกงาน ปี ${current.yearNumber} (${sites.length} เว็บ)</strong>
          <div style="font-size:12px;color:var(--text-muted)">เพิ่ม ลบ แก้ไข หรือจัดลำดับเว็บไซต์ที่ได้ร่วมพัฒนาในการฝึกงานปีนี้</div>
        </div>
        <button type="button" class="btn btn-primary" id="addInternWebsiteBtn" style="padding:8px 14px">
          <i class="ri-add-line" aria-hidden="true"></i>เพิ่มเว็บไซต์ย่อย
        </button>
      </div>

      <div class="subitem-list">
        ${
          sites.length
            ? sites
                .map(
                  (site, idx) => `
              <div class="subitem-card ${showWebsiteForm && editingWebsiteIdx === idx ? 'active' : ''}">
                <div class="subitem-main">
                  <span class="subitem-icon"><i class="${escapeHTML(site.icon || 'ri-global-line')}" aria-hidden="true"></i></span>
                  <div class="subitem-meta">
                    <strong>${escapeHTML(site.code || String(idx + 1).padStart(2, '0'))} · ${escapeHTML(site.title?.th || site.title?.en || site.brand)}</strong>
                    <small>${escapeHTML(site.domain || site.url || '-')} · style: ${escapeHTML(site.style || 'sky')}</small>
                  </div>
                </div>
                <div class="subitem-actions">
                  ${site.url ? `<a class="icon-btn" href="${escapeHTML(site.url)}" target="_blank" rel="noopener noreferrer" title="Open URL"><i class="ri-external-link-line" aria-hidden="true"></i></a>` : ''}
                  <button type="button" class="icon-btn" data-move-website="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="เลื่อนขึ้น"><i class="ri-arrow-up-s-line" aria-hidden="true"></i></button>
                  <button type="button" class="icon-btn" data-move-website="${idx}" data-dir="1" ${idx === sites.length - 1 ? 'disabled' : ''} title="เลื่อนลง"><i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
                  <button type="button" class="icon-btn" data-edit-website="${idx}" title="แก้ไข"><i class="ri-edit-line" aria-hidden="true"></i></button>
                  <button type="button" class="icon-btn" data-delete-website="${idx}" title="ลบ" style="color:var(--danger)"><i class="ri-delete-bin-line" aria-hidden="true"></i></button>
                </div>
              </div>
            `
                )
                .join('')
            : '<div class="empty-hint">ยังไม่มีเว็บไซต์ย่อยในปีฝึกงานนี้ กดปุ่ม "+ เพิ่มเว็บไซต์ย่อย" ด้านบนได้เลยครับ</div>'
        }
      </div>

      ${
        showWebsiteForm
          ? `
        <div class="subitem-editor-box">
          <div class="admin-panel-head">
            <h3 style="margin:0;font-size:16px">${isEditingExisting ? `แก้ไขเว็บไซต์: ${escapeHTML(siteDraft.title?.th || siteDraft.title?.en)}` : 'เพิ่มเว็บไซต์ย่อยใหม่'}</h3>
            <button type="button" class="btn btn-ghost" id="cancelWebsiteFormBtn" style="padding:6px 12px">ยกเลิก</button>
          </div>
          <form id="internWebsiteForm" class="form-grid">
            <div class="form-field">
              <label>รหัสลำดับ (Code เช่น 01, 02)</label>
              <input name="code" required value="${escapeHTML(siteDraft.code || '')}" />
            </div>
            <div class="form-field">
              <label>โทนสี Mockup</label>
              <select name="style">
                ${STYLES.map((s) => `<option value="${s}" ${siteDraft.style === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            ${iconFieldHtml('icon', 'ไอคอน Remix (เช่น ri-earth-line)', siteDraft.icon, 'ri-global-line')}
            <div class="form-field">
              <label>ชื่อโดเมนที่แสดงบนกรอบ (Domain)</label>
              <input name="domain" required value="${escapeHTML(siteDraft.domain || '')}" placeholder="example.mahidol.ac.th" />
            </div>
            <div class="form-field full">
              <label>ลิงก์เว็บไซต์จริง (URL)</label>
              <input name="url" type="url" required value="${escapeHTML(siteDraft.url || '')}" placeholder="https://..." />
            </div>
            <div class="form-field">
              <label>ชื่อเว็บไซต์ (TH)</label>
              <input name="titleTh" required value="${escapeHTML(siteDraft.title?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Website Title (EN)</label>
              <input name="titleEn" required value="${escapeHTML(siteDraft.title?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>คำอธิบาย (TH)</label>
              <textarea name="descTh" rows="2" required>${escapeHTML(siteDraft.description?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>Description (EN)</label>
              <textarea name="descEn" rows="2" required>${escapeHTML(siteDraft.description?.en || '')}</textarea>
            </div>
            <div class="form-field">
              <label>หัวข้อใหญ่ใน Mockup (Headline)</label>
              <input name="headline" value="${escapeHTML(siteDraft.headline || '')}" placeholder="HEALTH FOR ALL" />
            </div>
            <div class="form-field">
              <label>Tagline มุมขวาบน Mockup</label>
              <input name="tagline" value="${escapeHTML(siteDraft.tagline || '')}" placeholder="GLOBAL COLLABORATION" />
            </div>
            <div class="form-field">
              <label>Brand / ชื่อย่อ</label>
              <input name="brand" value="${escapeHTML(siteDraft.brand || '')}" placeholder="WHO CC" />
            </div>
            <div class="form-field">
              <label>Kicker (ป้ายหน่วยงานเหนือชื่อเว็บ)</label>
              <input name="kicker" value="${escapeHTML(siteDraft.kicker || '')}" placeholder="MAHIDOL UNIVERSITY" />
            </div>
            <div class="form-field full">
              <label>Menu Bar Text</label>
              <input name="menu" value="${escapeHTML(siteDraft.menu || '')}" placeholder="HOME · ABOUT · CONTACT" />
            </div>
            <div class="form-actions full">
              <span></span>
              <button type="submit" class="btn btn-primary">
                <i class="ri-save-3-line" aria-hidden="true"></i>${isEditingExisting ? 'บันทึกเว็บไซต์นี้' : 'เพิ่มเว็บไซต์เข้าปีฝึกงาน'}
              </button>
            </div>
          </form>
        </div>
      `
          : ''
      }
    `;
  }

  function renderPillarItemsSection({
    items,
    heading,
    subtitle,
    addLabel,
    emptyText,
    kind, // 'highlight' | 'roadmap'
    editingIdx,
    showForm
  }) {
    const isEditing = editingIdx >= 0 && editingIdx < items.length;
    const defaultCode = `${String(items.length + 1).padStart(2, '0')} / ${kind === 'highlight' ? 'WORK' : 'PLAN'}`;
    const defaultIcon = kind === 'highlight' ? 'ri-check-double-line' : 'ri-compass-3-line';
    const draft = isEditing
      ? items[editingIdx]
      : { code: defaultCode, icon: defaultIcon, title: { th: '', en: '' }, desc: { th: '', en: '' } };

    return `
      <div class="admin-panel-head" style="margin-bottom:12px">
        <div>
          <strong>${escapeHTML(heading)} (${items.length})</strong>
          <div style="font-size:12px;color:var(--text-muted)">${escapeHTML(subtitle)}</div>
        </div>
        <button type="button" class="btn btn-primary" id="add_${kind}_btn" style="padding:8px 14px">
          <i class="ri-add-line" aria-hidden="true"></i>${escapeHTML(addLabel)}
        </button>
      </div>

      <div class="subitem-list">
        ${
          items.length
            ? items
                .map(
                  (item, idx) => `
              <div class="subitem-card ${showForm && editingIdx === idx ? 'active' : ''}">
                <div class="subitem-main">
                  <span class="subitem-icon"><i class="${escapeHTML(item.icon || defaultIcon)}" aria-hidden="true"></i></span>
                  <div class="subitem-meta">
                    <strong>${escapeHTML(item.code || '')} · ${escapeHTML(item.title?.th || item.title?.en)}</strong>
                    <small>${escapeHTML(item.desc?.th || item.desc?.en || '')}</small>
                  </div>
                </div>
                <div class="subitem-actions">
                  <button type="button" class="icon-btn" data-move-${kind}="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="เลื่อนขึ้น"><i class="ri-arrow-up-s-line" aria-hidden="true"></i></button>
                  <button type="button" class="icon-btn" data-move-${kind}="${idx}" data-dir="1" ${idx === items.length - 1 ? 'disabled' : ''} title="เลื่อนลง"><i class="ri-arrow-down-s-line" aria-hidden="true"></i></button>
                  <button type="button" class="icon-btn" data-edit-${kind}="${idx}" title="แก้ไข"><i class="ri-edit-line" aria-hidden="true"></i></button>
                  <button type="button" class="icon-btn" data-delete-${kind}="${idx}" title="ลบ" style="color:var(--danger)"><i class="ri-delete-bin-line" aria-hidden="true"></i></button>
                </div>
              </div>
            `
                )
                .join('')
            : `<div class="empty-hint">${escapeHTML(emptyText)}</div>`
        }
      </div>

      ${
        showForm
          ? `
        <div class="subitem-editor-box">
          <div class="admin-panel-head">
            <h3 style="margin:0;font-size:16px">${isEditing ? 'แก้ไขรายการ' : escapeHTML(addLabel)}</h3>
            <button type="button" class="btn btn-ghost" id="cancel_${kind}_btn" style="padding:6px 12px">ยกเลิก</button>
          </div>
          <form id="${kind}Form" class="form-grid">
            <div class="form-field">
              <label>Code / หมวด (เช่น 01 / WEB)</label>
              <input name="code" required value="${escapeHTML(draft.code || '')}" />
            </div>
            ${iconFieldHtml('icon', 'ไอคอน Remix', draft.icon, defaultIcon)}
            <div class="form-field">
              <label>หัวข้อ (TH)</label>
              <input name="titleTh" required value="${escapeHTML(draft.title?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Title (EN)</label>
              <input name="titleEn" required value="${escapeHTML(draft.title?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>รายละเอียด (TH)</label>
              <textarea name="descTh" rows="2" required>${escapeHTML(draft.desc?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>Description (EN)</label>
              <textarea name="descEn" rows="2" required>${escapeHTML(draft.desc?.en || '')}</textarea>
            </div>
            <div class="form-actions full">
              <span></span>
              <button type="submit" class="btn btn-primary"><i class="ri-save-3-line" aria-hidden="true"></i>บันทึกรายการ</button>
            </div>
          </form>
        </div>
      `
          : ''
      }
    `;
  }

  function renderInternshipsTab() {
    const list = portfolio.internships || [];
    if (!selectedInternshipId && list.length) selectedInternshipId = list[0].id;
    const isNewChapter = selectedInternshipId === '__new__' || !list.some((i) => i.id === selectedInternshipId);
    const maxYear = list.reduce((m, i) => Math.max(m, Number(i.yearNumber || 0)), 1);
    const current = isNewChapter
      ? {
          id: `year-${maxYear + 1}`,
          yearNumber: maxYear + 1,
          status: 'coming_soon',
          badge: { th: 'Coming Soon · เตรียมตัว', en: 'Coming Soon' },
          title: { th: `ฝึกงานชั้นปีที่ ${maxYear + 1}`, en: `Year ${maxYear + 1} Internship` },
          period: { th: '', en: '' },
          termLabel: { th: '', en: '' },
          organization: { th: '', en: '' },
          role: { th: '', en: '' },
          summary: { th: '', en: '' },
          highlights: [],
          websites: [],
          roadmapNotes: []
        }
      : list.find((i) => i.id === selectedInternshipId);

    const activeSub = isNewChapter ? 'general' : internSubTab;
    let bodyHtml = '';
    if (activeSub === 'general') {
      bodyHtml = renderInternshipGeneralForm(current, isNewChapter);
    } else if (activeSub === 'websites') {
      bodyHtml = renderInternshipWebsitesSection(current);
    } else if (activeSub === 'highlights') {
      bodyHtml = renderPillarItemsSection({
        items: current.highlights || [],
        heading: `สิ่งที่ได้ลงมือทำ ปี ${current.yearNumber}`,
        subtitle: 'แสดงในการ์ด Highlight เมื่อสถานะเป็น Completed',
        addLabel: 'เพิ่มหัวข้องาน',
        emptyText: 'ยังไม่มีรายการสิ่งที่ได้ลงมือทำในปีนี้',
        kind: 'highlight',
        editingIdx: editingHighlightIdx,
        showForm: showHighlightForm
      });
    } else {
      bodyHtml = renderPillarItemsSection({
        items: current.roadmapNotes || [],
        heading: `แผน Coming Soon ปี ${current.yearNumber}`,
        subtitle: 'แสดงในการ์ด Roadmap เมื่อสถานะเป็น Coming Soon',
        addLabel: 'เพิ่มการ์ดแผนเตรียมตัว',
        emptyText: 'ยังไม่มีการ์ดแผน Coming Soon ในปีนี้',
        kind: 'roadmap',
        editingIdx: editingRoadmapIdx,
        showForm: showRoadmapForm
      });
    }

    return `
      <div class="admin-grid">
        <aside class="admin-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <strong>ปีฝึกงานทั้งหมด (${list.length})</strong>
            <button type="button" class="btn btn-primary" id="newInternshipBtn" style="padding:8px 12px">
              <i class="ri-add-line" aria-hidden="true"></i>เพิ่มปีฝึกงาน
            </button>
          </div>
          <div class="admin-list">
            ${list
              .map((item) => {
                const siteCount = (item.websites || []).length;
                const hiCount = (item.highlights || []).length;
                return `
                  <button type="button" class="admin-list-item ${item.id === selectedInternshipId ? 'active' : ''}" data-select-intern="${escapeHTML(item.id)}">
                    <div>
                      <strong>Year ${item.yearNumber} · ${escapeHTML(item.title?.th || item.title?.en || item.id)}</strong>
                      <small>${escapeHTML(item.status)} · ${siteCount} เว็บ · ${hiCount} งานหลัก</small>
                    </div>
                    <i class="${item.status === 'completed' ? 'ri-checkbox-circle-line' : 'ri-time-line'}" aria-hidden="true"></i>
                  </button>
                `;
              })
              .join('')}
          </div>
        </aside>

        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>${isNewChapter ? 'เพิ่มปีฝึกงานใหม่' : `จัดการฝึกงาน: Year ${current.yearNumber} (${escapeHTML(current.title?.th || current.id)})`}</h2>
            ${
              !isNewChapter
                ? `<a class="btn btn-secondary" href="${getInternshipPageUrl(current.id)}" target="_blank" rel="noopener noreferrer" style="padding:8px 12px">
                    <i class="ri-external-link-line" aria-hidden="true"></i>ดูหน้าฝึกงานจริง
                  </a>`
                : ''
            }
          </div>

          ${
            !isNewChapter
              ? `
            <div class="sub-tabs">
              <button type="button" class="sub-tab ${activeSub === 'websites' ? 'active' : ''}" data-intern-sub="websites">
                <i class="ri-global-line" aria-hidden="true"></i>เว็บไซต์ย่อย <span>${(current.websites || []).length}</span>
              </button>
              <button type="button" class="sub-tab ${activeSub === 'highlights' ? 'active' : ''}" data-intern-sub="highlights">
                <i class="ri-checkbox-multiple-line" aria-hidden="true"></i>สิ่งที่ได้ลงมือทำ <span>${(current.highlights || []).length}</span>
              </button>
              <button type="button" class="sub-tab ${activeSub === 'roadmap' ? 'active' : ''}" data-intern-sub="roadmap">
                <i class="ri-compass-3-line" aria-hidden="true"></i>แผน Coming Soon <span>${(current.roadmapNotes || []).length}</span>
              </button>
              <button type="button" class="sub-tab ${activeSub === 'general' ? 'active' : ''}" data-intern-sub="general">
                <i class="ri-file-edit-line" aria-hidden="true"></i>ข้อมูลหลัก &amp; สถานะ
              </button>
            </div>
          `
              : ''
          }

          ${bodyHtml}
        </section>
      </div>
    `;
  }

  // ==================== 3. SKILLS TAB ====================
  function renderSkillsTab() {
    const skills = portfolio.skills || [];
    if (!selectedSkillId && skills.length) selectedSkillId = skills[0].id;
    const isNew = selectedSkillId === '__new__' || !skills.some((s) => s.id === selectedSkillId);
    const editing = isNew
      ? { id: '', icon: 'ri-code-s-slash-line', title: { th: '', en: '' }, items: [], sortOrder: skills.length + 1 }
      : skills.find((s) => s.id === selectedSkillId);

    return `
      <div class="admin-grid">
        <aside class="admin-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <strong>กลุ่มทักษะ (${skills.length})</strong>
            <button type="button" class="btn btn-primary" id="newSkillBtn" style="padding:8px 12px">
              <i class="ri-add-line" aria-hidden="true"></i>เพิ่มกลุ่ม
            </button>
          </div>
          <div class="admin-list">
            ${skills
              .map(
                (s) => `
              <button type="button" class="admin-list-item ${s.id === selectedSkillId ? 'active' : ''}" data-select-skill="${escapeHTML(s.id)}">
                <div>
                  <strong>${escapeHTML(s.title.en || s.title.th)}</strong>
                  <small>#${Number(s.sortOrder || 0)} · ${s.items.length} skills</small>
                </div>
                <i class="${escapeHTML(s.icon)}" aria-hidden="true"></i>
              </button>
            `
              )
              .join('')}
          </div>
        </aside>

        <section class="admin-panel">
          <h2 style="margin-bottom:16px">${isNew ? 'เพิ่มกลุ่มทักษะใหม่' : `แก้ไขกลุ่มทักษะ: ${escapeHTML(editing.title.en)}`}</h2>
          <form id="skillForm" class="form-grid">
            <div class="form-field">
              <label>ID</label>
              <input name="id" value="${escapeHTML(editing.id)}" ${isNew ? '' : 'readonly'} placeholder="เว้นว่างเพื่อสร้างอัตโนมัติ" />
            </div>
            ${iconFieldHtml('icon', 'ไอคอน Remix', editing.icon, 'ri-code-s-slash-line')}
            <div class="form-field">
              <label>ชื่อกลุ่ม (TH)</label>
              <input name="titleTh" required value="${escapeHTML(editing.title?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Group Title (EN)</label>
              <input name="titleEn" required value="${escapeHTML(editing.title?.en || '')}" />
            </div>
            <div class="form-field">
              <label>ลำดับ (Order)</label>
              <input name="sortOrder" type="number" value="${Number(editing.sortOrder || 0)}" />
            </div>
            <div class="form-field full">
              <label>รายการทักษะ (คั่นด้วยเครื่องหมายจุลภาค , )</label>
              <textarea name="items" rows="3" data-chip-input="skillItemsPreview">${escapeHTML((editing.items || []).join(', '))}</textarea>
              <div class="chip-preview-row" id="skillItemsPreview">
                ${(editing.items || []).map((i) => `<span class="chip">${escapeHTML(i)}</span>`).join('')}
              </div>
            </div>
            <div class="form-actions full">
              <div>
                ${!isNew ? `<button type="button" class="btn btn-danger" id="deleteSkillBtn"><i class="ri-delete-bin-line" aria-hidden="true"></i>ลบกลุ่มทักษะ</button>` : ''}
              </div>
              <button type="submit" class="btn btn-primary"><i class="ri-save-3-line" aria-hidden="true"></i>บันทึกกลุ่มทักษะ</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  // ==================== 4. PROFILE, ABOUT, EDUCATION & CONTACT TAB ====================
  function renderProfileTab() {
    const p = portfolio.profile || {};
    const edu = p.education || {};
    const c = p.contacts || {};
    const ps = p.projectSettings || { defaultFilter: 'spotlight', pageSize: 4 };

    return `
      <form id="profileForm" class="admin-panel">
        <div class="admin-panel-head">
          <h2>ข้อมูลส่วนตัว, หน้าแรก, การศึกษา และช่องทางติดต่อ</h2>
        </div>

        <div class="fieldset-block">
          <div class="fieldset-title"><i class="ri-user-smile-line" aria-hidden="true"></i>ส่วน Hero และข้อมูลตัวตน</div>
          <div class="form-grid">
            <div class="form-field">
              <label>ชื่อเต็ม (TH)</label>
              <input name="fullNameTh" value="${escapeHTML(p.fullName?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Full Name (EN)</label>
              <input name="fullNameEn" value="${escapeHTML(p.fullName?.en || '')}" />
            </div>
            <div class="form-field">
              <label>ชื่อเล่น (TH)</label>
              <input name="nicknameTh" value="${escapeHTML(p.nickname?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Nickname (EN)</label>
              <input name="nicknameEn" value="${escapeHTML(p.nickname?.en || '')}" />
            </div>
            <div class="form-field">
              <label>ป้ายสถานะบน Hero (TH)</label>
              <input name="badgeTh" value="${escapeHTML(p.badge?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Hero Badge (EN)</label>
              <input name="badgeEn" value="${escapeHTML(p.badge?.en || '')}" />
            </div>
            <div class="form-field">
              <label>คำทักทายบรรทัดแรก (TH)</label>
              <input name="heroGreetingTh" value="${escapeHTML(p.heroGreeting?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Hero Greeting (EN)</label>
              <input name="heroGreetingEn" value="${escapeHTML(p.heroGreeting?.en || '')}" />
            </div>
            <div class="form-field">
              <label>ชื่อตัวเน้นบน Hero (TH)</label>
              <input name="heroNameTh" value="${escapeHTML(p.heroName?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Hero Highlight Name (EN)</label>
              <input name="heroNameEn" value="${escapeHTML(p.heroName?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>ข้อความแนะนำตัว Hero (TH)</label>
              <textarea name="heroDescTh" rows="3">${escapeHTML(p.heroDesc?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>Hero Description (EN)</label>
              <textarea name="heroDescEn" rows="3">${escapeHTML(p.heroDesc?.en || '')}</textarea>
            </div>
            <div class="form-field">
              <label>ป้ายไฮไลต์ใต้ปุ่ม Hero (บรรทัดละ 1 ข้อ)</label>
              <textarea name="heroHighlights" rows="3">${escapeHTML((p.heroHighlights || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>รูปโปรไฟล์ (Path หรือ URL)</label>
              <div class="avatar-preview">
                <img src="${escapeHTML(resolveAssetUrl(p.avatar || 'assets/images/profile.jpg'))}" alt="Avatar preview" id="avatarPreviewImg" />
                <input name="avatar" id="avatarUrlInput" value="${escapeHTML(p.avatar || 'assets/images/profile.jpg')}" />
              </div>
            </div>
          </div>
        </div>

        <div class="fieldset-block">
          <div class="fieldset-title"><i class="ri-information-line" aria-hidden="true"></i>ส่วนเกี่ยวกับฉัน (About Me)</div>
          <div class="form-grid">
            <div class="form-field">
              <label>หัวข้อ About (TH)</label>
              <input name="aboutTitleTh" value="${escapeHTML(p.aboutTitle?.th || '')}" />
            </div>
            <div class="form-field">
              <label>About Title (EN)</label>
              <input name="aboutTitleEn" value="${escapeHTML(p.aboutTitle?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>About ย่อหน้าที่ 1 (TH)</label>
              <textarea name="aboutP1Th" rows="2">${escapeHTML(p.aboutP1?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>About Paragraph 1 (EN)</label>
              <textarea name="aboutP1En" rows="2">${escapeHTML(p.aboutP1?.en || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>About ย่อหน้าที่ 2 (TH)</label>
              <textarea name="aboutP2Th" rows="2">${escapeHTML(p.aboutP2?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>About Paragraph 2 (EN)</label>
              <textarea name="aboutP2En" rows="2">${escapeHTML(p.aboutP2?.en || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>About Tags (คั่นด้วยจุลภาค , )</label>
              <input name="aboutTags" value="${escapeHTML((p.aboutTags || []).join(', '))}" />
            </div>
          </div>
        </div>

        <div class="fieldset-block">
          <div class="fieldset-title"><i class="ri-graduation-cap-line" aria-hidden="true"></i>การศึกษา (Education)</div>
          <div class="form-grid">
            <div class="form-field">
              <label>สถาบันการศึกษา (TH)</label>
              <input name="eduSchoolTh" value="${escapeHTML(edu.school?.th || '')}" />
            </div>
            <div class="form-field">
              <label>University (EN)</label>
              <input name="eduSchoolEn" value="${escapeHTML(edu.school?.en || '')}" />
            </div>
            <div class="form-field">
              <label>คณะ / สาขา (TH)</label>
              <input name="eduFacultyTh" value="${escapeHTML(edu.faculty?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Faculty / Major (EN)</label>
              <input name="eduFacultyEn" value="${escapeHTML(edu.faculty?.en || '')}" />
            </div>
            <div class="form-field">
              <label>ช่วงเวลาศึกษา (TH)</label>
              <input name="eduPeriodTh" value="${escapeHTML(edu.period?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Study Period (EN)</label>
              <input name="eduPeriodEn" value="${escapeHTML(edu.period?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>คำอธิบายการศึกษา (TH)</label>
              <textarea name="eduDescTh" rows="2">${escapeHTML(edu.desc?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>Education Description (EN)</label>
              <textarea name="eduDescEn" rows="2">${escapeHTML(edu.desc?.en || '')}</textarea>
            </div>
          </div>
        </div>

        <div class="fieldset-block">
          <div class="fieldset-title"><i class="ri-links-line" aria-hidden="true"></i>ช่องทางการติดต่อ (Contact Links)</div>
          <div class="form-grid">
            <div class="form-field">
              <label>Email (เว้นว่างเพื่อซ่อน)</label>
              <input name="email" value="${escapeHTML(c.email || '')}" />
            </div>
            <div class="form-field">
              <label>LINE ID</label>
              <input name="lineId" value="${escapeHTML(c.lineId || '')}" />
            </div>
            <div class="form-field">
              <label>LINE URL (เว้นว่างเพื่อซ่อน)</label>
              <input name="lineUrl" value="${escapeHTML(c.lineUrl || '')}" />
            </div>
            <div class="form-field">
              <label>GitHub URL (เว้นว่างเพื่อซ่อน)</label>
              <input name="githubUrl" value="${escapeHTML(c.githubUrl || '')}" />
            </div>
            <div class="form-field">
              <label>Instagram URL (เว้นว่างเพื่อซ่อน)</label>
              <input name="instagramUrl" value="${escapeHTML(c.instagramUrl || '')}" />
            </div>
            <div class="form-field">
              <label>เบอร์โทร / Tel (เว้นว่างเพื่อซ่อน)</label>
              <input name="phone" value="${escapeHTML('phone' in c ? (c.phone || '') : '091-836-7373')}" placeholder="เช่น 091-836-7373" />
            </div>
            <div class="form-field">
              <label>TikTok URL (เว้นว่างเพื่อซ่อน)</label>
              <input name="tiktokUrl" value="${escapeHTML('tiktokUrl' in c ? (c.tiktokUrl || '') : 'https://www.tiktok.com/@pakornn_fk')}" placeholder="https://www.tiktok.com/@..." />
            </div>
            <div class="form-field">
              <label>ชื่อที่แสดงบน TikTok</label>
              <input name="tiktokLabel" value="${escapeHTML('tiktokLabel' in c ? (c.tiktokLabel || '') : '@pakornn_fk')}" placeholder="เช่น @pakornn_fk" />
            </div>
          </div>

          <div class="contact-order-wrap">
            <div class="contact-order-head">
              <strong>ลำดับการแสดงผลช่องทางการติดต่อ</strong>
              <small>กดลูกศร ↑ ↓ เพื่อจัดอันดับอันไหนอยู่ก่อน-หลัง แล้วกดบันทึกด้านล่าง</small>
            </div>
            <input type="hidden" name="contactOrder" id="contactOrderInput" value="${escapeHTML(normalizeContactOrder(c.order).join(','))}" />
            <div class="contact-order-list" id="contactOrderList">
              ${normalizeContactOrder(c.order)
                .map((key, idx, arr) => {
                  const meta = CONTACT_CHANNEL_META[key] || { label: key, icon: 'ri-link' };
                  return `
                    <div class="contact-order-item" data-contact-key="${escapeHTML(key)}">
                      <div class="contact-order-info">
                        <span class="contact-order-rank">#${idx + 1}</span>
                        <i class="${escapeHTML(meta.icon)}" aria-hidden="true"></i>
                        <span>${escapeHTML(meta.label)}</span>
                      </div>
                      <div class="contact-order-actions">
                        <button type="button" class="icon-btn" data-contact-move="-1" aria-label="เลื่อนขึ้น" ${idx === 0 ? 'disabled' : ''}>
                          <i class="ri-arrow-up-s-line" aria-hidden="true"></i>
                        </button>
                        <button type="button" class="icon-btn" data-contact-move="1" aria-label="เลื่อนลง" ${idx === arr.length - 1 ? 'disabled' : ''}>
                          <i class="ri-arrow-down-s-line" aria-hidden="true"></i>
                        </button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div class="fieldset-block">
          <div class="fieldset-title"><i class="ri-layout-grid-line" aria-hidden="true"></i>การแสดงผลผลงานหน้าแรก (Projects Display)</div>
          <div class="form-grid">
            <div class="form-field">
              <label>หมวดเริ่มต้นเมื่อเปิดเว็บ (Default Filter)</label>
              <select name="projectDefaultFilter">
                <option value="spotlight" ${(ps.defaultFilter || 'spotlight') === 'spotlight' ? 'selected' : ''}>แนะนำ (Featured)</option>
                <option value="all" ${ps.defaultFilter === 'all' ? 'selected' : ''}>ทั้งหมด (All)</option>
              </select>
            </div>
            <div class="form-field">
              <label>จำนวนโปรเจกต์ต่อรอบก่อนกด "ดูเพิ่มเติม"</label>
              <select name="projectPageSize">
                <option value="4" ${Number(ps.pageSize || 4) === 4 ? 'selected' : ''}>4 ชิ้น (2 แถว - แนะนำ)</option>
                <option value="6" ${Number(ps.pageSize) === 6 ? 'selected' : ''}>6 ชิ้น (3 แถว)</option>
                <option value="8" ${Number(ps.pageSize) === 8 ? 'selected' : ''}>8 ชิ้น (4 แถว)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <span style="font-size:12px;color:var(--text-muted)">แก้ไขแล้วบันทึกทันทีไปยังฐานข้อมูล</span>
          <button type="submit" class="btn btn-primary"><i class="ri-save-3-line" aria-hidden="true"></i>บันทึกข้อมูลส่วนตัวทั้งหมด</button>
        </div>
      </form>
    `;
  }

  // ==================== 5. VISITORS TAB ====================
  function isDeviceIgnored() {
    try {
      return localStorage.getItem(IGNORE_TRACKING_KEY) === '1';
    } catch {
      return false;
    }
  }

  function toLocalDayKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatThaiDateTime(isoStr) {
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return '-';
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(dt);
  }

  function sanitizeHrTag(raw) {
    return String(raw || '')
      .trim()
      .replace(/[^\w.\-@/ก-๙]/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  function buildTaggedUrl(tag) {
    const base = window.location.origin;
    const clean = sanitizeHrTag(tag);
    return clean ? `${base}/?ref=${encodeURIComponent(clean)}` : `${base}/`;
  }

  async function loadVisitorsData(force = false) {
    if (visitorsLoading) return;
    if (visitorsLoaded && !force) return;
    visitorsLoading = true;
    visitorsError = '';
    if (activeTab === 'visitors') renderDashboard();

    try {
      if (isSupabaseMode()) {
        const [stats, sessions] = await Promise.all([
          window.FolioSupabase.getVisitStats(),
          window.FolioSupabase.fetchVisitorSessions(500)
        ]);
        visitorStatsSummary = stats;
        visitorSessions = sessions;
      } else {
        const res = await apiFetch('/api/visitors');
        visitorStatsSummary = res.stats || { total: 0, active: 0 };
        visitorSessions = Array.isArray(res.sessions) ? res.sessions : [];
      }
      visitorsLoaded = true;
    } catch (err) {
      visitorsError = err.message || 'ไม่สามารถโหลดข้อมูลผู้เข้าชมได้';
    } finally {
      visitorsLoading = false;
      if (activeTab === 'visitors') renderDashboard();
    }
  }

  function renderVisitorsTab() {
    const ignored = isDeviceIgnored();
    const now = Date.now();
    const todayDate = new Date();
    const todayKey = toLocalDayKey(todayDate);

    const dayBuckets = [];
    const dayCountMap = new Map();
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() - i);
      const key = toLocalDayKey(d);
      const label = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' }).format(d);
      dayBuckets.push({ key, shortLabel: String(d.getDate()), fullLabel: label, isToday: i === 0 });
      dayCountMap.set(key, 0);
    }

    const sevenDayCutoff = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate() - 6).getTime();
    let todayCount = 0;
    let last7DaysCount = 0;
    let activeFromList = 0;

    const clearedAtIso = portfolio?.profile?.visitorLogClearedAt || '';
    const clearedAtParsed = clearedAtIso ? new Date(clearedAtIso).getTime() : 0;
    const clearedAtMs = Number.isNaN(clearedAtParsed) ? 0 : clearedAtParsed;

    const hiddenCount = clearedAtMs > 0
      ? visitorSessions.filter((s) => {
          const t = new Date(s.created_at).getTime();
          return !Number.isNaN(t) && t <= clearedAtMs;
        }).length
      : 0;

    const visibleSessions = clearedAtMs > 0 && !showArchivedVisitorLogs
      ? visitorSessions.filter((s) => {
          const createdMs = new Date(s.created_at).getTime();
          return Number.isNaN(createdMs) || createdMs > clearedAtMs;
        })
      : visitorSessions;

    const projectClicks = new Map();
    const refCounts = new Map();

    visitorSessions.forEach((s) => {
      const createdMs = new Date(s.created_at).getTime();
      const lastSeenMs = new Date(s.last_seen_at).getTime();
      if (!Number.isNaN(lastSeenMs) && now - lastSeenMs <= 2 * 60 * 1000) {
        activeFromList += 1;
      }
      if (!Number.isNaN(createdMs)) {
        const dKey = toLocalDayKey(new Date(createdMs));
        if (dKey === todayKey) todayCount += 1;
        if (createdMs >= sevenDayCutoff) last7DaysCount += 1;
        if (dayCountMap.has(dKey)) {
          dayCountMap.set(dKey, dayCountMap.get(dKey) + 1);
        }
      }

      const viewed = Array.isArray(s.projects_viewed) ? s.projects_viewed : [];
      viewed.forEach((pid) => {
        projectClicks.set(pid, (projectClicks.get(pid) || 0) + 1);
      });
    });

    visibleSessions.forEach((s) => {
      const ref = String(s.ref_tag || 'direct').trim() || 'direct';
      refCounts.set(ref, (refCounts.get(ref) || 0) + 1);
    });

    if (visitorRefFilter !== 'all' && visitorRefFilter !== 'tagged' && !refCounts.has(visitorRefFilter)) {
      visitorRefFilter = 'all';
    }

    const activeNow = Math.max(Number(visitorStatsSummary.active || 0), activeFromList);
    const totalVisits = Math.max(Number(visitorStatsSummary.total || 0), visitorSessions.length);
    const maxDay = Math.max(1, ...Array.from(dayCountMap.values()));

    const projectTitleMap = new Map(
      (portfolio.projects || []).map((p) => [p.id, p.title?.th || p.title?.en || p.id])
    );

    const topProjects = Array.from(projectClicks.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const maxProjClicks = topProjects.length ? topProjects[0][1] : 1;

    const topRefs = Array.from(refCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const filteredLogs = visibleSessions
      .filter((s) => {
        const ref = String(s.ref_tag || 'direct');
        if (visitorRefFilter === 'all') return true;
        if (visitorRefFilter === 'tagged') return ref !== 'direct';
        return ref === visitorRefFilter;
      })
      .slice(0, 40);

    const generatedUrl = buildTaggedUrl(hrTagDraft);

    return `
      <div class="visitors-toolbar">
        <div class="visitors-toolbar-meta">
          <span class="status-pill ${ignored ? 'is-done' : 'is-soon'}">
            <i class="${ignored ? 'ri-shield-check-line' : 'ri-eye-line'}" aria-hidden="true"></i>
            ${ignored ? 'ปิดการนับเครื่องนี้แล้ว' : 'เครื่องนี้ยังถูกนับเมื่อเปิดหน้าหลัก'}
          </span>
          <span>ไม่เก็บ IP หรือข้อมูลส่วนตัว · 1 session นับ 1 ครั้ง</span>
        </div>
        <div class="btn-group">
          <button type="button" class="btn ${ignored ? 'btn-ignore-active' : 'btn-secondary'}" id="toggleIgnoreDeviceBtn">
            <i class="${ignored ? 'ri-checkbox-circle-line' : 'ri-user-unfollow-line'}" aria-hidden="true"></i>
            ${ignored ? 'ไม่นับเครื่องนี้ (เปิดอยู่)' : 'ไม่นับเครื่องนี้'}
          </button>
          <button type="button" class="btn btn-secondary" id="refreshVisitorsBtn" ${visitorsLoading ? 'disabled' : ''}>
            <i class="ri-refresh-line" aria-hidden="true"></i>
            ${visitorsLoading ? 'กำลังโหลด...' : 'รีเฟรช'}
          </button>
        </div>
      </div>

      ${
        visitorsError
          ? `<div class="admin-panel" style="margin-bottom:18px;border-color:rgba(245,158,11,0.4)">
              <strong style="color:var(--amber)">ยังเชื่อมต่อตารางผู้เข้าชมใน Supabase ไม่สำเร็จ</strong>
              <p style="margin:6px 0 0;font-size:13px;color:var(--text-secondary)">
                ตรวจสอบว่าได้นำไฟล์ <code>supabase/visitor_analytics.sql</code> ไป Run ใน Supabase SQL Editor แล้ว (${escapeHTML(visitorsError)})
              </p>
            </div>`
          : ''
      }

      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">
            ${activeNow > 0 ? '<span class="kpi-live-dot" aria-hidden="true"></span>' : ''}
            กำลังดูตอนนี้
          </span>
          <strong class="kpi-value">${activeNow.toLocaleString('en-US')}</strong>
          <span class="kpi-sub">Active ใน 2 นาทีล่าสุด</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label"><i class="ri-sun-line" aria-hidden="true"></i>วันนี้</span>
          <strong class="kpi-value">${todayCount.toLocaleString('en-US')}</strong>
          <span class="kpi-sub">ผู้เข้าชมตั้งแต่เที่ยงคืน</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label"><i class="ri-calendar-line" aria-hidden="true"></i>7 วันล่าสุด</span>
          <strong class="kpi-value">${last7DaysCount.toLocaleString('en-US')}</strong>
          <span class="kpi-sub">รอบสัปดาห์ล่าสุด</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label"><i class="ri-bar-chart-grouped-line" aria-hidden="true"></i>ทั้งหมด</span>
          <strong class="kpi-value">${totalVisits.toLocaleString('en-US')}</strong>
          <span class="kpi-sub">Unique sessions สะสม</span>
        </div>
      </div>

      <section class="admin-panel chart-panel">
        <div class="admin-panel-head" style="margin-bottom:4px">
          <h2>ยอดเข้าชม 14 วันย้อนหลัง</h2>
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted)">LAST 14 DAYS</span>
        </div>
        <div class="bar-chart" role="img" aria-label="14-day visitor bar chart">
          ${dayBuckets
            .map((day) => {
              const count = dayCountMap.get(day.key) || 0;
              const pct = count > 0 ? Math.max(10, Math.round((count / maxDay) * 100)) : 0;
              return `
                <div class="bar-col ${day.isToday ? 'is-today' : ''} ${count === 0 ? 'is-empty' : ''}" title="${escapeHTML(day.fullLabel)}: ${count} visits">
                  <div class="bar-track">
                    <span class="bar-count">${count > 0 ? count : ''}</span>
                    <span class="bar-fill" style="height:${count > 0 ? `${pct}%` : '3px'}"></span>
                  </div>
                  <span class="bar-label">${escapeHTML(day.shortLabel)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <div class="analytics-split">
        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>โปรเจกต์ที่ถูกกดดูบ่อยที่สุด</h2>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted)">MODAL CLICKS</span>
          </div>
          ${
            topProjects.length
              ? `<div class="rank-list">
                  ${topProjects
                    .map(([pid, count]) => {
                      const title = projectTitleMap.get(pid) || pid;
                      const pct = Math.max(8, Math.round((count / maxProjClicks) * 100));
                      return `
                        <div class="rank-item">
                          <div class="rank-row">
                            <span class="rank-title">${escapeHTML(title)}</span>
                            <span class="rank-num">${count} ครั้ง</span>
                          </div>
                          <div class="rank-bar"><span style="width:${pct}%"></span></div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
              : '<div class="empty-hint" style="margin:0">ยังไม่มีสถิติการกดดูรายละเอียดโปรเจกต์</div>'
          }
        </section>

        <section class="admin-panel">
          <div class="admin-panel-head">
            <h2>สร้างลิงก์ติดแท็กไว้ส่อง HR (?ref=)</h2>
            <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted)">REF TAGGER</span>
          </div>
          <div class="ref-builder-box">
            <div class="ref-input-row">
              <input id="hrRefInput" type="text" value="${escapeHTML(hrTagDraft)}" placeholder="เช่น resume, agoda, scb, line" />
              <button type="button" class="btn btn-primary" id="copyHrLinkBtn">
                <i class="ri-file-copy-line" aria-hidden="true"></i>คัดลอกลิงก์
              </button>
            </div>
            <div class="ref-presets">
              ${['resume', 'agoda', 'scb', 'linkedin', 'github']
                .map(
                  (preset) =>
                    `<button type="button" class="ref-chip-btn ${hrTagDraft === preset ? 'active' : ''}" data-hr-preset="${preset}">?ref=${preset}</button>`
                )
                .join('')}
            </div>
            <div class="ref-preview-box" id="hrLinkPreview">${escapeHTML(generatedUrl)}</div>

            ${
              topRefs.length
                ? `<div>
                    <small style="display:block;font-size:11px;color:var(--text-muted);margin-bottom:6px">แหล่งที่มาที่พบ (กดเพื่อกรองรายการด้านล่าง):</small>
                    <div class="ref-presets">
                      <button type="button" class="ref-chip-btn ${visitorRefFilter === 'all' ? 'active' : ''}" data-filter-ref="all">ทั้งหมด (${visibleSessions.length})</button>
                      <button type="button" class="ref-chip-btn ${visitorRefFilter === 'tagged' ? 'active' : ''}" data-filter-ref="tagged">เฉพาะติดแท็ก</button>
                      ${topRefs
                        .map(
                          ([ref, count]) =>
                            `<button type="button" class="ref-chip-btn ${visitorRefFilter === ref ? 'active' : ''}" data-filter-ref="${escapeHTML(ref)}">${escapeHTML(ref)} (${count})</button>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>
        </section>
      </div>

      <section class="admin-panel">
        <div class="admin-panel-head">
          <div>
            <h2>รายการเข้าชมล่าสุด (${filteredLogs.length})</h2>
            ${
              clearedAtMs > 0 && !showArchivedVisitorLogs
                ? `<small style="font-size:11.5px;color:var(--text-muted)">เคลียร์รายการล่าสุดเมื่อ ${escapeHTML(formatThaiDateTime(clearedAtIso))} · ยอดเข้าชมรวมทั้งหมดยังอยู่ครบ</small>`
                : ''
            }
          </div>
          <div class="btn-group">
            ${
              hiddenCount > 0
                ? `<button type="button" class="btn btn-secondary" id="toggleArchivedLogsBtn" style="padding:7px 12px;font-size:12px">
                    <i class="${showArchivedVisitorLogs ? 'ri-eye-off-line' : 'ri-history-line'}" aria-hidden="true"></i>
                    ${showArchivedVisitorLogs ? 'ซ่อนประวัติเก่า' : `ดูประวัติเก่า (+${hiddenCount})`}
                  </button>`
                : ''
            }
            <button type="button" class="btn btn-ghost" id="clearVisitorLogsBtn" style="padding:7px 12px;font-size:12px" ${filteredLogs.length === 0 && !showArchivedVisitorLogs ? 'disabled' : ''}>
              <i class="ri-delete-bin-6-line" aria-hidden="true"></i>
              เคลียร์ประวัติรายการ
            </button>
          </div>
        </div>
        ${
          filteredLogs.length
            ? `<div class="visit-log-list">
                ${filteredLogs
                  .map((s) => {
                    const viewed = Array.isArray(s.projects_viewed) ? s.projects_viewed : [];
                    const ref = String(s.ref_tag || 'direct');
                    const isOnline = !Number.isNaN(new Date(s.last_seen_at).getTime()) && now - new Date(s.last_seen_at).getTime() <= 2 * 60 * 1000;
                    return `
                      <div class="visit-log-item">
                        <div class="visit-log-line">
                          ${isOnline ? '<span class="kpi-live-dot" title="Online now" aria-hidden="true"></span>' : ''}
                          <span>${escapeHTML(formatThaiDateTime(s.created_at))}</span>
                          <span aria-hidden="true">·</span>
                          <span>${escapeHTML(s.device_type || 'Desktop')}</span>
                          <span aria-hidden="true">·</span>
                          <span class="visit-ref-badge ${ref === 'direct' ? 'is-direct' : ''}">มาจาก ${escapeHTML(ref)}</span>
                          <span aria-hidden="true">·</span>
                          <span>${viewed.length ? `เปิด ${viewed.length} โปรเจกต์` : 'ดูหน้าหลัก'}</span>
                        </div>
                        ${
                          viewed.length
                            ? `<div class="visit-projects-row">
                                ${viewed.map((pid) => `<span class="chip">${escapeHTML(projectTitleMap.get(pid) || pid)}</span>`).join('')}
                              </div>`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
            : '<div class="empty-hint" style="margin:0">ยังไม่มีรายการเข้าชมในตัวกรองนี้</div>'
        }
      </section>
    `;
  }

  // ==================== DASHBOARD SHELL ====================
  function renderDashboard() {
    const root = document.getElementById('adminApp');
    const tabHtml =
      activeTab === 'projects'
        ? renderProjectsTab()
        : activeTab === 'internships'
        ? renderInternshipsTab()
        : activeTab === 'skills'
        ? renderSkillsTab()
        : activeTab === 'visitors'
        ? renderVisitorsTab()
        : renderProfileTab();

    const totalInternSites = (portfolio.internships || []).reduce((n, i) => n + (i.websites || []).length, 0);

    root.innerHTML = `
      <div class="admin-toolbar">
        <div>
          <strong style="font-size:18px">Portfolio CMS</strong>
          <div class="admin-stats-strip">
            <span id="storageBadge" class="status-pill is-accent">Checking storage...</span>
            <span class="chip">${(portfolio.projects || []).length} Projects</span>
            <span class="chip">${(portfolio.skills || []).length} Skill Groups</span>
            <span class="chip">${(portfolio.internships || []).length} Internships · ${totalInternSites} Webs</span>
          </div>
        </div>
        <div class="nav-actions">
          <button type="button" class="btn btn-secondary" id="exportJsonBtn"><i class="ri-download-2-line" aria-hidden="true"></i>Export JSON</button>
          <button type="button" class="btn btn-ghost" id="logoutBtn"><i class="ri-logout-box-r-line" aria-hidden="true"></i>Sign Out</button>
        </div>
      </div>

      <div class="admin-tabs">
        <button type="button" class="admin-tab ${activeTab === 'projects' ? 'active' : ''}" data-tab="projects"><i class="ri-folder-3-line" aria-hidden="true"></i>โปรเจกต์ (Projects)</button>
        <button type="button" class="admin-tab ${activeTab === 'internships' ? 'active' : ''}" data-tab="internships"><i class="ri-briefcase-4-line" aria-hidden="true"></i>ฝึกงาน &amp; เว็บไซต์ย่อย</button>
        <button type="button" class="admin-tab ${activeTab === 'skills' ? 'active' : ''}" data-tab="skills"><i class="ri-tools-line" aria-hidden="true"></i>ทักษะ (Skills)</button>
        <button type="button" class="admin-tab ${activeTab === 'profile' ? 'active' : ''}" data-tab="profile"><i class="ri-user-settings-line" aria-hidden="true"></i>ข้อมูลส่วนตัว &amp; การศึกษา</button>
        <button type="button" class="admin-tab ${activeTab === 'visitors' ? 'active' : ''}" data-tab="visitors"><i class="ri-bar-chart-2-line" aria-hidden="true"></i>ผู้เข้าชม (Visitors)</button>
      </div>

      ${tabHtml}
    `;

    const isCloud = portfolio.mode === 'supabase';
    const isMysql = portfolio.mode === 'mysql';
    const badge = document.getElementById('storageBadge');
    badge.className = `status-pill ${isCloud || isMysql ? 'is-done' : 'is-soon'}`;
    badge.innerHTML = isCloud
      ? '<i class="ri-cloud-line" aria-hidden="true"></i>Supabase (Cloud PostgreSQL)'
      : isMysql
      ? '<i class="ri-database-2-line" aria-hidden="true"></i>MySQL + JSON Mirror'
      : '<i class="ri-file-code-line" aria-hidden="true"></i>JSON Local Mode';

    bindDashboardEvents();
  }

  async function saveInternshipChapter(chapter) {
    if (isSupabaseMode()) {
      await window.FolioSupabase.updateInternship(chapter.id, chapter);
    } else {
      await apiFetch(`/api/internships/${encodeURIComponent(chapter.id)}`, {
        method: 'PUT',
        body: JSON.stringify(chapter)
      });
    }
    await refreshData();
    renderDashboard();
  }

  function swapArrayItem(arr, index, dir) {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= arr.length) return false;
    const copy = [...arr];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    return copy;
  }

  function bindLiveHelpers() {
    document.querySelectorAll('[data-icon-input]').forEach((input) => {
      input.addEventListener('input', () => {
        const preview = document.querySelector(`[data-icon-preview="${input.dataset.iconInput}"]`);
        if (preview) {
          preview.innerHTML = `<i class="${escapeHTML(input.value.trim() || 'ri-question-line')}" aria-hidden="true"></i>`;
        }
      });
    });

    document.querySelectorAll('[data-chip-input]').forEach((input) => {
      input.addEventListener('input', () => {
        const box = document.getElementById(input.dataset.chipInput);
        if (box) {
          box.innerHTML = splitCsv(input.value)
            .map((t) => `<span class="chip">${escapeHTML(t)}</span>`)
            .join('');
        }
      });
    });

    const avatarInput = document.getElementById('avatarUrlInput');
    const avatarImg = document.getElementById('avatarPreviewImg');
    if (avatarInput && avatarImg) {
      avatarInput.addEventListener('input', () => {
        avatarImg.src = resolveAssetUrl(avatarInput.value.trim() || 'assets/images/profile.jpg');
      });
    }
  }

  function bindDashboardEvents() {
    bindLiveHelpers();

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        renderDashboard();
        if (activeTab === 'visitors') {
          loadVisitorsData(false);
        }
      });
    });

    // -------- Visitors Tab Events --------
    document.getElementById('refreshVisitorsBtn')?.addEventListener('click', () => {
      loadVisitorsData(true);
    });

    document.getElementById('toggleIgnoreDeviceBtn')?.addEventListener('click', () => {
      const next = !isDeviceIgnored();
      try {
        localStorage.setItem(IGNORE_TRACKING_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      renderDashboard();
      showToast(next ? 'เปิดโหมด "ไม่นับเครื่องนี้" แล้ว' : 'ปิดโหมดไม่นับเครื่องนี้แล้ว');
    });

    document.getElementById('hrRefInput')?.addEventListener('input', (e) => {
      hrTagDraft = e.target.value;
      const preview = document.getElementById('hrLinkPreview');
      if (preview) preview.textContent = buildTaggedUrl(hrTagDraft);
    });

    document.querySelectorAll('[data-hr-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        hrTagDraft = btn.dataset.hrPreset || 'resume';
        renderDashboard();
      });
    });

    document.getElementById('copyHrLinkBtn')?.addEventListener('click', async () => {
      const url = buildTaggedUrl(hrTagDraft);
      try {
        await navigator.clipboard.writeText(url);
        showToast(`คัดลอกลิงก์แล้ว: ${url}`);
      } catch {
        showToast(url);
      }
    });

    document.querySelectorAll('[data-filter-ref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        visitorRefFilter = btn.dataset.filterRef || 'all';
        renderDashboard();
      });
    });

    document.getElementById('toggleArchivedLogsBtn')?.addEventListener('click', () => {
      showArchivedVisitorLogs = !showArchivedVisitorLogs;
      renderDashboard();
    });

    document.getElementById('clearVisitorLogsBtn')?.addEventListener('click', async () => {
      if (!confirm('เคลียร์ประวัติในแผงรายการเข้าชมล่าสุด? (ยอดเข้าชมรวมและการ์ดสรุปจะยังคงอยู่ครบ)')) return;
      const clearedAt = new Date().toISOString();
      const updated = {
        ...portfolio.profile,
        visitorLogClearedAt: clearedAt
      };
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.saveProfile(updated);
        } else {
          await apiFetch('/api/profile', { method: 'PUT', body: JSON.stringify(updated) });
        }
        portfolio.profile = updated;
        visitorRefFilter = 'all';
        showArchivedVisitorLogs = false;
        renderDashboard();
        showToast('เคลียร์รายการเข้าชมล่าสุดแล้ว (ยอดรวมทั้งหมดยังอยู่ครบ)');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('logoutBtn')?.addEventListener('click', async () => {
      if (isSupabaseMode()) {
        await window.FolioSupabase.signOut().catch(() => {});
      } else {
        setToken('');
      }
      renderAuthGate();
    });

    document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(portfolio, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'portfolio-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    // -------- Projects Events --------
    document.getElementById('projectSearchInput')?.addEventListener('input', (e) => {
      projectSearch = e.target.value;
      renderDashboard();
      const input = document.getElementById('projectSearchInput');
      if (input) {
        input.focus();
        input.setSelectionRange(projectSearch.length, projectSearch.length);
      }
    });

    document.getElementById('projectFilterSelect')?.addEventListener('change', (e) => {
      projectFilter = e.target.value;
      renderDashboard();
    });

    document.querySelectorAll('[data-select-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedProjectId = btn.dataset.selectProject;
        draftProject = null;
        renderDashboard();
      });
    });

    document.getElementById('newProjectBtn')?.addEventListener('click', () => {
      selectedProjectId = '__new__';
      draftProject = null;
      renderDashboard();
    });

    document.getElementById('duplicateProjectBtn')?.addEventListener('click', () => {
      const src = (portfolio.projects || []).find((p) => p.id === selectedProjectId);
      if (!src) return;
      draftProject = {
        ...JSON.parse(JSON.stringify(src)),
        id: `${src.id}-copy`,
        title: { th: `${src.title?.th || ''} (สำเนา)`, en: `${src.title?.en || ''} (Copy)` },
        sortOrder: (portfolio.projects || []).length + 1
      };
      selectedProjectId = '__new__';
      renderDashboard();
      showToast('สร้างร่างสำเนาแล้ว กด "สร้างโปรเจกต์ใหม่" เพื่อบันทึก');
    });

    document.getElementById('projectForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const isNew = selectedProjectId === '__new__' || !(portfolio.projects || []).some((p) => p.id === selectedProjectId);
      const payload = {
        id: fd.get('id') || undefined,
        groupType: fd.get('groupType'),
        kind: fd.get('kind') || 'Personal',
        isSpotlight: fd.get('isSpotlight') === 'on',
        icon: fd.get('icon') || 'ri-window-line',
        previewType: fd.get('previewType'),
        previewStyle: fd.get('previewStyle'),
        previewHeadline: fd.get('previewHeadline'),
        previewSubline: fd.get('previewSubline'),
        addressUrl: fd.get('addressUrl'),
        category: { th: fd.get('categoryTh'), en: fd.get('categoryEn') },
        title: { th: fd.get('titleTh'), en: fd.get('titleEn') },
        desc: { th: fd.get('descTh'), en: fd.get('descEn') },
        tech: splitCsv(fd.get('tech')),
        features: { th: splitLines(fd.get('featuresTh')), en: splitLines(fd.get('featuresEn')) },
        learnings: { th: splitLines(fd.get('learningsTh')), en: splitLines(fd.get('learningsEn')) },
        links: {
          live: fd.get('live') || null,
          github: fd.get('github') || null,
          figma: fd.get('figma') || null,
          report: fd.get('report') || null,
          slides: fd.get('slides') || null,
          certificate: fd.get('certificate') || null,
          doc: fd.get('doc') || null
        },
        sortOrder: Number(fd.get('sortOrder') || 0)
      };

      try {
        const result = isSupabaseMode()
          ? isNew
            ? await window.FolioSupabase.createProject(payload)
            : await window.FolioSupabase.updateProject(selectedProjectId, payload)
          : isNew
          ? await apiFetch('/api/projects', { method: 'POST', body: JSON.stringify(payload) })
          : await apiFetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, {
              method: 'PUT',
              body: JSON.stringify(payload)
            });
        selectedProjectId = result.project.id;
        draftProject = null;
        await refreshData();
        renderDashboard();
        showToast(isNew ? 'เพิ่มโปรเจกต์เรียบร้อย' : 'บันทึกโปรเจกต์เรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('deleteProjectBtn')?.addEventListener('click', async () => {
      if (!confirm('ยืนยันการลบโปรเจกต์นี้?')) return;
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.deleteProject(selectedProjectId);
        } else {
          await apiFetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, { method: 'DELETE' });
        }
        selectedProjectId = null;
        await refreshData();
        renderDashboard();
        showToast('ลบโปรเจกต์เรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });

    // -------- Internships & Sub-items Events --------
    document.querySelectorAll('[data-select-intern]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedInternshipId = btn.dataset.selectIntern;
        showWebsiteForm = false;
        showHighlightForm = false;
        showRoadmapForm = false;
        renderDashboard();
      });
    });

    document.getElementById('newInternshipBtn')?.addEventListener('click', () => {
      selectedInternshipId = '__new__';
      internSubTab = 'general';
      showWebsiteForm = false;
      showHighlightForm = false;
      showRoadmapForm = false;
      renderDashboard();
    });

    document.querySelectorAll('[data-intern-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        internSubTab = btn.dataset.internSub;
        showWebsiteForm = false;
        showHighlightForm = false;
        showRoadmapForm = false;
        renderDashboard();
      });
    });

    document.getElementById('internshipForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const isNewChapter =
        selectedInternshipId === '__new__' || !(portfolio.internships || []).some((i) => i.id === selectedInternshipId);
      const existing = (portfolio.internships || []).find((i) => i.id === selectedInternshipId) || {};

      const payload = {
        ...existing,
        id: fd.get('id') || undefined,
        yearNumber: Number(fd.get('yearNumber') || 1),
        status: fd.get('status'),
        badge: { th: fd.get('badgeTh'), en: fd.get('badgeEn') },
        termLabel: { th: fd.get('termTh'), en: fd.get('termEn') },
        title: { th: fd.get('titleTh'), en: fd.get('titleEn') },
        period: { th: fd.get('periodTh'), en: fd.get('periodEn') },
        organization: { th: fd.get('orgTh'), en: fd.get('orgEn') },
        role: { th: fd.get('roleTh'), en: fd.get('roleEn') },
        summary: { th: fd.get('summaryTh'), en: fd.get('summaryEn') },
        highlights: existing.highlights || [],
        websites: existing.websites || [],
        roadmapNotes: existing.roadmapNotes || []
      };

      try {
        const res = isSupabaseMode()
          ? isNewChapter
            ? await window.FolioSupabase.createInternship(payload)
            : await window.FolioSupabase.updateInternship(selectedInternshipId, payload)
          : isNewChapter
          ? await apiFetch('/api/internships', { method: 'POST', body: JSON.stringify(payload) })
          : await apiFetch(`/api/internships/${encodeURIComponent(selectedInternshipId)}`, {
              method: 'PUT',
              body: JSON.stringify(payload)
            });
        selectedInternshipId = res.internship.id;
        await refreshData();
        renderDashboard();
        showToast(isNewChapter ? 'สร้างปีฝึกงานใหม่แล้ว' : 'บันทึกข้อมูลฝึกงานแล้ว');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('deleteInternshipBtn')?.addEventListener('click', async () => {
      if (!confirm('ยืนยันการลบปีฝึกงานนี้พร้อมเว็บไซต์ย่อยทั้งหมดข้างใน?')) return;
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.deleteInternship(selectedInternshipId);
        } else {
          await apiFetch(`/api/internships/${encodeURIComponent(selectedInternshipId)}`, { method: 'DELETE' });
        }
        selectedInternshipId = null;
        await refreshData();
        renderDashboard();
        showToast('ลบปีฝึกงานเรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });

    // Websites CRUD inside selected internship
    document.getElementById('addInternWebsiteBtn')?.addEventListener('click', () => {
      editingWebsiteIdx = -1;
      showWebsiteForm = true;
      renderDashboard();
    });

    document.getElementById('cancelWebsiteFormBtn')?.addEventListener('click', () => {
      showWebsiteForm = false;
      renderDashboard();
    });

    document.querySelectorAll('[data-edit-website]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingWebsiteIdx = Number(btn.dataset.editWebsite);
        showWebsiteForm = true;
        renderDashboard();
      });
    });

    document.querySelectorAll('[data-move-website]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const chapter = portfolio.internships.find((i) => i.id === selectedInternshipId);
        const nextSites = swapArrayItem(
          chapter.websites || [],
          Number(btn.dataset.moveWebsite),
          Number(btn.dataset.dir)
        );
        if (!nextSites) return;
        try {
          await saveInternshipChapter({ ...chapter, websites: nextSites });
          showToast('จัดลำดับเว็บไซต์ย่อยแล้ว');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    document.querySelectorAll('[data-delete-website]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('ลบเว็บไซต์ย่อยนี้ออกจากหน้าฝึกงาน?')) return;
        const chapter = portfolio.internships.find((i) => i.id === selectedInternshipId);
        const idx = Number(btn.dataset.deleteWebsite);
        const nextSites = (chapter.websites || []).filter((_, i) => i !== idx);
        showWebsiteForm = false;
        try {
          await saveInternshipChapter({ ...chapter, websites: nextSites });
          showToast('ลบเว็บไซต์ย่อยแล้ว');
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    document.getElementById('internWebsiteForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const chapter = portfolio.internships.find((i) => i.id === selectedInternshipId);
      const nextSite = {
        code: String(fd.get('code') || '').trim(),
        style: fd.get('style') || 'sky',
        icon: String(fd.get('icon') || 'ri-global-line').trim(),
        domain: String(fd.get('domain') || '').trim(),
        brand: String(fd.get('brand') || '').trim(),
        menu: String(fd.get('menu') || '').trim(),
        kicker: String(fd.get('kicker') || '').trim(),
        headline: String(fd.get('headline') || '').trim(),
        tagline: String(fd.get('tagline') || '').trim(),
        title: {
          th: String(fd.get('titleTh') || '').trim(),
          en: String(fd.get('titleEn') || '').trim()
        },
        description: {
          th: String(fd.get('descTh') || '').trim(),
          en: String(fd.get('descEn') || '').trim()
        },
        url: String(fd.get('url') || '').trim()
      };

      const sites = [...(chapter.websites || [])];
      if (editingWebsiteIdx >= 0 && editingWebsiteIdx < sites.length) {
        sites[editingWebsiteIdx] = nextSite;
      } else {
        sites.push(nextSite);
      }
      showWebsiteForm = false;
      try {
        await saveInternshipChapter({ ...chapter, websites: sites });
        showToast('บันทึกเว็บไซต์ย่อยเรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });

    // Highlights & Roadmap CRUD helper
    function bindPillarEvents(kind, fieldKey, getFlags, setFlags) {
      document.getElementById(`add_${kind}_btn`)?.addEventListener('click', () => {
        setFlags(-1, true);
        renderDashboard();
      });
      document.getElementById(`cancel_${kind}_btn`)?.addEventListener('click', () => {
        setFlags(-1, false);
        renderDashboard();
      });
      document.querySelectorAll(`[data-edit-${kind}]`).forEach((btn) => {
        btn.addEventListener('click', () => {
          setFlags(Number(btn.getAttribute(`data-edit-${kind}`)), true);
          renderDashboard();
        });
      });
      document.querySelectorAll(`[data-move-${kind}]`).forEach((btn) => {
        btn.addEventListener('click', async () => {
          const chapter = portfolio.internships.find((i) => i.id === selectedInternshipId);
          const nextArr = swapArrayItem(
            chapter[fieldKey] || [],
            Number(btn.getAttribute(`data-move-${kind}`)),
            Number(btn.dataset.dir)
          );
          if (!nextArr) return;
          try {
            await saveInternshipChapter({ ...chapter, [fieldKey]: nextArr });
            showToast('จัดลำดับเรียบร้อย');
          } catch (err) {
            showToast(err.message);
          }
        });
      });
      document.querySelectorAll(`[data-delete-${kind}]`).forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('ยืนยันการลบรายการนี้?')) return;
          const chapter = portfolio.internships.find((i) => i.id === selectedInternshipId);
          const idx = Number(btn.getAttribute(`data-delete-${kind}`));
          const nextArr = (chapter[fieldKey] || []).filter((_, i) => i !== idx);
          setFlags(-1, false);
          try {
            await saveInternshipChapter({ ...chapter, [fieldKey]: nextArr });
            showToast('ลบรายการเรียบร้อย');
          } catch (err) {
            showToast(err.message);
          }
        });
      });
      document.getElementById(`${kind}Form`)?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const fd = new FormData(event.target);
        const chapter = portfolio.internships.find((i) => i.id === selectedInternshipId);
        const item = {
          code: String(fd.get('code') || '').trim(),
          icon: String(fd.get('icon') || 'ri-check-double-line').trim(),
          title: { th: String(fd.get('titleTh') || '').trim(), en: String(fd.get('titleEn') || '').trim() },
          desc: { th: String(fd.get('descTh') || '').trim(), en: String(fd.get('descEn') || '').trim() }
        };
        const arr = [...(chapter[fieldKey] || [])];
        const { idx } = getFlags();
        if (idx >= 0 && idx < arr.length) arr[idx] = item;
        else arr.push(item);
        setFlags(-1, false);
        try {
          await saveInternshipChapter({ ...chapter, [fieldKey]: arr });
          showToast('บันทึกรายการเรียบร้อย');
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    bindPillarEvents(
      'highlight',
      'highlights',
      () => ({ idx: editingHighlightIdx }),
      (idx, show) => {
        editingHighlightIdx = idx;
        showHighlightForm = show;
      }
    );

    bindPillarEvents(
      'roadmap',
      'roadmapNotes',
      () => ({ idx: editingRoadmapIdx }),
      (idx, show) => {
        editingRoadmapIdx = idx;
        showRoadmapForm = show;
      }
    );

    // -------- Skills Events --------
    document.querySelectorAll('[data-select-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSkillId = btn.dataset.selectSkill;
        renderDashboard();
      });
    });

    document.getElementById('newSkillBtn')?.addEventListener('click', () => {
      selectedSkillId = '__new__';
      renderDashboard();
    });

    document.getElementById('skillForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const isNew = selectedSkillId === '__new__' || !(portfolio.skills || []).some((s) => s.id === selectedSkillId);
      const payload = {
        id: fd.get('id') || undefined,
        icon: fd.get('icon') || 'ri-code-s-slash-line',
        title: { th: fd.get('titleTh'), en: fd.get('titleEn') },
        items: splitCsv(fd.get('items')),
        sortOrder: Number(fd.get('sortOrder') || 0)
      };
      try {
        const res = isSupabaseMode()
          ? isNew
            ? await window.FolioSupabase.createSkillGroup(payload)
            : await window.FolioSupabase.updateSkillGroup(selectedSkillId, payload)
          : isNew
          ? await apiFetch('/api/skills', { method: 'POST', body: JSON.stringify(payload) })
          : await apiFetch(`/api/skills/${encodeURIComponent(selectedSkillId)}`, {
              method: 'PUT',
              body: JSON.stringify(payload)
            });
        selectedSkillId = res.skill.id;
        await refreshData();
        renderDashboard();
        showToast('บันทึกกลุ่มทักษะเรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('deleteSkillBtn')?.addEventListener('click', async () => {
      if (!confirm('ยืนยันการลบกลุ่มทักษะนี้?')) return;
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.deleteSkillGroup(selectedSkillId);
        } else {
          await apiFetch(`/api/skills/${encodeURIComponent(selectedSkillId)}`, { method: 'DELETE' });
        }
        selectedSkillId = null;
        await refreshData();
        renderDashboard();
        showToast('ลบกลุ่มทักษะเรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });

    // -------- Profile Events --------
    const contactOrderListEl = document.getElementById('contactOrderList');
    const contactOrderInputEl = document.getElementById('contactOrderInput');
    if (contactOrderListEl && contactOrderInputEl) {
      const syncContactOrderDom = () => {
        const items = Array.from(contactOrderListEl.querySelectorAll('.contact-order-item'));
        const keys = items.map((el, idx) => {
          const rankEl = el.querySelector('.contact-order-rank');
          if (rankEl) rankEl.textContent = `#${idx + 1}`;
          const upBtn = el.querySelector('[data-contact-move="-1"]');
          const downBtn = el.querySelector('[data-contact-move="1"]');
          if (upBtn) upBtn.disabled = idx === 0;
          if (downBtn) downBtn.disabled = idx === items.length - 1;
          return el.dataset.contactKey;
        });
        contactOrderInputEl.value = keys.join(',');
      };

      contactOrderListEl.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-contact-move]');
        if (!btn) return;
        const item = btn.closest('.contact-order-item');
        if (!item) return;
        const dir = Number(btn.dataset.contactMove);
        if (dir < 0 && item.previousElementSibling) {
          contactOrderListEl.insertBefore(item, item.previousElementSibling);
          syncContactOrderDom();
        } else if (dir > 0 && item.nextElementSibling) {
          contactOrderListEl.insertBefore(item.nextElementSibling, item);
          syncContactOrderDom();
        }
      });
    }

    document.getElementById('profileForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const updated = {
        ...portfolio.profile,
        fullName: { th: fd.get('fullNameTh'), en: fd.get('fullNameEn') },
        nickname: { th: fd.get('nicknameTh'), en: fd.get('nicknameEn') },
        badge: { th: fd.get('badgeTh'), en: fd.get('badgeEn') },
        heroGreeting: { th: fd.get('heroGreetingTh'), en: fd.get('heroGreetingEn') },
        heroName: { th: fd.get('heroNameTh'), en: fd.get('heroNameEn') },
        heroDesc: { th: fd.get('heroDescTh'), en: fd.get('heroDescEn') },
        heroHighlights: splitLines(fd.get('heroHighlights')),
        avatar: String(fd.get('avatar') || 'assets/images/profile.jpg').trim(),
        aboutTitle: { th: fd.get('aboutTitleTh'), en: fd.get('aboutTitleEn') },
        aboutP1: { th: fd.get('aboutP1Th'), en: fd.get('aboutP1En') },
        aboutP2: { th: fd.get('aboutP2Th'), en: fd.get('aboutP2En') },
        aboutTags: splitCsv(fd.get('aboutTags')),
        education: {
          school: { th: fd.get('eduSchoolTh'), en: fd.get('eduSchoolEn') },
          faculty: { th: fd.get('eduFacultyTh'), en: fd.get('eduFacultyEn') },
          period: { th: fd.get('eduPeriodTh'), en: fd.get('eduPeriodEn') },
          desc: { th: fd.get('eduDescTh'), en: fd.get('eduDescEn') }
        },
        contacts: {
          email: String(fd.get('email') || '').trim(),
          lineId: String(fd.get('lineId') || '').trim(),
          lineUrl: String(fd.get('lineUrl') || '').trim(),
          githubUrl: String(fd.get('githubUrl') || '').trim(),
          instagramUrl: String(fd.get('instagramUrl') || '').trim(),
          tiktokUrl: String(fd.get('tiktokUrl') || '').trim(),
          tiktokLabel: String(fd.get('tiktokLabel') || '').trim(),
          phone: String(fd.get('phone') || '').trim(),
          order: normalizeContactOrder(splitCsv(fd.get('contactOrder')))
        },
        projectSettings: {
          defaultFilter: fd.get('projectDefaultFilter') === 'all' ? 'all' : 'spotlight',
          pageSize: Number(fd.get('projectPageSize') || 4)
        }
      };

      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.saveProfile(updated);
        } else {
          await apiFetch('/api/profile', { method: 'PUT', body: JSON.stringify(updated) });
        }
        await refreshData();
        renderDashboard();
        showToast('บันทึกข้อมูลส่วนตัวเรียบร้อย');
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  async function bootDashboard() {
    await refreshData();
    renderDashboard();
  }

  async function init() {
    initSharedControls();
    if (isSupabaseMode()) {
      const session = await window.FolioSupabase.getSession().catch(() => null);
      if (!session) {
        renderAuthGate();
        return;
      }
    } else if (!getToken()) {
      renderAuthGate();
      return;
    }
    try {
      await bootDashboard();
    } catch {
      if (!isSupabaseMode()) setToken('');
      renderAuthGate();
    }
  }

  init();
})();
