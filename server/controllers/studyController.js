// controllers/studyController.js — Daily tasks + study log CRUD
const db = require('../config/db');

// ---------- Tasks ----------
exports.listTasks = (req, res) =>
  res.json({ tasks: db.prepare(
    'SELECT * FROM tasks WHERE user_id = ? ORDER BY task_date DESC, id DESC LIMIT 100'
  ).all(req.user.id) });

exports.createTask = (req, res) => {
  const { title, task_date } = req.body || {};
  if (!title || !title.trim()) return res.status(400).json({ error: 'Task title is required' });
  const r = db.prepare('INSERT INTO tasks (user_id, title, task_date) VALUES (?, ?, COALESCE(?, date(\'now\')))')
    .run(req.user.id, title.trim(), task_date || null);
  res.status(201).json({ task: db.prepare('SELECT * FROM tasks WHERE id = ?').get(r.lastInsertRowid) });
};

exports.toggleTask = (req, res) => {
  const r = db.prepare('UPDATE tasks SET done = 1 - done WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: 'Task not found' });
  res.json({ task: db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) });
};

exports.deleteTask = (req, res) => {
  const r = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: 'Task not found' });
  res.json({ message: 'Deleted' });
};

// ---------- Study logs ----------
exports.listLogs = (req, res) =>
  res.json({ logs: db.prepare(
    'SELECT * FROM study_logs WHERE user_id = ? ORDER BY log_date DESC, id DESC LIMIT 100'
  ).all(req.user.id) });

exports.createLog = (req, res) => {
  const { topic, minutes = 60, log_date } = req.body || {};
  if (!topic || !topic.trim()) return res.status(400).json({ error: 'Topic is required' });
  if (!(minutes > 0)) return res.status(400).json({ error: 'Minutes must be positive' });
  const r = db.prepare('INSERT INTO study_logs (user_id, topic, minutes, log_date) VALUES (?, ?, ?, COALESCE(?, date(\'now\')))')
    .run(req.user.id, topic.trim(), minutes, log_date || null);
  res.status(201).json({ log: db.prepare('SELECT * FROM study_logs WHERE id = ?').get(r.lastInsertRowid) });
};

exports.deleteLog = (req, res) => {
  const r = db.prepare('DELETE FROM study_logs WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: 'Log not found' });
  res.json({ message: 'Deleted' });
};
