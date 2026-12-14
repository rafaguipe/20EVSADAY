const {randomUUID}=require('node:crypto');
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Accept only simple, nonanimated WebP bitstreams without metadata chunks.
function validPhoto(b){
 if(b.length<30||b.length>102400||b.toString('ascii',0,4)!=='RIFF'||b.readUInt32LE(4)!==b.length-8||b.toString('ascii',8,12)!=='WEBP')return false;
 const type=b.toString('ascii',12,16),n=b.readUInt32LE(16);
 if(20+n+(n%2)!==b.length)return false;
 let w,h;
 if(type==='VP8 '&&n>=10&&!(b[20]&1)&&b[23]===157&&b[24]===1&&b[25]===42){w=b.readUInt16LE(26)&16383;h=b.readUInt16LE(28)&16383;}
 else if(type==='VP8L'&&n>=5&&b[20]===47){const v=b.readUInt32LE(21);w=(v&16383)+1;h=((v>>>14)&16383)+1;if(v>>>29)return false;}
 else return false;
 return w>0&&h>0&&w<=800&&h<=600;
}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(!['GET','POST','DELETE'].includes(req.method))return res.status(405).end();
 const url=process.env.REACT_APP_SUPABASE_URL,key=process.env.EXPLORER_STAGING_SERVICE_KEY;
 if(url!=='https://pemitpmighbwlsapgtcy.supabase.co'||!key)return res.status(503).end();
 const token=req.headers.authorization;
 if(typeof token!=='string'||!token.startsWith('Bearer '))return res.status(401).end();
 const id=req.method==='POST'?randomUUID():req.query.id;
 if(typeof id!=='string'||!uuid.test(id))return res.status(400).end();
 try{
 const auth=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:token}});
 if(!auth.ok)return res.status(401).end();
 const user=await auth.json();if(!uuid.test(user.id||''))return res.status(401).end();
 const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'};
 const rpc=async(action,data={})=>{const r=await fetch(url+'/rest/v1/rpc/explorer_media',{method:'POST',headers,body:JSON.stringify({p_actor:user.id,p_action:action,p_id:id,p_data:data})});if(!r.ok)throw new Error('rpc');return await r.json()===true;};
 const object=url+'/storage/v1/object/ev-explorer/'+id+'.webp';
 if(req.method==='GET'){
 if(!await rpc('read'))return res.status(404).end();
 const r=await fetch(url+'/storage/v1/object/authenticated/ev-explorer/'+id+'.webp',{headers});
 if(!r.ok)return res.status(404).end();
 res.setHeader('Content-Type','image/webp');res.setHeader('X-Content-Type-Options','nosniff');return res.status(200).send(Buffer.from(await r.arrayBuffer()));
 }
 if(req.method==='DELETE'){
 if(!await rpc('remove'))return res.status(404).end();
 const r=await fetch(object,{method:'DELETE',headers});
 return res.status(r.ok||r.status===404?204:502).end();
 }
 const body=req.body;
 if(!body||typeof body.photo!=='string'||body.photo.length>136536||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.photo))return res.status(400).end();
 const photo=Buffer.from(body.photo,'base64'),d=body.details,a=d?.access_details;
 if(!validPhoto(photo)||!d||d.consent!=='exact-v1'||!['publico','pago'].includes(a?.access)||a.confirmed!==true||typeof d.title!=='string'||!d.title.trim()||d.title.length>120||typeof d.story!=='string'||d.story.length>2000||!Number.isFinite(d.lat)||Math.abs(d.lat)>90||!Number.isFinite(d.lon)||Math.abs(d.lon)>180)return res.status(400).end();
 const uploaded=await fetch(object,{method:'POST',headers:{...headers,'Content-Type':'image/webp','x-upsert':'false'},body:photo});
 if(!uploaded.ok)return res.status(502).end();
 let published;
 try{published=await rpc('publish',d);}catch{return res.status(502).end();}
 if(!published){await fetch(object,{method:'DELETE',headers});return res.status(400).end();}
 return res.status(201).json({id});
 }catch{return res.status(502).end();}
};
module.exports.validPhoto=validPhoto;
