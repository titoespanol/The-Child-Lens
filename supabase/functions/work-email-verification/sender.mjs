// Server-only delivery adapter. No API key, recipient or code is logged.
export async function sendVerificationEmail({apiKey,message,fetch:request=fetch}) {
 if(!apiKey)throw Error('Email delivery is not configured');
 const {to,code}=message||{};
 if(typeof to!=='string'||to.length>254||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)||!/^\d{8}$/.test(code||''))throw Error('Invalid verification message');
 const response=await request('https://api.resend.com/emails',{
  method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
  headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
  body:JSON.stringify({from:'The Child Lens <accounts@thechildlens.com>',to:[to],reply_to:'team@thechildlens.com',subject:'Your work email verification code',text:'Your verification code is '+code+'.\n\nIt expires in 10 minutes. Enter it on The Child Lens to verify your work email.\n\nIf you did not request this code, you can ignore this email.'})
 });
 if(!response.ok)throw Error('Email delivery failed');
}
