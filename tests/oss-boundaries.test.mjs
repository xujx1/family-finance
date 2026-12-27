import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,symlinkSync,mkdirSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {openTestDatabase} from './helpers/d1.mjs';
import {executeCommand,snapshot} from '../src/server/finance-store.ts';

test('an older included receipt never shortens the current cash coverage window',async t=>{
  const {db,sqlite}=openTestDatabase();
  t.after(()=>sqlite.close());
  const send=async(action,body)=>executeCommand(db,{action,body,key:crypto.randomUUID(),
    revision:(await snapshot(db)).book.revision},'fixture');
  const account=await send('account.save',{name:'Fictional cash',category:'cash',currency:'CNY',
    asOf:'2025-04-30',amount:'800.00'});
  const rows=['2025-04-01','2025-04-21'].map((date,i)=>({date,amountMinor:1200+i,
    currency:'CNY',kind:'expense',name:'Sample expense'}));
  const batch=await send('import.record',{payload:{rows},imageHash:'sample'});
  const base={id:batch.id,accountId:account.id,confirmed:true};
  await send('import.confirm',{...base,index:0,mode:'already_in_balance',snapshotDate:'2025-04-10'});
  const state=await snapshot(db),cash=state.accounts.find(a=>a.id===account.id);
  assert.equal(cash.metadata.asOf,'2025-04-30');
  assert.equal(cash.balance,80000);
  await assert.rejects(send('import.confirm',{...base,index:1,mode:'apply_balance'}),/快照覆盖/);
  assert.deepEqual(await snapshot(db),state);
});

test('a symlink below an allowed directory cannot serve clean source',t=>{
  const temp=mkdtempSync(join(tmpdir(),'finance-links-'));
  t.after(()=>rmSync(temp,{force:true,recursive:true}));
  mkdirSync(join(temp,'src','safe'),{recursive:true});
  writeFileSync(join(temp,'src','safe','clean.mjs'),'export default true;');
  symlinkSync('safe',join(temp,'src','alias'));
  const {status,stderr}=spawnSync('python3',['-B','-c',`
from scripts.release import checked
from pathlib import Path
import sys
root=Path(sys.argv[1])
assert checked(root,'src/safe/clean.mjs') == b'export default true;'
try: checked(root,'src/alias/clean.mjs')
except ValueError as exc: assert 'Link in path' in str(exc)
else: raise AssertionError('accepted a linked parent')
`,temp],{encoding:'utf8'});
  assert.equal(status,0,stderr);
});

for(const action of ['plan.pay','plan.prepay','cash.transfer','loan.pay','transaction.add']){
  test(action+' refuses covered dates without side effects and allows later dates',async t=>{
    const {db,sqlite}=openTestDatabase();
    t.after(()=>sqlite.close());
    const send=async(action,body)=>executeCommand(db,{action,body,key:crypto.randomUUID(),
      revision:(await snapshot(db)).book.revision},'fixture');
    const open=(name,category,asOf)=>send('account.save',{name,category,currency:'CNY',amount:'800.00',asOf});
    const a=await open('Test wallet','cash','2025-04-20');
    const b=await open('Second wallet','cash','2025-05-01');
    const loan=await open('Test loan','loan','2025-05-01');
    const plan=await send('plan.save',{name:'Grocery run',date:'2025-04-10',budget:'40',approve:true});
    const body={accountId:a.id,planId:plan.id,loanId:loan.id,principal:'10',interest:'2',
      fromId:a.id,toId:b.id,amount:'12',type:'expense',note:'Test payment'};
    const before=await snapshot(db);
    for(const date of ['2025-04-12','2025-04-20',...(['cash.transfer','loan.pay'].includes(action)?['2025-05-01']:[])]){
      await assert.rejects(send(action,{...body,planId:action==='loan.pay'?undefined:plan.id,date}),/快照覆盖/);
      assert.deepEqual(await snapshot(db),before);
    }
    await send(action,{...body,planId:action==='loan.pay'?undefined:plan.id,date:'2025-05-02'});
    assert.equal((await snapshot(db)).accounts.find(x=>x.id===a.id).balance,78800);
  });
}
