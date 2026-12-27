import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';

test('migration checks rely only on a distributed empty settings reference',()=>{
  const inventory=JSON.parse(readFileSync('distribution/files.json','utf8'));
  const file='examples/runtime-config.json';
  assert.ok(inventory[file] && existsSync(file),'missing public configuration reference');
  assert.ok(!Object.keys(inventory).some(name=>name.split('/').some(p=>p.startsWith('.env'))));
  assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),{
    FAMILY_BOOTSTRAP_OWNER_EMAIL:'',OWNER_SUBJECT_ID:'',ATTACHMENT_KEY:''
  });
  const testSource=readFileSync('tests/chatgpt-migration.test.mjs','utf8');
  assert.ok(testSource.includes(file));
  assert.doesNotMatch(testSource,/\.env\.example/);
});

test('packer rejects a populated public configuration reference even if selected',t=>{
  const root=mkdtempSync(join(tmpdir(),'finance-settings-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(root,'examples'));
  writeFileSync(join(root,'examples/runtime-config.json'),JSON.stringify({
    FAMILY_BOOTSTRAP_OWNER_EMAIL:'',OWNER_SUBJECT_ID:'synthetic-owner',ATTACHMENT_KEY:''
  }));
  const res=spawnSync('python3',['-B','-c',`
from scripts.release import checked
from pathlib import Path
import sys
try: checked(Path(sys.argv[1]),'examples/runtime-config.json')
except ValueError as exc: assert 'empty' in str(exc)
else: raise AssertionError('filled configuration accepted')
`,root],{encoding:'utf8'});
  assert.equal(res.status,0,res.stderr);
});
