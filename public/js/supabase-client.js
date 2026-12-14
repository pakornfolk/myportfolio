(() => {
  let clientInstance = null;

  function isConfigured() {
    const cfg = window.SUPABASE_CONFIG || {};
    return Boolean(
      window.supabase &&
      typeof cfg.url === 'string' &&
      cfg.url.trim().startsWith('https://') &&
      typeof cfg.anonKey === 'string' &&
      cfg.anonKey.trim().length > 20
    );
  }

  function getClient() {
    if (!isConfigured()) {
      throw new Error('Supabase is not configured in public/js/supabase-config.js');
    }
    if (!clientInstance) {
      const cfg = window.SUPABASE_CONFIG;
      clientInstance = window.supabase.createClient(cfg.url.trim(), cfg.anonKey.trim());
    }
    return clientInstance;
  }

  function slugifyId(text, prefix = 'item') {
    const slug = String(text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || `${prefix}-${Date.now()}`;
  }

  function mapProjectRow(row) {
    return {
      id: row.id,
      groupType: row.group_type,
      kind: row.kind,
      isSpotlight: Boolean(row.is_spotlight),
      icon: row.icon,
      previewType: row.preview_type,
      previewStyle: row.preview_style,
      previewHeadline: row.preview_headline,
      previewSubline: row.preview_subline,
      addressUrl: row.address_url,
      category: { th: row.category_th, en: row.category_en },
      title: { th: row.title_th, en: row.title_en },
      desc: { th: row.desc_th, en: row.desc_en },
      tech: Array.isArray(row.tech) ? row.tech : [],
      features: row.features || { th: [], en: [] },
      learnings: row.learnings || { th: [], en: [] },
      links: row.links || {},
      sortOrder: Number(row.sort_order || 0)
    };
  }

  function toProjectRow(input, fixedId = null) {
    const id = fixedId || (input.id ? slugifyId(input.id, 'project') : slugifyId(input.title?.en || input.title?.th, 'project'));
    return {
      id,
      group_type: ['personal', 'university', 'internship', 'competition'].includes(input.groupType) ? input.groupType : 'personal',
      kind: input.kind || 'Personal',
      is_spotlight: Boolean(input.isSpotlight),
      icon: input.icon || 'ri-window-line',
      preview_type: ['browser', 'mobile', 'api', 'iot', 'competition'].includes(input.previewType) ? input.previewType : 'browser',
      preview_style: ['sky', 'amber', 'rose', 'emerald', 'cyan', 'indigo', 'violet'].includes(input.previewStyle) ? input.previewStyle : 'sky',
      preview_headline: String(input.previewHeadline || '').trim(),
      preview_subline: String(input.previewSubline || '').trim(),
      address_url: String(input.addressUrl || '').trim(),
      category_th: String(input.category?.th || '').trim(),
      category_en: String(input.category?.en || '').trim(),
      title_th: String(input.title?.th || '').trim(),
      title_en: String(input.title?.en || '').trim(),
      desc_th: String(input.desc?.th || '').trim(),
      desc_en: String(input.desc?.en || '').trim(),
      tech: Array.isArray(input.tech) ? input.tech : [],
      features: input.features || { th: [], en: [] },
      learnings: input.learnings || { th: [], en: [] },
      links: {
        live: input.links?.live || null,
        github: input.links?.github || null,
        figma: input.links?.figma || null,
        report: input.links?.report || null,
        slides: input.links?.slides || null,
        certificate: input.links?.certificate || null,
        doc: input.links?.doc || null
      },
      sort_order: Number(input.sortOrder || 0),
      updated_at: new Date().toISOString()
    };
  }

  function mapSkillRow(row) {
    return {
      id: row.id,
      icon: row.icon,
      title: { th: row.title_th, en: row.title_en },
      items: Array.isArray(row.items) ? row.items : [],
      sortOrder: Number(row.sort_order || 0)
    };
  }

  function toSkillRow(input, fixedId = null) {
    const id = fixedId || (input.id ? slugifyId(input.id, 'skill') : slugifyId(input.title?.en || input.title?.th, 'skill'));
    return {
      id,
      icon: input.icon || 'ri-code-s-slash-line',
      title_th: String(input.title?.th || '').trim(),
      title_en: String(input.title?.en || '').trim(),
      items: Array.isArray(input.items) ? input.items : [],
      sort_order: Number(input.sortOrder || 0),
      updated_at: new Date().toISOString()
    };
  }

  async function fetchPortfolio() {
    const sb = getClient();
    const [profileRes, skillsRes, projectsRes, internRes] = await Promise.all([
      sb.from('profile').select('data').eq('id', 1).maybeSingle(),
      sb.from('skill_groups').select('*').order('sort_order', { ascending: true }),
      sb.from('projects').select('*').order('sort_order', { ascending: true }),
      sb.from('internships').select('*').order('year_number', { ascending: true })
    ]);

    for (const r of [profileRes, skillsRes, projectsRes, internRes]) {
      if (r.error) throw new Error(r.error.message);
    }

    return {
      mode: 'supabase',
      profile: profileRes.data?.data || {},
      skills: (skillsRes.data || []).map(mapSkillRow),
      projects: (projectsRes.data || []).map(mapProjectRow),
      internships: (internRes.data || []).map((r) => r.data).filter(Boolean)
    };
  }

  async function signIn(email, password) {
    const sb = getClient();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return data.session;
  }

  async function signOut() {
    const sb = getClient();
    const { error } = await sb.auth.signOut();
    if (error) throw new Error(error.message);
  }

  async function getSession() {
    const sb = getClient();
    const { data, error } = await sb.auth.getSession();
    if (error) throw new Error(error.message);
    return data.session;
  }

  async function saveProfile(profilePayload) {
    const sb = getClient();
    const { error } = await sb
      .from('profile')
      .upsert({ id: 1, data: profilePayload, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
    return { mode: 'supabase', profile: profilePayload };
  }

  async function createProject(input) {
    const sb = getClient();
    const row = toProjectRow(input);
    const { data: existing } = await sb.from('projects').select('id').eq('id', row.id).maybeSingle();
    if (existing) {
      row.id = `${row.id}-${Date.now().toString().slice(-4)}`;
    }
    const { data, error } = await sb.from('projects').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return { mode: 'supabase', project: mapProjectRow(data) };
  }

  async function updateProject(id, input) {
    const sb = getClient();
    const row = toProjectRow(input, id);
    const { data, error } = await sb.from('projects').update(row).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return { mode: 'supabase', project: mapProjectRow(data) };
  }

  async function deleteProject(id) {
    const sb = getClient();
    const { error } = await sb.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { mode: 'supabase', id };
  }

  async function createSkillGroup(input) {
    const sb = getClient();
    const row = toSkillRow(input);
    const { data: existing } = await sb.from('skill_groups').select('id').eq('id', row.id).maybeSingle();
    if (existing) {
      row.id = `${row.id}-${Date.now().toString().slice(-4)}`;
    }
    const { data, error } = await sb.from('skill_groups').insert(row).select('*').single();
    if (error) throw new Error(error.message);
    return { mode: 'supabase', skill: mapSkillRow(data) };
  }

  async function updateSkillGroup(id, input) {
    const sb = getClient();
    const row = toSkillRow(input, id);
    const { data, error } = await sb.from('skill_groups').update(row).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return { mode: 'supabase', skill: mapSkillRow(data) };
  }

  async function deleteSkillGroup(id) {
    const sb = getClient();
    const { error } = await sb.from('skill_groups').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { mode: 'supabase', id };
  }

  function normalizeInternshipData(input, fixedId = null) {
    const yearNumber = Number(input.yearNumber || 1);
    const id = fixedId || (input.id ? slugifyId(input.id, 'year') : `year-${yearNumber}`);
    return {
      id,
      yearNumber,
      status: input.status === 'completed' ? 'completed' : 'coming_soon',
      badge: input.badge || { th: '', en: '' },
      title: input.title || { th: '', en: '' },
      period: input.period || { th: '', en: '' },
      termLabel: input.termLabel || { th: '', en: '' },
      organization: input.organization || { th: '', en: '' },
      role: input.role || { th: '', en: '' },
      summary: input.summary || { th: '', en: '' },
      highlights: Array.isArray(input.highlights) ? input.highlights : [],
      websites: Array.isArray(input.websites) ? input.websites : [],
      roadmapNotes: Array.isArray(input.roadmapNotes) ? input.roadmapNotes : []
    };
  }

  async function createInternship(input) {
    const sb = getClient();
    const payload = normalizeInternshipData(input);
    const { data: existing } = await sb.from('internships').select('id').eq('id', payload.id).maybeSingle();
    if (existing) {
      payload.id = `${payload.id}-${Date.now().toString().slice(-4)}`;
    }
    const { error } = await sb.from('internships').insert({
      id: payload.id,
      year_number: payload.yearNumber,
      status: payload.status,
      data: payload,
      updated_at: new Date().toISOString()
    });
    if (error) throw new Error(error.message);
    return { mode: 'supabase', internship: payload };
  }

  async function updateInternship(id, input) {
    const sb = getClient();
    const merged = normalizeInternshipData(input, id);
    const { error } = await sb
      .from('internships')
      .update({
        year_number: merged.yearNumber,
        status: merged.status,
        data: merged,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return { mode: 'supabase', internship: merged };
  }

  async function deleteInternship(id) {
    const sb = getClient();
    const { error } = await sb.from('internships').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return { mode: 'supabase', id };
  }

  async function getVisitStats() {
    const sb = getClient();
    const { data, error } = await sb.rpc('get_visit_stats');
    if (error) throw new Error(error.message);
    return {
      total: Number(data?.total || 0),
      active: Number(data?.active || 0)
    };
  }

  async function trackVisit({ sessionId, refTag = 'direct', deviceType = 'Desktop', entryPath = '/', projectId = null } = {}) {
    const sb = getClient();
    const { data, error } = await sb.rpc('track_visit', {
      p_session_id: sessionId,
      p_ref_tag: refTag,
      p_device: deviceType,
      p_path: entryPath,
      p_project: projectId || null
    });
    if (error) throw new Error(error.message);
    return {
      total: Number(data?.total || 0),
      active: Number(data?.active || 0)
    };
  }

  async function fetchVisitorSessions(limit = 500) {
    const sb = getClient();
    const { data, error } = await sb
      .from('visitor_sessions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return Array.isArray(data) ? data : [];
  }

  function joinVisitorPresence({ sessionId, trackSelf = true, onSync } = {}) {
    const sb = getClient();
    const channel = sb.channel('folio-live-viewers', {
      config: { presence: { key: sessionId } }
    });

    const emitCount = () => {
      const state = channel.presenceState();
      const count = Object.keys(state || {}).length;
      if (typeof onSync === 'function') onSync(count);
    };

    channel
      .on('presence', { event: 'sync' }, emitCount)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          if (trackSelf) {
            await channel.track({ online_at: new Date().toISOString() }).catch(() => {});
          }
          emitCount();
        }
      });

    return () => {
      sb.removeChannel(channel).catch(() => {});
    };
  }

  window.FolioSupabase = {
    isConfigured,
    getClient,
    fetchPortfolio,
    signIn,
    signOut,
    getSession,
    saveProfile,
    createProject,
    updateProject,
    deleteProject,
    createSkillGroup,
    updateSkillGroup,
    deleteSkillGroup,
    createInternship,
    updateInternship,
    deleteInternship,
    getVisitStats,
    trackVisit,
    fetchVisitorSessions,
    joinVisitorPresence
  };
})();
