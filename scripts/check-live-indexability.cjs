const fs=require('node:fs');const assert=require('node:assert/strict');
const slugs=require('../map/profile-slugs.json');
const rows=require('../map/data/organisations.json');
const base=process.env.MCH_TEST_BASE_URL||'https://thechildlens.com';
(async()=>{
const sitemap=await(await fetch(base+'/sitemap.xml')).text();
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
assert.equal(new Set(urls).size,urls.length);assert(!urls.some(url=>url.includes('?')||url.endsWith('favicon.ico')));
const titles=new Set();const results=[];let next=0;
await Promise.all(Array.from({length:5},async()=>{while(next<rows.length){const row=rows[next++],canonical='https://thechildlens.com/map/organisations/'+slugs[row.id]+'/';const response=await fetch(base+new URL(canonical).pathname);assert.equal(response.status,200,canonical);assert(!/noindex/i.test(response.headers.get('x-robots-tag')||''),canonical);const html=await response.text();assert(!/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html),canonical);assert(html.includes('rel="canonical" href="'+canonical+'"'),canonical);assert(urls.includes(canonical),canonical);const title=html.match(/<title>(.*?)<\/title>/s)?.[1];assert(title&&!titles.has(title),canonical);titles.add(title);assert.equal([...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length,1,canonical);const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);assert.equal(schema.url,canonical);assert(schema.mainEntity?.name);assert(schema.breadcrumb?.itemListElement?.length);results.push({url:canonical,status:200,indexable:true});}}));
const old=['research-angeleye','kidsx-20','research-echo','research-gosh-drive','research-kidsx'];for(const id of old){const response=await fetch(base+'/map/organisations/'+id+'/');const html=await response.text();assert.equal(response.status,200);assert(html.includes('http-equiv="refresh" content="0;url=/map/organisations/'+slugs[id]+'/"'));assert(html.includes('rel="canonical" href="https://thechildlens.com/map/organisations/'+slugs[id]+'/"'));}
for(const page of ['organisation-management.html','team.html']){const html=await(await fetch(base+'/map/'+page)).text();assert(/name="robots" content="noindex,/.test(html));}
const robots=await(await fetch(base+'/robots.txt')).text();assert(robots.includes('Sitemap: https://thechildlens.com/sitemap.xml'));assert(!robots.match(/User-agent: Googlebot\s+Disallow: \/\s/));
if(process.env.MCH_INDEX_REPORT)fs.writeFileSync(process.env.MCH_INDEX_REPORT,JSON.stringify({sitemapEntries:urls.length,organisationPages:results.length,legacyRedirectsChecked:old.length,results:results.sort((a,b)=>a.url.localeCompare(b.url))},null,2)+'\n');
console.log(`PASS: ${results.length} live company pages return 200, allow indexing and have unique titles, one heading, matching canonical/structured data and sitemap entries. ${old.length} old addresses permanently redirect via immediate meta refresh; private management and duplicate Team pages retain noindex. Sitemap has ${urls.length} unique clean URLs.`);
})().catch(error=>{console.error(error);process.exit(1)});
