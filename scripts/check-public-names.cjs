const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const rows = require('../map/data/organisations.json');
let nextUrl;
const context = {window:{}, URL, URLSearchParams,
  location:{href:'https://thechildlens.com/map/?organisation=kidsx-25&group=kidsx-25,seed-1#profile'},
  history:{replaceState(_state,_title,url){nextUrl=new URL(url)}}};
vm.createContext(context);
for (const file of ['published-profiles.js','organisation-display.js','organisation-model.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,'map',file),'utf8'),context);
}
const display = context.window.MCHOrganisationDisplay;
const model = context.window.MCHOrganisationModel;
for (const row of rows) {
  assert.equal(display.name(row.id),row.name);
  assert.equal(display.idFor(display.reference(row.id)),row.id);
  assert.notEqual(display.reference(row.id),row.id);
}
assert.equal(nextUrl.searchParams.get('organisation'),'riley-hospital-for-children');
assert.equal(nextUrl.searchParams.get('group'),'riley-hospital-for-children,the-child-lens');
assert.equal(nextUrl.hash,'#profile');
const filters = model.fromSearch(nextUrl.search);
assert.equal(filters.group,'kidsx-25,seed-1');
assert.equal(model.filterRows(rows,filters).length,2);
assert.equal(model.toSearch(filters).get('group'),'riley-hospital-for-children,the-child-lens');
const original = {id:'private-record',org_id:'kidsx-25',relatedOrgId:'seed-1',requester_profile_id:'private-person',
  sourceUrl:'https://example.com/evidence',review_status:'curator_reviewed',fundingRound:{stage:'pre_seed',amount:500}};
const copy = JSON.stringify(original);
const publicDetails = JSON.stringify(display.details(original));
assert(publicDetails.includes('Riley Hospital for Children'));
assert(publicDetails.includes('The Child Lens'));
assert(publicDetails.includes('Funding round'));
assert(!/kidsx-25|seed-1|private-person|private-record|sourceUrl|curator_reviewed/.test(publicDetails));
assert.equal(JSON.stringify(original),copy);
assert.equal(display.label('KidsX'),'KidsX'); // This is an actual organisation name.
assert.equal(display.name('missing-record'),'Organisation name unavailable');
assert.equal(display.label('00000000-0000-0000-0000-000000000000'),'Name unavailable');
const profiles = fs.readFileSync(path.join(root,'map/profiles.js'),'utf8');
assert(!profiles.includes('`Remove ${org?.name || id}`'));
console.log('PASS: 184 public names, legacy/name URL round trips, group filters, safe detail rendering and unchanged records');
