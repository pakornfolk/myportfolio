(() => {
  const { escapeHTML, showToast, initSharedControls } = window.FolioCore;
  const TOKEN_KEY = 'folio_admin_token';

  let portfolio = null;
  let activeTab = 'projects';
  let selectedProjectId = null;
  let selectedSkillId = null;
  let selectedInternshipId = 'year-2';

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

    const modeBadge = document.getElementById('storageBadge');
    if (modeBadge) {
      const isCloud = portfolio.mode === 'supabase';
      const isMysql = portfolio.mode === 'mysql';
      modeBadge.className = `status-pill ${isCloud || isMysql ? 'is-done' : 'is-soon'}`;
      modeBadge.innerHTML = isCloud
        ? '<i class="ri-cloud-line" aria-hidden="true"></i>Supabase (Cloud PostgreSQL)'
        : isMysql
        ? '<i class="ri-database-2-line" aria-hidden="true"></i>MySQL + JSON Mirror'
        : '<i class="ri-file-code-line" aria-hidden="true"></i>JSON Local Mode';
    }
  }

  function splitLines(val) {
    return String(val || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function renderAuthGate() {
    const supabaseActive = isSupabaseMode();
    document.getElementById('adminApp').innerHTML = `
      <div class="login-card">
        <span class="section-kicker"><i class="ri-shield-keyhole-line" aria-hidden="true"></i>ADMIN CMS</span>
        <h1>Portfolio Management</h1>
        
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

  function renderProjectsTab() {
    const projects = portfolio.projects || [];
    if (!selectedProjectId && projects.length) {
      selectedProjectId = projects[0].id;
    }
    const editing = projects.find((p) => p.id === selectedProjectId) || {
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
      links: { live: '', github: '', figma: '', report: '' },
      sortOrder: projects.length + 1
    };

    const isNew = !projects.some((p) => p.id === editing.id);

    return `
      <div class="admin-grid">
        <aside class="admin-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <strong>Projects (${projects.length})</strong>
            <button type="button" class="btn btn-primary" id="newProjectBtn" style="padding:8px 12px">
              <i class="ri-add-line" aria-hidden="true"></i>New
            </button>
          </div>
          <div class="admin-list">
            ${projects
              .map(
                (p) => `
              <button type="button" class="admin-list-item ${p.id === selectedProjectId ? 'active' : ''}" data-select-project="${escapeHTML(p.id)}">
                <div>
                  <strong>${escapeHTML(p.title.en || p.title.th)}</strong>
                  <small>${escapeHTML(p.groupType)} · ${escapeHTML(p.id)}</small>
                </div>
                <i class="${escapeHTML(p.icon || 'ri-window-line')}" aria-hidden="true"></i>
              </button>
            `
              )
              .join('')}
          </div>
        </aside>

        <section class="admin-panel">
          <h2 style="margin-bottom:16px">${isNew ? 'Add New Project' : `Edit: ${escapeHTML(editing.title.en)}`}</h2>
          <form id="projectForm" class="form-grid">
            <div class="form-field">
              <label>Project ID (slug)</label>
              <input name="id" value="${escapeHTML(editing.id)}" ${isNew ? '' : 'readonly'} placeholder="auto-generated if empty" />
            </div>
            <div class="form-field">
              <label>Group Category</label>
              <select name="groupType">
                <option value="personal" ${editing.groupType === 'personal' ? 'selected' : ''}>Personal / Live</option>
                <option value="university" ${editing.groupType === 'university' ? 'selected' : ''}>University</option>
                <option value="internship" ${editing.groupType === 'internship' ? 'selected' : ''}>Internship</option>
              </select>
            </div>
            <div class="form-field">
              <label>Title (TH)</label>
              <input name="titleTh" required value="${escapeHTML(editing.title?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Title (EN)</label>
              <input name="titleEn" required value="${escapeHTML(editing.title?.en || '')}" />
            </div>
            <div class="form-field">
              <label>Category Label (TH)</label>
              <input name="categoryTh" required value="${escapeHTML(editing.category?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Category Label (EN)</label>
              <input name="categoryEn" required value="${escapeHTML(editing.category?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>Description (TH)</label>
              <textarea name="descTh" rows="3" required>${escapeHTML(editing.desc?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>Description (EN)</label>
              <textarea name="descEn" rows="3" required>${escapeHTML(editing.desc?.en || '')}</textarea>
            </div>
            <div class="form-field">
              <label>Mockup Frame Type</label>
              <select name="previewType">
                <option value="browser" ${editing.previewType === 'browser' ? 'selected' : ''}>Browser Window</option>
                <option value="mobile" ${editing.previewType === 'mobile' ? 'selected' : ''}>Mobile App</option>
                <option value="api" ${editing.previewType === 'api' ? 'selected' : ''}>API / QA Console</option>
                <option value="iot" ${editing.previewType === 'iot' ? 'selected' : ''}>IoT Hardware</option>
              </select>
            </div>
            <div class="form-field">
              <label>Accent Style</label>
              <select name="previewStyle">
                ${['sky', 'amber', 'rose', 'emerald', 'cyan', 'indigo', 'violet']
                  .map((s) => `<option value="${s}" ${editing.previewStyle === s ? 'selected' : ''}>${s}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-field">
              <label>Remix Icon Class (e.g. ri-code-box-line)</label>
              <input name="icon" value="${escapeHTML(editing.icon || 'ri-window-line')}" />
            </div>
            <div class="form-field">
              <label>Display Order</label>
              <input name="sortOrder" type="number" value="${Number(editing.sortOrder || 0)}" />
            </div>
            <div class="form-field">
              <label>Mockup Headline</label>
              <input name="previewHeadline" value="${escapeHTML(editing.previewHeadline || '')}" />
            </div>
            <div class="form-field">
              <label>Mockup Subline / Domain</label>
              <input name="addressUrl" value="${escapeHTML(editing.addressUrl || '')}" />
            </div>
            <div class="form-field full">
              <label>Tech Stack (comma separated)</label>
              <input name="tech" value="${escapeHTML((editing.tech || []).join(', '))}" />
            </div>
            <div class="form-field">
              <label>Features (TH, one per line)</label>
              <textarea name="featuresTh" rows="3">${escapeHTML((editing.features?.th || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>Features (EN, one per line)</label>
              <textarea name="featuresEn" rows="3">${escapeHTML((editing.features?.en || []).join('\n'))}</textarea>
            </div>
            <div class="form-field">
              <label>Learnings (TH, one per line)</label>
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
            <div class="form-field full">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" name="isSpotlight" style="width:auto" ${editing.isSpotlight ? 'checked' : ''} />
                Feature this project in the Spotlight filter
              </label>
            </div>
            <div class="form-actions full">
              <div>
                ${!isNew ? `<button type="button" class="btn btn-danger" id="deleteProjectBtn"><i class="ri-delete-bin-line" aria-hidden="true"></i>Delete Project</button>` : ''}
              </div>
              <button type="submit" class="btn btn-primary">
                <i class="ri-save-3-line" aria-hidden="true"></i>${isNew ? 'Create Project' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderInternshipsTab() {
    const list = portfolio.internships || [];
    const current = list.find((i) => i.id === selectedInternshipId) || list[0];

    return `
      <div class="admin-grid">
        <aside class="admin-panel">
          <strong>Internship Chapters</strong>
          <div class="admin-list">
            ${list
              .map(
                (item) => `
              <button type="button" class="admin-list-item ${item.id === current.id ? 'active' : ''}" data-select-intern="${escapeHTML(item.id)}">
                <div>
                  <strong>Year ${item.yearNumber} · ${escapeHTML(item.title?.en || item.id)}</strong>
                  <small>${escapeHTML(item.status)}</small>
                </div>
                <i class="${item.status === 'completed' ? 'ri-checkbox-circle-line' : 'ri-time-line'}" aria-hidden="true"></i>
              </button>
            `
              )
              .join('')}
          </div>
        </aside>

        <section class="admin-panel">
          <h2 style="margin-bottom:16px">Edit Year ${current.yearNumber} Internship</h2>
          <form id="internshipForm" class="form-grid">
            <div class="form-field">
              <label>Status (switch to Completed when ready)</label>
              <select name="status">
                <option value="completed" ${current.status === 'completed' ? 'selected' : ''}>Completed</option>
                <option value="coming_soon" ${current.status === 'coming_soon' ? 'selected' : ''}>Coming Soon</option>
              </select>
            </div>
            <div class="form-field">
              <label>Badge (EN)</label>
              <input name="badgeEn" value="${escapeHTML(current.badge?.en || '')}" />
            </div>
            <div class="form-field">
              <label>Badge (TH)</label>
              <input name="badgeTh" value="${escapeHTML(current.badge?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Period (TH)</label>
              <input name="periodTh" value="${escapeHTML(current.period?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Period (EN)</label>
              <input name="periodEn" value="${escapeHTML(current.period?.en || '')}" />
            </div>
            <div class="form-field">
              <label>Organization (TH)</label>
              <input name="orgTh" value="${escapeHTML(current.organization?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Organization (EN)</label>
              <input name="orgEn" value="${escapeHTML(current.organization?.en || '')}" />
            </div>
            <div class="form-field">
              <label>Role (TH)</label>
              <input name="roleTh" value="${escapeHTML(current.role?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Role (EN)</label>
              <input name="roleEn" value="${escapeHTML(current.role?.en || '')}" />
            </div>
            <div class="form-field full">
              <label>Summary (TH)</label>
              <textarea name="summaryTh" rows="3">${escapeHTML(current.summary?.th || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>Summary (EN)</label>
              <textarea name="summaryEn" rows="3">${escapeHTML(current.summary?.en || '')}</textarea>
            </div>
            <div class="form-actions full">
              <span style="font-size:12px;color:var(--text-muted)">Changing status immediately updates the Year ${current.yearNumber} page.</span>
              <button type="submit" class="btn btn-primary"><i class="ri-save-3-line" aria-hidden="true"></i>Save Internship</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderSkillsTab() {
    const skills = portfolio.skills || [];
    if (!selectedSkillId && skills.length) selectedSkillId = skills[0].id;
    const editing = skills.find((s) => s.id === selectedSkillId) || {
      id: '',
      icon: 'ri-code-s-slash-line',
      title: { th: '', en: '' },
      items: [],
      sortOrder: skills.length + 1
    };
    const isNew = !skills.some((s) => s.id === editing.id);

    return `
      <div class="admin-grid">
        <aside class="admin-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <strong>Skill Groups (${skills.length})</strong>
            <button type="button" class="btn btn-primary" id="newSkillBtn" style="padding:8px 12px">
              <i class="ri-add-line" aria-hidden="true"></i>New
            </button>
          </div>
          <div class="admin-list">
            ${skills
              .map(
                (s) => `
              <button type="button" class="admin-list-item ${s.id === selectedSkillId ? 'active' : ''}" data-select-skill="${escapeHTML(s.id)}">
                <div>
                  <strong>${escapeHTML(s.title.en)}</strong>
                  <small>${s.items.length} skills</small>
                </div>
                <i class="${escapeHTML(s.icon)}" aria-hidden="true"></i>
              </button>
            `
              )
              .join('')}
          </div>
        </aside>

        <section class="admin-panel">
          <h2 style="margin-bottom:16px">${isNew ? 'Add Skill Group' : `Edit: ${escapeHTML(editing.title.en)}`}</h2>
          <form id="skillForm" class="form-grid">
            <div class="form-field">
              <label>ID</label>
              <input name="id" value="${escapeHTML(editing.id)}" ${isNew ? '' : 'readonly'} placeholder="auto-generated if empty" />
            </div>
            <div class="form-field">
              <label>Remix Icon Class</label>
              <input name="icon" value="${escapeHTML(editing.icon || 'ri-code-s-slash-line')}" />
            </div>
            <div class="form-field">
              <label>Group Title (TH)</label>
              <input name="titleTh" required value="${escapeHTML(editing.title?.th || '')}" />
            </div>
            <div class="form-field">
              <label>Group Title (EN)</label>
              <input name="titleEn" required value="${escapeHTML(editing.title?.en || '')}" />
            </div>
            <div class="form-field">
              <label>Order</label>
              <input name="sortOrder" type="number" value="${Number(editing.sortOrder || 0)}" />
            </div>
            <div class="form-field full">
              <label>Skill Items (comma separated)</label>
              <textarea name="items" rows="3">${escapeHTML((editing.items || []).join(', '))}</textarea>
            </div>
            <div class="form-actions full">
              <div>
                ${!isNew ? `<button type="button" class="btn btn-danger" id="deleteSkillBtn"><i class="ri-delete-bin-line" aria-hidden="true"></i>Delete Group</button>` : ''}
              </div>
              <button type="submit" class="btn btn-primary"><i class="ri-save-3-line" aria-hidden="true"></i>Save Skill Group</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderProfileTab() {
    const p = portfolio.profile;
    return `
      <section class="admin-panel">
        <h2 style="margin-bottom:16px">Profile, Education & Contact Links</h2>
        <form id="profileForm" class="form-grid">
          <div class="form-field">
            <label>Student Badge (TH)</label>
            <input name="badgeTh" value="${escapeHTML(p.badge?.th || '')}" />
          </div>
          <div class="form-field">
            <label>Student Badge (EN)</label>
            <input name="badgeEn" value="${escapeHTML(p.badge?.en || '')}" />
          </div>
          <div class="form-field full">
            <label>Hero Description (TH)</label>
            <textarea name="heroDescTh" rows="3">${escapeHTML(p.heroDesc?.th || '')}</textarea>
          </div>
          <div class="form-field full">
            <label>Hero Description (EN)</label>
            <textarea name="heroDescEn" rows="3">${escapeHTML(p.heroDesc?.en || '')}</textarea>
          </div>
          <div class="form-field full">
            <label>About Paragraph 1 (TH)</label>
            <textarea name="aboutP1Th" rows="2">${escapeHTML(p.aboutP1?.th || '')}</textarea>
          </div>
          <div class="form-field full">
            <label>About Paragraph 1 (EN)</label>
            <textarea name="aboutP1En" rows="2">${escapeHTML(p.aboutP1?.en || '')}</textarea>
          </div>
          <div class="form-field">
            <label>Email</label>
            <input name="email" value="${escapeHTML(p.contacts?.email || '')}" />
          </div>
          <div class="form-field">
            <label>LINE URL</label>
            <input name="lineUrl" value="${escapeHTML(p.contacts?.lineUrl || '')}" />
          </div>
          <div class="form-field">
            <label>GitHub URL</label>
            <input name="githubUrl" value="${escapeHTML(p.contacts?.githubUrl || '')}" />
          </div>
          <div class="form-field">
            <label>Instagram URL</label>
            <input name="instagramUrl" value="${escapeHTML(p.contacts?.instagramUrl || '')}" />
          </div>
          <div class="form-actions full">
            <span></span>
            <button type="submit" class="btn btn-primary"><i class="ri-save-3-line" aria-hidden="true"></i>Save Profile</button>
          </div>
        </form>
      </section>
    `;
  }

  function renderDashboard() {
    const root = document.getElementById('adminApp');
    const tabHtml =
      activeTab === 'projects'
        ? renderProjectsTab()
        : activeTab === 'internships'
        ? renderInternshipsTab()
        : activeTab === 'skills'
        ? renderSkillsTab()
        : renderProfileTab();

    root.innerHTML = `
      <div class="admin-toolbar">
        <div>
          <strong style="font-size:18px">Portfolio CMS</strong>
          <div style="margin-top:6px"><span id="storageBadge" class="status-pill is-accent">Checking storage...</span></div>
        </div>
        <div class="nav-actions">
          <button type="button" class="btn btn-secondary" id="exportJsonBtn"><i class="ri-download-2-line" aria-hidden="true"></i>Export JSON</button>
          <button type="button" class="btn btn-ghost" id="logoutBtn"><i class="ri-logout-box-r-line" aria-hidden="true"></i>Sign Out</button>
        </div>
      </div>

      <div class="admin-tabs">
        <button type="button" class="admin-tab ${activeTab === 'projects' ? 'active' : ''}" data-tab="projects"><i class="ri-folder-3-line" aria-hidden="true"></i>Projects</button>
        <button type="button" class="admin-tab ${activeTab === 'internships' ? 'active' : ''}" data-tab="internships"><i class="ri-briefcase-4-line" aria-hidden="true"></i>Internships</button>
        <button type="button" class="admin-tab ${activeTab === 'skills' ? 'active' : ''}" data-tab="skills"><i class="ri-tools-line" aria-hidden="true"></i>Skills</button>
        <button type="button" class="admin-tab ${activeTab === 'profile' ? 'active' : ''}" data-tab="profile"><i class="ri-user-settings-line" aria-hidden="true"></i>Profile & Contact</button>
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

  function bindDashboardEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        renderDashboard();
      });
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

    // Projects bindings
    document.querySelectorAll('[data-select-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedProjectId = btn.dataset.selectProject;
        renderDashboard();
      });
    });

    document.getElementById('newProjectBtn')?.addEventListener('click', () => {
      selectedProjectId = '__new__';
      renderDashboard();
    });

    document.getElementById('projectForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const isNew = selectedProjectId === '__new__' || !(portfolio.projects || []).some((p) => p.id === selectedProjectId);
      const payload = {
        id: fd.get('id') || undefined,
        groupType: fd.get('groupType'),
        kind: fd.get('groupType') === 'internship' ? 'Internship' : fd.get('groupType') === 'university' ? 'University' : 'Personal',
        isSpotlight: fd.get('isSpotlight') === 'on',
        icon: fd.get('icon') || 'ri-window-line',
        previewType: fd.get('previewType'),
        previewStyle: fd.get('previewStyle'),
        previewHeadline: fd.get('previewHeadline'),
        addressUrl: fd.get('addressUrl'),
        category: { th: fd.get('categoryTh'), en: fd.get('categoryEn') },
        title: { th: fd.get('titleTh'), en: fd.get('titleEn') },
        desc: { th: fd.get('descTh'), en: fd.get('descEn') },
        tech: String(fd.get('tech') || '').split(',').map((s) => s.trim()).filter(Boolean),
        features: { th: splitLines(fd.get('featuresTh')), en: splitLines(fd.get('featuresEn')) },
        learnings: { th: splitLines(fd.get('learningsTh')), en: splitLines(fd.get('learningsEn')) },
        links: {
          live: fd.get('live') || null,
          github: fd.get('github') || null,
          figma: fd.get('figma') || null,
          report: fd.get('report') || null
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
          : await apiFetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, { method: 'PUT', body: JSON.stringify(payload) });
        selectedProjectId = result.project.id;
        await refreshData();
        renderDashboard();
        showToast(isNew ? 'Project created' : 'Project updated');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('deleteProjectBtn')?.addEventListener('click', async () => {
      if (!confirm('Delete this project permanently?')) return;
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.deleteProject(selectedProjectId);
        } else {
          await apiFetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, { method: 'DELETE' });
        }
        selectedProjectId = null;
        await refreshData();
        renderDashboard();
        showToast('Project deleted');
      } catch (err) {
        showToast(err.message);
      }
    });

    // Internships bindings
    document.querySelectorAll('[data-select-intern]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedInternshipId = btn.dataset.selectIntern;
        renderDashboard();
      });
    });

    document.getElementById('internshipForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const current = portfolio.internships.find((i) => i.id === selectedInternshipId);
      const payload = {
        ...current,
        status: fd.get('status'),
        badge: { th: fd.get('badgeTh'), en: fd.get('badgeEn') },
        period: { th: fd.get('periodTh'), en: fd.get('periodEn') },
        organization: { th: fd.get('orgTh'), en: fd.get('orgEn') },
        role: { th: fd.get('roleTh'), en: fd.get('roleEn') },
        summary: { th: fd.get('summaryTh'), en: fd.get('summaryEn') }
      };
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.updateInternship(selectedInternshipId, payload);
        } else {
          await apiFetch(`/api/internships/${encodeURIComponent(selectedInternshipId)}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
        }
        await refreshData();
        renderDashboard();
        showToast('Internship updated');
      } catch (err) {
        showToast(err.message);
      }
    });

    // Skills bindings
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
        items: String(fd.get('items') || '').split(',').map((s) => s.trim()).filter(Boolean),
        sortOrder: Number(fd.get('sortOrder') || 0)
      };
      try {
        const res = isSupabaseMode()
          ? isNew
            ? await window.FolioSupabase.createSkillGroup(payload)
            : await window.FolioSupabase.updateSkillGroup(selectedSkillId, payload)
          : isNew
          ? await apiFetch('/api/skills', { method: 'POST', body: JSON.stringify(payload) })
          : await apiFetch(`/api/skills/${encodeURIComponent(selectedSkillId)}`, { method: 'PUT', body: JSON.stringify(payload) });
        selectedSkillId = res.skill.id;
        await refreshData();
        renderDashboard();
        showToast('Skill group saved');
      } catch (err) {
        showToast(err.message);
      }
    });

    document.getElementById('deleteSkillBtn')?.addEventListener('click', async () => {
      if (!confirm('Delete this skill group?')) return;
      try {
        if (isSupabaseMode()) {
          await window.FolioSupabase.deleteSkillGroup(selectedSkillId);
        } else {
          await apiFetch(`/api/skills/${encodeURIComponent(selectedSkillId)}`, { method: 'DELETE' });
        }
        selectedSkillId = null;
        await refreshData();
        renderDashboard();
        showToast('Skill group deleted');
      } catch (err) {
        showToast(err.message);
      }
    });

    // Profile bindings
    document.getElementById('profileForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(event.target);
      const updated = {
        ...portfolio.profile,
        badge: { th: fd.get('badgeTh'), en: fd.get('badgeEn') },
        heroDesc: { th: fd.get('heroDescTh'), en: fd.get('heroDescEn') },
        aboutP1: { th: fd.get('aboutP1Th'), en: fd.get('aboutP1En') },
        contacts: {
          ...portfolio.profile.contacts,
          email: fd.get('email'),
          lineUrl: fd.get('lineUrl'),
          githubUrl: fd.get('githubUrl'),
          instagramUrl: fd.get('instagramUrl')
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
        showToast('Profile saved');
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
