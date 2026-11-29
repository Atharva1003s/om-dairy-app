const crypto = require('node:crypto');
const {
  createDatabase,
  normalizeName,
  toValidDate,
  hashPassword,
  verifyPassword,
  findOrCreateBrand,
  recordBrandQuantity,
} = require('./db');
const { KNOWN_DAIRY_BRANDS } = require('./known-brands');

/**
 * Compute monthly report structure from in-memory brand & transaction arrays.
 */
function computeMonthlyReport(brands, transactions, monthKey) {
  const currentMonth = toValidDate().slice(0, 7);
  const months = new Set([currentMonth]);
  for (const tx of transactions) {
    if (tx.type === 'IN' && tx.month_key) months.add(tx.month_key);
  }
  const availableMonths = Array.from(months).sort((a, b) => b.localeCompare(a));
  const targetMonth = /^\d{4}-\d{2}$/.test(String(monthKey || ''))
    ? String(monthKey)
    : currentMonth;

  const brandSummary = brands
    .map((b) => {
      let prev = 0;
      let added = 0;
      let entries = 0;
      for (const tx of transactions) {
        if (tx.brand_id !== b.id || tx.type !== 'IN') continue;
        if (tx.month_key < targetMonth) prev += tx.quantity;
        if (tx.month_key === targetMonth) {
          added += tx.quantity;
          entries += 1;
        }
      }
      return {
        brand_id: b.id,
        brand_name: b.name,
        previous_total: prev,
        added_in_month: added,
        cumulative_total: prev + added,
        entries_in_month: entries,
      };
    })
    .sort((a, b) => b.added_in_month - a.added_in_month || a.brand_name.localeCompare(b.brand_name));

  const timelineMap = new Map();
  for (const tx of transactions) {
    if (tx.type !== 'IN') continue;
    if (!timelineMap.has(tx.month_key)) {
      timelineMap.set(tx.month_key, {
        month_key: tx.month_key,
        total_added: 0,
        brandsSet: new Set(),
        total_entries: 0,
      });
    }
    const row = timelineMap.get(tx.month_key);
    row.total_added += tx.quantity;
    row.brandsSet.add(tx.brand_id);
    row.total_entries += 1;
  }

  const monthlyTimeline = Array.from(timelineMap.values())
    .map((r) => ({
      month_key: r.month_key,
      total_added: r.total_added,
      active_brands: r.brandsSet.size,
      total_entries: r.total_entries,
    }))
    .sort((a, b) => b.month_key.localeCompare(a.month_key));

  return {
    month: targetMonth,
    availableMonths,
    brandSummary,
    monthlyTimeline,
  };
}

/**
 * Compute per-brand monthly breakdown and entries from in-memory arrays.
 */
function computeBrandRecord(brands, transactions, brandId) {
  const brand = brands.find((b) => b.id === brandId);
  if (!brand) return null;

  const entries = transactions
    .filter((tx) => tx.brand_id === brandId && tx.type === 'IN')
    .sort((a, b) => b.tx_date.localeCompare(a.tx_date) || b.id - a.id);

  let totalAdded = 0;
  let firstDate = null;
  let lastDate = null;
  const monthlyMap = new Map();

  for (const e of entries) {
    totalAdded += e.quantity;
    if (!firstDate || e.tx_date < firstDate) firstDate = e.tx_date;
    if (!lastDate || e.tx_date > lastDate) lastDate = e.tx_date;
    if (!monthlyMap.has(e.month_key)) {
      monthlyMap.set(e.month_key, {
        month_key: e.month_key,
        added_in_month: 0,
        entries_in_month: 0,
      });
    }
    const m = monthlyMap.get(e.month_key);
    m.added_in_month += e.quantity;
    m.entries_in_month += 1;
  }

  return {
    brand: {
      ...brand,
      total_added: totalAdded,
      first_entry_date: firstDate,
      last_activity_date: lastDate,
      entry_count: entries.length,
    },
    monthlySummary: Array.from(monthlyMap.values()).sort((a, b) =>
      b.month_key.localeCompare(a.month_key)
    ),
    entries,
  };
}

