const fs = require('fs');
const path = require('path');
const { getPool, checkDbConnection, parseJson } = require('../config/db');

const DATA_FILE = path.join(__dirname, '../../public/data/portfolio.json');

function readJsonFile() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeJsonFile(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function slugifyId(text, fallbackPrefix = 'item') {
  const slug = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `${fallbackPrefix}-${Date.now()}`;
}

function rowToProject(row) {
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
    tech: parseJson(row.tech, []),
    features: parseJson(row.features, { th: [], en: [] }),
    learnings: parseJson(row.learnings, { th: [], en: [] }),
    links: parseJson(row.links, {}),
    sortOrder: row.sort_order
  };
}

function rowToSkill(row) {
  return {
    id: row.id,
    icon: row.icon,
    title: { th: row.title_th, en: row.title_en },
    items: parseJson(row.items, []),
    sortOrder: row.sort_order
  };
}

async function readFromMysql() {
  const pool = getPool();
  const [profileRows] = await pool.query('SELECT data FROM profile WHERE id = 1');
  const [skillRows] = await pool.query('SELECT * FROM skill_groups ORDER BY sort_order ASC, id ASC');
  const [projectRows] = await pool.query('SELECT * FROM projects ORDER BY sort_order ASC, created_at ASC');
  const [internRows] = await pool.query('SELECT * FROM internships ORDER BY year_number ASC');

  const fallback = readJsonFile();
  const profile = profileRows.length ? parseJson(profileRows[0].data, fallback.profile) : fallback.profile;
  const skills = skillRows.length ? skillRows.map(rowToSkill) : fallback.skills;
  const projects = projectRows.length ? projectRows.map(rowToProject) : fallback.projects;
  const internships = internRows.length
    ? internRows.map((r) => parseJson(r.data, null)).filter(Boolean)
    : fallback.internships;

  return { profile, skills, projects, internships };
}

async function syncMirrorFile() {
  const data = await readFromMysql();
  writeJsonFile(data);
  return data;
}

async function getPortfolio() {
  const dbReady = await checkDbConnection();
  if (dbReady) {
    try {
      const data = await readFromMysql();
      return { mode: 'mysql', ...data };
    } catch (err) {
      console.warn('[storage] MySQL query failed, using JSON mirror:', err.message);
    }
  }
  const json = readJsonFile();
  return { mode: 'json', ...json };
}

async function saveProfile(profilePayload) {
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    await pool.query(
      'INSERT INTO profile (id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)',
      [JSON.stringify(profilePayload)]
    );
    await syncMirrorFile();
    return { mode: 'mysql', profile: profilePayload };
  }
  const current = readJsonFile();
  current.profile = profilePayload;
  writeJsonFile(current);
  return { mode: 'json', profile: profilePayload };
}

function normalizeProject(input, existingId = null) {
  const id = existingId || (input.id ? slugifyId(input.id, 'project') : slugifyId(input.title?.en || input.title?.th, 'project'));
  return {
    id,
    groupType: ['personal', 'university', 'internship', 'competition'].includes(input.groupType) ? input.groupType : 'personal',
    kind: input.kind || 'Personal',
    isSpotlight: Boolean(input.isSpotlight),
    icon: input.icon || 'ri-window-line',
    previewType: ['browser', 'mobile', 'api', 'iot', 'competition'].includes(input.previewType) ? input.previewType : 'browser',
    previewStyle: ['sky', 'amber', 'rose', 'emerald', 'cyan', 'indigo', 'violet'].includes(input.previewStyle) ? input.previewStyle : 'sky',
    previewHeadline: String(input.previewHeadline || '').trim(),
    previewSubline: String(input.previewSubline || '').trim(),
    addressUrl: String(input.addressUrl || '').trim(),
    category: {
      th: String(input.category?.th || '').trim(),
      en: String(input.category?.en || '').trim()
    },
    title: {
      th: String(input.title?.th || '').trim(),
      en: String(input.title?.en || '').trim()
    },
    desc: {
      th: String(input.desc?.th || '').trim(),
      en: String(input.desc?.en || '').trim()
    },
    tech: Array.isArray(input.tech) ? input.tech.map((t) => String(t).trim()).filter(Boolean) : [],
    features: {
      th: Array.isArray(input.features?.th) ? input.features.th.map((x) => String(x).trim()).filter(Boolean) : [],
      en: Array.isArray(input.features?.en) ? input.features.en.map((x) => String(x).trim()).filter(Boolean) : []
    },
    learnings: {
      th: Array.isArray(input.learnings?.th) ? input.learnings.th.map((x) => String(x).trim()).filter(Boolean) : [],
      en: Array.isArray(input.learnings?.en) ? input.learnings.en.map((x) => String(x).trim()).filter(Boolean) : []
    },
    links: {
      live: input.links?.live || null,
      github: input.links?.github || null,
      figma: input.links?.figma || null,
      report: input.links?.report || null,
      slides: input.links?.slides || null,
      certificate: input.links?.certificate || null,
      doc: input.links?.doc || null
    },
    sortOrder: Number(input.sortOrder || 0)
  };
}

