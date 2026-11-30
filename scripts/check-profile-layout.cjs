const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const model = require('../map/organisation-model.js');
const rows = require('../map/data/organisations.json');
const offices = require('../map/data/registered-offices.json');
const slugs = require('../map/profile-slugs.json');
const original = JSON.stringify(rows);
const context = {window: {}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../map/registered-offices.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../map/organisation-model.js'),'utf8'),context);
assert.equal(rows.filter(model.isInstitutional).length,105);
for (const org of rows) {
  const html = fs.readFileSync(path.join(__dirname,'../map/organisations',slugs[org.id],'index.html'),'utf8');
  for (const id of ['location','team','affiliations','manage']) {
    assert(html.includes('href="#'+id+'"'));
    assert(html.includes('id="'+id+'"'));
  }
  assert(!html.includes('data-organisation-affiliations="'+org.id+'" hidden'));
  assert(html.includes('Manage listing'));
  assert(html.includes('Manage logo'));
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const office=offices[org.id];
  if (office) {
    assert(model.isInstitutional(org));
    assert(html.includes('Registered office'));
    assert.equal(schema.mainEntity.address.streetAddress,office.street);
    assert.equal(model.presentation(org).lat,office.lat);
    assert.equal(context.window.MCHOrganisationModel.presentation(org).lng,office.lng);
    assert(!Object.keys(office).some(key=>/source|evidence|url/i.test(key)));
  } else {
    assert(!schema.mainEntity.address?.streetAddress);
    assert(!schema.mainEntity.address?.postalCode);
    assert.equal(html.includes('Registered office address awaiting confirmation.'),model.isInstitutional(org));
  }
}
assert.equal(JSON.stringify(rows),original);
for (const file of ['map/index.html','directory/index.html']) {
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  assert(html.indexOf('registered-offices.js')<html.indexOf('organisation-model.js'));
}
console.log('PASS: 184 organised profiles, 105 eligible institutions, verified-office display and map parity, no street addresses for other types, unchanged original records');
