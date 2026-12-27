import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,mkdtempSync,rmSync,writeFileSync,symlinkSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {preferredLocale} from '../src/domain/i18n.mjs';
import {financePluginFiles} from '../src/domain/plugin-package.mjs';
const read = name => readFileSync(name,'utf8');
const version='2.0.0';

test('new sessions start in English and keep explicit Chinese',()=>{
  assert.equal(preferredLocale(null,[]),'en-US');
  assert.equal(preferredLocale(null,['zh-CN']),'en-US');
  assert.equal(preferredLocale('zh-CN',['en']),'zh-CN');
  for(const f of ['app/layout.tsx','local/index.html']) assert.match(read(f),/<html lang="en/);
});
test('local builds and generated plugins are independent of private hosting',()=>{
  assert.ok(!read('vite.config.ts').includes('hosting.json'));
  assert.ok(!read('scripts/vite/sites-vite-plugin.ts').includes('hosting.json'));
  assert.throws(()=>financePluginFiles({}));
  const files=financePluginFiles({mcpUrl:'https://finance.example/mcp'});
  assert.ok(!JSON.stringify(files).includes('.chatgpt.site'));
  assert.equal(JSON.parse(files['mcp.json']).mcpServers['family-finance'].url,'https://finance.example/mcp');
});
test('release version, notices, bilingual guides and offline demo agree',()=>{
  const pkg=JSON.parse(read('package.json')),lock=JSON.parse(read('package-lock.json'));
  for(const item of [pkg,lock.packages['']]){assert.equal(item.version,version);assert.equal(item.license,'MIT')}
  assert.equal(lock.version,version);
  assert.match(read('LICENSE'),/MIT License/);
  for(const file of ['README.md','README.zh-CN.md','SECURITY.md','SECURITY.zh-CN.md','THIRD_PARTY.md','CONTRIBUTING.md','CHANGELOG.md','docs/guide.md','docs/guide.zh-CN.md','distribution/github.md']){
    const body=read(file);
    for(const [,href] of body.matchAll(/\]\(([^)]+)\)/g)){
      if(!/^(https?:|#)/.test(href))assert.ok(existsSync(join(file,'..',href.split('#')[0])),href);
    }
    if(file.startsWith('README')){assert.ok(body.includes('docs/demo.html'));assert.ok(body.includes(version))}
  }
  assert.match(read('docs/demo.html'),/default-src 'none'/);
  for(const lang of ['en','zh'])assert.equal(readFileSync('docs/demo-'+lang+'.png').subarray(1,4).toString(),'PNG');
});
test('the audited inventory includes runtime, tests and license files, excludes historical material',()=>{
  assert.ok(existsSync('distribution/files.json'),'missing reviewed source inventory');
  const inventory=JSON.parse(read('distribution/files.json'));
  for(const f of ['local/start.mjs','tests/oss-release.test.mjs','LICENSE','scripts/release.py','scripts/vite/sites-vite-plugin.LICENSE','vendor/shadcn-tailwind-4.13.0.LICENSE.md'])assert.ok(inventory[f],f);
  for(const [file,hash] of Object.entries(inventory)){
    if(file!=='.gitignore')assert.doesNotMatch(file,/(^|\/)(\.|work\/|node_modules\/|superpowers\/)|\.(sqlite|zip|pem|tgz)$/i);
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),hash,file);
  }
});
test('release builder rejects path traversal, nested links and fake secret material',t=>{
  assert.ok(existsSync('scripts/release.py'),'no release builder');
  const dir=mkdtempSync(join(tmpdir(),'finance-oss-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  mkdirSync(join(dir,'src'));symlinkSync('src',join(dir,'alias'));
  writeFileSync(join(dir,'src','fixture.mjs'),"const token = 'ghp_"+'a'.repeat(36)+"'");
  const result=spawnSync('python3',['-B','-c',`
from scripts.release import checked
import sys
from pathlib import Path
root=Path(sys.argv[1])
for name in ['../outside','/tmp/example','.env.local','alias/fixture.mjs','src/fixture.mjs','src/user.sqlite']:
    try: checked(root,name)
    except ValueError: pass
    else: raise AssertionError(name)
`,dir],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});
