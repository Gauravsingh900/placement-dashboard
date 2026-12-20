// ============================================================
// server/index.js — Entry point. Start with: npm start
// One Express server does two jobs:
//   1. Serves the frontend files from client/
//   2. Answers API calls under /api/...
// ============================================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

if (!process.env.JWT_SECRET) process.env.JWT_SECRET = 'dev-secret-change-me-in-env';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' })); // parse JSON request bodies

// Health check — Render pings this to know the service is alive
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'placement-dashboard' }));

app.use('/api', require('./routes/api'));
app.use(express.static(path.join(__dirname, '..', 'client')));

// Unknown API route -> clean JSON 404 instead of an HTML error page
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));

// On Render free tier the disk is ephemeral (wiped on restart/redeploy),
// so make sure the demo account exists on every fresh boot.
require('./config/seed').seedDemoIfEmpty().catch((err) => console.error('Seed failed:', err));

// Render gives us the port via process.env.PORT; 0.0.0.0 = accept
// connections from outside (not just this machine).
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Placement Dashboard running at http://localhost:${PORT}`));
