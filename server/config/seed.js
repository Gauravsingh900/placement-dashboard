// config/seed.js — Creates a demo account with sample data.
// Run once:  npm run seed      Login: demo@placement.app / demo123
// Safe to re-run: it skips if the demo user already exists.
// On Render (free tier) the disk is ephemeral, so server/index.js also
// calls seedDemoIfEmpty() on boot — the live link always has a working
// demo login even after a restart wipes the database file.
// Gaurav should register his own account for daily use and can delete demo data.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

async function seedDemoIfEmpty() {
  const email = 'demo@placement.app';
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return false; // already seeded
  }
  const hash = await bcrypt.hash('demo123', 10);
  const uid = Number(db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run('Demo Student', email, hash).lastInsertRowid);

  const today = new Date();
  const day = (offset) => { const d = new Date(today); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };

  const companies = [
    ['TCS', 'System Engineer', 7.0, 'OA', day(-6), day(2), 'NQT pattern: aptitude + 2 coding questions'],
    ['Infosys', 'Specialist Programmer', 9.5, 'Applied', day(-3), day(5), ''],
    ['Wipro', 'Project Engineer', 6.5, 'Interview', day(-12), day(1), 'Revise OOP + DBMS before HR round'],
    ['Accenture', 'Associate Software Engineer', 6.5, 'Applied', day(-1), '', ''],
    ['Cognizant', 'GenC', 4.5, 'Rejected', day(-20), '', 'OA coding round — practice strings more'],
  ];
  companies.forEach((c) => db.prepare(
    'INSERT INTO companies (user_id,name,role,package_lpa,status,applied_date,deadline,notes) VALUES (?,?,?,?,?,?,?,?)'
  ).run(uid, ...c));

  const topics = [
    ['Arrays', 14, 30, 3, day(0)], ['HashMap', 6, 25, 3, day(1)], ['Strings', 8, 25, 2, day(-1)],
    ['Linked List', 4, 20, 2, day(3)], ['Stack & Queue', 5, 20, 3, ''], ['Binary Search', 7, 20, 4, ''],
    ['Trees', 3, 25, 1, day(4)], ['Graphs', 0, 20, 1, ''], ['DP', 1, 25, 1, ''], ['OOP / Core Subjects', 5, 20, 2, day(2)],
  ];
  topics.forEach((t) => db.prepare(
    'INSERT INTO dsa_topics (user_id,name,solved,target,confidence,revision_due) VALUES (?,?,?,?,?,?)'
  ).run(uid, ...t));

  [['Solve 5 array questions', 0], ['Revise HashMap notebook pattern', 1], ['Aptitude mock test (30 min)', 0]]
    .forEach(([title, done]) => db.prepare('INSERT INTO tasks (user_id,title,done,task_date) VALUES (?,?,?,?)')
      .run(uid, title, done, day(0)));

  [['Arrays + Two Sum (HashMap notebook method)', 90, day(0)],
   ['Binary Search practice', 60, day(-1)], ['OOP concepts revision', 45, day(-2)]]
    .forEach(([topic, minutes, date]) => db.prepare(
      'INSERT INTO study_logs (user_id,topic,minutes,log_date) VALUES (?,?,?,?)').run(uid, topic, minutes, date));

  console.log('✅ Demo data seeded. Login: demo@placement.app / demo123');
  return true;
}

module.exports = { seedDemoIfEmpty };

// CLI mode: `npm run seed`
if (require.main === module) {
  seedDemoIfEmpty().then((seeded) => {
    if (!seeded) console.log('Demo user already exists — nothing to seed.');
  });
}
