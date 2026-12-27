import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const semver = require('semver');
test('minimum declared Node satisfies installed build dependencies',()=>{
  const meta = require('../package.json');
  const {packages} = require('../package-lock.json');
  assert.deepEqual(meta.engines,packages[''].engines);
  const floor = semver.minVersion(meta.engines.node);
  const incompatible = Object.entries(packages).filter(([name,p])=>name && !p.optional && p.engines?.node && !semver.satisfies(floor,p.engines.node));
  assert.deepEqual(incompatible.map(([name])=>name),[]);
});

import {readFileSync} from 'node:fs';
test('the local plugin import is resolvable with native config loading', () => {
  const file = new URL('../vite.config.ts',import.meta.url);
  assert.ok(readFileSync(file,'utf8').includes('"./scripts/vite/sites-vite-plugin.ts"'));
});
