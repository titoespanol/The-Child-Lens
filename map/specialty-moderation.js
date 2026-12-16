'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const button=document.createElement('button');button.type='button';button.textContent='Review specialty suggestions';document.querySelector('main').before(button);
 button.onclick=async()=>{
  const dialog=document.createElement('dialog'),title=document.createElement('h2'),status=document.createElement('p'),close=document.createElement('button');
  title.textContent='Specialty suggestions';status.setAttribute('role','status');close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(title,status,close);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();button.focus();},{once:true});dialog.showModal();
  try{
   const db=window.supabase.createClient('https://zbhvwduyohpiiksyjqba.supabase.co','sb_publishable_P_gC6PJRohYkXn1nMBGC4A_bHKkQmef');
   const access=await db.rpc('moderator_access');if(access.error||access.data!==true){status.textContent='Sign in with a moderator account to review suggestions.';return;}
   const result=await db.from('specialty_suggestions').select('id,org_id,term_id,context,source_url,note,created_at,taxonomy_terms(label),organisations(name)').eq('status','pending').order('created_at').limit(100);
   if(result.error)throw result.error;status.textContent=result.data.length?'Review the evidence before approving.':'No pending specialty suggestions.';
   for(const suggestion of result.data){
    const row=document.createElement('section'),heading=document.createElement('h3'),link=document.createElement('a'),note=document.createElement('p');
    heading.textContent=(suggestion.organisations?.name||suggestion.org_id)+': '+(suggestion.taxonomy_terms?.label||suggestion.term_id);
    note.textContent=suggestion.context.replaceAll('_',' ')+'. '+suggestion.note;
    link.textContent='View evidence';link.href=suggestion.source_url;link.target='_blank';link.rel='noopener noreferrer';
    row.append(heading,note,link);
    for(const [state,label] of [['approved','Approve'],['rejected','Reject']]){
     const action=document.createElement('button');action.type='button';action.textContent=label;
     action.onclick=async()=>{const actions=[...row.querySelectorAll('button')];actions.forEach(b=>b.disabled=true);
      try{const response=await db.from('specialty_suggestions').update({status:state}).eq('id',suggestion.id).eq('status','pending').select('id');if(response.error||response.data?.length!==1)throw response.error||new Error('Already reviewed');row.remove();status.textContent='Suggestion '+state+'.';}catch{status.textContent='The review could not be saved. Refresh the list before trying again.';actions.forEach(b=>b.disabled=false);}
     };row.append(action);
    }dialog.insertBefore(row,close);
   }
  }catch{status.textContent='Suggestions could not be loaded. Close this panel and try again.';}
 };
});
