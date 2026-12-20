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

app.use('/api', require('./routes/api'));
app.use(express.static(path.join(__dirname, '..', 'client')));

// Unknown API route -> clean JSON 404 instead of an HTML error page
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Placement Dashboard running at http://localhost:${PORT}`));
