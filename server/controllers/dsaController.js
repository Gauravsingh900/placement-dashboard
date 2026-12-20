// controllers/dsaController.js — DSA topic tracker CRUD
const db = require('../config/db');

exports.list = (req, res) =>
  res.json({ topics: db.prepare('SELECT * FROM dsa_topics WHERE user_id = ? ORDER BY id').all(req.user.id) });

exports.create = (req, res) => {
  const { name, target = 30 } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Topic name is required' });
  const r = db.prepare('INSERT INTO dsa_topics (user_id, name, target) VALUES (?, ?, ?)')
    .run(req.user.id, name.trim(), target);
  res.status(201).json({ topic: db.prepare('SELECT * FROM dsa_topics WHERE id = ?').get(r.lastInsertRowid) });
};

// Update solved count / confidence / revision date (partial update)
exports.update = (req, res) => {
  const current = db.prepare('SELECT * FROM dsa_topics WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);
  if (!current) return res.status(404).json({ error: 'Topic not found' });
  const solved = req.body.solved ?? current.solved;
  const confidence = req.body.confidence ?? current.confidence;
  const revision_due = req.body.revision_due ?? current.revision_due;
  const target = req.body.target ?? current.target;
  if (solved < 0) return res.status(400).json({ error: 'Solved cannot be negative' });
  if (confidence < 1 || confidence > 5) return res.status(400).json({ error: 'Confidence must be 1–5' });
  db.prepare('UPDATE dsa_topics SET solved=?, confidence=?, revision_due=?, target=? WHERE id=?')
    .run(solved, confidence, revision_due, target, req.params.id);
  res.json({ topic: db.prepare('SELECT * FROM dsa_topics WHERE id = ?').get(req.params.id) });
};

exports.remove = (req, res) => {
  const r = db.prepare('DELETE FROM dsa_topics WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: 'Topic not found' });
  res.json({ message: 'Deleted' });
};
