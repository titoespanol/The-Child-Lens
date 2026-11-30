const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const app = fs.readFileSync(new URL('../map/app.js', 'file://' + __filename), 'utf8');
const popup = app.slice(app.indexOf('function companyCard(org, directory = false) {'), app.indexOf('\nlet selectedMapOrganisation'));
function element(tag, cls, text) {
  return {tag, className:cls, text, children:[], dataset:{}, attributes:{},
    append(...children){this.children.push(...children)}, setAttribute(key,value){this.attributes[key]=value}};
}
const context = {el:element, publicListingUrl:org=>'/map/organisations/'+org.id+'/', window:{
  MCHOrganisationLogos:{badge:()=>element('span','organisation-logo')},
  MCHOrganisationTeam:{card:()=>{throw new Error('Map cards must not load teams')}}
}};
vm.createContext(context);vm.runInContext(popup,context);
const org = {id:'fixture',name:'Example company',description:'Company description.',stage:'Seed',
  focus:['A','B','C','D','E'],technology:['Digital health'],address:'Street address',website:'https://example.com'};
const card = context.popup(org);
const flatten=node=>[node,...node.children.flatMap(flatten)];
const nodes=flatten(card), links=nodes.filter(node=>node.tag==='a');
assert.equal(links.length,2);
assert(links.every(link=>link.href==='/map/organisations/fixture/'));
assert.equal(links[0].children[0].className,'organisation-logo');
assert.equal(links[1].text,org.name);
assert.equal(nodes.filter(node=>node.className==='tag').length,7);
assert(nodes.some(node=>node.text===org.description));
assert(!nodes.some(node=>node.tag==='button'||node.text===org.address));
const directory = context.companyCard(org, true);
const directoryNodes = flatten(directory);
assert.equal(directory.tag, 'article');
assert.equal(directoryNodes.filter(node => node.tag === 'a').length, 2);
assert.equal(directoryNodes.filter(node => node.className === 'tag').length, 7);
assert(directoryNodes.some(node => node.tag === 'h2' && node.className === 'name'));
assert(!directoryNodes.some(node => node.tag === 'button' || node.tag === 'details' || node.tag === 'summary' || node.text === org.address));
console.log('PASS: map and Directory cards contain only linked identity, description and every tag');
