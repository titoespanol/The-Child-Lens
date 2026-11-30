const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(new URL('../map/account-saves.js','file://'+__filename),'utf8');
class Node {
  constructor(){this.children=[];this.attrs={};this.events={};this.dataset={};this.hidden=false;this.textContent='';}
  append(...items){this.children.push(...items);for(const item of items)item.parentElement=this;}
  before(...items){this.siblings=items;}
  after(...items){this.siblings=items;}
  setAttribute(key,value){this.attrs[key]=value;}
  getAttribute(key){return this.attrs[key] || null;}
  addEventListener(key,handler){this.events[key]=handler;}
  querySelector(){return null;}
}
function fixture(profileMode){
  const profile = new Node();profile.dataset={profileIdentity:'kidsx-25',profileName:'Riley Hospital for Children'};
  const actions=new Node(), results=new Node(), calls=[];
  const cards=['kidsx-25','seed-1'].map(id=>{const card=new Node();card.id='card-'+id;card.querySelector=selector=>selector==='.name'?{textContent:id==='kidsx-25'?'Riley Hospital for Children':'The Child Lens'}:null;return card;});
  results.querySelectorAll=selector=>selector==='.entry'?cards:[];
  const document={readyState:'complete',activeElement:null,createElement:()=>new Node(),
    getElementById:id=>id==='results'&&!profileMode?results:null,
    querySelector:selector=>selector==='[data-profile-identity]'?(profileMode?profile:null):selector==='.profile-actions'?actions:null};
  const client={auth:{onAuthStateChange(){},async getUser(){return {data:{user:{id:'fixture-member'}}};}},
    from(){return {select(){return {eq(){return {async abortSignal(){return {data:profileMode?[]:[{organisation_id:'kidsx-25'}]};}};}};}};},
    rpc(name,args){calls.push({name,args});return {async abortSignal(){return {data:null,error:null};}};}};
  const context={document,window:{MCHAccountClient:{async getClient(){return client;}},
    MCHOrganisationModel:{fromSearch(){return {};},toSearch(){return new URLSearchParams();}}},
    location:{search:profileMode?'':'?saved=1',href:'https://thechildlens.com/directory/?saved=1'},
    URL,URLSearchParams,AbortSignal,setTimeout,clearTimeout,MutationObserver:class{observe(){}}};
  vm.createContext(context);vm.runInContext(source,context);
  return {actions,cards,calls};
}
(async()=>{
  const directory=fixture(false);
  const company=fixture(true);
  await new Promise(setImmediate);
  assert.equal(directory.cards[0].hidden,false);
  assert.equal(directory.cards[1].hidden,true);
  assert(directory.cards.every(card=>card.children.length===0));
  const save=company.actions.children.find(node=>node.className==='profile-save-button');
  assert.equal(save.textContent,'Save organisation');
  await save.events.click();
  assert.equal(company.calls[0].name,'set_saved_organisation');
  assert.equal(company.calls[0].args.p_org,'kidsx-25');
  assert.equal(company.calls[0].args.p_saved,true);
  assert.equal(save.textContent,'Remove from saved');
  await save.events.click();
  assert.equal(company.calls[1].args.p_org,'kidsx-25');
  assert.equal(company.calls[1].args.p_saved,false);
  assert.equal(save.textContent,'Save organisation');
  console.log('PASS: saved filtering adds no card controls; company-page Save/Remove retains the original organisation ID');
})().catch(error=>{console.error(error);process.exitCode=1;});
