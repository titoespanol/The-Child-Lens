const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const rows = require('../map/data/organisations.json');
const slugs = require('../map/profile-slugs.json');
const context = {window:{}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'map/published-profiles.js'),'utf8'),context);
const paths = context.window.MCHProfilePaths;
assert.equal(slugs['kidsx-25'],'riley-hospital-for-children');
assert.equal(new Set(rows.map(org=>paths[org.id])).size,rows.length);
const sitemap = fs.readFileSync(path.join(root,'map/sitemap.xml'),'utf8');
for (const org of rows) {
  const canonical = '/map/organisations/'+slugs[org.id]+'/';
  assert.equal(paths[org.id],canonical);
  const html = fs.readFileSync(path.join(root,canonical,'index.html'),'utf8');
  assert(html.includes('rel="canonical" href="https://thechildlens.com'+canonical+'"'));
  assert(html.includes('data-profile-identity="'+org.id+'"'));
  assert(sitemap.includes('https://thechildlens.com'+canonical));
  const old = fs.readFileSync(path.join(root,'map/organisations',org.id,'index.html'),'utf8');
  assert(old.includes('location.replace('+JSON.stringify(canonical)+' + location.search + location.hash)'));
  assert(!sitemap.includes('/map/organisations/'+org.id+'/'));
}
console.log('PASS: unique company-name addresses, canonical pages, routing index, sitemaps and all legacy redirects');