async function createProject(input) {
  const project = normalizeProject(input);
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [existing] = await pool.query('SELECT id FROM projects WHERE id = ?', [project.id]);
    if (existing.length) {
      project.id = `${project.id}-${Date.now().toString().slice(-4)}`;
    }
    const [maxRows] = await pool.query('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM projects');
    if (!project.sortOrder) project.sortOrder = Number(maxRows[0].maxOrder) + 1;

    await pool.query(
      `INSERT INTO projects (
         id, group_type, kind, is_spotlight, icon, preview_type, preview_style,
         preview_headline, preview_subline, address_url,
         category_th, category_en, title_th, title_en, desc_th, desc_en,
         tech, features, learnings, links, sort_order
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project.id, project.groupType, project.kind, project.isSpotlight ? 1 : 0,
        project.icon, project.previewType, project.previewStyle,
        project.previewHeadline, project.previewSubline, project.addressUrl,
        project.category.th, project.category.en, project.title.th, project.title.en,
        project.desc.th, project.desc.en,
        JSON.stringify(project.tech), JSON.stringify(project.features),
        JSON.stringify(project.learnings), JSON.stringify(project.links), project.sortOrder
      ]
    );
    await syncMirrorFile();
    return { mode: 'mysql', project };
  }

  const current = readJsonFile();
  if (current.projects.some((p) => p.id === project.id)) {
    project.id = `${project.id}-${Date.now().toString().slice(-4)}`;
  }
  if (!project.sortOrder) {
    project.sortOrder = current.projects.reduce((m, p) => Math.max(m, Number(p.sortOrder || 0)), 0) + 1;
  }
  current.projects.push(project);
  writeJsonFile(current);
  return { mode: 'json', project };
}

async function updateProject(id, input) {
  const project = normalizeProject(input, id);
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [result] = await pool.query(
      `UPDATE projects SET
         group_type = ?, kind = ?, is_spotlight = ?, icon = ?,
         preview_type = ?, preview_style = ?, preview_headline = ?, preview_subline = ?,
         address_url = ?, category_th = ?, category_en = ?,
         title_th = ?, title_en = ?, desc_th = ?, desc_en = ?,
         tech = ?, features = ?, learnings = ?, links = ?, sort_order = ?
       WHERE id = ?`,
      [
        project.groupType, project.kind, project.isSpotlight ? 1 : 0, project.icon,
        project.previewType, project.previewStyle, project.previewHeadline, project.previewSubline,
        project.addressUrl, project.category.th, project.category.en,
        project.title.th, project.title.en, project.desc.th, project.desc.en,
        JSON.stringify(project.tech), JSON.stringify(project.features),
        JSON.stringify(project.learnings), JSON.stringify(project.links),
        project.sortOrder, id
      ]
    );
    if (result.affectedRows === 0) return null;
    await syncMirrorFile();
    return { mode: 'mysql', project };
  }

  const current = readJsonFile();
  const idx = current.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  current.projects[idx] = project;
  writeJsonFile(current);
  return { mode: 'json', project };
}

async function deleteProject(id) {
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);
    if (result.affectedRows === 0) return null;
    await syncMirrorFile();
    return { mode: 'mysql', id };
  }

  const current = readJsonFile();
  const idx = current.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  current.projects.splice(idx, 1);
  writeJsonFile(current);
  return { mode: 'json', id };
}

function normalizeSkillGroup(input, existingId = null) {
  const id = existingId || (input.id ? slugifyId(input.id, 'skill') : slugifyId(input.title?.en || input.title?.th, 'skill'));
  return {
    id,
    icon: input.icon || 'ri-code-s-slash-line',
    title: {
      th: String(input.title?.th || '').trim(),
      en: String(input.title?.en || '').trim()
    },
    items: Array.isArray(input.items) ? input.items.map((x) => String(x).trim()).filter(Boolean) : [],
    sortOrder: Number(input.sortOrder || 0)
  };
}

async function createSkillGroup(input) {
  const group = normalizeSkillGroup(input);
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [existing] = await pool.query('SELECT id FROM skill_groups WHERE id = ?', [group.id]);
    if (existing.length) group.id = `${group.id}-${Date.now().toString().slice(-4)}`;
    if (!group.sortOrder) {
      const [maxRows] = await pool.query('SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM skill_groups');
      group.sortOrder = Number(maxRows[0].maxOrder) + 1;
    }
    await pool.query(
      'INSERT INTO skill_groups (id, icon, title_th, title_en, items, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      [group.id, group.icon, group.title.th, group.title.en, JSON.stringify(group.items), group.sortOrder]
    );
    await syncMirrorFile();
    return { mode: 'mysql', skill: group };
  }

  const current = readJsonFile();
  if (current.skills.some((s) => s.id === group.id)) {
    group.id = `${group.id}-${Date.now().toString().slice(-4)}`;
  }
  if (!group.sortOrder) {
    group.sortOrder = current.skills.reduce((m, s) => Math.max(m, Number(s.sortOrder || 0)), 0) + 1;
  }
  current.skills.push(group);
  writeJsonFile(current);
  return { mode: 'json', skill: group };
}

async function updateSkillGroup(id, input) {
  const group = normalizeSkillGroup(input, id);
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [result] = await pool.query(
      'UPDATE skill_groups SET icon = ?, title_th = ?, title_en = ?, items = ?, sort_order = ? WHERE id = ?',
      [group.icon, group.title.th, group.title.en, JSON.stringify(group.items), group.sortOrder, id]
    );
    if (result.affectedRows === 0) return null;
    await syncMirrorFile();
    return { mode: 'mysql', skill: group };
  }

  const current = readJsonFile();
  const idx = current.skills.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  current.skills[idx] = group;
  writeJsonFile(current);
  return { mode: 'json', skill: group };
}

async function deleteSkillGroup(id) {
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [result] = await pool.query('DELETE FROM skill_groups WHERE id = ?', [id]);
    if (result.affectedRows === 0) return null;
    await syncMirrorFile();
    return { mode: 'mysql', id };
  }

  const current = readJsonFile();
  const idx = current.skills.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  current.skills.splice(idx, 1);
  writeJsonFile(current);
  return { mode: 'json', id };
}

function normalizeInternship(input, existingId = null) {
  const yearNum = Number(input.yearNumber || 1);
  const id = existingId || (input.id ? slugifyId(input.id, 'year') : `year-${yearNum}`);
  return {
    id,
    yearNumber: yearNum,
    status: input.status === 'completed' ? 'completed' : 'coming_soon',
    badge: {
      th: String(input.badge?.th || '').trim(),
      en: String(input.badge?.en || '').trim()
    },
    title: {
      th: String(input.title?.th || '').trim(),
      en: String(input.title?.en || '').trim()
    },
    period: {
      th: String(input.period?.th || '').trim(),
      en: String(input.period?.en || '').trim()
    },
    termLabel: {
      th: String(input.termLabel?.th || '').trim(),
      en: String(input.termLabel?.en || '').trim()
    },
    organization: {
      th: String(input.organization?.th || '').trim(),
      en: String(input.organization?.en || '').trim()
    },
    role: {
      th: String(input.role?.th || '').trim(),
      en: String(input.role?.en || '').trim()
    },
    summary: {
      th: String(input.summary?.th || '').trim(),
      en: String(input.summary?.en || '').trim()
    },
    highlights: Array.isArray(input.highlights) ? input.highlights : [],
    websites: Array.isArray(input.websites) ? input.websites : [],
    roadmapNotes: Array.isArray(input.roadmapNotes) ? input.roadmapNotes : []
  };
}

async function createInternship(input) {
  const internship = normalizeInternship(input);
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [existing] = await pool.query('SELECT id FROM internships WHERE id = ?', [internship.id]);
    if (existing.length) {
      internship.id = `${internship.id}-${Date.now().toString().slice(-4)}`;
    }
    await pool.query(
      'INSERT INTO internships (id, year_number, status, data) VALUES (?, ?, ?, ?)',
      [internship.id, internship.yearNumber, internship.status, JSON.stringify(internship)]
    );
    await syncMirrorFile();
    return { mode: 'mysql', internship };
  }

  const current = readJsonFile();
  if (current.internships.some((item) => item.id === internship.id)) {
    internship.id = `${internship.id}-${Date.now().toString().slice(-4)}`;
  }
  current.internships.push(internship);
  current.internships.sort((a, b) => Number(a.yearNumber || 0) - Number(b.yearNumber || 0));
  writeJsonFile(current);
  return { mode: 'json', internship };
}

async function updateInternship(id, input) {
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM internships WHERE id = ?', [id]);
    if (!rows.length) return null;
    const existing = parseJson(rows[0].data, {});
    const merged = normalizeInternship({ ...existing, ...input }, id);
    await pool.query(
      'UPDATE internships SET year_number = ?, status = ?, data = ? WHERE id = ?',
      [merged.yearNumber, merged.status, JSON.stringify(merged), id]
    );
    await syncMirrorFile();
    return { mode: 'mysql', internship: merged };
  }

  const current = readJsonFile();
  const idx = current.internships.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const existing = current.internships[idx];
  const merged = normalizeInternship({ ...existing, ...input }, id);
  current.internships[idx] = merged;
  current.internships.sort((a, b) => Number(a.yearNumber || 0) - Number(b.yearNumber || 0));
  writeJsonFile(current);
  return { mode: 'json', internship: merged };
}

async function deleteInternship(id) {
  const dbReady = await checkDbConnection();
  if (dbReady) {
    const pool = getPool();
    const [result] = await pool.query('DELETE FROM internships WHERE id = ?', [id]);
    if (result.affectedRows === 0) return null;
    await syncMirrorFile();
    return { mode: 'mysql', id };
  }

  const current = readJsonFile();
  const idx = current.internships.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  current.internships.splice(idx, 1);
  writeJsonFile(current);
  return { mode: 'json', id };
}

module.exports = {
  getPortfolio,
  saveProfile,
  createProject,
  updateProject,
  deleteProject,
  createSkillGroup,
  updateSkillGroup,
  deleteSkillGroup,
  createInternship,
  updateInternship,
  deleteInternship
};
