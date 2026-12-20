// ============================================================
// middleware/auth.js — Protects private routes
// The client sends the JWT in the header:  Authorization: Bearer <token>
// If the token is valid we attach req.user = { id, email } and continue.
// Otherwise we reply 401 Unauthorized.
// ============================================================
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Please log in first' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next(); // token OK -> go to the controller
  } catch {
    return res.status(401).json({ error: 'Session expired, please log in again' });
  }
}

module.exports = auth;
