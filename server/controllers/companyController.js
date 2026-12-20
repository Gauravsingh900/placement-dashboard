// controllers/companyController.js — CRUD for company applications.
// Every query filters by user_id, so users can never touch each other's data.
const db = require('../config/db');
const STATUSES = ['Applied', 'OA', 'Interview', 'Offer', 'Rejected'];

exports.list = (req, res) => {
  const { search = '', status = '', sort = 'deadline' } = req.query;
  const sortSql = { deadline: "CASE WHEN deadline='' THEN 1 ELSE 0 END, deadline ASC",
    package: 'package_lpa DESC', recent: 'id DESC', name: 'name ASC' }[sort] || 'id DESC';
  const rows = db.prepare(
    `SELECT * FROM companies WHERE user_id = ?
       AND (name LIKE ? OR role LIKE ?)
       AND (? = '' OR status = ?)
     ORDER BY ${sortSql}`
  ).all(req.user.id, `%${search}%`, `%${search}%`, status, status);
  res.json({ companies: rows });
};

exports.create = (req, res) => {
  const { name, role = '', package_lpa = null, status = 'Applied',
          applied_date = '', deadline = '', notes = '' } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Company name is required' });
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const r = db.prepare(
    `INSERT INTO companies (user_id, name, role, package_lpa, status, applied_date, deadline, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(req.user.id, name.trim(), role, package_lpa, status, applied_date, deadline, notes);
  res.status(201).json({ company: db.prepare('SELECT * FROM companies WHERE id = ?').get(r.lastInsertRowid) });
};

exports.update = (req, res) => {
  const { name, role = '', package_lpa = null, status, applied_date = '', deadline = '', notes = '' } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Company name is required' });
  if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const r = db.prepare(
    `UPDATE companies SET name=?, role=?, package_lpa=?, status=?, applied_date=?, deadline=?, notes=?
     WHERE id = ? AND user_id = ?`
  ).run(name.trim(), role, package_lpa, status, applied_date, deadline, notes, req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: 'Company not found' });
  res.json({ company: db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id) });
};

exports.remove = (req, res) => {
  const r = db.prepare('DELETE FROM companies WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (!r.changes) return res.status(404).json({ error: 'Company not found' });
  res.json({ message: 'Deleted' });
};
