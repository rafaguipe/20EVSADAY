import EVWorldMap from './EVWorldMap';
import React,{useEffect,useState} from 'react';
import {supabase} from '../supabaseClient';
import {useAuth} from '../contexts/AuthContext';

export default function PersonalEVMap(){
 const {user}=useAuth();
 const [period,setPeriod]=useState('all');
 const [result,setResult]=useState(null);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{const refresh=()=>{setResult(null);setRevision(n=>n+1);};window.addEventListener('ev-geo-preference-changed',refresh);window.addEventListener('focus',refresh);return ()=>{window.removeEventListener('ev-geo-preference-changed',refresh);window.removeEventListener('focus',refresh);};},[]);
 useEffect(()=>{
  let active=true;
  setResult(null);
  if(user?.id) supabase.rpc('get_my_ev_geo',{p_period:period}).then(({data,error})=>{
   if(active)setResult({userId:user.id,period,rows:error?[]:data||[],error:!!error});
  }).catch(()=>{if(active)setResult({userId:user.id,period,rows:[],error:true});});
  return ()=>{active=false;};
 },[user?.id,period,revision]);
 const current=result?.userId===user?.id&&result?.period===period?result:null;
 const rows=current?.rows||[];
 return <section style={{marginTop:20,color:'var(--app-text)'}}>
 <h3>Meu histórico geográfico</h3>
 <label>Período: <select value={period} onChange={e=>setPeriod(e.target.value)}>
 <option value="all">Todo o histórico</option><option value="24h">Últimas 24 horas</option><option value="7d">Últimos 7 dias</option><option value="30d">Últimos 30 dias</option>
 </select></label>
 {!current?<p>Carregando...</p>:current.error?<p role="alert">Histórico geográfico indisponível.</p>:!rows.length?<p>Nenhum EV com localização neste período.</p>:<>
 <p>{rows.reduce((sum,r)=>sum+Number(r.ev_count),0)} EVs com região registrada.</p>
 <EVWorldMap rows={rows}/>
 <p>Grade geográfica aproximada de 5°; área dos círculos proporcional à contagem.</p>
 <details><summary>Dados por região</summary><div style={{overflowX:'auto'}}><table><thead><tr><th>Latitude inicial</th><th>Longitude inicial</th><th>EVs</th></tr></thead><tbody>{rows.map(r=><tr key={r.lat_cell+':'+r.lon_cell}><td>{r.lat_cell*5-90}°</td><td>{r.lon_cell*5-180}°</td><td>{r.ev_count}</td></tr>)}</tbody></table></div></details>
 </>}
 </section>;
}