/**
 * Validate and normalize an incoming JSON backup payload.
 */
function normalizeBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid backup file format');
  }
  const rawBrands = Array.isArray(payload.brands) ? payload.brands : [];
  const rawTx = Array.isArray(payload.transactions) ? payload.transactions : [];
  if (rawBrands.length === 0 && rawTx.length === 0) {
    throw new Error('Backup file contains no brands or entries');
  }
  const sourceBrandNameById = new Map();
  for (const b of rawBrands) {
    if (b && b.id !== undefined && b.name) {
      sourceBrandNameById.set(Number(b.id), String(b.name).trim());
    }
  }
  return { rawBrands, rawTx, sourceBrandNameById, dairyName: payload.dairyName };
}

/**
 * SQLite-backed store for local Node server (data/om-dairy.db).
 */
function createSqliteStore(dbPath) {
  const db = createDatabase(dbPath);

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

  return {
    storageMode: 'sqlite',
    persistent: true,
    close() {
      db.close();
    },
    async getDairyName() {
      const row = db.prepare("SELECT value FROM settings WHERE key = 'dairy_name'").get();
      return row ? row.value : 'OM Dairy';
    },
    async setDairyName(name) {
      if (name && String(name).trim()) {
        db.prepare(
          "INSERT INTO settings (key, value) VALUES ('dairy_name', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
        ).run(String(name).trim());
      }
      return { ok: true };
    },
    async getUserBySessionToken(token) {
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
      return {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        role: row.role,
      };
    },
    async createSession(userId) {
      const token = crypto.randomBytes(32).toString('hex');
      const now = new Date();
      const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      db.prepare(
        'INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
      ).run(token, userId, expires.toISOString(), now.toISOString());
      return { token, expiresAt: expires.toISOString() };
    },
    async deleteSession(token) {
      if (token) {
        db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      }
    },
    async authenticateUser(username, password) {
      const cleanUser = String(username || '').trim().toLowerCase();
      const user = db.prepare('SELECT * FROM users WHERE LOWER(username) = ?').get(cleanUser);
      if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
        return null;
      }
      return {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
      };
    },
    async registerUser({ username, displayName, password }) {
      const cleanUser = String(username || '').trim().toLowerCase();
      const cleanDisplay = String(displayName || username || '').trim();
      if (!cleanUser || cleanUser.length < 3) {
        const err = new Error('Username must be at least 3 characters');
        err.status = 400;
        throw err;
      }
      if (!password || String(password).length < 4) {
        const err = new Error('PIN/Password must be at least 4 characters');
        err.status = 400;
        throw err;
      }
      const exists = db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(cleanUser);
      if (exists) {
        const err = new Error('Username already exists');
        err.status = 409;
        throw err;
      }
      const now = new Date().toISOString();
      const info = db
        .prepare(
          'INSERT INTO users (username, display_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
        )
        .run(cleanUser, cleanDisplay, hashPassword(password), 'owner', now);
      return {
        id: Number(info.lastInsertRowid),
        username: cleanUser,
        displayName: cleanDisplay,
        role: 'owner',
      };
    },
    async changePassword(userId, currentPassword, newPassword) {
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      if (!user || !verifyPassword(String(currentPassword || ''), user.password_hash)) {
        throw new Error('Current password is incorrect');
      }
      if (!newPassword || String(newPassword).length < 4) {
        throw new Error('New password must be at least 4 characters');
      }
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        hashPassword(newPassword),
        userId
      );
      return { ok: true };
    },
    async listBrands() {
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
      return { brands, suggestedBrands: KNOWN_DAIRY_BRANDS };
    },
    async recordBrandQuantity(payload) {
      return recordBrandQuantity(db, payload);
    },
    async updateBrand(brandId, { name, notes }) {
      const existing = db.prepare('SELECT * FROM brands WHERE id = ?').get(Number(brandId));
      if (!existing) {
        const err = new Error('Brand not found');
        err.status = 404;
        throw err;
      }
      const cleanName = String(name || existing.name).trim().replace(/\s+/g, ' ');
      if (!cleanName) {
        const err = new Error('Brand name cannot be empty');
        err.status = 400;
        throw err;
      }
      const norm = normalizeName(cleanName);
      const conflict = db
        .prepare('SELECT id FROM brands WHERE normalized_name = ? AND id != ?')
        .get(norm, Number(brandId));
      if (conflict) {
        const err = new Error(`Another brand named "${cleanName}" already exists.`);
        err.status = 409;
        throw err;
      }
      const nextNotes = notes !== undefined ? String(notes).trim() : existing.notes;
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE brands SET name = ?, normalized_name = ?, notes = ?, updated_at = ? WHERE id = ?'
      ).run(cleanName, norm, nextNotes, now, Number(brandId));
      return { brand: db.prepare('SELECT * FROM brands WHERE id = ?').get(Number(brandId)) };
    },
    async deleteBrand(brandId) {
      const existing = db.prepare('SELECT * FROM brands WHERE id = ?').get(Number(brandId));
      if (!existing) {
        const err = new Error('Brand not found');
        err.status = 404;
        throw err;
      }
      db.prepare('DELETE FROM brands WHERE id = ?').run(Number(brandId));
      return { ok: true, deletedBrand: existing };
    },
    async getBrandRecord(brandId) {
      return buildBrandRecord(Number(brandId));
    },
    async listTransactions({ brandId, month, search }) {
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
      return db
        .prepare(
          `SELECT t.*, b.name AS brand_name
           FROM transactions t
           JOIN brands b ON b.id = t.brand_id
           ${whereClause}
           ORDER BY t.tx_date DESC, t.id DESC
           LIMIT 500`
        )
        .all(...params);
    },
    async updateTransaction(txId, { netAmount, amount, quantity, txDate, notes }) {
      const existing = db
        .prepare("SELECT * FROM transactions WHERE id = ? AND type = 'IN'")
        .get(Number(txId));
      if (!existing) {
        const err = new Error('Entry not found');
        err.status = 404;
        throw err;
      }
      const rawAmount = netAmount ?? amount ?? quantity;
      const qty = rawAmount !== undefined ? Number(rawAmount) : existing.quantity;
      if (!Number.isFinite(qty) || qty <= 0) {
        const err = new Error('Net Amount must be greater than 0');
        err.status = 400;
        throw err;
      }
      const nextDate = txDate ? toValidDate(txDate) : existing.tx_date;
      const monthKey = nextDate.slice(0, 7);
      const nextNotes = notes !== undefined ? String(notes).trim() : existing.notes;
      const now = new Date().toISOString();

      db.prepare(
        `UPDATE transactions
         SET quantity = ?, tx_date = ?, month_key = ?, notes = ?, updated_at = ?
         WHERE id = ?`
      ).run(qty, nextDate, monthKey, nextNotes, now, Number(txId));

      const updated = db
        .prepare(
          `SELECT t.*, b.name AS brand_name
           FROM transactions t
           JOIN brands b ON b.id = t.brand_id
           WHERE t.id = ?`
        )
        .get(Number(txId));
      return { transaction: updated };
    },
    async deleteTransaction(txId) {
      const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(Number(txId));
      if (!existing) {
        const err = new Error('Entry not found');
        err.status = 404;
        throw err;
      }
      db.prepare('DELETE FROM transactions WHERE id = ?').run(Number(txId));
      return { ok: true };
    },
    async getMonthlyReport(monthKey) {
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
    },
    async exportBackup() {
      const dairyName = await this.getDairyName();
      const brands = db.prepare('SELECT * FROM brands ORDER BY id ASC').all();
      const transactions = db
        .prepare(
          `SELECT t.*, b.name AS brand_name
           FROM transactions t
           JOIN brands b ON b.id = t.brand_id
           WHERE t.type = 'IN'
           ORDER BY t.id ASC`
        )
        .all();
      return {
        version: 1,
        exportedAt: new Date().toISOString(),
        dairyName,
        brands,
        transactions,
      };
    },
    async importBackup(payload, userId = null) {
      const { rawBrands, rawTx, sourceBrandNameById, dairyName } = normalizeBackupPayload(payload);
      let brandsAdded = 0;
      let entriesAdded = 0;

      db.exec('BEGIN IMMEDIATE;');
      try {
        if (dairyName && String(dairyName).trim()) {
          db.prepare(
            "INSERT INTO settings (key, value) VALUES ('dairy_name', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
          ).run(String(dairyName).trim());
        }

        const brandIdByNorm = new Map();
        for (const existing of db.prepare('SELECT id, normalized_name FROM brands').all()) {
          brandIdByNorm.set(existing.normalized_name, existing.id);
        }

        for (const b of rawBrands) {
          const cleanName = String(b?.name || '').trim().replace(/\s+/g, ' ');
          if (!cleanName) continue;
          const norm = normalizeName(cleanName);
          if (!brandIdByNorm.has(norm)) {
            const res = findOrCreateBrand(db, cleanName, b.notes || '');
            brandIdByNorm.set(norm, res.brand.id);
            if (res.created) brandsAdded += 1;
          }
        }

        const existingTxs = db
          .prepare("SELECT brand_id, quantity, tx_date, notes, created_at FROM transactions WHERE type = 'IN'")
          .all();

        for (const tx of rawTx) {
          const qty = Number(tx?.quantity ?? tx?.netAmount ?? tx?.amount);
          if (!Number.isFinite(qty) || qty <= 0) continue;
          const bName = String(tx.brand_name || sourceBrandNameById.get(Number(tx.brand_id)) || '')
            .trim()
            .replace(/\s+/g, ' ');
          if (!bName) continue;
          const norm = normalizeName(bName);
          let targetBrandId = brandIdByNorm.get(norm);
          if (!targetBrandId) {
            const res = findOrCreateBrand(db, bName, '');
            targetBrandId = res.brand.id;
            brandIdByNorm.set(norm, targetBrandId);
            if (res.created) brandsAdded += 1;
          }

          const validDate = toValidDate(tx.tx_date || tx.txDate);
          const notes = String(tx.notes || '').trim();
          const createdAt = tx.created_at || new Date().toISOString();
          const updatedAt = tx.updated_at || createdAt;

          const isDuplicate = existingTxs.some(
            (e) =>
              e.brand_id === targetBrandId &&
              Number(e.quantity) === qty &&
              e.tx_date === validDate &&
              String(e.notes || '') === notes &&
              (!tx.created_at || e.created_at === tx.created_at)
          );
          if (isDuplicate) continue;

          db.prepare(
            `INSERT INTO transactions
              (brand_id, type, quantity, entry_method, photo_path, extracted_text, tx_date, month_key, notes, created_by, created_at, updated_at)
             VALUES (?, 'IN', ?, 'typing', '', '', ?, ?, ?, ?, ?, ?)`
          ).run(targetBrandId, qty, validDate, validDate.slice(0, 7), notes, userId, createdAt, updatedAt);

          existingTxs.push({
            brand_id: targetBrandId,
            quantity: qty,
            tx_date: validDate,
            notes,
            created_at: createdAt,
          });
          entriesAdded += 1;
        }

        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }

      return { ok: true, brandsAdded, entriesAdded };
    },
  };
}

