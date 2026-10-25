const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const settle = () => new Promise(setImmediate);

function fixture() {
  const storage = new Map(), sent = [];
  let offline = false;
  const apiClient = { post: async (_url, payload) => {
    if (offline) throw new Error('offline');
    sent.push(payload);
    return { data: { success: true, data: payload.eventType === 'RECOMMEND_CLICK' ? { sourceViewId: 'server-click-id' } : {} } };
  } };
  const context = { exports: {}, window: { addEventListener() {} }, document: { visibilityState: 'visible', addEventListener() {} },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    setTimeout: () => 1, console, require(name) {
      if (name === '@/lib/api-client') return { apiClient };
      if (name === './analyticsSession') return { getOrGenerateGuestSessionId: () => 'guest-session-test' };
      throw new Error('Unexpected module: ' + name);
    } };
  const source = fs.readFileSync(path.join(__dirname, '../src/common/utils/searchAnalytics.ts'), 'utf8');
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, context);
  return { analytics: context.exports.searchAnalytics, storage, sent, offline(value) { offline = value; } };
}

test('recommendation click survives detail views and supplies the backend-validated source to checkout', async () => {
  const f = fixture();
  await f.analytics.recommendation('RECOMMEND_IMPRESSION', 'signed-receipt', 'package', 2);
  await settle();
  await f.analytics.recommendation('RECOMMEND_CLICK', 'signed-receipt', 'package', 2);
  await f.analytics.view('package', 'branch', 'detail-view');
  const source = await f.analytics.checkoutSource({ packageId: 'package', branchId: 'branch' });
  assert.equal(source.sourceViewId, 'server-click-id');
  assert.equal(source.analyticsSessionId, 'guest-session-test');
  assert.equal(source.searchId, undefined);
  const click = f.sent.find(event => event.eventType === 'RECOMMEND_CLICK');
  assert.equal(click.recommendationToken, 'signed-receipt');
  assert.equal(click.position, 2);
  assert.equal((await f.analytics.checkoutSource({ packageId: 'unrelated' })).sourceViewId, undefined);
});

test('failed telemetry remains queued and retries with the same event ID before booking', async () => {
  const f = fixture();
  f.offline(true);
  await f.analytics.recommendation('RECOMMEND_CLICK', 'receipt', 'package', 1);
  await f.analytics.flush();
  const stored = JSON.parse([...f.storage.values()][0]);
  assert.equal(stored.events.length, 1);
  const originalId = stored.events[0].id;
  f.offline(false);
  const source = await f.analytics.checkoutSource({ packageId: 'package' });
  assert.equal(source.sourceViewId, 'server-click-id');
  assert.equal(f.sent[0].id, originalId);
  assert.equal(JSON.parse([...f.storage.values()][0]).events.length, 0);
});

test('a newer search click wins over an older recommendation for the same package', async () => {
  const f = fixture();
  await f.analytics.recommendation('RECOMMEND_CLICK', 'receipt', 'package', 1);
  await f.analytics.flush();
  await f.analytics.click('search-id', 'PACKAGE', 'package', 1);
  await f.analytics.view('package', 'branch', 'new-view');
  const source = await f.analytics.checkoutSource({ packageId: 'package' });
  assert.equal(source.searchId, 'search-id');
  assert.equal(source.sourceViewId, 'new-view');
});

test('existing analytics storage upgrades safely and expired sources never produce a conversion', async () => {
  const f = fixture();
  f.storage.set('vitacare_search_analytics_v1', JSON.stringify({ events: [], clicks: {}, views: {
    old: { sourceViewId: 'expired', analyticsSessionId: 'old-session', at: Date.now() - 25 * 3600_000 },
  } }));
  const source = await f.analytics.checkoutSource({ packageId: 'old' });
  assert.equal(source.sourceViewId, undefined);
  await f.analytics.recommendation('RECOMMEND_IMPRESSION', 'receipt', 'new', 1);
  await f.analytics.flush();
  assert.equal(f.sent[0].eventType, 'RECOMMEND_IMPRESSION');
});
