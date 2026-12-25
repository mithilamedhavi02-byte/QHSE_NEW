import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function normalizeDivision(division, role = 'user') {
  const clean = String(division || '').trim();
  if (clean) return clean;
  return String(role || '').toLowerCase() === 'admin'
    ? 'Administration'
    : 'Compliance';
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const division = normalizeDivision(req.body?.division, 'user');

    if (!name || !username || !email || !password) {
      return res.status(400).json({
        error: 'Name, username, email, and password are required.',
      });
    }

    const [existing] = await pool.query(
      `SELECT id FROM users
       WHERE LOWER(TRIM(email)) = ? OR LOWER(TRIM(username)) = ?
       LIMIT 1`,
      [email, username]
    );
    if (existing.length > 0) {
      return res
        .status(409)
        .json({ error: 'Email or username is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let result;
    try {
      [result] = await pool.query(
        `INSERT INTO users (name, username, email, password_hash, role, division)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, username, email, passwordHash, 'user', division]
      );
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res
          .status(409)
          .json({ error: 'Email or username is already registered.' });
      }
      throw err;
    }

    const safeUser = {
      id: result.insertId,
      name,
      username,
      email,
      role: 'user',
      division,
    };

    const token = jwt.sign(safeUser, JWT_SECRET, { expiresIn: '12h' });
    return res.status(201).json({ token, user: safeUser });
  } catch (err) {
    return next(err);
  }
});
// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const identifier = String(
      req.body?.email || req.body?.username || ''
    )
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ error: 'Username/email and password are required.' });
    }

    const [rows] = await pool.query(
      `SELECT id, name, username, email, password_hash, role, division
       FROM users
       WHERE LOWER(TRIM(email)) = ?
          OR LOWER(TRIM(name)) = ?
          OR LOWER(TRIM(username)) = ?
       LIMIT 1`,
      [identifier, identifier, identifier]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
      division: normalizeDivision(user.division, user.role),
    };

    const token = jwt.sign(safeUser, JWT_SECRET, { expiresIn: '12h' });
    return res.json({ token, user: safeUser });
  } catch (err) {
    return next(err);
  }
});

export default router;