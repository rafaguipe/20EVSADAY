import React,{useEffect,useState} from 'react';
import {supabase} from '../supabaseClient';
import {useAuth} from '../contexts/AuthContext';
import EVWorldMap from './EVWorldMap';

export default function CollectiveEVMap(){
 const {user}=useAuth();
 const [period,setPeriod]=useState('all');
 const [result,setResult]=useState(null);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  const refresh=()=>{setResult(null);setRevision(n=>n+1);};
  window.addEventListener('ev-geo-preference-changed',refresh);
  window.addEventListener('focus',refresh);
  const onVisibility=()=>{if(document.visibilityState==='visible')refresh();};
  document.addEventListener('visibilitychange',onVisibility);
  return ()=>{window.removeEventListener('ev-geo-preference-changed',refresh);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',onVisibility);};
 },[]);
 useEffect(()=>{
  let active=true;
  setResult(null);
  if(!user?.id)return;
  const finish=(status,rows=[])=>{if(active)setResult({userId:user.id,period,revision,status,rows});};
  (async()=>{
   try{
    const {data:pref,error}=await supabase.rpc('get_ev_geo_preference');
    if(error){finish('unavailable');return;}
    if(!pref?.enabled||pref.version!=='2026-12-v3'){finish('disabled');return;}
    const {data,error:mapError}=await supabase.rpc('get_collective_ev_geo',{p_period:period});
    if(mapError){finish('unavailable');return;}
    finish('ready',Array.isArray(data)?data:[]);
   }catch{finish('unavailable');}
  })();
  return ()=>{active=false;};
 },[user?.id,period,revision]);
 if(!user)return null;
 const current=result?.userId===user.id&&result.period===period&&result.revision===revision?result:null;
 return <section style={{marginTop:20}}>
 <h3>O EV conecta o mundo</h3>
 <p>Visualização coletiva de regiões aproximadas. Disponível apenas para participantes da pesquisa geográfica.</p>
 {!current?<p>Carregando...</p>:current.status==='disabled'?<p>Ative a participação geográfica no Perfil para acessar o mapa coletivo.</p>:current.status==='unavailable'?<p>Mapa coletivo temporariamente indisponível.</p>:<>
 <label>Período: <select style={{maxWidth:"100%",minHeight:44,fontSize:16}} value={period} onChange={e=>setPeriod(e.target.value)}><option value="all">Histórico completo</option><option value="24h">Dia anterior (UTC)</option></select></label>
 <EVWorldMap collective rows={current.rows}/>
 {!current.rows.length&&<p>Nenhuma região disponível para exibição neste período.</p>}
 <p>Contagens aproximadas, limitadas por participante e arredondadas, atualizadas diariamente. Regiões com dados insuficientes são omitidas. Os valores não representam o total exato de EVs.</p>
 </>}
 </section>;
}
