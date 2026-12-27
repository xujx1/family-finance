import test from 'node:test';
import assert from 'node:assert/strict';
import {openTestDatabase} from './helpers/d1.mjs';
import {familyContext,familyCommand} from '../src/server/family-service.ts';
import {scopeDb} from '../src/server/ledger-scope.ts';
import {executeCommand,snapshot,localDate} from '../src/server/finance-store.ts';
import {createMcpHandler} from '../src/server/mcp-http.ts';

async function fixture(t){
 const x=openTestDatabase();t.after(()=>x.sqlite.close());
 const owner={userId:'test-owner'},member={userId:'test-member'},config={ownerSubject:owner.userId};
 const initial=await familyContext(x.db,owner,config);
 const invite=await familyCommand(x.db,owner,{action:'invite',revision:initial.revision},config);
 await familyCommand(x.db,member,{action:'accept',token:invite.token},config);
 const db=scopeDb(x.db,await familyContext(x.db,owner,config)),read=()=>snapshot(db);
 const send=async(action,body)=>executeCommand(db,{key:crypto.randomUUID(),revision:(await read()).book.revision,action,body},owner.userId);
 const bank=await send('account.save',{category:'cash',name:'Test bank',amount:'500.12',asOf:'2020-01-01',note:'original'});
 async function rpc(name,args={},user=owner){
  const scope=await familyContext(x.db,user,config);
  const handler=createMcpHandler({getIdentity:async()=>({id:user.userId,canWrite:scope.canWrite}),getDb:()=>scopeDb(x.db,scope)});
  const response=await handler(new Request('https://example.test/mcp',{method:'POST',body:JSON.stringify({
   jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}
  })}));
  return (await response.json()).result;
 }
 const args={mode:'apply',confirmed:true,request_id:crypto.randomUUID(),expected_revision:(await read()).book.revision,
  account_id:bank.id,account_name:'Test bank',expected_balance_yuan:'500.12',balance_yuan:'811.59',reason:'Statement',as_of:localDate()};
 const call=(patch={},user=owner)=>rpc('reconcile_cash_balance',{...args,...patch},user);
 const reconcile=async(patch={},user=owner)=>{
  const preview=await call({...patch,mode:'preview',confirmed:false},user);
  if(preview.isError)return preview;
  return call({preview_id:preview.structuredContent.preview_id,...patch},user);
 };
 return {read,rpc,send,args,call,reconcile,owner,member,account:async()=>(await read()).accounts.find(a=>a.id===bank.id)};
}

test('preview is read-only; exact target, idempotent journal, historical payroll not added twice',async t=>{
 const {read,rpc,send,args,call,reconcile,account}=await fixture(t);
 const before=await read();
 assert.equal((await rpc('get_connection_status')).structuredContent.permissions.canReconcileOwnCash,true);
 const context=(await rpc('get_financial_context')).structuredContent;
 assert.equal(context.accounts.find(a=>a.id===args.account_id).reconciliation.balanceYuan,'500.12');
 const preview=await reconcile({mode:'preview',confirmed:false});
 assert.equal(preview.structuredContent.adjustmentYuan,'311.47');
 assert.deepEqual(await read(),before);
 const approval={preview_id:preview.structuredContent.preview_id};
 assert.equal((await call()).isError,true);
 assert.equal((await call({...approval,balance_yuan:'900'})).isError,true);
 const applied=await call(approval);
 assert.equal(applied.structuredContent.status,'APPLIED');
 assert.deepEqual(await call(approval),applied);
 assert.equal((await reconcile({balance_yuan:'55'})).isError,true);
 const s=await read(),a=await account();
 assert.equal(a.balance,81159);
 assert.equal(a.metadata.asOf,localDate());
 assert.equal(a.metadata.note,'original');
 assert.equal(s.book.revision,before.book.revision+1);
 assert.equal(s.transactions.length,before.transactions.length+1);
 const tx=s.transactions[0];
 assert.equal(tx.kind,'ADJUSTMENT');
 assert.equal(tx.metadata.previousBalanceMinor,50012);
 assert.equal(tx.metadata.balanceMinor,81159);
 assert.equal(tx.entries.find(e=>e.account_id==='equity:CNY').amount,-31147);
 assert.equal(tx.entries.find(e=>e.account_id===a.id).amount,31147);
 assert.equal(s.audit[0].action,'cash.reconcile');
 const payload={accountId:a.id,cashMemberId:a.metadata.ownerMemberId,date:localDate(),amount:'330.00',note:'Payroll',type:'income',balanceIncluded:true,snapshotDate:localDate()};
 const draft=await send('mcp.draft.submit',{kind:'cashflow',payload});
 const accept=p=>send('mcp.draft.accept',{draftId:draft.id,actualConfirmed:true,confirmed:true,reviewedPayload:p});
 await assert.rejects(accept({...payload,balanceIncluded:false,snapshotDate:undefined}),/快照覆盖/);
 await accept(payload);
 assert.equal((await account()).balance,81159);
});

