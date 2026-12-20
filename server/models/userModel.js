// models/userModel.js — SQL queries for the users table.
// Controllers call these functions instead of writing SQL everywhere.
const db = require('../config/db');

module.exports = {
  create: (name, email, passwordHash) =>
    db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
      .run(name, email, passwordHash),

  findByEmail: (email) =>
    db.prepare('SELECT * FROM users WHERE email = ?').get(email),

  findById: (id) =>
    db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(id),
};
