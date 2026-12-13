import {supabase} from '../supabaseClient';

export function requestGeoCell(onFailure=()=>{}){
 return new Promise(done=>{
  let finished=false;
  const timer=setTimeout(()=>fail(3),15000);
  const resolve=value=>{if(finished)return;finished=true;clearTimeout(timer);done(value);};
  function fail(code){
   if(finished)return;
   resolve(null);
   onFailure(code===1?'Localização bloqueada. Permita o acesso nas configurações do site.':
    code===3?'Tempo esgotado ao buscar a localização. Tente novamente.':
    'Localização indisponível. Confira se o serviço de localização do dispositivo está ativo.');
  }
  if(!navigator.geolocation){fail(2);return;}
  try {navigator.geolocation.getCurrentPosition(({coords})=>{
   const {latitude,longitude}=coords;
   if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180){fail(2);return;}
   resolve({lat:Math.max(0,Math.min(35,Math.floor((latitude+90)/5))),lon:Math.max(0,Math.min(71,Math.floor((longitude+180)/5)))});
  },error=>fail(error?.code),{enableHighAccuracy:false,timeout:8000,maximumAge:0});} catch {fail(2);}
 }).catch(()=>null);
}

export async function captureEVCell(onFailure=()=>{}){
 try {
  const {data,error}=await supabase.rpc('get_ev_geo_preference');
  if(error||!data){onFailure('Não foi possível consultar a participação geográfica.');return null;}
  if(!data.enabled||data.version!=='2026-12-v5')return null;
  if(navigator.permissions?.query){
   try {
    const permission=await navigator.permissions.query({name:'geolocation'});
    if(permission.state==='denied'){
     onFailure('Permita a localização nas configurações deste site e verifique no Perfil.');
     return null;
    }
   }catch{
    // Some mobile browsers support geolocation but not this permission descriptor.
   }
  }
  return await requestGeoCell(onFailure);
 }catch{onFailure("Localização indisponível.");return null;}
}

export async function saveEVCell(evId,cellPromise){
 try {
  const cell=await cellPromise;
  if(!cell||!evId)return null;
  const {data,error}=await supabase.rpc('record_ev_geo_checked',{
   p_ev_id:evId,p_lat_cell:cell.lat,p_lon_cell:cell.lon
  });
  if(!error && data===true) window.dispatchEvent(new Event('ev-geo-preference-changed'));
  return !error && data===true;
 }catch{return false;}
}
