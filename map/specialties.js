'use strict';
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MCHSpecialties=api;})(typeof window==='object'?window:globalThis,()=>{
 const normalise=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').trim();
 const reviewed=row=>['source_verified','curator_reviewed'].includes(row.review_status);
 function enrich(org,categories,assignments,aliases=[]){
  const explicit=new Set(assignments.filter(reviewed).map(r=>r.term_id));
  const ids=new Set(explicit),labels=[],search=[];
  for(const category of categories){
   const topics=category.topics.filter(t=>explicit.has(t.term_id));
   if(explicit.has(category.term_id)||topics.length){ids.add(category.id);labels.push(category.label);}
   for(const topic of topics){labels.push(topic.label);search.push(topic.label);}
  }
  for(const alias of aliases)if(ids.has(alias.term_id))search.push(alias.alias);
  return {...org,specialtyIds:[...ids],specialtyLabels:[...new Set(labels)],specialtySearch:search};
 }
 function options(select,categories,aliases=[]){
  const selected=new Set([...select.selectedOptions].map(o=>o.value));select.replaceChildren();
  for(const category of categories){
   const group=document.createElement('optgroup');group.label=category.label;
   const broad=new Option('All '+category.label,category.id);broad.selected=selected.has(broad.value);broad.dataset.category=category.id;broad.dataset.search=aliases.filter(a=>a.term_id===category.term_id).map(a=>a.alias).join(' ');group.append(broad);
   for(const topic of category.topics){const option=new Option(topic.label,topic.term_id);option.selected=selected.has(option.value);option.dataset.category=category.id;option.dataset.search=aliases.filter(a=>a.term_id===topic.term_id||a.term_id===category.term_id).map(a=>a.alias).join(' ');group.append(option);}
   select.append(group);
  }
 }
 async function catalogue(){
  const base='https://zbhvwduyohpiiksyjqba.supabase.co/rest/v1/';
  const headers={apikey:'sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef'};
  try{
   const responses=await Promise.all([
    fetch(base+'specialty_categories?select=id,label,term_id&order=sort_order',{headers,signal:AbortSignal.timeout(5000)}),
    fetch(base+'specialty_category_topics?select=category_id,term_id,label&order=category_id,label&limit=1000',{headers,signal:AbortSignal.timeout(5000)})
   ]);
   if(responses.some(r=>!r.ok))throw new Error('Catalogue unavailable');
   const [categories,topics]=await Promise.all(responses.map(r=>r.json()));
   if(!categories.length)throw new Error('Empty catalogue');
   return categories.map(c=>({...c,topics:topics.filter(t=>t.category_id===c.id)}));
  }catch{
   const response=await fetch('/map/specialty-catalogue.json');if(!response.ok)throw new Error('Specialties could not be loaded');return response.json();
  }
 }
 return {normalise,enrich,options,catalogue};
});
