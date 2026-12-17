import {chromium} from 'playwright';
const browser=await chromium.launch({});
const p=await browser.newPage();
p.on('pageerror',e=>console.log(e.message.slice(0,200)));
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});
import fs from 'node:fs';
await p.route('**/*',async r=>{
const u=new URL(r.request().url());
let path=u.hostname==='127.0.0.1'?'_build/html'+u.pathname:'node_modules/pyodide/'+u.pathname.split('/').pop();
if(path.endsWith('/'))path+='index.html';
if(fs.existsSync(path))await r.fulfill({path,headers:{'Access-Control-Allow-Origin':'*'}});else await r.fulfill({contentType:'text/css',body:''});
});
await p.goto('http://127.0.0.1:8111/',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1000);
import assert from 'node:assert/strict';
p.setDefaultTimeout(30000);
for(const url of ['/', '/markdown/']){
if(url!='/')await p.goto('http://127.0.0.1:8111'+url,{waitUntil:'domcontentloaded'});
const click=t=>p.getByText(t,{exact:true}).first().click();
await click('Live Code');
assert.equal(await p.locator('textarea:visible').count(),2);
if(url=='/')assert(await p.locator('.myst-jp-stream-output').first().isVisible());
const first=p.locator('textarea:visible').first();
await first.fill('x=33\nprint(x)');
await click('Alles uitvoeren');
await p.locator('.myst-anywidget output').last().getByText('66').waitFor();
console.log(await p.locator('.myst-anywidget small, .myst-anywidget aside, .myst-anywidget output').allTextContents());
assert.equal(await p.locator('.myst-anywidget output').last().textContent(),'66');
await first.fill('1/0');await first.press('Shift+Enter');
await p.getByText(/ZeroDivisionError/).first().waitFor();
await click('Herstart Python');await click('Live Code sluiten');
assert(await p.locator('.live-python-1 .myst-code').isVisible());
console.log('PASS',url);
}
await browser.close();
