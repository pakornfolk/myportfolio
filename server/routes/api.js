const express = require('express');
const store = require('../storage/portfolioStore');
const visitorStore = require('../storage/visitorStore');
const { checkDbConnection } = require('../config/db');
const { createToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/health', async (_req, res) => {
  const dbReady = await checkDbConnection();
  res.json({
    ok: true,
    storageMode: dbReady ? 'mysql' : 'json'
  });
});

router.post('/auth/login', (req, res) => {
  const expected = process.env.ADMIN_PASSWORD || 'folk2026';
  const password = String(req.body?.password || '');
  if (!password || password !== expected) {
    return res.status(401).json({ error: 'Invalid admin password.' });
  }
  const token = createToken({ role: 'admin' });
  res.json({ ok: true, token });
});

router.get('/portfolio', async (_req, res, next) => {
  try {
    const data = await store.getPortfolio();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/visitors/stats', (_req, res) => {
  res.json(visitorStore.getStats());
});

router.post('/visitors/track', (req, res) => {
  const stats = visitorStore.trackVisit(req.body || {});
  res.json(stats);
});

router.get('/visitors', requireAdmin, (_req, res) => {
  res.json({
    stats: visitorStore.getStats(),
    sessions: visitorStore.listSessions(500)
  });
});

router.put('/profile', requireAdmin, async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Profile payload is required.' });
    }
    const result = await store.saveProfile(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/projects', requireAdmin, async (req, res, next) => {
  try {
    if (!req.body?.title?.th || !req.body?.title?.en) {
      return res.status(400).json({ error: 'Project title (TH and EN) is required.' });
    }
    const result = await store.createProject(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.put('/projects/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!req.body?.title?.th || !req.body?.title?.en) {
      return res.status(400).json({ error: 'Project title (TH and EN) is required.' });
    }
    const result = await store.updateProject(req.params.id, req.body);
    if (!result) return res.status(404).json({ error: 'Project not found.' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/projects/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.deleteProject(req.params.id);
    if (!result) return res.status(404).json({ error: 'Project not found.' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/skills', requireAdmin, async (req, res, next) => {
  try {
    if (!req.body?.title?.en && !req.body?.title?.th) {
      return res.status(400).json({ error: 'Skill group title is required.' });
    }
    const result = await store.createSkillGroup(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.put('/skills/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.updateSkillGroup(req.params.id, req.body);
    if (!result) return res.status(404).json({ error: 'Skill group not found.' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/skills/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.deleteSkillGroup(req.params.id);
    if (!result) return res.status(404).json({ error: 'Skill group not found.' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/internships', requireAdmin, async (req, res, next) => {
  try {
    if (!req.body?.title?.th && !req.body?.title?.en) {
      return res.status(400).json({ error: 'Internship title (TH or EN) is required.' });
    }
    const result = await store.createInternship(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.put('/internships/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.updateInternship(req.params.id, req.body);
    if (!result) return res.status(404).json({ error: 'Internship chapter not found.' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/internships/:id', requireAdmin, async (req, res, next) => {
  try {
    const result = await store.deleteInternship(req.params.id);
    if (!result) return res.status(404).json({ error: 'Internship chapter not found.' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
