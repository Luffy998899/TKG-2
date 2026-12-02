/* Checks discovery/configuration invariants without a server or external requests. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const cache = new Map();
function load(file) {
  const full = path.resolve(root, file);
  if (cache.has(full)) return cache.get(full).exports;
  const module = { exports: {} }; cache.set(full, module);
  const code = ts.transpileModule(fs.readFileSync(full, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const localRequire = (name) => name.startsWith('@/') ? load(`src/${name.slice(2)}.ts`) : require(name);
  vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename: full })(localRequire, module, module.exports);
  return module.exports;
}
const { divisions, divisionPath } = load('src/config/divisions.ts');
const { serviceGuides, guidePath } = load('src/config/service-guides.ts');
const { site } = load('src/config/site.ts');
const { pageMetadata, serializeJsonLd } = load('src/lib/seo.ts');
const { serviceJsonLd } = load('src/lib/jsonld.ts');
const routes = load('src/app/sitemap.ts').default();
const publicPaths = new Set(routes.map((route) => new URL(route.url).pathname));
assert.equal(publicPaths.size, routes.length, 'sitemap URLs must be unique');
assert.ok([...publicPaths].every((route) => !/^\/(crm|admin|api|quotes)(\/|$)/.test(route)), 'private URLs must stay out of sitemap');
assert.equal(serviceGuides.length, divisions.length, 'every service needs its own planning guide');
const titles = new Set();
const descriptions = new Set();
for (const division of divisions) {
  const matching = serviceGuides.filter((guide) => guide.division === division.slug);
  assert.equal(matching.length, 1, `${division.slug} needs exactly one guide`);
  const guide = matching[0];
  assert.ok(publicPaths.has(divisionPath(division.slug)));
  assert.ok(publicPaths.has(guidePath(guide.slug)));
  for (const related of guide.relatedDivisions) assert.ok(divisions.some((candidate) => candidate.slug === related), `unknown related division ${related}`);
  for (const [title, description, url] of [[division.seo.title, division.seo.description, divisionPath(division.slug)], [guide.seoTitle, guide.description, guidePath(guide.slug)]]) {
    const metadata = pageMetadata(title, description, url);
    assert.equal(metadata.alternates.canonical, url);
    assert.ok(description.trim().length > 40);
    assert.ok(!titles.has(metadata.title.absolute), `duplicate title ${title}`); titles.add(metadata.title.absolute);
    assert.ok(!descriptions.has(description), `duplicate description ${url}`); descriptions.add(description);
    assert.equal(metadata.openGraph.description, description);
    assert.equal(metadata.twitter.title, metadata.title.absolute);
  }
  const service = serviceJsonLd(division.slug);
  assert.equal(service['@id'], `${new URL(divisionPath(division.slug), site.url)}#service`);
  assert.deepEqual(JSON.parse(serializeJsonLd(service)), service);
}
const lighting = divisions.find((division) => division.slug === 'permanent-lighting');
assert.ok(pageMetadata(lighting.seo.title, lighting.seo.description, divisionPath(lighting.slug)).title.absolute.length <= 65);
assert.ok(lighting.seo.description.length <= 165);
assert.ok(serviceGuides.find((guide) => guide.division === lighting.slug).faqs.length >= 2);
console.log(`PASS: ${routes.length} unique public URLs, ${divisions.length} services with matching guides, unique metadata, canonical/social consistency, valid related links and service identities; no private sitemap URLs.`);
