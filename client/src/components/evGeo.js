import {supabase} from '../supabaseClient';

export function requestGeoCell(){
 return new Promise(resolve=>{
  if(!navigator.geolocation){resolve(null);return;}
  navigator.geolocation.getCurrentPosition(({coords})=>{
   const {latitude,longitude}=coords;
   if(!Number.isFinite(latitude)||!Number.isFinite(longitude)){resolve(null);return;}
   resolve({lat:Math.max(0,Math.min(35,Math.floor((latitude+90)/5))),lon:Math.max(0,Math.min(71,Math.floor((longitude+180)/5)))});
  },()=>resolve(null),{enableHighAccuracy:false,timeout:8000,maximumAge:0});
 });
}

export async function captureEVCell(){
 try {
  const {data,error}=await supabase.rpc('get_ev_geo_preference');
  if(error||!data?.enabled||data.version!=='2026-12-v3')return null;
  if(!navigator.permissions?.query)return null;
  const permission=await navigator.permissions.query({name:'geolocation'});
  if(permission.state!=='granted')return null;
  return await requestGeoCell();
 }catch{return null;}
}

export async function saveEVCell(evId,cellPromise){
 try {
  const cell=await cellPromise;
  if(cell&&evId)await supabase.rpc('record_ev_geo',{p_ev_id:evId,p_lat_cell:cell.lat,p_lon_cell:cell.lon});
 }catch{/* Location must never prevent EV registration. */}
}
