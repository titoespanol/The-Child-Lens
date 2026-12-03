// Delivery stays disabled until sender credentials and domain authentication are configured.
// Deployment must enforce JWT verification; authenticate again here on every call.
import { workEmailService } from './service.mjs';
const url=Deno.env.get('SUPABASE_URL')!;
const serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
import {sendVerificationEmail} from './sender.mjs';
const mailKey=Deno.env.get('RESEND_API_KEY');
const pepper=Deno.env.get('WORK_EMAIL_CODE_PEPPER');
const origins=(Deno.env.get('MCH_ALLOWED_ORIGINS')||'').split(',').filter(Boolean);
const digest=async(user:string,nonce:string,code:string)=>{
 if(!pepper||pepper.length<32)throw Error('Verification secret unavailable');
 const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(JSON.stringify([user,nonce,code]))))).map(n=>n.toString(16).padStart(2,'0')).join('');
};
const handle=workEmailService({deliveryEnabled:Boolean(mailKey&&pepper&&pepper.length>=32),randomId:()=>crypto.randomUUID(),randomCode:()=>{const bytes=new Uint32Array(1);do{crypto.getRandomValues(bytes);}while(bytes[0]>=4200000000);return String(bytes[0]%100000000).padStart(8,'0');},digest,
 authenticate:async(authorization:string|null)=>{if(!authorization?.startsWith('Bearer '))return null;const r=await fetch(url+'/auth/v1/user',{headers:{apikey:serviceKey,Authorization:authorization}});if(!r.ok)return null;const user=await r.json();return user.id&&user.email_confirmed_at&&!user.is_anonymous?{id:user.id}:null;},
 rpc:async(name:string,args:unknown)=>{const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:serviceKey,Authorization:'Bearer '+serviceKey,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Verification RPC rejected');return r.json();},
 send:async(message:unknown)=>sendVerificationEmail({apiKey:mailKey,message,fetch})
});
Deno.serve(async request=>{const origin=request.headers.get('origin')||'';if(!origins.includes(origin))return new Response('',{status:403});const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};if(request.method==='OPTIONS')return new Response('',{status:204,headers});try{const response=await handle(request);for(const [name,value]of Object.entries(headers))response.headers.set(name,value);return response;}catch{return Response.json({error:'Verification unavailable'},{status:503,headers});}});
