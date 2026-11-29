const path = require('node:path');
const express = require('express');
const { createStore } = require('./src/store');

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

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function createApp(options = {}) {
  const store = createStore(options);
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));
  app.use(express.static(path.join(__dirname, 'public')));

  function setSessionCookie(req, res, token) {
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    const secureFlag = isHttps ? '; Secure' : '';
    res.setHeader(
      'Set-Cookie',
      `om_dairy_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}${secureFlag}`
    );
  }

  function requireBackendStore(req, res, next) {
    if (store.cloudDbMissing) {
      return res.status(503).json({
        error: 'Cloud database not connected on Vercel. Using browser-local storage.',
        cloudDbMissing: true,
        storageMode: 'browser-local',
      });
    }
    next();
  }

  async function getAuthenticatedUser(req) {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies.om_dairy_session || req.headers['x-session-token'];
    if (!token) return null;
    return store.getUserBySessionToken(token);
  }

  const requireAuth = asyncHandler(async (req, res, next) => {
    if (store.cloudDbMissing) {
      return res.status(503).json({
        error: 'Cloud database not connected on Vercel. Using browser-local storage.',
        cloudDbMissing: true,
        storageMode: 'browser-local',
      });
    }
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }
    req.user = user;
    next();
  });

  // ---- AUTH ROUTES ----
  app.get(
    '/api/auth/me',
    asyncHandler(async (req, res) => {
      if (store.cloudDbMissing) {
        return res.json({
          authenticated: false,
          dairyName: 'OM Dairy',
          storageMode: 'browser-local',
          cloudDbMissing: true,
        });
      }
      const user = await getAuthenticatedUser(req);
      const dairyName = await store.getDairyName();
      if (!user) {
        return res.json({
          authenticated: false,
          dairyName,
          storageMode: store.storageMode,
        });
      }
      res.json({
        authenticated: true,
        user,
        dairyName,
        storageMode: store.storageMode,
      });
    })
  );

  app.post(
    '/api/auth/login',
    requireBackendStore,
    asyncHandler(async (req, res) => {
      const { username, password } = req.body || {};
      const user = await store.authenticateUser(username, password);
      if (!user) {
        return res.status(401).json({ error: 'Invalid username or PIN/password' });
      }
      const session = await store.createSession(user.id);
      setSessionCookie(req, res, session.token);
      res.json({ user, storageMode: store.storageMode });
    })
  );

  app.post(
    '/api/auth/register',
    requireBackendStore,
    asyncHandler(async (req, res) => {
      const { username, displayName, password } = req.body || {};
      const user = await store.registerUser({ username, displayName, password });
      const session = await store.createSession(user.id);
      setSessionCookie(req, res, session.token);
      res.status(201).json({ user, storageMode: store.storageMode });
    })
  );

  app.post(
    '/api/auth/logout',
    asyncHandler(async (req, res) => {
      const cookies = parseCookies(req.headers.cookie);
      if (!store.cloudDbMissing && cookies.om_dairy_session) {
        await store.deleteSession(cookies.om_dairy_session);
      }
      res.setHeader('Set-Cookie', 'om_dairy_session=; Path=/; HttpOnly; Max-Age=0');
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/auth/change-password',
    requireAuth,
    asyncHandler(async (req, res) => {
      const { currentPassword, newPassword } = req.body || {};
      try {
        await store.changePassword(req.user.id, currentPassword, newPassword);
        res.json({ ok: true });
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    })
  );

  // ---- BRANDS & AMOUNTS ----
  app.get(
    '/api/brands',
    requireAuth,
    asyncHandler(async (_req, res) => {
      const data = await store.listBrands();
      res.json(data);
    })
  );

  app.post(
    '/api/brands/stock',
    requireAuth,
    asyncHandler(async (req, res) => {
      try {
        const result = await store.recordBrandQuantity({
          ...req.body,
          type: req.body?.type === 'OUT' ? 'OUT' : 'IN',
          userId: req.user.id,
        });
        res.status(201).json(result);
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    })
  );

  app.put(
    '/api/brands/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const result = await store.updateBrand(req.params.id, req.body || {});
      res.json(result);
    })
  );

  app.delete(
    '/api/brands/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const result = await store.deleteBrand(req.params.id);
      res.json(result);
    })
  );

  app.get(
    '/api/brands/:id/record',
    requireAuth,
    asyncHandler(async (req, res) => {
      const record = await store.getBrandRecord(req.params.id);
      if (!record) return res.status(404).json({ error: 'Brand not found' });
      res.json(record);
    })
  );

  app.get(
    '/api/brands/:id/record/csv',
    requireAuth,
    asyncHandler(async (req, res) => {
      const record = await store.getBrandRecord(req.params.id);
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

      const safeSlug =
        String(record.brand.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'brand';

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="om-dairy-${safeSlug}-record.csv"`
      );
      res.send([header, ...lines].join('\r\n'));
    })
  );

  // ---- TRANSACTIONS ----
  app.get(
    '/api/transactions',
    requireAuth,
    asyncHandler(async (req, res) => {
      const { brandId, month, search } = req.query;
      const rows = await store.listTransactions({ brandId, month, search });
      res.json({ transactions: rows });
    })
  );

  app.put(
    '/api/transactions/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const result = await store.updateTransaction(req.params.id, req.body || {});
      res.json(result);
    })
  );

  app.delete(
    '/api/transactions/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const result = await store.deleteTransaction(req.params.id);
      res.json(result);
    })
  );

  // ---- MONTHLY REPORTS ----
  app.get(
    '/api/reports/monthly',
    requireAuth,
    asyncHandler(async (req, res) => {
      const report = await store.getMonthlyReport(req.query.month);
      res.json(report);
    })
  );

  app.get(
    '/api/reports/monthly/csv',
    requireAuth,
    asyncHandler(async (req, res) => {
      const report = await store.getMonthlyReport(req.query.month);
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

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="om-dairy-report-${report.month}.csv"`
      );
      res.send([header, ...lines].join('\r\n'));
    })
  );

  // ---- BACKUP & RESTORE ----
  app.get(
    '/api/backup/export',
    requireAuth,
    asyncHandler(async (_req, res) => {
      const backup = await store.exportBackup();
      res.json(backup);
    })
  );

  app.post(
    '/api/backup/import',
    requireAuth,
    asyncHandler(async (req, res) => {
      const result = await store.importBackup(req.body, req.user.id);
      res.json(result);
    })
  );

  // ---- SETTINGS ----
  app.get(
    '/api/settings',
    requireAuth,
    asyncHandler(async (_req, res) => {
      const dairyName = await store.getDairyName();
      res.json({ dairyName, storageMode: store.storageMode });
    })
  );

  app.put(
    '/api/settings',
    requireAuth,
    asyncHandler(async (req, res) => {
      const { dairyName } = req.body || {};
      await store.setDairyName(dairyName);
      res.json({ ok: true });
    })
  );

  app.use((err, _req, res, _next) => {
    const status = err.status || 400;
    res.status(status).json({ error: err.message || 'Bad request' });
  });

  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  return { app, db: store };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const { app } = createApp();
  app.listen(PORT, () => {
    console.log(`OM Dairy App running at http://localhost:${PORT}`);
  });
}

module.exports = { createApp };
