// controllers/statsController.js — Dashboard numbers computed from real data
const db = require('../config/db');

exports.getStats = (req, res) => {
  const uid = req.user.id;
  const byStatus = {};
  db.prepare('SELECT status, COUNT(*) c FROM companies WHERE user_id = ? GROUP BY status')
    .all(uid).forEach((r) => (byStatus[r.status] = r.c));

  const totalCompanies = db.prepare('SELECT COUNT(*) c FROM companies WHERE user_id = ?').get(uid).c;
  const dsa = db.prepare('SELECT COALESCE(SUM(solved),0) solved, COALESCE(SUM(target),0) target FROM dsa_topics WHERE user_id = ?').get(uid);
  const studyMinutes = db.prepare('SELECT COALESCE(SUM(minutes),0) m FROM study_logs WHERE user_id = ?').get(uid).m;
  const tasksDone = db.prepare('SELECT COUNT(*) c FROM tasks WHERE user_id = ? AND done = 1').get(uid).c;
  const tasksTotal = db.prepare('SELECT COUNT(*) c FROM tasks WHERE user_id = ?').get(uid).c;

  // Study streak: count consecutive days (ending today or yesterday) with a log entry
  const days = db.prepare('SELECT DISTINCT log_date FROM study_logs WHERE user_id = ? ORDER BY log_date DESC')
    .all(uid).map((r) => r.log_date);
  let streak = 0;
  const cursor = new Date(); cursor.setHours(0, 0, 0, 0);
  const fmt = (d) => d.toISOString().slice(0, 10);
  if (!days.includes(fmt(cursor))) cursor.setDate(cursor.getDate() - 1); // streak can end yesterday
  while (days.includes(fmt(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }

  const deadlines = db.prepare(
    `SELECT id, name, status, deadline FROM companies
     WHERE user_id = ? AND deadline != '' AND status NOT IN ('Offer','Rejected')
     ORDER BY deadline ASC LIMIT 5`).all(uid);
  const revisions = db.prepare(
    `SELECT id, name, revision_due FROM dsa_topics
     WHERE user_id = ? AND revision_due != '' AND revision_due <= date('now','+3 days')
     ORDER BY revision_due ASC`).all(uid);

  res.json({ totalCompanies, byStatus, dsaSolved: dsa.solved, dsaTarget: dsa.target,
    studyMinutes, tasksDone, tasksTotal, streak, deadlines, revisions });
};

// Full data export for backup (JSON download from the frontend)
exports.exportData = (req, res) => {
  const uid = req.user.id;
  res.json({
    exportedAt: new Date().toISOString(),
    companies: db.prepare('SELECT * FROM companies WHERE user_id = ?').all(uid),
    dsa_topics: db.prepare('SELECT * FROM dsa_topics WHERE user_id = ?').all(uid),
    tasks: db.prepare('SELECT * FROM tasks WHERE user_id = ?').all(uid),
    study_logs: db.prepare('SELECT * FROM study_logs WHERE user_id = ?').all(uid),
  });
};

// Import a previously exported JSON (adds rows to the current account)
exports.importData = (req, res) => {
  const { companies = [], dsa_topics = [], tasks = [], study_logs = [] } = req.body || {};
  const uid = req.user.id;
  const ins = {
    c: db.prepare('INSERT INTO companies (user_id,name,role,package_lpa,status,applied_date,deadline,notes) VALUES (?,?,?,?,?,?,?,?)'),
    d: db.prepare('INSERT INTO dsa_topics (user_id,name,solved,target,confidence,revision_due) VALUES (?,?,?,?,?,?)'),
    t: db.prepare('INSERT INTO tasks (user_id,title,done,task_date) VALUES (?,?,?,?)'),
    l: db.prepare('INSERT INTO study_logs (user_id,topic,minutes,log_date) VALUES (?,?,?,?)'),
  };
  let count = 0;
  db.exec('BEGIN');
  try {
    companies.forEach((c) => { ins.c.run(uid, c.name, c.role || '', c.package_lpa, c.status || 'Applied', c.applied_date || '', c.deadline || '', c.notes || ''); count++; });
    dsa_topics.forEach((d) => { ins.d.run(uid, d.name, d.solved || 0, d.target || 30, d.confidence || 1, d.revision_due || ''); count++; });
    tasks.forEach((t) => { ins.t.run(uid, t.title, t.done || 0, t.task_date); count++; });
    study_logs.forEach((l) => { ins.l.run(uid, l.topic, l.minutes || 60, l.log_date); count++; });
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); return res.status(400).json({ error: 'Import failed: ' + e.message }); }
  res.json({ message: `Imported ${count} records` });
};
