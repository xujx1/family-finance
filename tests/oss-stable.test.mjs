import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..', import.meta.url));
const read=path=>readFileSync(new URL('../'+path, import.meta.url),'utf8');
const version='2.0.0';
test('stable source, lock and bilingual release metadata agree',()=>{
  for(const file of ['package.json','package-lock.json']){
    const pkg=JSON.parse(read(file));
    assert.equal(pkg.version,version);
    if(pkg.packages)assert.equal(pkg.packages[''].version,version);
  }
  for(const file of ['README.md','README.zh-CN.md','CHANGELOG.md','distribution/github.md']){
    const text=read(file);
    assert.ok(text.includes(version),file);
    assert.doesNotMatch(text,/2\.0\.0-rc\.\d/);
  }
});
test('release links match the official versioned offline asset',()=>{
  for(const file of ['README.md','README.zh-CN.md']){
    assert.ok(read(file).includes('https://github.com/xujx1/family-finance/releases/download/v2.0.0/Family-Finance-2.0.0-demo.html'));
  }
});
test('review includes one root ignore file to protect local working data',()=>{
  assert.ok(existsSync(new URL('../.gitignore',import.meta.url)));
  const list=JSON.parse(read('distribution/files.json'));
  assert.deepEqual(Object.keys(list).filter(p=>p.startsWith('.')),['.gitignore']);
  for(const rule of ['node_modules/','.env*','.sites-runtime/','*.sqlite*','*.pem','*.log','candidates/'])assert.ok(read('.gitignore').split('\n').includes(rule));
});
test('the audited release builder accepts a stable version without allowing hidden state',()=>{
  const result=spawnSync('python3',['-B','-c',`
from scripts.release import build,ROOT
files=build(ROOT)
assert 'Family-Finance-2.0.0-source.zip' in files
assert 'Family-Finance-2.0.0-demo.html' in files
`],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});
