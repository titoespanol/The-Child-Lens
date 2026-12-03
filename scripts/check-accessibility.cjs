const assert=require('node:assert/strict');
const base=process.env.MCH_TEST_BASE_URL||'http://127.0.0.1:8765';
(async()=>{
 const browser=await require('./qa-browser.cjs').launch();
 const context=await browser.newContext({reducedMotion:'reduce'});
 await context.route(/google-analytics\.com|googletagmanager\.com|clarity\.ms/,route=>route.abort());
 const page=await context.newPage();
 async function audit(label){
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const violations=await page.evaluate(async()=>{await document.fonts.ready;return(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({rule:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,problem:n.failureSummary}))}));});
  assert.deepEqual(violations,[],label+' accessibility violations: '+JSON.stringify(violations));
 }
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:900});
  for(const path of ['/','/about/','/map/','/directory/','/map/organisations/the-child-lens/','/map/cookies.html']){
   await page.goto(base+path,{waitUntil:'networkidle'});
   await audit(width+' '+path);
   if(path==='/'){
    const trigger=page.getByRole('button',{name:"Read Pilar Puig's biography",exact:true});
    await trigger.focus();await page.keyboard.press('Enter');
    const dialog=page.getByRole('dialog');await dialog.waitFor();await audit('Biography dialog');
    await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
    assert.equal(await trigger.evaluate(e=>document.activeElement===e),true,'Biography restores keyboard focus');
   }
   if(['/map/','/directory/'].includes(path)){
    await page.getByRole('switch',{name:'Child Lens playful view',exact:true}).click();
    await audit(width+' Child Lens '+path);
   }
  }
 }
 await browser.close();console.log('PASS: WCAG 2.1 AA automated checks on six public pages at phone/desktop widths, both discovery lenses and keyboard biography open/close/focus. Analytics requests blocked.');
})().catch(error=>{console.error(error);process.exit(1)});
