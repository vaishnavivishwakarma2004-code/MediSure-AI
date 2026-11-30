const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const calls = [];
const records = [];
const context = vm.createContext({
  window: {}, location: { protocol: 'http:' }, FormData,
  fetch: async (url, options = {}) => {
    calls.push({ url, options });
    if (url === '/api/scans' && (!options.method || options.method === 'GET'))
      return { ok: true, status: 200, headers: { get: () => 'application/json' }, json: async () => records };
    if (url === '/api/scans' && options.method === 'POST')
      return { ok: true, status: 201, json: async () => ({ id: 'server-id', date: '2026-11-24' }) };
    if (url === '/api/scans/server-id' && options.method === 'DELETE')
      return { ok: true, status: 204 };
    if (url === '/api/scans' && options.method === 'DELETE')
      return { ok: true, status: 204 };
    throw Error(`Unexpected request: ${url}`);
  }
});
vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/js/api-service.js'), 'utf8'), context);

(async () => {
  const api = context.window.MediAPI;
  assert.equal(await api.initialize(), true);
  assert.equal((await api.listScans()).length, 0);
  assert.equal((await api.saveScan({ name: 'Sample' })).id, 'server-id');
  assert.equal(await api.deleteScan('server-id'), null);
  assert.equal(await api.clearScans(), null);
  assert.equal(calls[2].options.credentials, 'same-origin');
  assert.equal(calls[2].options.headers['Content-Type'], 'application/json');
  console.log('PASS: database API discovery, list, save, delete, and same-origin transport.');
})().catch(error => { console.error(error); process.exitCode = 1; });
