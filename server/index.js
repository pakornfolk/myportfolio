const path = require('path');
const express = require('express');
require('dotenv').config();

const apiRoutes = require('./routes/api');
const { checkDbConnection } = require('./config/db');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, '../public');

app.use(express.json({ limit: '2mb' }));
app.use('/api', apiRoutes);
app.use(express.static(PUBLIC_DIR));

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('[server] Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, async () => {
    const dbReady = await checkDbConnection();
    console.log(`Portfolio server running at http://localhost:${PORT}`);
    console.log(`Storage mode: ${dbReady ? 'MySQL + JSON mirror' : 'JSON local fallback (configure .env and run npm run db:init for MySQL)'}`);
  });
}

module.exports = app;
