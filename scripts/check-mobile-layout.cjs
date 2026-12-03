const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base=process.env.MCH_TEST_BASE_URL||'http://127.0.0.1:8765';
const output=process.env.MCH_OUTPUT||require('node:os').tmpdir();
(async()=>{
const browser=await require('./qa-browser.cjs').launch();
const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
let cookieChoiceMade=false;
async function dismissCookies(){if(cookieChoiceMade||!['thechildlens.com','www.thechildlens.com'].includes(new URL(base).hostname))return;await page.getByRole('button',{name:'Reject cookies',exact:true}).click();cookieChoiceMade=true;}
async function overflow(){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
async function footerCoverage(){const coverage=await page.evaluate(()=>{const links=[...document.querySelectorAll('footer[data-moved-to-more] a[href]')].map(e=>e.href);const menu=[...document.querySelectorAll('.nav-more-actions a[href]')].map(e=>e.href);return {total:links.length,missing:links.filter(href=>!menu.includes(href)),visibleFooters:[...document.querySelectorAll('footer[data-moved-to-more]')].filter(e=>e.getBoundingClientRect().height>0).length}});assert.ok(coverage.total>0);assert.deepEqual(coverage.missing,[]);assert.equal(coverage.visibleFooters,0);}
for(const width of [320,390,430]){
 await page.setViewportSize({width,height:844});
 await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.locator('.tcl-root-more').waitFor().catch(async error=>{console.error('Homepage menu diagnostic',await page.evaluate(()=>({width:innerWidth,body:document.body.className,ancestors:(()=>{const out=[];for(let e=document.querySelector('.tcl-root-more');e;e=e.parentElement)out.push({tag:e.tagName,class:e.className,display:getComputedStyle(e).display,visibility:getComputedStyle(e).visibility,bounds:e.getBoundingClientRect().toJSON()});return out})(),styles:[...document.styleSheets].map(s=>s.href)})));throw error});await page.locator('.tcl-mobile-hero-actions').waitFor();await page.evaluate(()=>document.fonts.ready);await overflow();
 const hero=page.locator('.tcl-mobile-hero-actions');assert.equal(await hero.getByRole('link',{name:'Explore the map',exact:true}).getAttribute('href'),'/map/');
 await page.locator('.tcl-root-more>summary').click();await page.locator('.tcl-root-more-links').getByRole('link',{name:'Privacy',exact:true}).waitFor();await page.keyboard.press('Escape');assert.equal(await page.locator('.tcl-root-more').evaluate(e=>e.open),false);
 assert.equal(await page.locator('header .tcl-root-updates').isVisible(),false);
 if(width===390)await page.waitForFunction(()=>![...document.querySelectorAll('button')].some(button=>button.textContent.trim()==='Skip'&&button.getClientRects().length));
 if(width===390)await page.screenshot({path:path.join(output,'mobile-home-final.png'),animations:'disabled'});
 for(const route of ['/map/','/directory/']){
  await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.locator('.nav-more>summary').waitFor();await dismissCookies();await page.locator('.filter-chip').first().waitFor({state:'attached'});
  await page.waitForFunction(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tcl-global-header-height'))<75);
  await overflow();await footerCoverage();
  const headers=await page.evaluate(()=>({global:document.querySelector('.tcl-global-header').getBoundingClientRect().bottom,app:document.querySelector('.ecosystem-header').getBoundingClientRect().toJSON()}));
  assert.ok(headers.app.bottom<=130);assert.ok(Math.abs(headers.app.top-headers.global)<2);
  await page.locator('.nav-more>summary').click();const menuBox=await page.locator('.nav-more-actions').boundingBox();assert.ok(menuBox.x>=0&&menuBox.x+menuBox.width<=width+1);assert.ok(menuBox.y+menuBox.height<=844);await page.keyboard.press('Escape');
  if(route==='/map/'){
   await page.locator('.map-search-disclosure>summary').click();const sheet=page.locator('.map-search-disclosure .discovery-filters');await sheet.waitFor();const bounds=await sheet.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1);assert.ok(bounds.y>=headers.app.bottom);assert.ok(Math.abs(bounds.y+bounds.height-844)<2);
   if(width===390)await page.waitForFunction(()=>![...document.querySelectorAll('button')].some(button=>button.textContent.trim()==='Skip'&&button.getClientRects().length));
 if(width===390)await page.screenshot({path:path.join(output,'mobile-map-search-final.png'),animations:'disabled'});
  }
  const chips=page.locator('.filter-chip');assert.equal(await chips.count(),5);
  for(const chip of await chips.all()){const box=await chip.boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1);assert.ok(box.height>=44);}
  await chips.first().click();await page.locator('#filterOptionSearch').fill('Startup');const option=page.locator('.filter-option').filter({hasText:'Startup'}).first();await option.waitFor();await option.click();assert.equal(await option.getAttribute('aria-pressed'),'true');
  await page.locator('.filter-picker-header').getByRole('button',{name:'Done',exact:true}).click();await page.waitForFunction(()=>[...document.getElementById('type').selectedOptions].some(o=>o.value));
  assert.ok((await chips.first().getAttribute('aria-label')).includes('1 selected'));
  await page.locator('.active-filter').first().click();await page.waitForFunction(()=>[...document.getElementById('type').selectedOptions].filter(o=>o.value).length===0);
  await page.getByLabel('Search organisations',{exact:true}).fill('Child Lens');await page.waitForFunction(()=>new URL(location.href).searchParams.get('q')?.includes('Child Lens'));
  if(route==='/map/'){await page.getByRole('button',{name:'Close search and filters',exact:true}).click();await page.locator('.map-search-disclosure>summary').click();assert.equal(await page.getByLabel('Search organisations',{exact:true}).inputValue(),'Child Lens');await page.keyboard.press('Escape');assert.equal(await page.locator('.map-search-disclosure').evaluate(e=>e.open),false);}
  if(width===390&&route==='/directory/')await page.screenshot({path:path.join(output,'mobile-directory-final.png'),animations:'disabled'});
  await overflow();
 }
}
await page.setViewportSize({width:390,height:844});for(const route of ['/map/team.html?org=the-child-lens','/map/organisations/the-child-lens/']){await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.locator('.nav-more>summary').waitFor();await footerCoverage();await overflow();}
await page.setViewportSize({width:1440,height:900});await page.goto(base+'/map/',{waitUntil:'domcontentloaded'});await page.locator('.nav-more>summary').waitFor();assert.equal(await page.locator('.tcl-site-links').isVisible(),true);await footerCoverage();
await page.setViewportSize({width:390,height:844});await page.getByRole('switch',{name:'Child Lens playful view',exact:true}).click();await page.locator('.map-search-disclosure>summary').click();await overflow();assert.equal(await page.locator('.map-search-disclosure .discovery-filters').isVisible(),true);
await browser.close();console.log('PASS: mobile homepage, compact app headers, complete More/footer coverage, five visible filter categories, selection/clearing/search persistence, sheets and desktop navigation at widths 320/390/430. Team/company links and Child Lens checked.');
})().catch(e=>{console.error(e);process.exit(1)});
