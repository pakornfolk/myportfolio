const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../public/data/portfolio.json');
const OUT_PATH = path.join(__dirname, '../supabase/seed.sql');

function sqlText(value) {
  const escaped = String(value ?? '').replace(/'/g, "''");
  return `'${escaped}'`;
}

function sqlJsonb(value) {
  const json = JSON.stringify(value ?? null).replace(/'/g, "''");
  return `'${json}'::jsonb`;
}

function main() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const lines = [
    '-- Generated from public/data/portfolio.json',
    '-- Run this AFTER supabase/schema.sql in Supabase Dashboard -> SQL Editor',
    'BEGIN;',
    ''
  ];

  // Profile
  lines.push(
    `INSERT INTO public.profile (id, data) VALUES (1, ${sqlJsonb(data.profile)})`,
    `ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW();`,
    ''
  );

  // Skill groups
  for (const s of data.skills || []) {
    lines.push(
      `INSERT INTO public.skill_groups (id, icon, title_th, title_en, items, sort_order)`,
      `VALUES (${sqlText(s.id)}, ${sqlText(s.icon || 'ri-code-s-slash-line')}, ${sqlText(s.title?.th || '')}, ${sqlText(s.title?.en || '')}, ${sqlJsonb(s.items || [])}, ${Number(s.sortOrder || 0)})`,
      `ON CONFLICT (id) DO UPDATE SET icon = EXCLUDED.icon, title_th = EXCLUDED.title_th, title_en = EXCLUDED.title_en, items = EXCLUDED.items, sort_order = EXCLUDED.sort_order, updated_at = NOW();`,
      ''
    );
  }

  // Projects
  for (const p of data.projects || []) {
    lines.push(
      `INSERT INTO public.projects (id, group_type, kind, is_spotlight, icon, preview_type, preview_style, preview_headline, preview_subline, address_url, category_th, category_en, title_th, title_en, desc_th, desc_en, tech, features, learnings, links, sort_order)`,
      `VALUES (${sqlText(p.id)}, ${sqlText(p.groupType || 'personal')}, ${sqlText(p.kind || 'Personal')}, ${p.isSpotlight ? 'TRUE' : 'FALSE'}, ${sqlText(p.icon || 'ri-window-line')}, ${sqlText(p.previewType || 'browser')}, ${sqlText(p.previewStyle || 'sky')}, ${sqlText(p.previewHeadline || '')}, ${sqlText(p.previewSubline || '')}, ${sqlText(p.addressUrl || '')}, ${sqlText(p.category?.th || '')}, ${sqlText(p.category?.en || '')}, ${sqlText(p.title?.th || '')}, ${sqlText(p.title?.en || '')}, ${sqlText(p.desc?.th || '')}, ${sqlText(p.desc?.en || '')}, ${sqlJsonb(p.tech || [])}, ${sqlJsonb(p.features || { th: [], en: [] })}, ${sqlJsonb(p.learnings || { th: [], en: [] })}, ${sqlJsonb(p.links || {})}, ${Number(p.sortOrder || 0)})`,
      `ON CONFLICT (id) DO UPDATE SET group_type = EXCLUDED.group_type, kind = EXCLUDED.kind, is_spotlight = EXCLUDED.is_spotlight, icon = EXCLUDED.icon, preview_type = EXCLUDED.preview_type, preview_style = EXCLUDED.preview_style, preview_headline = EXCLUDED.preview_headline, preview_subline = EXCLUDED.preview_subline, address_url = EXCLUDED.address_url, category_th = EXCLUDED.category_th, category_en = EXCLUDED.category_en, title_th = EXCLUDED.title_th, title_en = EXCLUDED.title_en, desc_th = EXCLUDED.desc_th, desc_en = EXCLUDED.desc_en, tech = EXCLUDED.tech, features = EXCLUDED.features, learnings = EXCLUDED.learnings, links = EXCLUDED.links, sort_order = EXCLUDED.sort_order, updated_at = NOW();`,
      ''
    );
  }

  // Internships
  for (const item of data.internships || []) {
    lines.push(
      `INSERT INTO public.internships (id, year_number, status, data)`,
      `VALUES (${sqlText(item.id)}, ${Number(item.yearNumber || 0)}, ${sqlText(item.status || 'coming_soon')}, ${sqlJsonb(item)})`,
      `ON CONFLICT (id) DO UPDATE SET year_number = EXCLUDED.year_number, status = EXCLUDED.status, data = EXCLUDED.data, updated_at = NOW();`,
      ''
    );
  }

  lines.push('COMMIT;', '');
  fs.writeFileSync(OUT_PATH, lines.join('\n'), 'utf8');
  console.log(`[supabase:seed-sql] Generated ${OUT_PATH}`);
}

main();
