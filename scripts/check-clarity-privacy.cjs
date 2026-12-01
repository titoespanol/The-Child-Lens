const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const fixtureDir=process.env.MCH_CLARITY_FIXTURES||'/private/tmp/mch-clarity-source';
const live=process.env.MCH_LIVE==='1';
const marker='PRIVATE_SEARCH_EMAIL_token_789';
(async()=>{
  const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  const context=await browser.newContext({viewport:{width:Number(process.env.MCH_VIEWPORT||390),height:844},reducedMotion:'reduce'});
  await context.addInitScript(()=>{const key='mch-optional-measurement-v3-G-QLRVCZBDF1';if(localStorage.getItem(key)===null)localStorage.setItem(key,'yes');});
  await context.addCookies([{name:'_uetvid',value:marker,domain:'thechildlens.com',path:'/'}]);
  if(!live)await context.route('https://thechildlens.com/**',async route=>{
    const url=new URL(route.request().url());let file=path.join(process.cwd(),decodeURIComponent(url.pathname));
    try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');const types={'.js':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.woff2':'font/woff2'};await route.fulfill({body:fs.readFileSync(file),contentType:types[path.extname(file)]||'application/octet-stream'});}catch{await route.fulfill({status:404,body:''});}
  });
  const payloads=[];const bypasses=[];
  await context.route(/google-analytics\.com|googletagmanager\.com|bing\.com/,route=>route.abort());
  await context.route(/clarity\.ms/,async route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.pathname==='/tag/zmg56ajjde')return route.fulfill({body:fs.readFileSync(path.join(fixtureDir,'tag.js')),contentType:'application/javascript'});
    if(url.hostname==='scripts.clarity.ms')return route.fulfill({body:fs.readFileSync(path.join(fixtureDir,'sdk.js')),contentType:'application/javascript'});
    if(url.pathname==='/collect'){
      const raw=req.postData();const data=JSON.parse(raw);payloads.push({raw,data,headers:req.headers()});
      assert.equal(req.method(),'POST');assert.equal(req.headers().referer,undefined);assert.equal(req.headers().cookie,undefined);
      assert(!raw.includes(marker),'Private value must never reach the upload request');
      return route.fulfill({status:200,body:'',headers:{'Access-Control-Allow-Origin':'*'}});
    }
    bypasses.push(req.url());return route.abort();
  });
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of ['/map/','/directory/']){
    const before=payloads.length;
    await page.goto('https://thechildlens.com'+route+'?q='+marker+'&unknown='+marker+'#'+marker,{referer:'https://thechildlens.com/map/?q='+marker});
    await page.waitForFunction(()=>window.clarity?.v);
    await page.waitForFunction(()=>document.querySelector('.nav-more'));
    if(route==='/map/')await page.locator('.map-search-disclosure>summary').click();
    await page.locator('#search').fill(marker+'_changed');
    await page.locator('#search').dispatchEvent('change');
    await page.waitForFunction(()=>location.search.includes('q='));
    await page.evaluate(marker=>{const link=document.createElement('a');link.href='/map/?q='+marker;link.textContent=marker;link.setAttribute('aria-label',marker);document.body.append(link);},marker);
    await page.waitForTimeout(1700);
    await page.evaluate(()=>window.clarity('stop'));
    await page.waitForTimeout(500);
    assert(payloads.length>before,'The real SDK should produce a sanitised payload on '+route);
    const raw=payloads.slice(before).map(x=>x.raw).join('');
    assert(raw.includes('thechildlens.com'+route.replace(/\/$/,'')),'Public page identity is retained');
    assert(!raw.includes(marker));
    assert.equal(await page.locator('#search').inputValue(),marker+'_changed');
    assert((await page.url()).includes(marker),'The original shareable app URL must be preserved');
  }
  // Programmatic account opening stops before rendering account data, including buffered SDK uploads.
  await page.goto('https://thechildlens.com/map/');await page.waitForFunction(()=>window.clarity?.v);
  await page.waitForTimeout(1200);
  await page.evaluate(marker=>{
    document.dispatchEvent(new Event('mch:private-view'));
    const modal=document.getElementById('authModal');modal.innerHTML='<a href="mailto:'+marker+'@example.com">'+marker+'</a><input value="'+marker+'">';modal.showModal();
  },marker);
  await page.waitForTimeout(300);const frozen=payloads.length;
  await page.evaluate(()=>{history.replaceState(null,'','?q=public');window.MCHClarityPrivacy.event('map_filter');});
  await page.waitForTimeout(2000);assert.equal(payloads.length,frozen,'No account or buffered payload leaves the browser');
  for(const route of ['/map/?account=1','/map/?saved=1','/map/?code='+marker,'/map/#access_token='+marker,'/directory/?saved=1','/map/team.html?org=the-child-lens']){
    const before=payloads.length;await page.goto('https://thechildlens.com'+route);await page.waitForTimeout(300);
    assert.equal(await page.locator('script[src*="clarity.ms/tag/"]').count(),0,route);
    assert.equal(payloads.length,before);
  }
  await page.goto('https://thechildlens.com/directory/');await page.waitForFunction(()=>window.clarity?.v);
  await page.locator('.saved-toggle').click();await page.waitForTimeout(300);const savedCount=payloads.length;
  await page.waitForTimeout(1500);assert.equal(payloads.length,savedCount,'Saved-list views do not upload recordings');
  await page.goto('https://thechildlens.com/map/cookies.html');await page.getByRole('button',{name:'Reject cookies',exact:true}).click();
  await page.goto('https://thechildlens.com/directory/');await page.waitForTimeout(300);assert.equal(await page.locator('script[src*="clarity.ms/tag/"]').count(),0);
  assert.deepEqual(bypasses,[]);assert.deepEqual(errors,[]);
  await browser.close();console.log('PASS: actual Clarity SDK records map/directory with private query values and fragments removed from every outgoing JSON payload; app search and shareable URLs remain intact; no referrer/cookie headers, private-view/auth/Saved uploads, or post-rejection loader. No QA payload reached Microsoft.');
})().catch(error=>{console.error(error);process.exit(1)});