/**
 * Upstash Redis / Vercel KV REST-backed store for serverless deployments (Vercel).
 */
function createKvStore({ restUrl, restToken, key = 'om_dairy:v1:state' }) {
  const baseUrl = String(restUrl).replace(/\/+$/, '');

  async function kvCommand(args) {
    const res = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${restToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Cloud KV error (${res.status}): ${txt.slice(0, 150)}`);
    }
    const data = await res.json();
    if (data.error) throw new Error(`Cloud KV error: ${data.error}`);
    return data.result;
  }

  function createInitialState() {
    const now = new Date().toISOString();
    return {
      nextId: 2,
      dairyName: 'OM Dairy',
      users: [
        {
          id: 1,
          username: 'owner',
          displayName: 'OM Dairy Owner',
          passwordHash: hashPassword('1234'),
          role: 'owner',
          createdAt: now,
        },
      ],
      sessions: [],
      brands: [],
      transactions: [],
    };
  }

  async function loadState() {
    const raw = await kvCommand(['GET', key]);
    if (!raw) {
      const init = createInitialState();
      await kvCommand(['SET', key, JSON.stringify(init)]);
      return init;
    }
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0) {
      const init = createInitialState();
      await kvCommand(['SET', key, JSON.stringify(init)]);
      return init;
    }
    if (!Array.isArray(parsed.sessions)) parsed.sessions = [];
    if (!Array.isArray(parsed.brands)) parsed.brands = [];
    if (!Array.isArray(parsed.transactions)) parsed.transactions = [];
    return parsed;
  }

  async function saveState(state) {
    const nowIso = new Date().toISOString();
    state.sessions = state.sessions.filter((s) => s.expiresAt > nowIso);
    await kvCommand(['SET', key, JSON.stringify(state)]);
  }

  return {
    storageMode: 'cloud-kv',
    persistent: true,
    close() {},
    async getDairyName() {
      const state = await loadState();
      return state.dairyName || 'OM Dairy';
    },
    async setDairyName(name) {
      const state = await loadState();
      if (name && String(name).trim()) {
        state.dairyName = String(name).trim();
        await saveState(state);
      }
      return { ok: true };
    },
    async getUserBySessionToken(token) {
      if (!token) return null;
      const state = await loadState();
      const session = state.sessions.find((s) => s.token === token);
      if (!session) return null;
      if (session.expiresAt <= new Date().toISOString()) {
        state.sessions = state.sessions.filter((s) => s.token !== token);
        await saveState(state);
        return null;
      }
      const user = state.users.find((u) => u.id === session.userId);
      if (!user) return null;
      return {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      };
    },
    async createSession(userId) {
      const state = await loadState();
      const token = crypto.randomBytes(32).toString('hex');
      const now = new Date();
      const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      state.sessions.push({
        token,
        userId,
        expiresAt: expires.toISOString(),
        createdAt: now.toISOString(),
      });
      await saveState(state);
      return { token, expiresAt: expires.toISOString() };
    },
    async deleteSession(token) {
      if (!token) return;
      const state = await loadState();
      const before = state.sessions.length;
      state.sessions = state.sessions.filter((s) => s.token !== token);
      if (state.sessions.length !== before) {
        await saveState(state);
      }
    },
    async authenticateUser(username, password) {
      const state = await loadState();
      const cleanUser = String(username || '').trim().toLowerCase();
      const user = state.users.find((u) => u.username.toLowerCase() === cleanUser);
      if (!user || !verifyPassword(String(password || ''), user.passwordHash)) {
        return null;
      }
      return {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      };
    },
    async registerUser({ username, displayName, password }) {
      const state = await loadState();
      const cleanUser = String(username || '').trim().toLowerCase();
      const cleanDisplay = String(displayName || username || '').trim();
      if (!cleanUser || cleanUser.length < 3) {
        const err = new Error('Username must be at least 3 characters');
        err.status = 400;
        throw err;
      }
      if (!password || String(password).length < 4) {
        const err = new Error('PIN/Password must be at least 4 characters');
        err.status = 400;
        throw err;
      }
      if (state.users.some((u) => u.username.toLowerCase() === cleanUser)) {
        const err = new Error('Username already exists');
        err.status = 409;
        throw err;
      }
      const user = {
        id: state.nextId++,
        username: cleanUser,
        displayName: cleanDisplay,
        passwordHash: hashPassword(password),
        role: 'owner',
        createdAt: new Date().toISOString(),
      };
      state.users.push(user);
      await saveState(state);
      return {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      };
    },
    async changePassword(userId, currentPassword, newPassword) {
      const state = await loadState();
      const user = state.users.find((u) => u.id === userId);
      if (!user || !verifyPassword(String(currentPassword || ''), user.passwordHash)) {
        throw new Error('Current password is incorrect');
      }
      if (!newPassword || String(newPassword).length < 4) {
        throw new Error('New password must be at least 4 characters');
      }
      user.passwordHash = hashPassword(newPassword);
      await saveState(state);
      return { ok: true };
    },
    async listBrands() {
      const state = await loadState();
      const brands = state.brands
        .map((b) => {
          const entries = state.transactions.filter((tx) => tx.brand_id === b.id && tx.type === 'IN');
          const total_added = entries.reduce((sum, tx) => sum + tx.quantity, 0);
          const last_activity_date = entries.reduce(
            (max, tx) => (!max || tx.tx_date > max ? tx.tx_date : max),
            null
          );
          return { ...b, total_added, last_activity_date, entry_count: entries.length };
        })
        .sort(
          (a, b) =>
            String(b.last_activity_date || b.created_at).localeCompare(
              String(a.last_activity_date || a.created_at)
            ) || a.name.localeCompare(b.name)
        );
      return { brands, suggestedBrands: KNOWN_DAIRY_BRANDS };
    },
    async recordBrandQuantity(payload) {
      if (payload.type === 'OUT') {
        throw new Error('Sale/Sold tracking is disabled');
      }
      const rawVal = payload.netAmount ?? payload.amount ?? payload.quantity;
      const qty = Number(rawVal);
      if (!Number.isFinite(qty) || qty <= 0) {
        throw new Error('Net Amount must be greater than 0');
      }

      const state = await loadState();
      const validDate = toValidDate(payload.txDate);
      const monthKey = validDate.slice(0, 7);
      const now = new Date().toISOString();
      let brand;
      let brandCreated = false;

      if (payload.brandId) {
        brand = state.brands.find((b) => b.id === Number(payload.brandId));
        if (!brand) throw new Error('Selected brand not found');
        brand.updated_at = now;
      } else {
        const cleanName = String(payload.brandName || '').trim().replace(/\s+/g, ' ');
        if (!cleanName) throw new Error('Brand name is required');
        const norm = normalizeName(cleanName);
        brand = state.brands.find((b) => b.normalized_name === norm);
        if (brand) {
          brand.updated_at = now;
        } else {
          brand = {
            id: state.nextId++,
            name: cleanName,
            normalized_name: norm,
            notes: String(payload.brandNotes || '').trim(),
            created_at: now,
            updated_at: now,
          };
          state.brands.push(brand);
          brandCreated = true;
        }
      }

      const tx = {
        id: state.nextId++,
        brand_id: brand.id,
        type: 'IN',
        quantity: qty,
        entry_method: 'typing',
        photo_path: '',
        extracted_text: '',
        tx_date: validDate,
        month_key: monthKey,
        notes: String(payload.notes || '').trim(),
        created_by: payload.userId || null,
        created_at: now,
        updated_at: now,
      };
      state.transactions.push(tx);
      await saveState(state);
      return { brand, brandCreated, transaction: tx };
    },
    async updateBrand(brandId, { name, notes }) {
      const state = await loadState();
      const id = Number(brandId);
      const brand = state.brands.find((b) => b.id === id);
      if (!brand) {
        const err = new Error('Brand not found');
        err.status = 404;
        throw err;
      }
      const cleanName = String(name || brand.name).trim().replace(/\s+/g, ' ');
      if (!cleanName) {
        const err = new Error('Brand name cannot be empty');
        err.status = 400;
        throw err;
      }
      const norm = normalizeName(cleanName);
      if (state.brands.some((b) => b.normalized_name === norm && b.id !== id)) {
        const err = new Error(`Another brand named "${cleanName}" already exists.`);
        err.status = 409;
        throw err;
      }
      brand.name = cleanName;
      brand.normalized_name = norm;
      if (notes !== undefined) brand.notes = String(notes).trim();
      brand.updated_at = new Date().toISOString();
      await saveState(state);
      return { brand };
    },
    async deleteBrand(brandId) {
      const state = await loadState();
      const id = Number(brandId);
      const idx = state.brands.findIndex((b) => b.id === id);
      if (idx === -1) {
        const err = new Error('Brand not found');
        err.status = 404;
        throw err;
      }
      const [deletedBrand] = state.brands.splice(idx, 1);
      state.transactions = state.transactions.filter((tx) => tx.brand_id !== id);
      await saveState(state);
      return { ok: true, deletedBrand };
    },
    async getBrandRecord(brandId) {
      const state = await loadState();
      return computeBrandRecord(state.brands, state.transactions, Number(brandId));
    },
    async listTransactions({ brandId, month, search }) {
      const state = await loadState();
      const brandMap = new Map(state.brands.map((b) => [b.id, b.name]));
      const term = search && String(search).trim() ? String(search).trim().toLowerCase() : '';
      return state.transactions
        .filter((tx) => tx.type === 'IN')
        .map((tx) => ({ ...tx, brand_name: brandMap.get(tx.brand_id) || '' }))
        .filter((tx) => !brandId || tx.brand_id === Number(brandId))
        .filter((tx) => !month || !/^\d{4}-\d{2}$/.test(String(month)) || tx.month_key === String(month))
        .filter(
          (tx) =>
            !term ||
            tx.brand_name.toLowerCase().includes(term) ||
            (tx.notes || '').toLowerCase().includes(term)
        )
        .sort((a, b) => b.tx_date.localeCompare(a.tx_date) || b.id - a.id)
        .slice(0, 500);
    },
    async updateTransaction(txId, { netAmount, amount, quantity, txDate, notes }) {
      const state = await loadState();
      const tx = state.transactions.find((x) => x.id === Number(txId) && x.type === 'IN');
      if (!tx) {
        const err = new Error('Entry not found');
        err.status = 404;
        throw err;
      }
      const rawAmount = netAmount ?? amount ?? quantity;
      const qty = rawAmount !== undefined ? Number(rawAmount) : tx.quantity;
      if (!Number.isFinite(qty) || qty <= 0) {
        const err = new Error('Net Amount must be greater than 0');
        err.status = 400;
        throw err;
      }
      tx.quantity = qty;
      if (txDate) {
        tx.tx_date = toValidDate(txDate);
        tx.month_key = tx.tx_date.slice(0, 7);
      }
      if (notes !== undefined) tx.notes = String(notes).trim();
      tx.updated_at = new Date().toISOString();
      await saveState(state);
      const brand = state.brands.find((b) => b.id === tx.brand_id);
      return { transaction: { ...tx, brand_name: brand ? brand.name : '' } };
    },
    async deleteTransaction(txId) {
      const state = await loadState();
      const idx = state.transactions.findIndex((x) => x.id === Number(txId));
      if (idx === -1) {
        const err = new Error('Entry not found');
        err.status = 404;
        throw err;
      }
      state.transactions.splice(idx, 1);
      await saveState(state);
      return { ok: true };
    },
    async getMonthlyReport(monthKey) {
      const state = await loadState();
      return computeMonthlyReport(state.brands, state.transactions, monthKey);
    },
    async exportBackup() {
      const state = await loadState();
      const brandMap = new Map(state.brands.map((b) => [b.id, b.name]));
      return {
        version: 1,
        exportedAt: new Date().toISOString(),
        dairyName: state.dairyName || 'OM Dairy',
        brands: state.brands,
        transactions: state.transactions
          .filter((tx) => tx.type === 'IN')
          .map((tx) => ({ ...tx, brand_name: brandMap.get(tx.brand_id) || '' })),
      };
    },
    async importBackup(payload, userId = null) {
      const { rawBrands, rawTx, sourceBrandNameById, dairyName } = normalizeBackupPayload(payload);
      const state = await loadState();
      let brandsAdded = 0;
      let entriesAdded = 0;

      if (dairyName && String(dairyName).trim()) {
        state.dairyName = String(dairyName).trim();
      }

      const brandByNorm = new Map(state.brands.map((b) => [b.normalized_name, b]));
      for (const b of rawBrands) {
        const cleanName = String(b?.name || '').trim().replace(/\s+/g, ' ');
        if (!cleanName) continue;
        const norm = normalizeName(cleanName);
        if (!brandByNorm.has(norm)) {
          const now = new Date().toISOString();
          const newBrand = {
            id: state.nextId++,
            name: cleanName,
            normalized_name: norm,
            notes: String(b.notes || '').trim(),
            created_at: b.created_at || now,
            updated_at: b.updated_at || now,
          };
          state.brands.push(newBrand);
          brandByNorm.set(norm, newBrand);
          brandsAdded += 1;
        }
      }

      for (const tx of rawTx) {
        const qty = Number(tx?.quantity ?? tx?.netAmount ?? tx?.amount);
        if (!Number.isFinite(qty) || qty <= 0) continue;
        const bName = String(tx.brand_name || sourceBrandNameById.get(Number(tx.brand_id)) || '')
          .trim()
          .replace(/\s+/g, ' ');
        if (!bName) continue;
        const norm = normalizeName(bName);
        let brand = brandByNorm.get(norm);
        if (!brand) {
          const now = new Date().toISOString();
          brand = {
            id: state.nextId++,
            name: bName,
            normalized_name: norm,
            notes: '',
            created_at: now,
            updated_at: now,
          };
          state.brands.push(brand);
          brandByNorm.set(norm, brand);
          brandsAdded += 1;
        }

        const validDate = toValidDate(tx.tx_date || tx.txDate);
        const notes = String(tx.notes || '').trim();
        const createdAt = tx.created_at || new Date().toISOString();
        const updatedAt = tx.updated_at || createdAt;

        const isDuplicate = state.transactions.some(
          (e) =>
            e.brand_id === brand.id &&
            Number(e.quantity) === qty &&
            e.tx_date === validDate &&
            String(e.notes || '') === notes &&
            (!tx.created_at || e.created_at === tx.created_at)
        );
        if (isDuplicate) continue;

        state.transactions.push({
          id: state.nextId++,
          brand_id: brand.id,
          type: 'IN',
          quantity: qty,
          entry_method: 'typing',
          photo_path: '',
          extracted_text: '',
          tx_date: validDate,
          month_key: validDate.slice(0, 7),
          notes,
          created_by: userId,
          created_at: createdAt,
          updated_at: updatedAt,
        });
        entriesAdded += 1;
      }

      await saveState(state);
      return { ok: true, brandsAdded, entriesAdded };
    },
  };
}

/**
 * Fallback store when deployed on Vercel without Cloud KV credentials yet.
 * Signals frontend to run in browser-localStorage mode instead of failing with EROFS.
 */
function createCloudMissingStore() {
  return {
    storageMode: 'browser-local',
    persistent: false,
    cloudDbMissing: true,
    close() {},
  };
}

/**
 * Resolve the active storage backend based on options and environment variables.
 */
function createStore(options = {}) {
  const kvUrl = options.kvUrl || process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken =
    options.kvToken || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (kvUrl && kvToken && !options.forceSqlite) {
    return createKvStore({ restUrl: kvUrl, restToken: kvToken, key: options.kvKey });
  }

  if (process.env.VERCEL && !options.dbPath && !options.forceSqlite) {
    return createCloudMissingStore();
  }

  const path = require('node:path');
  const dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, '..', 'data');
  const dbPath = options.dbPath || path.join(dataDir, 'om-dairy.db');
  return createSqliteStore(dbPath);
}

module.exports = {
  createStore,
  createSqliteStore,
  createKvStore,
  computeMonthlyReport,
  computeBrandRecord,
};
