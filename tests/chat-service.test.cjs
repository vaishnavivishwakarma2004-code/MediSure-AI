const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function run() {
  let response = { ok: true, headers: { get: () => 'application/json' }, json: async () => ({ reply: 'Hello' }) };
  let captured;
  const context = vm.createContext({
    location: { protocol: 'http:' },
    fetch: async (url, options) => { captured = { url, options }; return response; }
  });
  context.window = context;
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/js/chat-service.js'), 'utf8'), context);
  const turns = [{ role: 'user', content: 'How do I scan?' }];
  assert.equal(await context.MediChatAPI.send(turns), 'Hello');
  assert.equal(captured.url, '/api/chat');
  assert.equal(captured.options.headers['X-MediScan-Client'], 'web');
  assert.equal(captured.options.headers.Authorization, undefined);
  assert.deepEqual(JSON.parse(captured.options.body), { messages: turns });
  response = { ok: false, headers: { get: () => 'application/json' }, json: async () => ({ error: 'Set OPENAI_API_KEY' }) };
  await assert.rejects(() => context.MediChatAPI.send(turns), /OPENAI_API_KEY/);
  response = { ok: false, headers: { get: () => 'text/html' } };
  await assert.rejects(() => context.MediChatAPI.status(), /Java backend/);
  response = { ok: true, headers: { get: () => 'application/json' }, json: async () => ({ reply: '' }) };
  await assert.rejects(() => context.MediChatAPI.send(turns), /No reply/);
  context.location.protocol = 'file:';
  await assert.rejects(() => context.MediChatAPI.status(), /Start the Java backend/);
  console.log('PASS: chat payload, no client key, provider errors, static-server detection, empty replies and file protocol.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
