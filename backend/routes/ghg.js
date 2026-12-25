import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

function safeParseJson(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function formatEntry(row) {
  return {
    id: row.id,
    scopeId: row.scope_id,
    categoryId: row.category_id,
    categoryLabel: row.category_label,
    entryDate: row.entry_date,
    monthKey: row.month_key,
    company: row.company,
    invoiceNo: row.invoice_no,
    activityValue: Number(row.activity_value ?? 0),
    activityUnit: row.activity_unit,
    emissionFactor: Number(row.emission_factor ?? 0),
    tco2e: Number(row.tco2e ?? 0),
    notes: row.notes,
    details: safeParseJson(row.details),
    createdAt: row.created_at,
  };
}

// Companies
router.get('/companies', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, created_at FROM companies ORDER BY name ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/companies', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Company name is required.' });
    }

    await pool.query(
      'INSERT IGNORE INTO companies (name) VALUES (?)',
      [name]
    );
    const [rows] = await pool.query(
      'SELECT id, name, created_at FROM companies WHERE name = ?',
      [name]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// Airports
router.get('/airports', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, created_at FROM airports ORDER BY name ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/airports', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Airport name is required.' });
    }

    await pool.query(
      'INSERT IGNORE INTO airports (name) VALUES (?)',
      [name]
    );
    const [rows] = await pool.query(
      'SELECT id, name, created_at FROM airports WHERE name = ?',
      [name]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// GHG Entries
router.get('/entries', async (req, res, next) => {
  try {
    const { scopeId, categoryId, monthKey, company } = req.query;
    const conditions = [];
    const params = [];

    if (scopeId) {
      conditions.push('scope_id = ?');
      params.push(String(scopeId));
    }
    if (categoryId) {
      conditions.push('category_id = ?');
      params.push(String(categoryId));
    }
    if (monthKey) {
      conditions.push('month_key = ?');
      params.push(String(monthKey));
    }
    if (company) {
      conditions.push('company = ?');
      params.push(String(company));
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT * FROM ghg_entries ${whereSql} ORDER BY entry_date DESC, id DESC`,
      params
    );

    res.json(rows.map(formatEntry));
  } catch (err) {
    next(err);
  }
});

router.post('/entries', async (req, res, next) => {
  try {
    const body = req.body || {};
    const scopeId = String(body.scopeId ?? body.scope_id ?? '').trim();
    const categoryId = String(body.categoryId ?? body.category_id ?? '').trim();
    const categoryLabel = String(
      body.categoryLabel ?? body.category_label ?? categoryId
    ).trim();
    const entryDate = String(body.entryDate ?? body.entry_date ?? '').trim();
    const company = String(body.company ?? '').trim();

    if (!scopeId || !categoryId || !entryDate || !company) {
      return res.status(400).json({
        error: 'scopeId, categoryId, entryDate, and company are required.',
      });
    }

    const monthKey = String(
      body.monthKey ?? body.month_key ?? entryDate.slice(0, 7)
    ).trim();
    const invoiceNo = body.invoiceNo ?? body.invoice_no ?? null;
    const activityValue = Number(body.activityValue ?? body.activity_value ?? 0);
    const activityUnit = body.activityUnit ?? body.activity_unit ?? null;
    const emissionFactor = Number(
      body.emissionFactor ?? body.emission_factor ?? 0
    );
    const tco2e = Number(body.tco2e ?? activityValue * emissionFactor);
    const notes = body.notes ?? null;
    const details =
      body.details === undefined || body.details === null
        ? null
        : typeof body.details === 'string'
          ? body.details
          : JSON.stringify(body.details);

    const [result] = await pool.query(
      `INSERT INTO ghg_entries (
        scope_id, category_id, category_label, entry_date, month_key,
        company, invoice_no, activity_value, activity_unit,
        emission_factor, tco2e, notes, details
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        scopeId,
        categoryId,
        categoryLabel,
        entryDate,
        monthKey,
        company,
        invoiceNo,
        Number.isFinite(activityValue) ? activityValue : 0,
        activityUnit,
        Number.isFinite(emissionFactor) ? emissionFactor : 0,
        Number.isFinite(tco2e) ? tco2e : 0,
        notes,
        details,
      ]
    );

    const [rows] = await pool.query(
      'SELECT * FROM ghg_entries WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(formatEntry(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete('/entries/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid entry id.' });
    }

    const [result] = await pool.query(
      'DELETE FROM ghg_entries WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Entry not found.' });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

export default router;