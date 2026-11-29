(function (root) {
  const STORAGE_KEY = 'om_dairy_static_db_v1';
  const SUGGESTED_BRANDS = [
    'Amul',
    'Mother Dairy',
    'Chitale',
    'Dinshaw',
    "Dinshaw's",
    'Gowardhan',
    'Nandini',
    'Prabhat',
    'Katraj',
    'Verka',
    'Milky Mist',
    'Hatsun',
    'Arokya',
    'Britannia',
    'Nestle',
    'Parag',
    'Govind',
    'Sonai',
    'Dynamix',
    'Heritage',
  ];

  function normalizeName(name) {
    return String(name || '')
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  function toValidDate(dateStr) {
    if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
      return dateStr.trim();
    }
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  }

  function createDefaultState() {
    const now = new Date().toISOString();
    return {
      nextId: 2,
      dairyName: 'OM Dairy',
      sessionUserId: null,
      users: [
        {
          id: 1,
          username: 'owner',
          displayName: 'OM Dairy Owner',
          password: '1234',
          role: 'owner',
          createdAt: now,
        },
      ],
      brands: [],
      transactions: [],
    };
  }

  function getStore(storage) {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createDefaultState();
      storage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    try {
      return JSON.parse(raw);
    } catch {
      const init = createDefaultState();
      storage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
  }

  function saveStore(storage, db) {
    storage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function buildMonthlyReport(db, monthKey) {
    const currentMonth = toValidDate().slice(0, 7);
    const months = new Set([currentMonth]);
    for (const tx of db.transactions) {
      if (tx.type === 'IN' && tx.month_key) months.add(tx.month_key);
    }
    const availableMonths = Array.from(months).sort((a, b) => b.localeCompare(a));
    const targetMonth = /^\d{4}-\d{2}$/.test(String(monthKey || ''))
      ? String(monthKey)
      : currentMonth;

    const brandSummary = db.brands
      .map((b) => {
        let prev = 0;
        let added = 0;
        let entries = 0;
        for (const tx of db.transactions) {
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
    for (const tx of db.transactions) {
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

  function buildBrandRecord(db, brandId) {
    const brand = db.brands.find((b) => b.id === brandId);
    if (!brand) return null;
    const entries = db.transactions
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
        monthlyMap.set(e.month_key, { month_key: e.month_key, added_in_month: 0, entries_in_month: 0 });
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

  function createLocalApi(customStorage) {
    const storage = customStorage || root.localStorage;

    function requireUser(db) {
      const user = db.users.find((u) => u.id === db.sessionUserId);
      if (!user) throw new Error('Authentication required. Please log in.');
      return user;
    }

    async function handle(url, opts = {}) {
      const method = String(opts.method || 'GET').toUpperCase();
      const body = opts.body ? JSON.parse(opts.body) : {};
      const parsedUrl = new URL(url, 'http://local.invalid');
      const pathname = parsedUrl.pathname;
      const db = getStore(storage);

      // Auth
      if (pathname === '/api/auth/me' && method === 'GET') {
        const user = db.users.find((u) => u.id === db.sessionUserId);
        if (!user) return { authenticated: false, dairyName: db.dairyName, storageMode: 'browser-local' };
        return {
          authenticated: true,
          user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role },
          dairyName: db.dairyName,
          storageMode: 'browser-local',
        };
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const cleanUser = String(body.username || '').trim().toLowerCase();
        const user = db.users.find((u) => u.username.toLowerCase() === cleanUser);
        if (!user || user.password !== String(body.password || '')) {
          throw new Error('Invalid username or PIN/password');
        }
        db.sessionUserId = user.id;
        saveStore(storage, db);
        return { user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role } };
      }

      if (pathname === '/api/auth/register' && method === 'POST') {
        const cleanUser = String(body.username || '').trim().toLowerCase();
        const cleanDisplay = String(body.displayName || body.username || '').trim();
        if (!cleanUser || cleanUser.length < 3) throw new Error('Username must be at least 3 characters');
        if (!body.password || String(body.password).length < 4) {
          throw new Error('PIN/Password must be at least 4 characters');
        }
        if (db.users.some((u) => u.username.toLowerCase() === cleanUser)) {
          throw new Error('Username already exists');
        }
        const user = {
          id: db.nextId++,
          username: cleanUser,
          displayName: cleanDisplay,
          password: String(body.password),
          role: 'owner',
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);
        db.sessionUserId = user.id;
        saveStore(storage, db);
        return { user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role } };
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        db.sessionUserId = null;
        saveStore(storage, db);
        return { ok: true };
      }

      if (pathname === '/api/auth/change-password' && method === 'POST') {
        const user = requireUser(db);
        if (user.password !== String(body.currentPassword || '')) {
          throw new Error('Current password is incorrect');
        }
        if (!body.newPassword || String(body.newPassword).length < 4) {
          throw new Error('New password must be at least 4 characters');
        }
        user.password = String(body.newPassword);
        saveStore(storage, db);
        return { ok: true };
      }

      // Authenticated routes
      const user = requireUser(db);

      if (pathname === '/api/brands' && method === 'GET') {
        const brands = db.brands
          .map((b) => {
            const entries = db.transactions.filter((tx) => tx.brand_id === b.id && tx.type === 'IN');
            const total_added = entries.reduce((sum, tx) => sum + tx.quantity, 0);
            const last_activity_date = entries.reduce(
              (max, tx) => (!max || tx.tx_date > max ? tx.tx_date : max),
              null
            );
            return { ...b, total_added, last_activity_date, entry_count: entries.length };
          })
          .sort((a, b) =>
            String(b.last_activity_date || b.created_at).localeCompare(
              String(a.last_activity_date || a.created_at)
            ) || a.name.localeCompare(b.name)
          );
        return { brands, suggestedBrands: SUGGESTED_BRANDS };
      }

      if (pathname === '/api/brands/stock' && method === 'POST') {
        if (body.type === 'OUT') throw new Error('Sale/Sold tracking is disabled');
        const qty = Number(body.netAmount ?? body.amount ?? body.quantity);
        if (!Number.isFinite(qty) || qty <= 0) throw new Error('Net Amount must be greater than 0');

        const validDate = toValidDate(body.txDate);
        const monthKey = validDate.slice(0, 7);
        const now = new Date().toISOString();
        let brand;
        let brandCreated = false;

        if (body.brandId) {
          brand = db.brands.find((b) => b.id === Number(body.brandId));
          if (!brand) throw new Error('Selected brand not found');
          brand.updated_at = now;
        } else {
          const cleanName = String(body.brandName || '').trim().replace(/\s+/g, ' ');
          if (!cleanName) throw new Error('Brand name is required');
          const norm = normalizeName(cleanName);
          brand = db.brands.find((b) => b.normalized_name === norm);
          if (brand) {
            brand.updated_at = now;
          } else {
            brand = {
              id: db.nextId++,
              name: cleanName,
              normalized_name: norm,
              notes: String(body.brandNotes || '').trim(),
              created_at: now,
              updated_at: now,
            };
            db.brands.push(brand);
            brandCreated = true;
          }
        }

        const tx = {
          id: db.nextId++,
          brand_id: brand.id,
          type: 'IN',
          quantity: qty,
          entry_method: 'typing',
          tx_date: validDate,
          month_key: monthKey,
          notes: String(body.notes || '').trim(),
          created_by: user.id,
          created_at: now,
          updated_at: now,
        };
        db.transactions.push(tx);
        saveStore(storage, db);
        return { brand, brandCreated, transaction: tx };
      }

      const brandRecMatch = pathname.match(/^\/api\/brands\/(\d+)\/record$/);
      if (brandRecMatch && method === 'GET') {
        const record = buildBrandRecord(db, Number(brandRecMatch[1]));
        if (!record) throw new Error('Brand not found');
        return record;
      }

      const brandIdMatch = pathname.match(/^\/api\/brands\/(\d+)$/);
      if (brandIdMatch && method === 'PUT') {
        const id = Number(brandIdMatch[1]);
        const brand = db.brands.find((b) => b.id === id);
        if (!brand) throw new Error('Brand not found');
        const cleanName = String(body.name || brand.name).trim().replace(/\s+/g, ' ');
        if (!cleanName) throw new Error('Brand name cannot be empty');
        const norm = normalizeName(cleanName);
        if (db.brands.some((b) => b.normalized_name === norm && b.id !== id)) {
          throw new Error(`Another brand named "${cleanName}" already exists.`);
        }
        brand.name = cleanName;
        brand.normalized_name = norm;
        if (body.notes !== undefined) brand.notes = String(body.notes).trim();
        brand.updated_at = new Date().toISOString();
        saveStore(storage, db);
        return { brand };
      }

      if (brandIdMatch && method === 'DELETE') {
        const id = Number(brandIdMatch[1]);
        const idx = db.brands.findIndex((b) => b.id === id);
        if (idx === -1) throw new Error('Brand not found');
        const [deletedBrand] = db.brands.splice(idx, 1);
        db.transactions = db.transactions.filter((tx) => tx.brand_id !== id);
        saveStore(storage, db);
        return { ok: true, deletedBrand };
      }

      if (pathname === '/api/transactions' && method === 'GET') {
        const brandId = parsedUrl.searchParams.get('brandId');
        const month = parsedUrl.searchParams.get('month');
        const search = (parsedUrl.searchParams.get('search') || '').trim().toLowerCase();
        const brandMap = new Map(db.brands.map((b) => [b.id, b.name]));

        const rows = db.transactions
          .filter((tx) => tx.type === 'IN')
          .map((tx) => ({ ...tx, brand_name: brandMap.get(tx.brand_id) || '' }))
          .filter((tx) => (!brandId || tx.brand_id === Number(brandId)))
          .filter((tx) => (!month || tx.month_key === month))
          .filter(
            (tx) =>
              !search ||
              tx.brand_name.toLowerCase().includes(search) ||
              (tx.notes || '').toLowerCase().includes(search)
          )
          .sort((a, b) => b.tx_date.localeCompare(a.tx_date) || b.id - a.id)
          .slice(0, 500);

        return { transactions: rows };
      }

      const txIdMatch = pathname.match(/^\/api\/transactions\/(\d+)$/);
      if (txIdMatch && method === 'PUT') {
        const id = Number(txIdMatch[1]);
        const tx = db.transactions.find((x) => x.id === id && x.type === 'IN');
        if (!tx) throw new Error('Entry not found');
        const rawAmount = body.netAmount ?? body.amount ?? body.quantity;
        const qty = rawAmount !== undefined ? Number(rawAmount) : tx.quantity;
        if (!Number.isFinite(qty) || qty <= 0) throw new Error('Net Amount must be greater than 0');
        tx.quantity = qty;
        if (body.txDate) {
          tx.tx_date = toValidDate(body.txDate);
          tx.month_key = tx.tx_date.slice(0, 7);
        }
        if (body.notes !== undefined) tx.notes = String(body.notes).trim();
        tx.updated_at = new Date().toISOString();
        saveStore(storage, db);
        const brand = db.brands.find((b) => b.id === tx.brand_id);
        return { transaction: { ...tx, brand_name: brand ? brand.name : '' } };
      }

      if (txIdMatch && method === 'DELETE') {
        const id = Number(txIdMatch[1]);
        const idx = db.transactions.findIndex((x) => x.id === id);
        if (idx === -1) throw new Error('Entry not found');
        db.transactions.splice(idx, 1);
        saveStore(storage, db);
        return { ok: true };
      }

      if (pathname === '/api/reports/monthly' && method === 'GET') {
        return buildMonthlyReport(db, parsedUrl.searchParams.get('month'));
      }

      if (pathname === '/api/backup/export' && method === 'GET') {
        const brandMap = new Map(db.brands.map((b) => [b.id, b.name]));
        return {
          version: 1,
          exportedAt: new Date().toISOString(),
          dairyName: db.dairyName || 'OM Dairy',
          brands: db.brands,
          transactions: db.transactions
            .filter((tx) => tx.type === 'IN')
            .map((tx) => ({ ...tx, brand_name: brandMap.get(tx.brand_id) || '' })),
        };
      }

      if (pathname === '/api/backup/import' && method === 'POST') {
        const rawBrands = Array.isArray(body.brands) ? body.brands : [];
        const rawTx = Array.isArray(body.transactions) ? body.transactions : [];
        if (rawBrands.length === 0 && rawTx.length === 0) {
          throw new Error('Backup file contains no brands or entries');
        }
        const sourceBrandNameById = new Map();
        for (const b of rawBrands) {
          if (b && b.id !== undefined && b.name) {
            sourceBrandNameById.set(Number(b.id), String(b.name).trim());
          }
        }
        if (body.dairyName && String(body.dairyName).trim()) {
          db.dairyName = String(body.dairyName).trim();
        }
        let brandsAdded = 0;
        let entriesAdded = 0;
        const brandByNorm = new Map(db.brands.map((b) => [b.normalized_name, b]));

        for (const b of rawBrands) {
          const cleanName = String(b?.name || '').trim().replace(/\s+/g, ' ');
          if (!cleanName) continue;
          const norm = normalizeName(cleanName);
          if (!brandByNorm.has(norm)) {
            const now = new Date().toISOString();
            const newBrand = {
              id: db.nextId++,
              name: cleanName,
              normalized_name: norm,
              notes: String(b.notes || '').trim(),
              created_at: b.created_at || now,
              updated_at: b.updated_at || now,
            };
            db.brands.push(newBrand);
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
              id: db.nextId++,
              name: bName,
              normalized_name: norm,
              notes: '',
              created_at: now,
              updated_at: now,
            };
            db.brands.push(brand);
            brandByNorm.set(norm, brand);
            brandsAdded += 1;
          }
          const validDate = toValidDate(tx.tx_date || tx.txDate);
          const notes = String(tx.notes || '').trim();
          const createdAt = tx.created_at || new Date().toISOString();
          const updatedAt = tx.updated_at || createdAt;
          const isDuplicate = db.transactions.some(
            (e) =>
              e.brand_id === brand.id &&
              Number(e.quantity) === qty &&
              e.tx_date === validDate &&
              String(e.notes || '') === notes &&
              (!tx.created_at || e.created_at === tx.created_at)
          );
          if (isDuplicate) continue;

          db.transactions.push({
            id: db.nextId++,
            brand_id: brand.id,
            type: 'IN',
            quantity: qty,
            entry_method: 'typing',
            tx_date: validDate,
            month_key: validDate.slice(0, 7),
            notes,
            created_by: user.id,
            created_at: createdAt,
            updated_at: updatedAt,
          });
          entriesAdded += 1;
        }

        saveStore(storage, db);
        return { ok: true, brandsAdded, entriesAdded };
      }

      if (pathname === '/api/settings' && method === 'GET') {
        return { dairyName: db.dairyName, storageMode: 'browser-local' };
      }

      if (pathname === '/api/settings' && method === 'PUT') {
        if (body.dairyName && String(body.dairyName).trim()) {
          db.dairyName = String(body.dairyName).trim();
          saveStore(storage, db);
        }
        return { ok: true };
      }

      throw new Error(`Unsupported route: ${method} ${pathname}`);
    }

    function exportMonthlyCsv(monthKey) {
      const db = getStore(storage);
      const report = buildMonthlyReport(db, monthKey);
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
      return {
        filename: `om-dairy-report-${report.month}.csv`,
        csv: [header, ...lines].join('\r\n'),
      };
    }

    function exportBrandRecordCsv(brandId) {
      const db = getStore(storage);
      const record = buildBrandRecord(db, Number(brandId));
      if (!record) return null;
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
      const safeSlug =
        String(record.brand.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'brand';
      return {
        filename: `om-dairy-${safeSlug}-record.csv`,
        csv: [header, ...lines].join('\r\n'),
      };
    }

    return { handle, exportMonthlyCsv, exportBrandRecordCsv };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createLocalApi };
  } else {
    root.OMDairyLocalApi = createLocalApi();
  }
})(typeof window !== 'undefined' ? window : globalThis);
