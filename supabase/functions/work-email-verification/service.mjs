// Shared, testable server flow. No browser or account-email mutation APIs are used.
export function workEmailService({authenticate,rpc,send,randomCode,randomId,digest,deliveryEnabled}){
 return async function handle(request){
  if(request.method!=='POST')return new Response('',{status:405});
  const user=await authenticate(request.headers.get('authorization'));if(!user)return Response.json({error:'Sign in first'},{status:401});
  let input;try{const text=await request.text();if(text.length>2048)throw Error();input=JSON.parse(text);}catch{return Response.json({error:'Invalid request'},{status:400});}
  try{
   if(input.action==='start'){
    if(!deliveryEnabled)return Response.json({error:'Work-email delivery is not enabled. No code has been sent.'},{status:503});
    const email=String(input.email||'').trim().toLowerCase(),org=String(input.organisationId||'');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254||!org||org.length>160)throw Error('Enter a valid work email and organisation');
    const nonce=randomId(),code=randomCode();
    const result=await rpc('begin_work_email_verification',{p_user:user.id,p_org:org,p_email:email,p_digest:await digest(user.id,nonce,code),p_nonce:nonce});
    await send({to:email,code,expiresIn:600});return Response.json(result);
   }
   if(input.action==='verify'){
    if(!/^[a-f0-9-]{36}$/.test(input.challengeId||'')||!/^\d{8}$/.test(input.code||''))throw Error('Enter the eight-digit code');
    const result=await rpc('complete_work_email_verification',{p_user:user.id,p_nonce:input.challengeId,p_digest:await digest(user.id,input.challengeId,input.code)});return Response.json(result);
   }
   return Response.json({error:'Unknown action'},{status:400});
  }catch{return Response.json({error:'Verification could not be completed. Check the address, code and request limits, or contact map@thechildlens.com.'},{status:400});}
 };
}
