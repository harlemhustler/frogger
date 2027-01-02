import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';
const origin='https://0tfkgf-dc.myshopify.com',path='/api/account/frogger/background',limit=12*1024*1024;
export function attachFroggerAccount(app,pool,{fetcher=fetch,serviceToken=async()=>(await readFile(process.env.GORGON_API_TOKEN_FILE,'utf8')).trim()}={}){
 const previous=app.listeners('request');app.removeAllListeners('request');app.on('request',(req,res)=>{if(new URL(req.url,'http://localhost').pathname!==path){for(const fn of previous)fn.call(app,req,res);return;}
 const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'Vary':'Origin'});res.end(JSON.stringify(value));};
 void(async()=>{
  if(req.headers.origin!==origin){send(403,{error:'Origin denied.'});return;}if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'});res.end();return;}if(req.method!=='POST'){send(405,{error:'Method not allowed.'});return;}
  const token=req.headers.authorization?.match(/^Bearer ([\w-]{43})$/)?.[1];if(!token){send(401,{error:'Sign in using the Gorgon navbar.'});return;}
  const row=(await pool.query('SELECT a.email FROM gorgon_sessions s JOIN gorgon_accounts a ON a.id=s.account_id WHERE s.digest=$1 AND s.expires_at>now()',[createHash('sha256').update(token).digest('hex')])).rows[0];if(!row?.email){send(401,{error:'Your Gorgon session expired. Sign in to resume this chain.'});return;}
  if(!req.headers['content-type']?.startsWith('application/json')){send(415,{error:'Use application/json.'});return;}if(Number(req.headers['content-length']||0)>limit){req.resume();send(413,{error:'Upload exceeds 12 MiB.'});return;}
  const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>limit){send(413,{error:'Upload exceeds 12 MiB.'});return;}chunks.push(chunk);}let value;try{value=JSON.parse(Buffer.concat(chunks).toString());}catch{send(400,{error:'Invalid image request.'});return;}
  const status=value.operation==='background-status';if(status?!/^[a-f0-9-]{36}$/.test(value.jobId||''):value.operation!=='background'||!Array.isArray(value.files)||value.files.length!==1){send(400,{error:'Process one background image per request.'});return;}
  const accountScope=createHash('sha256').update(row.email.trim().toLowerCase()).digest('hex'),body=status?{operation:'background-status',jobId:value.jobId,accountScope}:{operation:'background-start',files:value.files,accountScope,requestId:/^[a-f0-9-]{36}$/.test(value.requestId||'')?value.requestId:undefined};
  const upstream=await fetcher('http://127.0.0.1:3000/api/bots/frogger/run',{method:'POST',headers:{Authorization:'Bearer '+await serviceToken(),'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});send(upstream.status,await upstream.json());
 })().catch(()=>{if(!res.headersSent)send(503,{error:'The Gorgon backend is temporarily unavailable. Your chain is saved; retry the unfinished link.'});else res.end();});
 });
}
