/* Runs the real server modules against an isolated temporary store. No network. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tkg-quotation-check-'));
process.env.TKG_DATA_DIR = temp;
const cache = new Map();
class TestResponse extends Response { static json(value, init) { return new TestResponse(JSON.stringify(value), { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } }); } }
function load(file) {
  const full = path.resolve(root, file);
  if (cache.has(full)) return cache.get(full).exports;
  const module = { exports: {} }; cache.set(full, module);
  const code = ts.transpileModule(fs.readFileSync(full, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const localRequire = (name) => name === 'next/server' ? { NextResponse: TestResponse } : name === 'next/cache' ? { revalidateTag() {} } : name.startsWith('@/') ? load(`src/${name.slice(2)}.ts`) : require(name);
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename: full })(localRequire, module, module.exports);
  return module.exports;
}
(async () => {
  const store = load('src/lib/store.ts');
  const quotes = load('src/lib/quotations.ts');
  const math = load('src/lib/quote-math.ts');
  const login = load('src/lib/login-limit.ts');
  for (let i = 0; i < 10; i += 1) assert.equal(await login.reserveLoginAttempt('client-a'), true);
  assert.equal(await login.reserveLoginAttempt('client-a'), false);
  assert.equal(await login.reserveLoginAttempt('client-b'), true, 'another visitor cannot lock out the owner');
  await Promise.all(Array.from({ length: 25 }, (_, i) => store.addSubmission({ source: 'test', submittedAt: new Date().toISOString(), values: { index: i }, files: [] })));
  assert.equal((await store.listSubmissions()).length, 25, 'concurrent saves must not lose inquiries');
  const first = (await store.listSubmissions())[0];
  await Promise.all([store.markSubmissionRead(first.id, true), store.addSubmission({ source: 'test', submittedAt: new Date().toISOString(), values: {}, files: [] })]);
  assert.equal((await store.listSubmissions()).length, 26);
  assert.ok((await store.getSubmission(first.id)).readAt);
  assert.deepEqual(math.quoteTotals({ items: [{ quantity: 12.5, rateCents: 2350 }], discountCents: 375 }, 500, 5000), { subtotal: 29375, discount: 375, tax: 1450, total: 30450, deposit: 15225 });
  assert.throws(() => math.quoteTotals({ items: [{ quantity: 1, rateCents: 100 }], discountCents: 101 }, 0, 0));
  const input = { customerName: 'Synthetic Customer', customerEmail: 'customer@example.test', customerId: '', address: 'Test property', service: 'permanent-lighting', title: 'Test design', specifications: 'Test specification', warranty: 'Test warranty', installation: 'Test scope', expiresAt: new Date(Date.now() + 86400000).toISOString(), taxBps: 500, depositBps: 5000, packages: [{ name: 'Front', discountCents: 0, items: [{ description: 'Test lighting', quantity: 10, unit: 'ft', rateCents: 100 }] }], rooflines: [[{ x: 0.1, y: 0.1 }, { x: 0.9, y: 0.1 }]] };
  let quote = await quotes.saveQuotation(input);
  assert.equal(await quotes.publicQuotation(quote.token), undefined, 'draft must stay private');
  assert.equal(quote.token.length, 64);
  const originalToken = quote.token;
  quote = await quotes.saveQuotation(input, quote.id, quote.version);
  assert.notEqual(quote.token, originalToken, 'edits revoke the previously shared version');
  await assert.rejects(() => quotes.saveQuotation(input, quote.id, 1), /changed/);
  await quotes.updateQuotation(quote.id, (record) => { record.status = 'sent'; });
  assert.ok(await quotes.publicQuotation(quote.token));
  await quotes.updateQuotation(quote.id, (record) => { record.status = 'accepted'; record.selectedPackage = 0; });
  await assert.rejects(() => quotes.saveQuotation(input, quote.id, quote.version), /locked/);
  assert.equal(quotes.quoteInputSchema.safeParse({ ...input, rooflines: [[{ x: 3, y: 0 }, { x: 0, y: 0 }]] }).success, false);
  assert.equal(quotes.quoteInputSchema.safeParse({ ...input, depositBps: 10001 }).success, false);
  // Exercise real public handlers without contacting Stripe or any delivery provider.
  const endpoint = load('src/app/api/quotes/[token]/route.ts');
  const request = (body) => new Request(`http://test.local/api/quotes/${quote.token}`, { method: 'POST', headers: { Origin: 'http://test.local', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  let apiQuote = await quotes.saveQuotation(input);
  await quotes.updateQuotation(apiQuote.id, (record) => { record.status = 'sent'; });
  const context = { params: { token: apiQuote.token } };
  const badAccept = await endpoint.POST(request({ action: 'accept', version: apiQuote.version, name: 'Test Person', package: 0 }), context);
  assert.equal(badAccept.status, 400, 'acceptance requires explicit consent');
  const goodAccept = await endpoint.POST(request({ action: 'accept', version: apiQuote.version, name: 'Test Person', package: 0, consent: true }), context);
  assert.equal(goodAccept.status, 200);
  const crossOrigin = new Request('http://test.local/api/quote', { method: 'POST', headers: { Origin: 'https://other.example' }, body: '{}' });
  assert.equal((await endpoint.POST(crossOrigin, context)).status, 403);
  const checkout = load('src/app/api/quotes/[token]/checkout/route.ts');
  const originalFetch = global.fetch;
  process.env.STRIPE_SECRET_KEY = 'sk_test_synthetic'; process.env.STRIPE_WEBHOOK_SECRET = 'whsec_synthetic';
  let paymentCalls = 0;
  global.fetch = async () => { paymentCalls += 1; throw new Error('No provider should be called'); };
  try {
    const checkoutRequest = () => new Request('http://test.local/api/checkout', { method: 'POST', headers: { Origin: 'http://test.local' } });
    assert.equal((await checkout.POST(checkoutRequest(), context)).status, 410);
    assert.equal((await checkout.POST(checkoutRequest(), context)).status, 410);
    const webhook = load('src/app/api/stripe/webhook/route.ts');
    assert.equal((await webhook.POST(new Request('http://test.local/api/stripe/webhook', { method: 'POST', body: '{}' }))).status, 410);
    assert.equal(paymentCalls, 0, 'configured credentials must never enable provider calls');
    assert.equal((await quotes.publicQuotation(apiQuote.token)).status, 'accepted', 'retired payment routes must not change acceptance');
  } finally { global.fetch = originalFetch; }
  // Reject direct form bypasses before storing or delivering anything.
  const inquiry = load('src/app/api/inquiry/route.ts');
  const inquiryRequest = (value) => new Request('http://test.local/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
  const beforeInvalid = (await store.listSubmissions()).length;
  assert.equal((await inquiry.POST(inquiryRequest({ source: 'division:security-smart-home', values: {} }))).status, 400);
  assert.equal((await inquiry.POST(inquiryRequest({ source: 'made-up', values: {} }))).status, 400);
  assert.equal((await inquiry.POST(inquiryRequest(null))).status, 400);
  assert.equal((await store.listSubmissions()).length, beforeInvalid);
  const uploaded = await store.saveUpload(new File(['test'], 'test.pdf', { type: 'application/pdf' }), 'document');
  const submission = await store.addSubmission({ source: 'test', submittedAt: new Date().toISOString(), values: {}, files: [uploaded] });
  await store.deleteSubmission(submission.id);
  await assert.rejects(() => store.openUpload(uploaded.storedName));
  fs.writeFileSync(path.join(temp, 'submissions.json'), '{broken');
  await assert.rejects(() => store.listSubmissions(), SyntaxError, 'corrupt stores must not silently become empty');
  console.log('PASS: concurrent writes, admin races, cent rounding, discount bounds, quote versions, private drafts, locked acceptance, roofline/deposit bounds, consent and origin checks, payments disabled despite configured keys, acceptance without payment, attachment deletion, corrupt-store protection.');
})().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => { fs.rmSync(temp, { recursive: true, force: true }); });
