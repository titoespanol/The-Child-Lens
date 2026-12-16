'use strict';
(()=>{
 const make=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text||'';parent?.append(n);return n;};
 async function client(){if(window.MCHAccountClient)return window.MCHAccountClient.getClient();return window.supabase.createClient('https://zbhvwduyohpiiksyjqba.supabase.co','sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef');}
 async function interests(db,user,host){
  if(host.querySelector('[data-specialty-interests]'))return;
  const box=make('fieldset','',host);box.dataset.specialtyInterests='true';make('legend','Specialty interests (optional)',box);
  const status=make('p','Loading specialty interests…',box);status.setAttribute('role','status');
  try{
   const [categories,result]=await Promise.all([window.MCHSpecialties.catalogue(),db.from('member_specialty_interests').select('term_id').eq('user_id',user.id)]);
   if(result.error)throw result.error;
   const select=make('select','',box);select.multiple=true;select.size=8;select.setAttribute('aria-label','Your specialty interests');
   window.MCHSpecialties.options(select,categories);
   const ids=new Set(result.data.map(t=>t.term_id));for(const option of select.options){const c=categories.find(c=>c.id===option.value);if(c)option.value=c.term_id;option.selected=ids.has(option.value);}
   make('p','Choose categories or specific topics. These interests stay private and do not verify an organisation’s work.',box);
   const save=make('button','Save specialty interests',box);save.type='button';
   save.onclick=async()=>{save.disabled=true;status.textContent='Saving…';try{const ids=[...new Set([...select.selectedOptions].map(o=>o.value))];const result=await db.rpc('save_specialty_interests',{p_terms:ids});if(result.error)throw result.error;status.textContent='Specialty interests saved privately.';}catch{status.textContent='Your specialty interests could not be saved. Try again.';}finally{save.disabled=false;}};
   status.textContent='';
  }catch{status.textContent='Specialty interests could not be loaded. Reopen this screen to try again.';}
 }
 function suggestButton(host,org){
  const open=make('button','Suggest a specialty',host);open.type='button';open.className='text-link';
  open.onclick=async()=>{
   open.disabled=true;
   try{
    const db=await client();const auth=await db.auth.getUser();if(!auth.data?.user){open.textContent='Sign in through My account to suggest a specialty';return;}
    const categories=await window.MCHSpecialties.catalogue();
    const dialog=make('dialog','',document.body);make('h2','Suggest an area of work for '+org.name,dialog);
    const form=make('form','',dialog);const label=make('label','Category or topic',form),select=make('select','',label);
    window.MCHSpecialties.options(select,categories);select.multiple=false;select.selectedIndex=0;
    const contextLabel=make('label','How the organisation works in this area',form),context=make('select','',contextLabel);
    for(const [id,text] of [['provides_care','Provides care'],['develops_product','Develops products'],['invests_in','Invests in'],['supports','Supports'],['conducts_research','Conducts research'],['has_capability','Has a capability']])context.append(new Option(text,id));
    const sourceLabel=make('label','Evidence link (HTTPS)',form),source=make('input','',sourceLabel);source.type='url';source.required=true;source.placeholder='https://';
    const noteLabel=make('label','Evidence notes (optional)',form),note=make('textarea','',noteLabel);note.maxLength=2000;
    make('p','Submissions are reviewed before appearing on the map.',form);
    const status=make('p','',form);status.setAttribute('role','status');
    const submit=make('button','Submit for review',form);submit.type='submit';
    const close=make('button','Close',dialog);close.type='button';close.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{dialog.remove();open.focus();},{once:true});
    form.onsubmit=async event=>{event.preventDefault();if(!source.value.startsWith('https://')){status.textContent='Enter an HTTPS evidence link.';return;}submit.disabled=true;
     const category=categories.find(c=>c.id===select.value);const term=category?.term_id||select.value;
     try{const result=await db.from('specialty_suggestions').insert({org_id:org.id,term_id:term,context:context.value,source_url:source.value,note:note.value});if(result.error)throw result.error;status.textContent='Submitted for review. The published tags have not changed.';submit.hidden=true;}catch{status.textContent='Your suggestion could not be saved. Try again.';submit.disabled=false;}
    };dialog.showModal();select.focus();
   }catch{open.textContent='Specialty suggestions unavailable. Try again.';}finally{open.disabled=false;}
  };
 }
 window.MCHSpecialtyAccount={interests,suggestButton};
 document.addEventListener('DOMContentLoaded',()=>{const identity=document.querySelector('[data-profile-identity]');if(identity)suggestButton(document.getElementById('profile'),{id:identity.dataset.profileIdentity,name:identity.dataset.profileName});});
 if(location.pathname.endsWith('/onboarding.html')){
  const observer=new MutationObserver(async()=>{
   const form=[...document.querySelectorAll('form')].find(f=>f.querySelector('h2')?.textContent==='About you');
   if(!form||form.dataset.specialtiesMounted)return;form.dataset.specialtiesMounted='true';
   try{const db=await client();const auth=await db.auth.getUser();if(auth.data?.user)await interests(db,auth.data.user,form);}catch{/* Existing onboarding remains usable. */}
  });observer.observe(document.body,{childList:true,subtree:true});
 }
})();
