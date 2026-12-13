module.exports = function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='GET')return res.status(405).end();
 const a=req.headers['x-vercel-ip-latitude'], b=req.headers['x-vercel-ip-longitude'];
 if(typeof a!=='string'||typeof b!=='string'||!a.trim()||!b.trim())return res.status(503).json({error:'unavailable'});
 const lat=Number(a),lon=Number(b);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return res.status(503).json({error:'unavailable'});
 return res.status(200).json({lat:Math.min(35,Math.floor((lat+90)/5)),lon:Math.min(71,Math.floor((lon+180)/5))});
};
