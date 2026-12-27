import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {createInterface} from 'node:readline';

async function preview(t, family) {
  const probe=createServer();
  probe.listen(0,'127.0.0.1');
  await once(probe,'listening');
  const {port}=probe.address();
  await new Promise(resolve=>probe.close(resolve));
  const database='qa-'+randomUUID()+'.sqlite';
  const child=spawn(process.execPath,['local/server.mjs'],{env:{...process.env,
    LOCAL_FAMILY_QA:family?'1':'0', LOCAL_API_PORT:String(port),
    LOCAL_QA_DATABASE:database,LOCAL_QA_OFFLINE_FX:'1'},stdio:['ignore','pipe','inherit']});
  t.after(async()=>{
    if(child.exitCode===null && child.signalCode===null){
      const stopped=once(child,'exit');child.kill();await stopped;
    }
    for(const suffix of ['','-wal','-shm'])rmSync('.sites-runtime/local-qa/'+database+suffix,{force:true});
  });
  const lines=createInterface({input:child.stdout});
  for await (const line of lines){
    if(line.includes('Local simulated API ready:'))return (path,options)=>fetch('http://127.0.0.1:'+port+'/api/'+path,options);
  }
  assert.fail('Local preview exited before listening');
}

test('local account menu and initialization use the same fixed simulated owner',async t=>{
  const api=await preview(t,false);
  const res=await api('family',{headers:{'x-local-qa-user':'local-simulated-outsider'}});
  assert.equal(res.status,200);
  assert.ok((await res.json()).family);
  assert.equal((await api('initialization')).status,405);
  const body={key:'first',reviewed:true,snapshotDate:'2026-01-01',source:'Sample',
    accounts:[{name:'Sample cash',category:'cash',currency:'USD',amount:'24.50'}]};
  const post=()=>api('initialization',{method:'POST',body:JSON.stringify(body)});
  assert.equal((await post()).status,200);
  assert.equal((await post()).status,200);
  const data=await (await api('finance')).json();
  assert.deepEqual(data.accounts.filter(a=>a.name==='Sample cash').map(a=>a.balance),[2450]);
});
test('family QA dispatches offline exchange rates and preserves outsider isolation',async t=>{
  const api=await preview(t,true);
  const fx=await api('fx');
  assert.equal(fx.status,200);
  assert.equal((await fx.json()).status,'unavailable');
  assert.equal((await api('finance',{headers:{'x-local-qa-user':'local-simulated-outsider'}})).status,403);
});
