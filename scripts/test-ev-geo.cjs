const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('client/src/components/evGeo.js','utf8').replace(/^import .*$/m,'').replaceAll('export function','function').replaceAll('export async function','async function');
const nav={},calls=[];
let pref={enabled:true,version:'2026-12-v3'};
const api={rpc:async(name,args)=>{calls.push([name,args]);return {data:name==='record_ev_geo_checked'?true:pref}}};
const {captureEVCell,saveEVCell,requestGeoCell}=new Function('navigator','supabase',source+';return {captureEVCell,saveEVCell,requestGeoCell}')(nav,api);
(async()=>{
 assert.equal(await requestGeoCell(),null);
 let reads=0;
 nav.geolocation={getCurrentPosition(ok){reads++;ok({coords:{latitude:-26.9,longitude:-49.1}})}};
 pref.enabled=false;assert.equal(await captureEVCell(),null);
 pref.enabled=true;pref.version='old';assert.equal(await captureEVCell(),null);
 pref.version='2026-12-v3';
 for(const state of ['denied']){
  nav.permissions={query:async()=>({state})};assert.equal(await captureEVCell(),null);
 }
 assert.equal(reads,0);
 nav.permissions={query:async()=>({state:'prompt'})};
 assert.deepEqual(await captureEVCell(),{lat:12,lon:26});
 assert.equal(reads,1);
 const savedLocation=nav.geolocation.getCurrentPosition;
 nav.geolocation.getCurrentPosition=(_,fail)=>fail({code:1});
 let message='';
 assert.equal(await captureEVCell(reason=>{message=reason}),null);
 assert.match(message,/bloqueada/);
 nav.geolocation.getCurrentPosition=savedLocation;
 for(const permissions of [undefined,{query:async()=>{throw Error()}},{query:async()=>({state:'granted'})}]){
  nav.permissions=permissions;assert.deepEqual(await captureEVCell(),{lat:12,lon:26});
 }
 assert.equal(await saveEVCell(9,captureEVCell()),true);
 assert.deepEqual(calls.at(-1),['record_ev_geo_checked',{p_ev_id:9,p_lat_cell:12,p_lon_cell:26}]);
 for(const [latitude,longitude,result] of [[90,180,{lat:35,lon:71}],[-90,-180,{lat:0,lon:0}],[91,0,null],[0,181,null],[NaN,0,null]]){
  nav.geolocation.getCurrentPosition=ok=>ok({coords:{latitude,longitude}});
  assert.deepEqual(await requestGeoCell(),result);
 }
 nav.geolocation.getCurrentPosition=(_,fail)=>fail();assert.equal(await captureEVCell(),null);
 for(const [code,word] of [[1,'bloqueada'],[2,'indisponível'],[3,'esgotado']]){
  nav.geolocation.getCurrentPosition=(_,fail)=>fail({code});
  let reason='';
  assert.equal(await requestGeoCell(msg=>{reason=msg}),null);
  assert.ok(reason.includes(word));
 }
 api.rpc=async()=>{throw Error()};assert.equal(await captureEVCell(),null);
 assert.equal(await saveEVCell(9,Promise.resolve({lat:1,lon:1})),false);
 api.rpc=async()=>({data:false});
 assert.equal(await saveEVCell(9,Promise.resolve({lat:1,lon:1})),false);
 assert.equal(await saveEVCell(9,Promise.resolve(null)),null);
 console.log('geo checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
