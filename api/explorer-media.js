// Read-only endpoint. Explicit staging guard prevents accidental production access.
module.exports = async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='GET')return res.status(405).end();
 const url=process.env.REACT_APP_SUPABASE_URL;
 const key=process.env.EXPLORER_STAGING_SERVICE_KEY;
 if(url!=='https://pemitpmighbwlsapgtcy.supabase.co'||!key)return res.status(503).end();
 const token=req.headers.authorization;
 const id=req.query.id;
 if(typeof token!=='string'||!token.startsWith('Bearer ')||typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return res.status(400).end();
 try {
 const auth=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:token}});
 if(!auth.ok)return res.status(401).end();
 const user=await auth.json();
 if(!user.id)return res.status(401).end();
 const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'};
 const check=await fetch(url+'/rest/v1/rpc/explorer_media',{method:'POST',headers,body:JSON.stringify({p_actor:user.id,p_action:'read',p_id:id,p_data:{}})});
 if(!check.ok||await check.json()!==true)return res.status(404).end();
 const photo=await fetch(url+'/storage/v1/object/authenticated/ev-explorer/'+id+'.webp',{headers});
 if(!photo.ok)return res.status(404).end();
 res.setHeader('Content-Type','image/webp');
 res.setHeader('X-Content-Type-Options','nosniff');
 return res.status(200).send(Buffer.from(await photo.arrayBuffer()));
 }catch{return res.status(502).end();}
};
