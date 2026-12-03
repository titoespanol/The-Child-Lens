const assert=require('node:assert/strict');
(async()=>{
 const browser=await require('./qa-browser.cjs').launch();
 const base=process.env.MCH_TEST_BASE_URL||'http://127.0.0.1:8765';
 for(const width of [320,390,430])for(const reducedMotion of ['reduce','no-preference'])for(let run=0;run<3;run++){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion});
  await context.route(/google-analytics\.com|googletagmanager\.com|clarity\.ms/,r=>r.abort());
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  const menu=page.locator('header.fixed.top-0 .tcl-root-more');
  await menu.locator('summary').click();await menu.getByRole('link',{name:'Privacy',exact:true}).waitFor();
  await page.keyboard.press('Escape');assert.equal(await menu.evaluate(e=>e.open),false);
  await menu.locator('summary').click();await page.locator('#hero-section h1').first().waitFor();
  assert.equal(await menu.evaluate(e=>e.open),true);
  assert.equal(await page.locator('.tcl-root-more:visible').count(),1);
  assert.deepEqual(errors,[],`${width} ${reducedMotion} run ${run}`);
  await context.close();
 }
 await browser.close();console.log('PASS: 18 fresh homepage loads at 320/390/430, both motion settings; no React/page errors, one visible menu, opening/reopening and Escape.');
})().catch(e=>{console.error(e);process.exit(1)});
