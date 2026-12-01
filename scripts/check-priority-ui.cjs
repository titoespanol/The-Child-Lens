const assert = require('node:assert/strict');
const fs = require('node:fs');
const {offset} = require('../map/pin-layout.js');
const model = require('../map/organisation-model.js');
const rows = require('../map/data/organisations.json');
const slugs = require('../map/profile-slugs.json');
for (const point of [{x:195,y:340},{x:24,y:24},{x:366,y:556}]) {
  const obstacles = [{...point,radius:22}, {x:195,y:292,radius:22}];
  const [dx,dy] = offset(point,obstacles,390,580);
  assert(point.x+dx >= 22 && point.x+dx <= 368);
  assert(point.y+dy >= 22 && point.y+dy <= 558);
  for (const other of obstacles) assert(Math.hypot(point.x+dx-other.x,point.y+dy-other.y) >= 52);
}
assert.deepEqual(offset({x:195,y:340},[],390,580),[0,0]);
const tcl = rows.find(org => org.id === 'seed-1');
assert.equal(model.foundingLabel(tcl),'');
assert.match(model.presentation(tcl).description,/Venture Builder and Advisory Firm/);
assert.equal(model.presentation(tcl).type,tcl.type); // Existing filters keep working.
assert.equal(tcl.founding_year,2025);
assert(!Object.hasOwn(tcl, 'sourceUrl'));
assert(!model.publicFields.includes('founding_year_source_url'));
for (const org of rows) {
  const html = fs.readFileSync(new URL('../map/organisations/'+slugs[org.id]+'/index.html', 'file://' + __filename),'utf8');
  assert(!html.includes('data-usage="source_open"'));
  assert(!html.includes('"citation":'));
  assert(html.indexOf('Email a correction') > html.indexOf('<footer'));
  assert(html.includes('rel="canonical"'));
  assert(html.includes('application/ld+json'));
}
for (const page of ['directory/index.html','map/directory.html']) {
  const html = fs.readFileSync(new URL('../'+page, 'file://' + __filename),'utf8');
  assert(!html.includes('Suggest a correction'));
  assert(html.indexOf('Email a correction') > html.indexOf('<footer class="site-footer"'));
}
console.log('PASS: pin clearance and bounds, filter compatibility, preserved data and all profile pages');
