const origin='https://0tfkgf-dc.myshopify.com',route='/api/account/frogger/background';
export function froggerBackgroundEdge(original){return {...original,async fetch(request,env,ctx){
 if(new URL(request.url).pathname!==route)return original.fetch(request,env,ctx);
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'};
 const fail=(status,error)=>Response.json({error},{status,headers});
 if(request.headers.get('Origin')!==origin)return fail(403,'Origin denied.');
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return fail(405,'Method not allowed.');
 const authorization=request.headers.get('Authorization');if(!/^Bearer [\w-]{43}$/.test(authorization||''))return fail(401,'Sign in using the Gorgon navbar.');
 let stage='sign-in';
 try{
  let session;for(let attempt=0;attempt<3;attempt++){try{session=await env.GORGON_ORIGIN.fetch(new Request('http://localhost:3000/api/auth/session',{headers:{Authorization:authorization,Origin:origin},signal:AbortSignal.timeout(15000),redirect:'manual'}));if(session.ok||![502,503,504].includes(session.status))break;}catch(error){if(attempt===2)throw error;}if(attempt<2)await new Promise(resolve=>setTimeout(resolve,400*(attempt+1)));}
  if(!session?.ok)return fail(session?.status===401?401:503,session?.status===401?'Sign in using the Gorgon navbar to continue. Your chain is still available.':'Gorgon sign-in verification is temporarily unavailable. Run again to resume the chain.');
  const account=await session.json();if(account.authenticated!==true||typeof account.email!=='string')return fail(401,'Sign in using the Gorgon navbar.');
  stage='upload';if(!request.headers.get('Content-Type')?.startsWith('application/json'))return fail(415,'Use application/json.');
  if(Number(request.headers.get('Content-Length')||0)>12*1024*1024)return fail(413,'Upload exceeds12MiB.');
  const reader=request.body?.getReader();if(!reader)return fail(400,'Missing image.');const chunks=[];let length=0;
  while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>12*1024*1024){await reader.cancel();return fail(413,'Upload exceeds12MiB.');}chunks.push(value);}
  const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  let payload;try{payload=JSON.parse(new TextDecoder().decode(bytes));}catch{return fail(400,'Invalid image request.');}
  const status=payload.operation==='background-status';
  if(status?!/^[a-f0-9-]{36}$/.test(payload.jobId||''):payload.operation!=='background'||!Array.isArray(payload.files)||payload.files.length!==1)return fail(400,'Process one background image per request.');
  const accountScope=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(account.email.trim().toLowerCase())))].map(byte=>byte.toString(16).padStart(2,'0')).join('');
  stage='processing';const upstream=await env.GORGON_ORIGIN.fetch(new Request('http://localhost:3000/api/bots/frogger/run',{method:'POST',headers:{Authorization:'Bearer '+env.JOBBOT_RECORDS_API_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(status?{operation:'background-status',jobId:payload.jobId,accountScope}:{operation:'background-start',files:payload.files,accountScope,requestId:/^[a-f0-9-]{36}$/.test(payload.requestId||'')?payload.requestId:undefined}),signal:AbortSignal.timeout(20000),redirect:'manual'}));
  return new Response(upstream.body,{status:upstream.status,headers});
 }catch(error){console.error(JSON.stringify({component:'frogger-background',stage,error:typeof error?.name==='string'?error.name:'Error',code:typeof error?.code==='string'?error.code:undefined}));return fail(503,stage==='sign-in'?'Gorgon sign-in verification could not reach the backend. Your chain is saved; Run Chain retries the unfinished link.':stage==='upload'?'Background image upload could not be read.':'Background processor is unavailable. Retry shortly.');}
 }};}
