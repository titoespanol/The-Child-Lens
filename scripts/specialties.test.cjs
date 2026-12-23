const {test}=require('node:test');
const assert=require('node:assert/strict');
const catalogue=require('../map/specialty-catalogue.json');
const specialties=require('../map/specialties.js');
const model=require('../map/organisation-model.js');
const category=name=>catalogue.find(c=>c.label===name);
test('all 29 categories have unique IDs and topics',()=>{
 assert.equal(catalogue.length,29);assert.equal(new Set(catalogue.map(c=>c.id)).size,29);
 for(const c of catalogue){assert.ok(c.topics.length);assert.equal(new Set(c.topics.map(t=>t.term_id)).size,c.topics.length);}
});
test('a broad category does not assign a specific topic',()=>{
 const neurology=category('Neurology — brain & nervous system'),epilepsy=neurology.topics.find(t=>t.label==='Epilepsy and seizures');
 const org=specialties.enrich({id:'fictional'},catalogue,[{term_id:neurology.term_id,review_status:'source_verified'}]);
 assert.ok(org.specialtyIds.includes(neurology.id));assert.ok(!org.specialtyIds.includes(epilepsy.term_id));
 assert.equal(model.filterRows([org],{focus:[epilepsy.term_id]}).length,0);
});
test('shared topic has one ID and broad searches include explicit topic assignments',()=>{
 const newborn=category('Newborn care'),nutrition=category('Nutrition & feeding');
 const a=newborn.topics.find(t=>t.label==='Newborn feeding'),b=nutrition.topics.find(t=>t.label==='Newborn feeding');
 assert.equal(a.term_id,b.term_id);
 const org=specialties.enrich({id:'fictional'},catalogue,[{term_id:a.term_id,review_status:'curator_reviewed'}]);
 assert.ok(org.specialtyIds.includes(newborn.id));assert.ok(org.specialtyIds.includes(nutrition.id));
});
test('unreviewed assignments and combined legacy labels cannot create specialty matches',()=>{
 const org=specialties.enrich({id:'fictional',focus:['Cancer & blood disorders']},catalogue,[{term_id:category('Cancer').term_id,review_status:'legacy_unreviewed'}]);
 assert.equal(org.specialtyIds.length,0);
 assert.equal(model.filterRows([org],{focus:[category('Cancer').id]}).length,0);
});
test('verified synonyms are searchable and selected filters survive URL round-trip',()=>{
 const c=category('Lungs & breathing');
 const org=specialties.enrich({id:'fictional'},catalogue,[{term_id:c.term_id,review_status:'source_verified'}],[{alias:'respiratory',term_id:c.term_id}]);
 assert.equal(model.filterRows([org],{q:'respiratory'}).length,1);
 const selection={focus:[c.id,c.topics[0].term_id]};
 assert.deepEqual(model.fromSearch(model.toSearch(selection)).focus,selection.focus);
});
test('each listing has one map key group and matching filter, with TCL separate',()=>{
 const rows=require('../map/data/organisations.json');
 const seen=new Set();
 for(const [key,label] of Object.entries(model.keyLabels)){
  const matches=model.filterRows(rows,{type:[label]});
  assert.ok(matches.length);
  for(const org of matches){
   assert.equal(model.pinGroup(org),key);
   assert.ok(!seen.has(org.id)); seen.add(org.id);
  }
 }
 assert.equal(seen.size,rows.length);
 assert.equal(model.pinGroup({id:'seed-1',type:'Venture builder'}),'tcl');
 assert.ok(model.filterRows(rows,{type:['Charities & partners']}).some(o=>o.type==='Charity or foundation'));
 assert.ok(model.filterRows(rows,{type:['hub']}).every(o=>['Accelerator','Innovation hub'].includes(o.type)));
});
