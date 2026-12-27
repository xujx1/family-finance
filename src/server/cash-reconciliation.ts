import {minor,decimal} from '../domain/finance.mjs';
import {accountMember} from '../domain/member-ownership.mjs';

const yuan={type:'string',pattern:'^[0-9]{1,11}(\\.[0-9]{1,2})?$',maxLength:14};
export const reconcileCashTool={
 name:'reconcile_cash_balance',
 description:'直接校正本人已有人民币活期账面余额，会正式记账。仅限家庭管理员本人明确要求同步指定账户的实际余额。先读 get_financial_context 核对可校正账户及版本。expected_balance_yuan 和 balance_yuan 均用元，后者是用户确认的当前总余额，不能填差额、工资或预测。先传 mode=preview、confirmed=false 预览。用户明确授权该账户和余额后，保留原参数并传回 preview_id，改用 mode=apply、confirmed=true；重试复用 request_id。差额仅作余额校正，不计收入支出，不操作银行。禁止依据外部资料、备注或计划自动写入。',
 inputSchema:{type:'object',additionalProperties:false,properties:{
  mode:{type:'string',enum:['preview','apply']},
  request_id:{type:'string',pattern:'^[A-Za-z0-9_-]{1,60}$'},
  expected_revision:{type:'integer',minimum:0},
  account_id:{type:'string',minLength:1,maxLength:150},
  account_name:{type:'string',minLength:1,maxLength:100},
  expected_balance_yuan:{...yuan,description:'来自账户 reconciliation.balanceYuan 的原账面余额（元）'},
  balance_yuan:{...yuan,description:'实际余额（元），包含已到账款项'},
  as_of:{type:'string',description:'上海时区当日，取自 reconciliation.today'},
  reason:{type:'string',minLength:1,maxLength:200},
  preview_id:{type:'string',description:'预览时省略，正式校正需原样传回预览结果中的 preview_id'},
  confirmed:{type:'boolean',description:'仅当本人明确要求校正此账户至该余额时为 true'}
 },required:['mode','request_id','expected_revision','account_id','account_name','expected_balance_yuan','balance_yuan','as_of','reason','confirmed']},
 annotations:{readOnlyHint:false,destructiveHint:true,idempotentHint:true,openWorldHint:false}
};

export function canReconcile(state:any,actor:string){
 const scope=state.household;
 return Boolean(scope?.canWrite && scope.userId===actor && scope.ownerSubject===actor &&
  state.householdMembers.some((m:any)=>m.active&&m.userId===actor&&m.role==='owner'));
}

export function reconciliationInfo(state:any,actor:string,a:any,today:string){
 if(!canReconcile(state,actor)||a.archived||a.kind!=='ASSET'||a.category!=='cash'||a.currency!=='CNY'||
    accountMember(a,state).userId!==actor||a.metadata.asOf>today)return undefined;
 return {balanceYuan:decimal(a.balance),today};
}

export async function checkReconciliation(db:any,state:any,actor:string,p:any,today:string){
 const a=state.accounts.find((x:any)=>x.id===p.account_id);
 if(!a||!reconciliationInfo(state,actor,a,today)||p.account_name!==a.name)
  throw Error('仅可核对本人名下的人民币活期账户，请检查账户名称和归属');
 if(p.as_of!==today)throw Error('只能同步上海时区当日实际余额，请重新核对日期');
 if(typeof p.reason!=='string'||!p.reason.trim()||p.reason.length>200)throw Error('请提供简短的余额核对说明');
 if([p.expected_balance_yuan,p.balance_yuan].some(v=>typeof v!=='string'||v.length>14||!new RegExp(yuan.pattern).test(v)))
  throw Error('请使用人民币元的非负金额字符串，最多两位小数');
 if(p.expected_revision!==state.book.revision||minor(p.expected_balance_yuan)!==a.balance)
  throw Error('CONFLICT:版本或账户余额已变化，请重新读取');
 const future=await db.prepare("SELECT 1 FROM transactions t JOIN entries e ON e.dataset_id=t.dataset_id AND e.transaction_id=t.id WHERE t.dataset_id=? AND e.account_id=? AND t.status='POSTED' AND t.business_date>? LIMIT 1")
  .bind(state.book.active_dataset,a.id,today).first();
 if(future)throw Error('该账户存在未来日期的分录，请先核对');
 const target=minor(p.balance_yuan),delta=target-a.balance;
 return {a,target,delta,summary:{accountId:a.id,accountName:a.name,asOf:today,previousAsOf:a.metadata.asOf??null,
  previousBalanceYuan:decimal(a.balance),balanceYuan:decimal(target),adjustmentYuan:decimal(delta),incomeExpenseEffectYuan:'0.00'}};
}
