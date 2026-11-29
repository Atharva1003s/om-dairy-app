const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server');

function createTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'om-dairy-test-'));
  const { app, db } = createApp({
    dataDir: tmpDir,
    dbPath: path.join(tmpDir, 'test.db'),
  });

  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  async function request(urlPath, opts = {}, cookie = '') {
    const res = await fetch(`${baseUrl}${urlPath}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(cookie ? { Cookie: cookie } : {}),
        ...(opts.headers || {}),
      },
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { res, json, text };
  }

  function cleanup() {
    server.close();
    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  return { request, cleanup };
}

test('OM Dairy workflow: login, permanent brand + net amount by typing, multi-date merge, edit/delete, monthly records', async () => {
  const { request, cleanup } = createTestServer();
  try {
    // 1. Unauthenticated request is rejected
    const unauth = await request('/api/brands');
    assert.equal(unauth.res.status, 401);

    // 2. Default owner login
    const login = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'owner', password: '1234' }),
    });
    assert.equal(login.res.status, 200);
    const setCookie = login.res.headers.get('set-cookie');
    assert.ok(setCookie && setCookie.includes('om_dairy_session='));
    const cookie = setCookie.split(';')[0];

    // 3. First login: add Amul brand by typing with netAmount 2500 on 2026-11-01
    const add1 = await request(
      '/api/brands/stock',
      {
        method: 'POST',
        body: JSON.stringify({
          brandName: 'Amul',
          netAmount: 2500,
          txDate: '2026-11-01',
        }),
      },
      cookie
    );
    assert.equal(add1.res.status, 201);
    assert.equal(add1.json.brandCreated, true);
    assert.equal(add1.json.brand.name, 'Amul');

    // 4. 2 days later (2026-11-03): add "  amul " again -> must merge into existing Amul brand!
    const add2 = await request(
      '/api/brands/stock',
      {
        method: 'POST',
        body: JSON.stringify({
          brandName: '  amul ',
          netAmount: 1500,
          txDate: '2026-11-03',
        }),
      },
      cookie
    );
    assert.equal(add2.res.status, 201);
    assert.equal(add2.json.brandCreated, false);
    assert.equal(add2.json.brand.id, add1.json.brand.id);

    // 5. Verify sale/sold tracking and photo extraction endpoint are disabled/removed
    const saleAttempt = await request(
      '/api/brands/stock',
      {
        method: 'POST',
        body: JSON.stringify({
          brandId: add1.json.brand.id,
          type: 'OUT',
          netAmount: 500,
          txDate: '2026-11-15',
        }),
      },
      cookie
    );
    assert.equal(saleAttempt.res.status, 400);

    // 6. Next month (2026-12-03): add Amul again
    const decAdd = await request(
      '/api/brands/stock',
      {
        method: 'POST',
        body: JSON.stringify({
          brandName: 'AMUL',
          netAmount: 3000,
          txDate: '2026-12-03',
        }),
      },
      cookie
    );
    assert.equal(decAdd.res.status, 201);
    assert.equal(decAdd.json.brandCreated, false);

    // 7. Verify Monthly Reports for 2026-11 and 2026-12
    const novReport = await request('/api/reports/monthly?month=2026-11', {}, cookie);
    const novAmul = novReport.json.brandSummary.find((b) => b.brand_name === 'Amul');
    assert.equal(novAmul.previous_total, 0);
    assert.equal(novAmul.added_in_month, 4000);
    assert.equal(novAmul.cumulative_total, 4000);
    assert.equal(novAmul.entries_in_month, 2);

    const decReport = await request('/api/reports/monthly?month=2026-12', {}, cookie);
    const decAmul = decReport.json.brandSummary.find((b) => b.brand_name === 'Amul');
    assert.equal(decAmul.previous_total, 4000);
    assert.equal(decAmul.added_in_month, 3000);
    assert.equal(decAmul.cumulative_total, 7000);

    // 7b. Personal Brand Record & CSV export for Amul
    const brandRec = await request(`/api/brands/${add1.json.brand.id}/record`, {}, cookie);
    assert.equal(brandRec.res.status, 200);
    assert.equal(brandRec.json.brand.total_added, 7000);
    assert.equal(brandRec.json.monthlySummary.length, 2);
    assert.equal(brandRec.json.entries.length, 3);

    const brandCsv = await request(`/api/brands/${add1.json.brand.id}/record/csv`, {}, cookie);
    assert.equal(brandCsv.res.status, 200);
    assert.ok(brandCsv.text.includes('Amul'));

    // 8. CSV Export
    const csvRes = await request('/api/reports/monthly/csv?month=2026-12', {}, cookie);
    assert.equal(csvRes.res.status, 200);
    assert.ok(csvRes.text.includes('Amul'));

    // 9. Update an entry netAmount & verify brand total updates
    const txId = add2.json.transaction.id;
    const updTx = await request(
      `/api/transactions/${txId}`,
      {
        method: 'PUT',
        body: JSON.stringify({ netAmount: 2000 }),
      },
      cookie
    );
    assert.equal(updTx.res.status, 200);

    const afterUpd = await request('/api/brands', {}, cookie);
    assert.equal(afterUpd.json.brands[0].total_added, 7500);

    // 10. Delete transaction and delete brand
    const delTx = await request(`/api/transactions/${txId}`, { method: 'DELETE' }, cookie);
    assert.equal(delTx.res.status, 200);

    const delBrand = await request(`/api/brands/${add1.json.brand.id}`, { method: 'DELETE' }, cookie);
    assert.equal(delBrand.res.status, 200);

    const finalBrands = await request('/api/brands', {}, cookie);
    assert.equal(finalBrands.json.brands.length, 0);
  } finally {
    cleanup();
  }
});

test('GitHub Pages static localStorage adapter supports full workflow', async () => {
  const { createLocalApi } = require('../public/local-api');
  const map = new Map();
  const mockStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
  const localApi = createLocalApi(mockStorage);

  const meBefore = await localApi.handle('/api/auth/me');
  assert.equal(meBefore.authenticated, false);

  await localApi.handle('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'owner', password: '1234' }),
  });

  const add1 = await localApi.handle('/api/brands/stock', {
    method: 'POST',
    body: JSON.stringify({ brandName: 'Chitale', netAmount: 1500, txDate: '2026-11-28' }),
  });
  assert.equal(add1.brandCreated, true);

  const add2 = await localApi.handle('/api/brands/stock', {
    method: 'POST',
    body: JSON.stringify({ brandName: ' chitale ', netAmount: 500, txDate: '2026-11-30' }),
  });
  assert.equal(add2.brandCreated, false);
  assert.equal(add2.brand.id, add1.brand.id);

  const rec = await localApi.handle(`/api/brands/${add1.brand.id}/record`);
  assert.equal(rec.brand.total_added, 2000);
  assert.equal(rec.entries.length, 2);

  const csv = localApi.exportBrandRecordCsv(add1.brand.id);
  assert.ok(csv && csv.csv.includes('Chitale'));

  const backup = await localApi.handle('/api/backup/export');
  assert.equal(backup.brands.length, 1);
  assert.equal(backup.transactions.length, 2);

  // Importing same backup skips duplicates, importing a new brand adds it cleanly
  const imp1 = await localApi.handle('/api/backup/import', {
    method: 'POST',
    body: JSON.stringify(backup),
  });
  assert.equal(imp1.brandsAdded, 0);
  assert.equal(imp1.entriesAdded, 0);

  const imp2 = await localApi.handle('/api/backup/import', {
    method: 'POST',
    body: JSON.stringify({
      brands: [{ id: 99, name: 'Amul' }],
      transactions: [{ brand_id: 99, brand_name: 'Amul', quantity: 2500, tx_date: '2026-11-29' }],
    }),
  });
  assert.equal(imp2.brandsAdded, 1);
  assert.equal(imp2.entriesAdded, 1);
});

test('SQLite backup export & merge import + Vercel Cloud KV persistence across restarts', async () => {
  const { request, cleanup } = createTestServer();
  let sqliteBackup;
  try {
    const login = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'owner', password: '1234' }),
    });
    const cookie = login.res.headers.get('set-cookie').split(';')[0];

    const me = await request('/api/auth/me', {}, cookie);
    assert.equal(me.json.storageMode, 'sqlite');

    await request(
      '/api/brands/stock',
      {
        method: 'POST',
        body: JSON.stringify({ brandName: 'Gowardhan', netAmount: 1800, txDate: '2026-11-29' }),
      },
      cookie
    );

    const exp = await request('/api/backup/export', {}, cookie);
    assert.equal(exp.res.status, 200);
    assert.equal(exp.json.brands.length, 1);
    assert.equal(exp.json.transactions.length, 1);
    sqliteBackup = exp.json;
  } finally {
    cleanup();
  }

  // Mock Upstash Redis / Vercel KV REST server
  const kvMemory = new Map();
  const kvServer = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      assert.equal(req.headers.authorization, 'Bearer test-token');
      const [cmd, key, val] = JSON.parse(body);
      res.setHeader('Content-Type', 'application/json');
      if (cmd === 'GET') {
        res.end(JSON.stringify({ result: kvMemory.has(key) ? kvMemory.get(key) : null }));
      } else if (cmd === 'SET') {
        kvMemory.set(key, val);
        res.end(JSON.stringify({ result: 'OK' }));
      } else {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Unsupported command' }));
      }
    });
  });

  await new Promise((resolve) => kvServer.listen(0, '127.0.0.1', resolve));
  const kvUrl = `http://127.0.0.1:${kvServer.address().port}`;

  try {
    // Instance 1 (simulates first Vercel serverless invocation)
    const inst1 = createApp({ kvUrl, kvToken: 'test-token', kvKey: 'om_test_state' });
    const srv1 = inst1.app.listen(0);
    const url1 = `http://127.0.0.1:${srv1.address().port}`;

    const loginRes = await fetch(`${url1}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'owner', password: '1234' }),
    });
    assert.equal(loginRes.status, 200);
    const kvCookie = loginRes.headers.get('set-cookie').split(';')[0];

    const impRes = await fetch(`${url1}/api/backup/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: kvCookie },
      body: JSON.stringify(sqliteBackup),
    });
    const impJson = await impRes.json();
    assert.equal(impJson.brandsAdded, 1);
    assert.equal(impJson.entriesAdded, 1);
    srv1.close();

    // Instance 2 (simulates a brand-new serverless cold start reading from same KV)
    const inst2 = createApp({ kvUrl, kvToken: 'test-token', kvKey: 'om_test_state' });
    const srv2 = inst2.app.listen(0);
    const url2 = `http://127.0.0.1:${srv2.address().port}`;

    const me2 = await fetch(`${url2}/api/auth/me`, { headers: { Cookie: kvCookie } }).then((r) =>
      r.json()
    );
    assert.equal(me2.authenticated, true);
    assert.equal(me2.storageMode, 'cloud-kv');

    const brands2 = await fetch(`${url2}/api/brands`, { headers: { Cookie: kvCookie } }).then((r) =>
      r.json()
    );
    assert.equal(brands2.brands.length, 1);
    assert.equal(brands2.brands[0].name, 'Gowardhan');
    assert.equal(brands2.brands[0].total_added, 1800);
    srv2.close();
  } finally {
    kvServer.close();
  }
});

test('Vercel without Cloud KV configured signals browser-local mode cleanly without crashing', async () => {
  const prevVercel = process.env.VERCEL;
  const prevKvUrl = process.env.KV_REST_API_URL;
  const prevUpstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  process.env.VERCEL = '1';
  delete process.env.KV_REST_API_URL;
  delete process.env.UPSTASH_REDIS_REST_URL;

  try {
    const { app } = createApp();
    const srv = app.listen(0);
    const base = `http://127.0.0.1:${srv.address().port}`;
    const me = await fetch(`${base}/api/auth/me`).then((r) => r.json());
    assert.equal(me.cloudDbMissing, true);
    assert.equal(me.storageMode, 'browser-local');
    srv.close();

    const apiEntry = require('../api/index');
    assert.equal(typeof apiEntry, 'function');
  } finally {
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevKvUrl !== undefined) process.env.KV_REST_API_URL = prevKvUrl;
    if (prevUpstashUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUpstashUrl;
  }
});
