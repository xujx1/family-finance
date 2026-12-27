import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url),'utf8');
const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const inventory = Object.keys(JSON.parse(read('distribution/files.json')));

test('reviewed dependency graph and stable release are consistent', () => {
  assert.equal(pkg.version, '2.0.0');
  assert.equal(lock.version, pkg.version);
  assert.equal(pkg.private, true);
  for (const section of ['dependencies','devDependencies']) {
    assert.deepEqual(pkg[section],lock.packages[''][section]);
  }
  for (const name of ['react-dom','react-server-dom-webpack']) {
    assert.equal(lock.packages['node_modules/'+name].version,pkg.dependencies.react);
  }
  assert.ok(!Object.hasOwn(pkg.dependencies,'zod'));
  for (const [path,p] of Object.entries(lock.packages)) {
    if (!path || p.inBundle) continue;
    assert.match(p.resolved,/^https:\/\/registry\.npmjs\.org\//);
    assert.match(p.integrity,/^sha512-/);
    assert.ok(p.license,path);
  }
});

test('unverified preview helpers and private review files stay outside the archive', () => {
  for (const path of inventory) {
    assert.doesNotMatch(path,/connector-preview|^lib\/connector|^components\/connector-error|^scripts\/(sites-env|tool-environment|run-framework|execution-profile)|^(work|evidence|candidates)\//);
  }
  assert.doesNotMatch(read('worker/index.ts')+read('vite.config.ts'),/CONNECTORS|connectorPreview|0\.0\.0\.0/);
  assert.ok(read('vite.config.ts').includes('127.0.0.1'));
});

test('notices name the source of copied and adapted assets', () => {
  const notice = read('THIRD_PARTY.md');
  for (const term of ['components/ui','hooks/use-mobile.ts','4.17.0','public/favicon.svg','OpenAI','scripts/vite/sites-vite-plugin.LICENSE','vendor/shadcn-tailwind-4.13.0.LICENSE.md']) {
    assert.ok(notice.includes(term),term);
  }
});

test('synthetic examples use the same generated amounts from ledger through receipt', () => {
  const fixture = name => read('tests/'+name+'.test.mjs');
  const cash = 810000 + 2345;
  const gap = 80 * (5075 - 2025 - 1050);
  for (const name of ['ai-portfolio','financial-tools','spending-calculation']) {
    assert.ok(fixture(name).includes(String(cash)),name);
    assert.ok(fixture(name).includes((cash/100).toFixed(2)),name);
  }
  for (const name of ['investment-http','investment-scenario','assistant-receipt']) {
    assert.ok(fixture(name).includes((gap/100).toFixed(2)),name);
  }
});
