import React,{useEffect,useState} from 'react';
import {supabase} from '../supabaseClient';
import {useAuth} from '../contexts/AuthContext';
import EVWorldMap from './EVWorldMap';

export default function CollectiveEVMap(){
 const {user}=useAuth();
 const [period,setPeriod]=useState('7d');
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
    if(period==='7d'&&!data?.length){
     const {data:history,error:historyError}=await supabase.rpc('get_collective_ev_geo',{p_period:'all'});
     if(!historyError&&history?.length){if(active)setResult({userId:user.id,period,revision,status:'fallback',rows:history});return;}
    }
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
 <div role="group" aria-label="Período coletivo" style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}}>
 { [['7d','Últimos 7 dias'],['24h','Últimas 24 horas'],['all','Histórico']].map(([id,label])=><button key={id} type="button" aria-pressed={period===id} onClick={()=>setPeriod(id)} style={{minHeight:44,padding:'8px 12px',font:'inherit',border:'1px solid var(--app-border)',borderRadius:8,color:'var(--app-text)',background:period===id?'var(--app-soft)':'var(--app-card)'}}>{label}</button>)}
 </div>
 {current.status==='fallback'&&<p>Dados insuficientes nos últimos 7 dias. Exibindo histórico completo.</p>}
 <p>Períodos calculados até a última referência diária (00:00 UTC).</p>
 {current.rows.length?<EVWorldMap collective rows={current.rows}/>:<div role="status" style={{textAlign:'center',padding:'32px 12px',background:'var(--app-soft)',borderRadius:12}}>
 <h3>Aguardando contribuições da comunidade</h3>
 <p>Os resultados aparecem quando pelo menos cinco participantes diferentes e dez EVs contabilizados atendem aos critérios de privacidade na mesma região.</p>
 <p><strong>Sua participação está ativa.</strong> Continue registrando seus EVs.</p>
 </div>}
 <p>Contagens aproximadas, limitadas por participante e arredondadas, atualizadas diariamente. Regiões com dados insuficientes são omitidas. Os valores não representam o total exato de EVs.</p>
 </>}
 </section>;
}
