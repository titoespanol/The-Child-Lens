const assert=require('node:assert/strict');
(async()=>{
 const b=await require('./qa-browser.cjs').launch();
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 for(const route of ['/map/','/directory/']){
  await p.goto((process.env.MCH_TEST_BASE_URL||'http://127.0.0.1:8765')+route,{waitUntil:'networkidle'});
  const reject=p.getByRole('button',{name:'Reject cookies',exact:true});if(await reject.isVisible())await reject.click();
  if(route==='/map/')await p.locator('.map-search-disclosure>summary').click();
  await p.locator('.filter-chip').first().click();await p.locator('#filterOptionSearch').fill('Startup');await p.locator('.filter-option').filter({hasText:'Startup'}).first().click();await Promise.all([p.locator('.filter-picker').evaluate(dialog=>new Promise(resolve=>dialog.addEventListener('close',()=>resolve(),{once:true}))),p.getByRole('button',{name:'Done',exact:true}).click()]);
  await p.waitForFunction(()=>document.activeElement?.classList.contains('filter-chip'));
  const remove=p.locator('.active-filter').first();await remove.focus();await p.keyboard.press('Enter');
  await p.waitForFunction(()=>document.querySelector('.filter-chip')===document.activeElement);
  assert.equal(await p.locator('#type').evaluate(e=>e.selectedOptions.length),0);
  if(route==='/directory/'){
   await p.getByLabel('Search organisations',{exact:true}).fill('Child Lens');
   await p.getByRole('button',{name:'Clear all',exact:true}).focus();await p.keyboard.press('Enter');
   await p.waitForFunction(()=>document.getElementById('search')===document.activeElement);
   assert.equal(await p.locator('#search').inputValue(),'');
  }
 }
 await b.close();console.log('PASS filter removal restores category focus; Clear all restores search focus');
})().catch(e=>{console.error(e);process.exit(1)});
