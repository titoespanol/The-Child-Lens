import { writeFileSync } from 'node:fs';
import model from '../map/organisation-model.js';

const organisations = await model.readPublicOrganisations({ timeout: 20_000 });
organisations.sort((a, b) => a.id.localeCompare(b.id, 'en'));
const snapshot = new URL('../map/data/organisations.json', import.meta.url);
writeFileSync(snapshot, JSON.stringify(organisations, null, 2) + '\n');
console.log(`Refreshed the public map snapshot with ${organisations.length} organisations.`);

// Use only the public API and an explicit field projection for the specialty snapshots.
async function readSpecialties(table,select,filter='') {
  const rows=[];
  for(let offset=0;;offset+=500){
    const query=new URLSearchParams({select,order:table==='specialty_categories'?'sort_order.asc':table==='specialty_category_topics'?'category_id.asc,term_id.asc':'org_id.asc,term_id.asc,context.asc',limit:'500',offset:String(offset)});
    const response=await fetch(`${model.SUPABASE_URL}/rest/v1/${table}?${query}${filter}`,{headers:{apikey:model.SUPABASE_ANON_KEY},signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw new Error(`Public specialty snapshot unavailable: ${table} (${response.status})`);
    const page=await response.json();if(!Array.isArray(page))throw new Error('Invalid public specialty snapshot');rows.push(...page);if(page.length<500)return rows;
  }
}
const [categories,topics,assignments]=await Promise.all([
  readSpecialties('specialty_categories','id,label,term_id'),
  readSpecialties('specialty_category_topics','category_id,term_id,label'),
  readSpecialties('organisation_terms','org_id,term_id,review_status','&review_status=in.(source_verified,curator_reviewed)')
]);
if(categories.length!==29)throw new Error('Review the specialty catalogue before publishing a different category count');
writeFileSync(new URL('../map/specialty-catalogue.json',import.meta.url),JSON.stringify(categories.map(c=>({...c,topics:topics.filter(t=>t.category_id===c.id)})),null,2)+'\n');
writeFileSync(new URL('../map/data/specialty-assignments.json',import.meta.url),JSON.stringify(assignments,null,2)+'\n');
