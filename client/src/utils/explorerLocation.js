export function captureExplorerLocation(){
 return new Promise((resolve,reject)=>{
  if(!navigator.geolocation)return reject(new Error('Localização indisponível neste dispositivo.'));
  navigator.geolocation.getCurrentPosition(({coords})=>{
   const {latitude,longitude,accuracy}=coords;
   if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||!Number.isFinite(accuracy)||Math.abs(latitude)>90||Math.abs(longitude)>180||accuracy>100)
    return reject(new Error('Precisão insuficiente. Tente novamente em local aberto.'));
   resolve({lat:latitude,lon:longitude,accuracy});
  },err=>reject(new Error(err.code===1?'Permissão de localização negada.':'Não foi possível obter a localização precisa.')),{enableHighAccuracy:true,maximumAge:0,timeout:20000});
 });
}
