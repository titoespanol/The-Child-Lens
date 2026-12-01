const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {mkdirSync,existsSync}=require('node:fs');
const baseUrl=process.env.MCH_TEST_BASE_URL || 'http://127.0.0.1:8765';
const output=process.env.MCH_OUTPUT || path.join(require('node:os').tmpdir(),'mch-onboarding-review');
mkdirSync(output,{recursive:true});
(async()=>{
const browser=await chromium.launch({...(process.env.CHROME_EXECUTABLE ? {executablePath:process.env.CHROME_EXECUTABLE} : existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? {executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'} : {}),headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
let errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route(`${baseUrl}/map/`,route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/map/styles.css"><link rel="stylesheet" href="/map/brand-system.css"><link rel="stylesheet" href="/map/account-panel.css"></head><body><main><h1>Mapping Children’s Health</h1><p>Explore organisations working in children’s health.</p></main><button id="authBtn">My account</button><dialog id="authModal" class="tcl-modal" aria-labelledby="authTitle"></dialog><script src="/map/age-gate.js"></script><script src="/map/account-extras.js"></script><script src="/map/profiles.js"></script></body></html>`}));
await page.addInitScript(()=>{
 window.MCH_PROFILES={enabled:true,termsUrl:'/map/terms.html',privacyUrl:'/map/privacy.html'};
 const state=window.qa={user:null,age:false,choices:null,calls:[],failEmail:false,failAge:false,failPrefs:false,saved:[],failSaved:false,profile:null,affiliations:[],failTitle:false};
 const query=result=>({select(){return this},eq(){return this},abortSignal(){return this},maybeSingle(){return Promise.resolve({...result,data:Array.isArray(result.data)?result.data[0]||null:result.data})},then(resolve,reject){return Promise.resolve(result).then(resolve,reject)}});
 window.dbClient={auth:{onAuthStateChange(cb){state.notify=cb},async getUser(){return {data:{user:state.user}}},async getSession(){return {data:{session:null}}},async signInWithOtp(args){state.calls.push(['email',args]);return {error:state.failEmail?{code:'over_email_send_rate_limit'}:null}},async signInWithOAuth(args){state.calls.push(['google',args]);return {error:null}},async signOut(){state.user=null;return {error:null}}},
 from(table){return query({data:table==='member_account_eligibility'?(state.age?{confirmed_at:'today'}:null):table==='member_saved_organisations'?state.saved:table==='member_contact_preferences'?state.choices:table==='member_profiles'?state.profile:table==='member_public_affiliations'?state.affiliations:null,error:table==='member_saved_organisations'&&state.failSaved?{message:'offline'}:null})},
 rpc(name,args){state.calls.push([name,args]);let error=null;if(name==='confirm_member_age'){if(state.failAge)error={message:'offline'};else state.age=true}if(name==='save_my_organisation_job_title'&&state.failTitle)error={message:'offline'};if(name==='save_contact_preferences'){if(state.failPrefs)error={message:'offline'};else state.choices={tcl_opt_in:args.p_tcl,partner_opportunities_opt_in:args.p_partner_opportunities}}return {abortSignal(){return Promise.resolve({data:name==='save_my_organisation_job_title'?{status:state.titleStatus||'private'}:null,error})}}}};
});
async function fresh(user=false){await page.goto(`${baseUrl}/map/`);if(user)await page.evaluate(()=>qa.user={id:'fixture-member',email:'member@example.com'});await page.locator('#authBtn').click();}
async function heading(text){try{await page.getByRole('heading',{name:text,exact:true,level:3}).waitFor({timeout:5000});}catch(e){console.log(await page.locator('#authModal').innerText(),await page.evaluate(()=>qa.calls),errors);throw e}}
await fresh();await heading('Create your account');
await page.getByLabel('Email',{exact:true}).fill('member@example.com');await page.getByRole('button',{name:'Continue with email',exact:true}).click();await heading('Check your email');assert.equal(await page.locator('.account-recipient').textContent(),'member@example.com');
await page.getByRole('button',{name:'Resend email',exact:true}).click();await page.getByText('Another sign-in link has been sent.').waitFor();
await page.getByRole('button',{name:'Use another email'}).click();await page.getByRole('button',{name:'Log in',exact:true}).click();await heading('Welcome back');await page.keyboard.press('Escape');assert.equal(await page.locator('#authModal').evaluate(e=>e.open),false);assert.equal(await page.evaluate(()=>document.activeElement.id),'authBtn');
await fresh();await page.evaluate(()=>qa.failEmail=true);await page.getByLabel('Email',{exact:true}).fill('member@example.com');await page.getByRole('button',{name:'Continue with email',exact:true}).click();await page.getByText('Too many requests. Wait a few minutes and try again.').waitFor();assert.equal(await page.getByRole('button',{name:'Continue with email',exact:true}).isEnabled(),true);
await fresh();await page.getByRole('button',{name:'Continue with Google'}).click();assert.equal(await page.evaluate(()=>qa.calls[0][1].provider),'google');
await fresh(true);await heading('Email updates');assert.equal(await page.locator('input[type=checkbox]:checked').count(),0);assert.equal(await page.getByLabel('Date of birth').isVisible(),false);await page.locator('input[type=checkbox]').first().check();await page.getByRole('button',{name:'Continue',exact:true}).click();await heading('Confirm your age');assert.equal(await page.locator('.account-setup-email').isVisible(),false);assert.equal(await page.evaluate(()=>qa.calls.length),0);
await page.getByLabel('Date of birth').fill('1990-04-15');await page.getByRole('button',{name:'Continue to map',exact:true}).click();await heading('You’re signed in');
assert.deepEqual(await page.evaluate(()=>qa.calls.map(c=>c[0])),['confirm_member_age','save_contact_preferences']);assert.deepEqual(await page.evaluate(()=>qa.calls[1][1]),{p_contact:'member@example.com',p_tcl:true,p_partner_opportunities:false});assert.equal(await page.locator('input[type=date]').count(),0);assert.equal(await page.evaluate(()=>sessionStorage.getItem('mch:onboarding:age-email:fixture-member')),null);
await page.getByRole('button',{name:'Back to map',exact:true}).click();assert.equal(await page.locator('#authModal').evaluate(e=>e.open),false);
await fresh(true);await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByLabel('Date of birth').fill('2020-01-01');await page.getByRole('button',{name:'Continue to map',exact:true}).click();await page.getByText('Accounts are available to people aged 16 and over.').waitFor();assert.equal(await page.evaluate(()=>qa.calls.length),0);assert.equal(await page.getByLabel('Date of birth').inputValue(),'');
await fresh(true);await page.locator('input[type=checkbox]').first().check();await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByLabel('Date of birth').fill('1990-01-01');await page.evaluate(()=>qa.failPrefs=true);await page.getByRole('button',{name:'Continue to map',exact:true}).click();await page.getByText('Your age is confirmed. Your email choices could not be saved. Try again.').waitFor();await page.evaluate(()=>qa.failPrefs=false);await page.getByRole('button',{name:'Save and continue'}).click();await heading('You’re signed in');assert.equal(await page.evaluate(()=>qa.calls.filter(c=>c[0]==='confirm_member_age').length),1);
await fresh(true);await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByLabel('Date of birth').fill('1990-01-01');await page.evaluate(()=>qa.failAge=true);await page.getByRole('button',{name:'Continue to map',exact:true}).click();await page.getByText('We could not confirm your age. Enter your date of birth and try again.').waitFor();assert.equal(await page.getByLabel('Date of birth').inputValue(),'');await page.evaluate(()=>qa.failAge=false);await page.getByLabel('Date of birth').fill('1990-01-01');await page.getByRole('button',{name:'Continue to map',exact:true}).click();await heading('You’re signed in');
await page.getByRole('button',{name:'Add profile details (optional)'}).click();await page.getByLabel('Name', {exact:true}).waitFor();assert.equal(await page.evaluate(()=>qa.calls.some(c=>c[0]==='save_professional_profile')),false);
await page.goto(`${baseUrl}/map/`);await page.evaluate(()=>{qa.age=true;qa.user={id:'returning-member',email:'returning@example.com'}});await page.locator('#authBtn').click();await page.getByRole('button',{name:/^Profile/}).waitFor();assert.equal(await page.getByRole('heading',{name:'Email updates',exact:true}).count(),0);
// Returning members get the centred card, including a real empty-state count.
await page.getByText('No saved organisations yet', {exact:true}).waitFor();
assert.equal(await page.locator('#authModal').evaluate(e=>e.classList.contains('account-card')),true);
assert.equal(await page.locator('#authModal a.account-card-saved').getAttribute('href'),'directory.html?saved=1');
await page.getByRole('button',{name:/^Profile/}).click();await page.getByLabel('Name',{exact:true}).waitFor();
assert.equal(await page.locator('#authModal').evaluate(e=>e.classList.contains('account-detail-card')),true);
assert.equal(await page.locator('.account-profile-more').getAttribute('open'),null);
await page.getByRole('button',{name:'← My account',exact:true}).click();await page.locator('.account-card').waitFor();
await page.getByRole('button',{name:/^Emails/}).click();await page.getByRole('button',{name:'Save preferences',exact:true}).waitFor();
await page.getByRole('button',{name:'← My account',exact:true}).click();await page.locator('.account-card').waitFor();
await page.locator('.account-card-help summary').click();await page.getByRole('link',{name:'Request account deletion',exact:true}).waitFor();
await page.locator('.account-card-help summary').click();
await page.evaluate(()=>qa.saved=[{organisation_id:'seed-1'},{organisation_id:'kidsx-25'},{organisation_id:'seed-1'}]);
await page.keyboard.press('Escape');await page.locator('#authBtn').click();await page.getByText('2 organisations',{exact:true}).waitFor();
await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
await page.screenshot({animations:'disabled',path:path.join(output,'account-card-desktop.png')});
for(const width of [390,320]){
 await page.setViewportSize({width,height:844});
 const box=await page.locator('#authModal').boundingBox();assert.ok(box.x>=0&&box.x+box.width<=width+1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 for(let i=0;i<8;i++){await page.keyboard.press('Tab');assert.equal(await page.locator('#authModal').evaluate(e=>e.matches(':modal')&&(e.contains(document.activeElement)||document.activeElement===document.body)),true);}
 await page.screenshot({path:path.join(output,`account-card-mobile-${width}.png`)});
}
await page.setViewportSize({width:1440,height:900});await page.keyboard.press('Escape');await page.evaluate(()=>qa.failSaved=true);await page.locator('#authBtn').click();
await page.getByText('Open your saved list',{exact:true}).waitFor();assert.equal(await page.getByText('0 organisations',{exact:true}).count(),0);
await page.getByRole('button',{name:'Sign out',exact:true}).click();await heading('Create your account');assert.equal(await page.locator('.account-card').count(),0);
await fresh();await heading('Create your account');await page.screenshot({path:path.join(output,'onboarding-desktop.png')});
for(const width of [390,320]){await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);const box=await page.locator('#authModal').boundingBox();assert.ok(Math.abs(box.width-width)<1);await page.getByRole('button',{name:'Continue with Google'}).scrollIntoViewIfNeeded();assert.equal(await page.getByRole('button',{name:'Continue with Google'}).isVisible(),true);await page.locator('.account-modal-scroll').evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(output,`onboarding-mobile-${width}.png`)});}
assert.deepEqual(errors,[]);
const live=await browser.newPage({viewport:{width:1440,height:900}});
await live.goto(`${baseUrl}/map/`,{waitUntil:'domcontentloaded'});
await live.locator('#authBtn').click();await live.getByRole('button',{name:'Continue with email',exact:true}).waitFor();
await live.evaluate(()=>document.fonts.ready);await live.screenshot({animations:'disabled',path:path.join(output,'onboarding-on-map.png')});
await live.setViewportSize({width:390,height:844});await live.screenshot({animations:'disabled',path:path.join(output,'onboarding-on-map-mobile.png')});
await live.keyboard.press('Escape');assert.equal(await live.locator('#authModal').evaluate(e=>e.open),false);
await live.getByRole('switch',{name:'Child Lens playful view'}).click();await live.locator('#authBtn').click();
await live.getByRole('button',{name:'Continue with email',exact:true}).waitFor();
assert.equal(await live.locator('#authModal').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
assert.equal(await live.locator('#authModal .modal-header').count(),1);
await live.keyboard.press('Escape');
// Use the actual map markup and downloaded styles with an isolated simulated member.
await page.unroute(`${baseUrl}/map/`);
await page.setViewportSize({width:1440,height:900});await page.goto(`${baseUrl}/map/`,{waitUntil:'domcontentloaded'});
await page.evaluate(()=>{qa.age=true;qa.user={id:'preview-member',email:'you@example.com'};qa.saved=[{organisation_id:'seed-1'},{organisation_id:'kidsx-25'}]});
await page.locator('#authBtn').click();await page.getByText('2 organisations',{exact:true}).waitFor();
assert.equal(await page.locator('#authModal').evaluate(e=>e.classList.contains('account-card')),true);
await page.evaluate(()=>document.fonts.ready);await page.screenshot({animations:'disabled',path:path.join(output,'account-card-on-map.png')});
await page.keyboard.press('Escape');await page.getByRole('switch',{name:'Child Lens playful view'}).click();await page.locator('#authBtn').click();
await page.getByText('2 organisations',{exact:true}).waitFor();assert.equal(await page.locator('#authModal').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
await page.setViewportSize({width:390,height:844});await page.screenshot({animations:'disabled',path:path.join(output,'account-card-on-map-mobile.png')});
await page.keyboard.press('Escape');
for(const route of ['/directory/','/map/directory.html']){
 await page.goto(baseUrl+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>{qa.age=true;qa.user={id:'preview-member',email:'you@example.com'}});
 await page.locator('#authBtn').click();await page.locator('#authModal.account-card').waitFor();
 await page.getByRole('button',{name:/^Profile/}).click();await page.getByLabel('Name',{exact:true}).waitFor();
 await page.keyboard.press('Escape');
}
await browser.close();console.log('PASS: email, resend, login toggle, rate limits, Google, email choices before age, consent defaults, server call order, underage block, partial-save retry, optional profile exit, focus restoration, 1440/390/320 layouts. centred account card, saved count and failure state, profile/email navigation, keyboard containment and sign-out. No real emails or account writes.');
})().catch(e=>{console.error(e);process.exit(1)});
