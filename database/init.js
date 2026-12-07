const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const DATA_PATH = path.join(__dirname, '../public/data/portfolio.json');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

async function main() {
  const force = process.argv.includes('--force');
  const dbName = process.env.DB_NAME || 'pakornkiat_portfolio';
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';

  let conn;
  try {
    conn = await mysql.createConnection({
      host,
      port,
      user,
      password,
      charset: 'utf8mb4',
      allowPublicKeyRetrieval: true,
      multipleStatements: true
    });
  } catch (err) {
    console.error('\n[db:init] Could not connect to MySQL server.');
    console.error(`Reason: ${err.message}`);
    console.error('Please verify MySQL is running and check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in .env.');
    console.error('Note: The web app will continue working using public/data/portfolio.json until MySQL is configured.\n');
    process.exit(1);
  }

  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await conn.changeUser({ database: dbName });

    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    await conn.query(schemaSql);

    const seed = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

    // Seed profile
    const [profileRows] = await conn.query('SELECT COUNT(*) AS count FROM profile');
    if (profileRows[0].count === 0 || force) {
      await conn.query(
        'INSERT INTO profile (id, data) VALUES (1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)',
        [JSON.stringify(seed.profile)]
      );
    }

    // Seed skill groups
    const [skillRows] = await conn.query('SELECT COUNT(*) AS count FROM skill_groups');
    if (skillRows[0].count === 0 || force) {
      if (force) await conn.query('DELETE FROM skill_groups');
      for (const s of seed.skills) {
        await conn.query(
          `INSERT INTO skill_groups (id, icon, title_th, title_en, items, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             icon = VALUES(icon),
             title_th = VALUES(title_th),
             title_en = VALUES(title_en),
             items = VALUES(items),
             sort_order = VALUES(sort_order)`,
          [s.id, s.icon, s.title.th, s.title.en, JSON.stringify(s.items), s.sortOrder || 0]
        );
      }
    }

    // Seed projects
    const [projectRows] = await conn.query('SELECT COUNT(*) AS count FROM projects');
    if (projectRows[0].count === 0 || force) {
      if (force) await conn.query('DELETE FROM projects');
      for (const p of seed.projects) {
        await conn.query(
          `INSERT INTO projects (
             id, group_type, kind, is_spotlight, icon, preview_type, preview_style,
             preview_headline, preview_subline, address_url,
             category_th, category_en, title_th, title_en, desc_th, desc_en,
             tech, features, learnings, links, sort_order
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             group_type = VALUES(group_type),
             kind = VALUES(kind),
             is_spotlight = VALUES(is_spotlight),
             icon = VALUES(icon),
             preview_type = VALUES(preview_type),
             preview_style = VALUES(preview_style),
             preview_headline = VALUES(preview_headline),
             preview_subline = VALUES(preview_subline),
             address_url = VALUES(address_url),
             category_th = VALUES(category_th),
             category_en = VALUES(category_en),
             title_th = VALUES(title_th),
             title_en = VALUES(title_en),
             desc_th = VALUES(desc_th),
             desc_en = VALUES(desc_en),
             tech = VALUES(tech),
             features = VALUES(features),
             learnings = VALUES(learnings),
             links = VALUES(links),
             sort_order = VALUES(sort_order)`,
          [
            p.id,
            p.groupType || 'personal',
            p.kind || 'Personal',
            p.isSpotlight ? 1 : 0,
            p.icon || 'ri-window-line',
            p.previewType || 'browser',
            p.previewStyle || 'sky',
            p.previewHeadline || '',
            p.previewSubline || '',
            p.addressUrl || '',
            p.category?.th || '',
            p.category?.en || '',
            p.title?.th || '',
            p.title?.en || '',
            p.desc?.th || '',
            p.desc?.en || '',
            JSON.stringify(p.tech || []),
            JSON.stringify(p.features || { th: [], en: [] }),
            JSON.stringify(p.learnings || { th: [], en: [] }),
            JSON.stringify(p.links || {}),
            p.sortOrder || 0
          ]
        );
      }
    }

    // Seed internships
    const [internRows] = await conn.query('SELECT COUNT(*) AS count FROM internships');
    if (internRows[0].count === 0 || force) {
      if (force) await conn.query('DELETE FROM internships');
      for (const item of seed.internships) {
        await conn.query(
          `INSERT INTO internships (id, year_number, status, data)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             year_number = VALUES(year_number),
             status = VALUES(status),
             data = VALUES(data)`,
          [item.id, item.yearNumber, item.status || 'coming_soon', JSON.stringify(item)]
        );
      }
    }

    console.log(`[db:init] Database "${dbName}" initialized and seeded successfully.`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('[db:init] Unexpected error:', err);
  process.exit(1);
});
