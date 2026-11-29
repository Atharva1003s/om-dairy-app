const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

/**
 * Normalize brand names for consistent case-insensitive matching.
 */
function normalizeName(name) {
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Validate YYYY-MM-DD date string or return today's local date.
 */
function toValidDate(dateStr) {
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return dateStr.trim();
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

/**
 * Create and initialize the SQLite database instance (with seamless migration from product-based schema).
 */
function createDatabase(dbPath) {
  const { DatabaseSync } = require('node:sqlite');
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      normalized_name TEXT UNIQUE NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_id INTEGER NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK(type IN ('IN', 'OUT')),
      quantity REAL NOT NULL CHECK(quantity > 0),
      entry_method TEXT NOT NULL DEFAULT 'typing' CHECK(entry_method IN ('typing', 'photo')),
      photo_path TEXT NOT NULL DEFAULT '',
      extracted_text TEXT NOT NULL DEFAULT '',
      tx_date TEXT NOT NULL,
      month_key TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Migrate legacy schema if transactions still has product_id column
  const txColumns = db.prepare('PRAGMA table_info(transactions)').all();
  const hasProductId = txColumns.some((c) => c.name === 'product_id');
  if (hasProductId) {
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec('BEGIN IMMEDIATE;');
    try {
      db.exec(`
        CREATE TABLE transactions_v2 (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          brand_id INTEGER NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
          type TEXT NOT NULL CHECK(type IN ('IN', 'OUT')),
          quantity REAL NOT NULL CHECK(quantity > 0),
          entry_method TEXT NOT NULL DEFAULT 'typing' CHECK(entry_method IN ('typing', 'photo')),
          photo_path TEXT NOT NULL DEFAULT '',
          extracted_text TEXT NOT NULL DEFAULT '',
          tx_date TEXT NOT NULL,
          month_key TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        INSERT INTO transactions_v2
          (id, brand_id, type, quantity, entry_method, photo_path, extracted_text, tx_date, month_key, notes, created_by, created_at, updated_at)
        SELECT
          id, brand_id, type, quantity, entry_method, photo_path, extracted_text, tx_date, month_key, notes, created_by, created_at, updated_at
        FROM transactions;
        DROP TABLE transactions;
        ALTER TABLE transactions_v2 RENAME TO transactions;
        DROP TABLE IF EXISTS products;
      `);
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  } else {
    db.exec('DROP TABLE IF EXISTS products;');
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tx_brand_month ON transactions(brand_id, month_key);
    CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions(tx_date);
  `);

  // Seed default owner user if no users exist
  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
  if (userCount === 0) {
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO users (username, display_name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run('owner', 'OM Dairy Owner', hashPassword('1234'), 'owner', now);
  }

  // Seed default dairy name setting if missing
  const dairyNameRow = db.prepare("SELECT value FROM settings WHERE key = 'dairy_name'").get();
  if (!dairyNameRow) {
    db.prepare("INSERT INTO settings (key, value) VALUES ('dairy_name', ?)").run('OM Dairy');
  }

  // Clean expired sessions on boot
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(new Date().toISOString());

  return db;
}

/**
 * Find or create a brand by name (case-insensitive & whitespace-normalized).
 * Guarantees subsequent orders of an existing brand register into the same brand record.
 */
function findOrCreateBrand(db, brandName, notes = '') {
  const cleanName = String(brandName || '').trim().replace(/\s+/g, ' ');
  if (!cleanName) throw new Error('Brand name is required');
  const norm = normalizeName(cleanName);
  const now = new Date().toISOString();

  const existing = db.prepare('SELECT * FROM brands WHERE normalized_name = ?').get(norm);
  if (existing) {
    db.prepare('UPDATE brands SET updated_at = ? WHERE id = ?').run(now, existing.id);
    return { brand: existing, created: false };
  }

  const res = db
    .prepare(
      'INSERT INTO brands (name, normalized_name, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(cleanName, norm, String(notes || '').trim(), now, now);

  const createdBrand = db.prepare('SELECT * FROM brands WHERE id = ?').get(res.lastInsertRowid);
  return { brand: createdBrand, created: true };
}

/**
 * Add net amount (IN) directly for a brand.
 */
function recordBrandQuantity(db, payload) {
  const {
    brandName,
    brandId,
    brandNotes = '',
    type = 'IN',
    netAmount,
    amount,
    quantity,
    txDate,
    notes = '',
    userId = null,
  } = payload;

  if (type === 'OUT') {
    throw new Error('Sale/Sold tracking is disabled');
  }

  const rawVal = netAmount ?? amount ?? quantity;
  const qty = Number(rawVal);
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new Error('Net Amount must be greater than 0');
  }

  const validDate = toValidDate(txDate);
  const monthKey = validDate.slice(0, 7);
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE;');
  try {
    let brand;
    let brandCreated = false;

    if (brandId) {
      brand = db.prepare('SELECT * FROM brands WHERE id = ?').get(Number(brandId));
      if (!brand) throw new Error('Selected brand not found');
      db.prepare('UPDATE brands SET updated_at = ? WHERE id = ?').run(now, brand.id);
    } else {
      const res = findOrCreateBrand(db, brandName, brandNotes);
      brand = res.brand;
      brandCreated = res.created;
    }

    const txRes = db
      .prepare(
        `INSERT INTO transactions
          (brand_id, type, quantity, entry_method, photo_path, extracted_text, tx_date, month_key, notes, created_by, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        brand.id,
        'IN',
        qty,
        'typing',
        '',
        '',
        validDate,
        monthKey,
        String(notes || '').trim(),
        userId,
        now,
        now
      );

    const tx = db.prepare('SELECT * FROM transactions WHERE id = ?').get(txRes.lastInsertRowid);
    db.exec('COMMIT;');
    return {
      brand,
      brandCreated,
      transaction: tx,
    };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

module.exports = {
  createDatabase,
  normalizeName,
  toValidDate,
  hashPassword,
  verifyPassword,
  findOrCreateBrand,
  recordBrandQuantity,
};