test('reject stale values, unconfirmed requests, unrelated fields, invalid dates and amounts',async t=>{
 const {read,reconcile,args}=await fixture(t);
 const before=await read();
 for(const patch of [{confirmed:false},{mode:'other'},{expected_revision:0},{expected_balance_yuan:'500.11'},
  {account_name:'different'},{as_of:'2020-01-01'},{as_of:'2999-01-01'},{balance_yuan:'-1'},{balance_yuan:50},
  {balance_yuan:'1.123'},{balance_yuan:'9e3'},{balance_yuan:'99999999999'},{reason:' '},{account_id:'unknown'},
  {ownerMemberId:'family'},{request_id:''},{account_id:args.account_id,action:'account.save'}]){
  const r=await reconcile(patch);assert.equal(r.isError,true,JSON.stringify(patch));
 }
 assert.deepEqual(await read(),before);
});

test('member, other owners, shared, archived, non-cash and USD accounts are excluded',async t=>{
 const {send,read,reconcile,member,rpc}=await fixture(t);
 assert.equal((await rpc('get_connection_status',{},member)).structuredContent.permissions.canReconcileOwnCash,false);
 assert.equal((await reconcile({},member)).isError,true);
 for(const attrs of [{ownerMemberId:'user:'+member.userId},{ownerMemberId:'family'},{category:'fund'},{currency:'USD'},{archive:true}]){
  const {id}=await send('account.save',{category:'cash',amount:'0',name:'Other',...attrs});
  if(attrs.archive)await send('account.archive',{id});
  const before=await read();
  const r=await reconcile({account_id:id,account_name:'Other',expected_revision:before.book.revision,expected_balance_yuan:'0'});
  assert.equal(r.isError,true);assert.deepEqual(await read(),before);
 }
});

test('unchanged balance refreshes snapshot without zero entries, downward adjustment can reach zero',async t=>{
 const {reconcile,account,read}=await fixture(t);
 const start=await read();
 const same=await reconcile({balance_yuan:'500.12'});
 assert.equal(same.structuredContent.adjustmentYuan,'0.00');
 assert.equal((await account()).metadata.asOf,localDate());
 assert.equal((await read()).transactions.length,start.transactions.length);
 const zero=await reconcile({request_id:'zero',balance_yuan:'0',expected_revision:same.structuredContent.revision});
 assert.equal(zero.structuredContent.adjustmentYuan,'-500.12');
 assert.equal((await account()).balance,0);
 assert.equal((await read()).transactions[0].kind,'ADJUSTMENT');
});

test('an intervening posting prevents a previously previewed correction',async t=>{
 const {call,send,args,read}=await fixture(t);
 const preview=await call({mode:'preview',confirmed:false});
 await send('transaction.record',{accountId:args.account_id,amount:'1.00',type:'income',date:localDate(),confirmed:true,note:'Test'});
 const after=await read();
 const result=await call({preview_id:preview.structuredContent.preview_id});
 assert.equal(result.isError,true);
 assert.match(result.content[0].text,/CONFLICT/);
 assert.deepEqual(await read(),after);
});
