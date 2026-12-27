// Use an independently installed Playwright Core and Chrome, never a personal profile.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {setTimeout as wait} from 'node:timers/promises';
import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import {rmSync} from 'node:fs';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
const base='http://127.0.0.1:5537';
const db='qa-'+randomUUID()+'.sqlite';
let server;

async function demo(width){
  const p=await browser.newPage({offline:true,viewport:{width,height:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
  await p.goto(new URL('../docs/demo.html',import.meta.url).href);
  const key=k=>p.keyboard.press(k),txt=s=>p.locator(s).innerText();
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await fits();
  assert.equal(await txt('strong'),'••••');
  if(width===1360 && process.argv.includes('--screens'))await p.screenshot({path:'docs/demo-en.png'});
  await key('Tab');await key('Enter');
  assert.equal(await txt('h1'),'从预算到实付');
  await key('Tab');await key('Enter');assert.equal(await txt('strong'),'$120.00');
  await key('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'amount');
  for(const v of ['','0','-1','12.345','120.01','abc']){
    await p.fill('#amount',v);await key('Enter');assert.match(await txt('#msg'),/请输入/);await fits();
  }
  await p.fill('#amount','36.50');await p.click('#lang');
  assert.equal(await p.inputValue('#amount'),'36.50');
  await p.focus('#amount');await key('Enter');
  await key('Enter'); // a repeated key must not trigger Undo
  assert.equal(await txt('strong'),'$83.50');assert.equal(await txt('.foot span'),'1');await fits();
  if(width===1360 && process.argv.includes('--screens')){
    await p.click('#lang');await p.screenshot({path:'docs/demo-zh.png'});await p.click('#lang');
  }
  await p.click('#mask');assert.equal(await txt('.done'),'Groceries · ••••');
  await p.click('#undo');assert.equal(await txt('.foot span'),'0');
  await p.click('#clear');await fits();await key('Enter');assert.equal(await txt('strong'),'••••');
  await p.click('#mask');await p.fill('#amount','120');await key('Enter');
  assert.equal(await txt('strong'),'$0.00');await p.reload();
  assert.equal(await txt('.foot span'),'0');assert.equal(await txt('strong'),'••••');
  assert.deepEqual(errors,[]);await p.close();
  console.log('PASS offline demo',width,'keyboard, language, invalid input, post, mask, undo, reset');
}

async function app(width){
  const p=await browser.newPage({locale:'zh-CN',viewport:{width,height:900}});
  p.setDefaultTimeout(15000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  await p.goto(base);
  const lang=p.locator('.language-switch select:visible').first();
  await lang.waitFor();
  assert.equal(await lang.inputValue(),'en-US');
  await p.getByRole('button',{name:'Show amounts',exact:true}).first().click();
  await p.getByRole('button',{name:'Hide amounts',exact:true}).first().click();
  await lang.selectOption('zh-CN');
  await p.getByRole('button',{name:'显示金额',exact:true}).first().waitFor();
  await p.reload();
  await p.locator('html[lang="zh-CN"]').waitFor({state:'attached'});
  assert.equal(await lang.inputValue(),'zh-CN');
  await p.getByRole('button',{name:'显示金额',exact:true}).first().waitFor();
  assert.deepEqual(errors,[]);await p.close();
  console.log('PASS local app',width,'English, privacy, Chinese preference on reload');
}

try {
  for(const width of [1360,360])await demo(width);
  server=spawn(process.execPath,['local/start.mjs'],{stdio:'inherit',env:{...process.env,
    LOCAL_QA_DATABASE:db,LOCAL_QA_OFFLINE_FX:'1',LOCAL_UI_PORT:'5537',LOCAL_API_PORT:'5538'}});
  for(let attempt=0;;attempt++){
    if(server.exitCode!==null || attempt>=120)throw Error('Local preview failed to start');
    if(await fetch(base).then(r=>r.ok).catch(()=>false) && await fetch(base+'/api/finance').then(r=>r.ok).catch(()=>false))break;
    await wait(250);
  }
  for(const width of [1360,360])await app(width);
} finally {
  if(server && server.exitCode===null){const exited=once(server,'exit');server.kill('SIGTERM');await exited}
  await browser.close();
  for(const suffix of ['','-shm','-wal'])rmSync(resolve('.sites-runtime/local-qa',db+suffix),{force:true});
}
