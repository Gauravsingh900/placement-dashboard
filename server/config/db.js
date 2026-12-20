// ============================================================
// config/db.js — Database connection + table creation
// We use SQLite through Node's built-in "node:sqlite" module,
// so there is no separate database server to install.
// The whole database is one file: server/data.db
// ============================================================
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, '..', 'data.db'));

// WAL mode = faster writes; foreign_keys = enforce relations between tables
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

// CREATE TABLE IF NOT EXISTS runs safely on every server start.
// Each table belongs to a user through user_id (foreign key),
// so every user only ever sees their own data.
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    role TEXT DEFAULT '',
    package_lpa REAL,
    status TEXT NOT NULL DEFAULT 'Applied'
      CHECK (status IN ('Applied','OA','Interview','Offer','Rejected')),
    applied_date TEXT DEFAULT '',
    deadline TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS dsa_topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    solved INTEGER NOT NULL DEFAULT 0,
    target INTEGER NOT NULL DEFAULT 30,
    confidence INTEGER NOT NULL DEFAULT 1 CHECK (confidence BETWEEN 1 AND 5),
    revision_due TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    task_date TEXT NOT NULL DEFAULT (date('now'))
  );

  CREATE TABLE IF NOT EXISTS study_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    minutes INTEGER NOT NULL DEFAULT 60,
    log_date TEXT NOT NULL DEFAULT (date('now'))
  );
`);

module.exports = db;
