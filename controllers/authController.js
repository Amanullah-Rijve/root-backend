const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// POST /api/auth/login
const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    const [rows] = await db.execute('SELECT * FROM admins WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const admin = rows[0];
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, username: admin.username });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/auth/seed  — run once to create the admin account
const seedAdmin = async (req, res) => {
  try {
    const [existing] = await db.execute('SELECT id FROM admins WHERE username = ?', [
      process.env.ADMIN_USERNAME,
    ]);

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Admin already exists.' });
    }

    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await db.execute('INSERT INTO admins (username, password) VALUES (?, ?)', [
      process.env.ADMIN_USERNAME,
      hashed,
    ]);

    res.status(201).json({ message: 'Admin created successfully.' });
  } catch (err) {
    console.error('Seed error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};

// GET /api/auth/verify  — check if current token is valid
const verify = (req, res) => {
  res.json({ valid: true, admin: req.admin });
};

module.exports = { login, seedAdmin, verify };