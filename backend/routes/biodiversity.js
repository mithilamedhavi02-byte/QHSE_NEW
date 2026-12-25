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

function normalizeMonth(value) {
  const raw = String(value || '').trim();
  if (/^\d{4}-\d{2}$/.test(raw)) return raw;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function buildDetailsWithMonth(body, reportingMonth) {
  const parsed =
    body?.details === undefined || body?.details === null
      ? {}
      : typeof body.details === 'string'
        ? safeParseJson(body.details) || {}
        : { ...body.details };

  if (body?.answer === 'No') {
    return JSON.stringify({ reportingMonth });
  }

  return JSON.stringify({
    ...parsed,
    reportingMonth,
  });
}

function formatRecord(row) {
  const details = safeParseJson(row.details);
  const reportingMonth =
    row.reporting_month ||
    details?.reportingMonth ||
    (row.created_at ? String(row.created_at).slice(0, 7) : '');

  return {
    id: row.id,
    sectionId: row.section_id,
    sectionTitle: row.section_title,
    question: row.question,
    answer: row.answer,
    reportingMonth,
    details,
    createdAt: row.created_at,
  };
}

async function listRecords(req, res, next) {
  try {
    const sectionId = String(req.query?.sectionId || '').trim();
    const month = String(req.query?.month || '').trim();
    const conditions = [];
    const params = [];

    if (sectionId) {
      conditions.push('section_id = ?');
      params.push(sectionId);
    }

    let sql = 'SELECT * FROM biodiversity_records';
    if (conditions.length > 0) {
      sql += ` WHERE ${conditions.join(' AND ')}`;
    }
    sql += ' ORDER BY id DESC';

    const [rows] = await pool.query(sql, params);
    let formatted = rows.map(formatRecord);

    if (/^\d{4}-\d{2}$/.test(month)) {
      formatted = formatted.filter((r) => r.reportingMonth === month);
    }

    res.json(formatted);
  } catch (err) {
    next(err);
  }
}

async function createRecord(req, res, next) {
  try {
    const body = req.body || {};
    const sectionId = String(body.sectionId ?? body.section_id ?? '').trim();
    const sectionTitle = String(body.sectionTitle ?? body.section_title ?? sectionId).trim();
    const question = body.question ?? null;
    const answer = body.answer === 'No' ? 'No' : 'Yes';
    const reportingMonth = normalizeMonth(
      body.reportingMonth ?? body.reporting_month ?? body.details?.reportingMonth
    );
    const details = buildDetailsWithMonth(body, reportingMonth);

    if (!sectionId) {
      return res.status(400).json({ error: 'sectionId is required.' });
    }

    const [result] = await pool.query(
      `INSERT INTO biodiversity_records (section_id, section_title, question, answer, details)
       VALUES (?, ?, ?, ?, ?)`,
      [sectionId, sectionTitle, question, answer, details]
    );

    const [rows] = await pool.query(
      'SELECT * FROM biodiversity_records WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(formatRecord(rows[0]));
  } catch (err) {
    next(err);
  }
}

async function updateRecord(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid record id.' });
    }

    const body = req.body || {};
    const sectionId = String(body.sectionId ?? body.section_id ?? '').trim();
    const sectionTitle = String(body.sectionTitle ?? body.section_title ?? sectionId).trim();
    const question = body.question ?? null;
    const answer = body.answer === 'No' ? 'No' : 'Yes';
    const reportingMonth = normalizeMonth(
      body.reportingMonth ?? body.reporting_month ?? body.details?.reportingMonth
    );
    const details = buildDetailsWithMonth(body, reportingMonth);

    const [result] = await pool.query(
      `UPDATE biodiversity_records
       SET section_id = ?, section_title = ?, question = ?, answer = ?, details = ?
       WHERE id = ?`,
      [sectionId, sectionTitle, question, answer, details, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM biodiversity_records WHERE id = ?',
      [id]
    );

    res.json(formatRecord(rows[0]));
  } catch (err) {
    next(err);
  }
}

async function deleteRecord(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid record id.' });
    }

    const [result] = await pool.query(
      'DELETE FROM biodiversity_records WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Record not found.' });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}

// Radio button answers (all questions)
router.get('/answers', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT section_key, question, answer, updated_at FROM biodiversity_answers'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/answer', async (req, res, next) => {
  try {
    const sectionKey = String(req.body?.section_key ?? req.body?.sectionKey ?? '').trim();
    const question = String(req.body?.question ?? '').trim();
    const answer = req.body?.answer === 'No' ? 'No' : 'Yes';

    if (!sectionKey) {
      return res.status(400).json({ error: 'section_key is required.' });
    }

    await pool.query(
      `INSERT INTO biodiversity_answers (section_key, question, answer)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         question = VALUES(question),
         answer = VALUES(answer)`,
      [sectionKey, question, answer]
    );

    res.json({ section_key: sectionKey, question, answer });
  } catch (err) {
    next(err);
  }
});

// Biodiversity table records (both / and /records paths)
router.get('/', listRecords);
router.get('/records', listRecords);

router.post('/', createRecord);
router.post('/records', createRecord);

router.put('/:id', updateRecord);
router.put('/records/:id', updateRecord);

router.delete('/:id', deleteRecord);
router.delete('/records/:id', deleteRecord);

export default router;