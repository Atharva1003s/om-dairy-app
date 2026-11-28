const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const {
  createDatabase,
  normalizeName,
  toValidDate,
  hashPassword,
  verifyPassword,
  recordBrandQuantity,
} = require('./src/db');
const { KNOWN_DAIRY_BRANDS } = require('./src/extractor');

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      result[k] = v;
    }
  }
  return result;
}

function createApp(options = {}) {
  const dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, 'data');
  const dbPath = options.dbPath || path.join(dataDir, 'om-dairy.db');

  const db = createDatabase(dbPath);
  const app = express();

  app.use(express.json({ limit: '5mb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  function getAuthenticatedUser(req) {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies.om_dairy_session || req.headers['x-session-token'];
    if (!token) return null;

    const row = db
      .prepare(
        `SELECT s.token, s.expires_at, u.id, u.username, u.display_name, u.role
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ?`
      )
      .get(token);

    if (!row) return null;
    if (row.expires_at <= new Date().toISOString()) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      return null;
    }
    return row;
  }

  function requireAuth(req, res, next) {
    const user = getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }
    req.user = user;
    next();
  }

  function createSessionForUser(res, userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    db.prepare(
      'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
    ).run(token, userId, expires.toISOString(), now.toISOString());

    res.setHeader(
      'Set-Cookie',
      `om_dairy_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`
    );
    return token;
  }

  // ---- AUTH ROUTES ----
  app.get('/api/auth/me', (req, res) => {
    const user = getAuthenticatedUser(req);
    const dairyNameRow = db.prepare("SELECT value FROM settings WHERE key = 'dairy_name'").get();
    if (!user) {
      return res.json({
        authenticated: false,
        dairyName: dairyNameRow ? dairyNameRow.value : 'OM Dairy',
      });
    }
    res.json({
      authenticated: true,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
      },
      dairyName: dairyNameRow ? dairyNameRow.value : 'OM Dairy',
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body || {};
    const cleanUser = String(username || '').trim().toLowerCase();
    const user = db.prepare('SELECT * FROM users WHERE LOWER(username) = ?').get(cleanUser);
    if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
      return res.status(401).json({ error: 'Invalid username or PIN/password' });
    }
    createSessionForUser(res, user.id);
    res.json({
      user: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
      },
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const { username, displayName, password } = req.body || {};
    const cleanUser = String(username || '').trim().toLowerCase();
    const cleanDisplay = String(displayName || username || '').trim();
    if (!cleanUser || cleanUser.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }
    if (!password || String(password).length < 4) {
      return res.status(400).json({ error: 'PIN/Password must be at least 4 characters' });
    }
    const exists = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(cleanUser);
    if (exists) {
      return res.status(409).json({ error: 'Username already exists' });
    }
    const now = new Date().toISOString();
    const info = db
      .prepare(
        'INSERT INTO users (username, display_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(cleanUser, cleanDisplay, hashPassword(password), 'owner', now);
    createSessionForUser(res, info.lastInsertRowid);
    res.status(201).json({
      user: {
        id: info.lastInsertRowid,
        username: cleanUser,
        displayName: cleanDisplay,
        role: 'owner',
      },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.om_dairy_session) {
      db.prepare('DELETE FROM sessions WHERE token = ?').run(cookies.om_dairy_session);
    }
    res.setHeader('Set-Cookie', 'om_dairy_session=; Path=/; HttpOnly; Max-Age=0');
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', requireAuth, (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!verifyPassword(String(currentPassword || ''), user.password_hash)) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }
    if (!newPassword || String(newPassword).length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters' });
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
      hashPassword(newPassword),
      req.user.id
    );
    res.json({ ok: true });
  });

  // ---- BRANDS & AMOUNTS ----
  app.get('/api/brands', requireAuth, (_req, res) => {
    const brands = db
      .prepare(
        `SELECT b.*,
          COALESCE((SELECT SUM(t.quantity) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN'), 0) AS total_added,
          (SELECT MAX(t.tx_date) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN') AS last_activity_date,
          (SELECT COUNT(*) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN') AS entry_count
         FROM brands b
         ORDER BY COALESCE((SELECT MAX(t.tx_date) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN'), b.created_at) DESC, b.name ASC`
      )
      .all();

    res.json({
      brands,
      suggestedBrands: KNOWN_DAIRY_BRANDS,
    });
  });

  // Add brand + net amount (typing)
  app.post('/api/brands/stock', requireAuth, (req, res) => {
    try {
      const result = recordBrandQuantity(db, {
        ...req.body,
        type: req.body?.type === 'OUT' ? 'OUT' : 'IN',
        userId: req.user.id,
      });
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  // Update brand name or notes
  app.put('/api/brands/:id', requireAuth, (req, res) => {
    const brandId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM brands WHERE id = ?').get(brandId);
    if (!existing) return res.status(404).json({ error: 'Brand not found' });

    const cleanName = String(req.body?.name || existing.name).trim().replace(/\s+/g, ' ');
    if (!cleanName) return res.status(400).json({ error: 'Brand name cannot be empty' });

    const norm = normalizeName(cleanName);
    const conflict = db
      .prepare('SELECT id FROM brands WHERE normalized_name = ? AND id != ?')
      .get(norm, brandId);
    if (conflict) {
      return res.status(409).json({
        error: `Another brand named "${cleanName}" already exists.`,
      });
    }

    const notes = req.body?.notes !== undefined ? String(req.body.notes).trim() : existing.notes;
    const now = new Date().toISOString();
    db.prepare(
      'UPDATE brands SET name = ?, normalized_name = ?, notes = ?, updated_at = ? WHERE id = ?'
    ).run(cleanName, norm, notes, now, brandId);

    const updated = db.prepare('SELECT * FROM brands WHERE id = ?').get(brandId);
    res.json({ brand: updated });
  });

  // Delete brand permanently (cascades transactions)
  app.delete('/api/brands/:id', requireAuth, (req, res) => {
    const brandId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM brands WHERE id = ?').get(brandId);
    if (!existing) return res.status(404).json({ error: 'Brand not found' });

    db.prepare('DELETE FROM brands WHERE id = ?').run(brandId);
    res.json({ ok: true, deletedBrand: existing });
  });

  // Personal Brand Record (monthly summary + full date-wise entries for one brand)
  function buildBrandRecord(brandId) {
    const brand = db
      .prepare(
        `SELECT b.*,
          COALESCE((SELECT SUM(t.quantity) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN'), 0) AS total_added,
          (SELECT MIN(t.tx_date) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN') AS first_entry_date,
          (SELECT MAX(t.tx_date) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN') AS last_activity_date,
          (SELECT COUNT(*) FROM transactions t WHERE t.brand_id = b.id AND t.type = 'IN') AS entry_count
         FROM brands b WHERE b.id = ?`
      )
      .get(brandId);

    if (!brand) return null;

    const monthlyRows = db
      .prepare(
        `SELECT month_key,
          COALESCE(SUM(quantity), 0) AS added_in_month,
          COUNT(*) AS entries_in_month
         FROM transactions
         WHERE brand_id = ? AND type = 'IN'
         GROUP BY month_key
         ORDER BY month_key DESC`
      )
      .all(brandId);

    const entries = db
      .prepare(
        `SELECT * FROM transactions
         WHERE brand_id = ? AND type = 'IN'
         ORDER BY tx_date DESC, id DESC`
      )
      .all(brandId);

    return { brand, monthlySummary: monthlyRows, entries };
  }

  app.get('/api/brands/:id/record', requireAuth, (req, res) => {
    const record = buildBrandRecord(Number(req.params.id));
    if (!record) return res.status(404).json({ error: 'Brand not found' });
    res.json(record);
  });

  app.get('/api/brands/:id/record/csv', requireAuth, (req, res) => {
    const record = buildBrandRecord(Number(req.params.id));
    if (!record) return res.status(404).json({ error: 'Brand not found' });

    const header = ['Brand', 'Date', 'Month', 'Net Amount (INR)', 'Notes'].join(',');
    const lines = record.entries.map((e) =>
      [
        `"${String(record.brand.name).replace(/"/g, '""')}"`,
        e.tx_date,
        e.month_key,
        e.quantity,
        `"${String(e.notes || '').replace(/"/g, '""')}"`,
      ].join(',')
    );

    const safeSlug = String(record.brand.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'brand';

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="om-dairy-${safeSlug}-record.csv"`
    );
    res.send([header, ...lines].join('\r\n'));
  });

  // ---- TRANSACTIONS (ADDED AMOUNTS ONLY) ----
  app.get('/api/transactions', requireAuth, (req, res) => {
    const { brandId, month, search } = req.query;
    const conditions = ["t.type = 'IN'"];
    const params = [];

    if (brandId) {
      conditions.push('t.brand_id = ?');
      params.push(Number(brandId));
    }
    if (month && /^\d{4}-\d{2}$/.test(String(month))) {
      conditions.push('t.month_key = ?');
      params.push(String(month));
    }
    if (search && String(search).trim()) {
      const term = `%${String(search).trim().toLowerCase()}%`;
      conditions.push('(LOWER(b.name) LIKE ? OR LOWER(t.notes) LIKE ?)');
      params.push(term, term);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const rows = db
      .prepare(
        `SELECT t.*, b.name AS brand_name
         FROM transactions t
         JOIN brands b ON b.id = t.brand_id
         ${whereClause}
         ORDER BY t.tx_date DESC, t.id DESC
         LIMIT 500`
      )
      .all(...params);

    res.json({ transactions: rows });
  });

  app.put('/api/transactions/:id', requireAuth, (req, res) => {
    const txId = Number(req.params.id);
    const existing = db.prepare("SELECT * FROM transactions WHERE id = ? AND type = 'IN'").get(txId);
    if (!existing) return res.status(404).json({ error: 'Entry not found' });

    const rawAmount = req.body?.netAmount ?? req.body?.amount ?? req.body?.quantity;
    const qty = rawAmount !== undefined ? Number(rawAmount) : existing.quantity;
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({ error: 'Net Amount must be greater than 0' });
    }

    const txDate = req.body?.txDate ? toValidDate(req.body.txDate) : existing.tx_date;
    const monthKey = txDate.slice(0, 7);
    const notes = req.body?.notes !== undefined ? String(req.body.notes).trim() : existing.notes;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE transactions
       SET quantity = ?, tx_date = ?, month_key = ?, notes = ?, updated_at = ?
       WHERE id = ?`
    ).run(qty, txDate, monthKey, notes, now, txId);

    const updated = db
      .prepare(
        `SELECT t.*, b.name AS brand_name
         FROM transactions t
         JOIN brands b ON b.id = t.brand_id
         WHERE t.id = ?`
      )
      .get(txId);

    res.json({ transaction: updated });
  });

  app.delete('/api/transactions/:id', requireAuth, (req, res) => {
    const txId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(txId);
    if (!existing) return res.status(404).json({ error: 'Entry not found' });

    db.prepare('DELETE FROM transactions WHERE id = ?').run(txId);
    res.json({ ok: true });
  });

  // ---- MONTHLY REPORTS ----
  function buildMonthlyReport(monthKey) {
    const allMonthsRows = db
      .prepare("SELECT DISTINCT month_key FROM transactions WHERE type = 'IN' ORDER BY month_key DESC")
      .all();
    const currentMonth = toValidDate().slice(0, 7);
    const availableMonths = Array.from(
      new Set([currentMonth, ...allMonthsRows.map((r) => r.month_key)])
    ).sort((a, b) => b.localeCompare(a));

    const targetMonth = /^\d{4}-\d{2}$/.test(String(monthKey || ''))
      ? String(monthKey)
      : currentMonth;

    const brandRows = db
      .prepare(
        `SELECT b.id AS brand_id, b.name AS brand_name,
          COALESCE(SUM(CASE WHEN t.month_key < ? AND t.type = 'IN' THEN t.quantity ELSE 0 END), 0) AS previous_total,
          COALESCE(SUM(CASE WHEN t.month_key = ? AND t.type = 'IN' THEN t.quantity ELSE 0 END), 0) AS added_in_month,
          COALESCE(SUM(CASE WHEN t.month_key <= ? AND t.type = 'IN' THEN t.quantity ELSE 0 END), 0) AS cumulative_total,
          COALESCE(SUM(CASE WHEN t.month_key = ? AND t.type = 'IN' THEN 1 ELSE 0 END), 0) AS entries_in_month
         FROM brands b
         LEFT JOIN transactions t ON t.brand_id = b.id
         GROUP BY b.id
         ORDER BY added_in_month DESC, b.name ASC`
      )
      .all(targetMonth, targetMonth, targetMonth, targetMonth);

    const monthlyTimeline = db
      .prepare(
        `SELECT month_key,
          COALESCE(SUM(quantity), 0) AS total_added,
          COUNT(DISTINCT brand_id) AS active_brands,
          COUNT(*) AS total_entries
         FROM transactions
         WHERE type = 'IN'
         GROUP BY month_key
         ORDER BY month_key DESC`
      )
      .all();

    return {
      month: targetMonth,
      availableMonths,
      brandSummary: brandRows,
      monthlyTimeline,
    };
  }

  app.get('/api/reports/monthly', requireAuth, (req, res) => {
    res.json(buildMonthlyReport(req.query.month));
  });

  app.get('/api/reports/monthly/csv', requireAuth, (req, res) => {
    const report = buildMonthlyReport(req.query.month);
    const header = [
      'Month',
      'Brand',
      'Previous Months (INR)',
      'Added In Month (INR)',
      'Total Till Month (INR)',
      'Entries In Month',
    ].join(',');

    const lines = report.brandSummary.map((r) =>
      [
        report.month,
        `"${String(r.brand_name).replace(/"/g, '""')}"`,
        r.previous_total,
        r.added_in_month,
        r.cumulative_total,
        r.entries_in_month,
      ].join(',')
    );

    const csv = [header, ...lines].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="om-dairy-report-${report.month}.csv"`
    );
    res.send(csv);
  });

  // ---- SETTINGS ----
  app.get('/api/settings', requireAuth, (_req, res) => {
    const dairyNameRow = db.prepare("SELECT value FROM settings WHERE key = 'dairy_name'").get();
    res.json({
      dairyName: dairyNameRow ? dairyNameRow.value : 'OM Dairy',
    });
  });

  app.put('/api/settings', requireAuth, (req, res) => {
    const { dairyName } = req.body || {};
    if (dairyName && String(dairyName).trim()) {
      db.prepare(
        "INSERT INTO settings (key, value) VALUES ('dairy_name', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
      ).run(String(dairyName).trim());
    }
    res.json({ ok: true });
  });

  app.use((err, _req, res, _next) => {
    res.status(400).json({ error: err.message || 'Bad request' });
  });

  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  return { app, db };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const { app } = createApp();
  app.listen(PORT, () => {
    console.log(`OM Dairy App running at http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
