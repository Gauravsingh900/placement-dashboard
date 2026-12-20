// ============================================================
// controllers/authController.js — Register + Login logic
// Passwords are NEVER stored directly. bcrypt turns them into a
// one-way hash; at login we compare the hash, not the password.
// On success we return a JWT token the frontend stores and sends
// with every request.
// ============================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const db = require('../config/db');

const DEFAULT_TOPICS = ['Arrays', 'HashMap', 'Strings', 'Linked List', 'Stack & Queue',
  'Binary Search', 'Trees', 'Graphs', 'DP', 'OOP / Core Subjects'];

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Give every new user the standard DSA topic list so the tracker is ready to use.
function seedTopics(userId) {
  const insert = db.prepare('INSERT INTO dsa_topics (user_id, name) VALUES (?, ?)');
  DEFAULT_TOPICS.forEach((name) => insert.run(userId, name));
}

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password are required' });
  if (!/^\S+@\S+\.\S+$/.test(email))
    return res.status(400).json({ error: 'Please enter a valid email' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  if (User.findByEmail(email.toLowerCase()))
    return res.status(409).json({ error: 'An account with this email already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const result = User.create(name.trim(), email.toLowerCase(), passwordHash);
  const user = { id: Number(result.lastInsertRowid), name: name.trim(), email: email.toLowerCase() };
  seedTopics(user.id);
  res.status(201).json({ token: signToken(user), user });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' });

  const user = User.findByEmail(email.toLowerCase());
  // Same error for wrong email and wrong password (security best practice)
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: 'Invalid email or password' });

  res.json({ token: signToken(user), user: { id: user.id, name: user.name, email: user.email } });
};

exports.me = (req, res) => res.json({ user: User.findById(req.user.id) });
