import React,{useEffect,useState} from 'react';
import {supabase} from '../supabaseClient';
import {useAuth} from '../contexts/AuthContext';

export default function PersonalEVMap(){
 const {user}=useAuth();
 const [period,setPeriod]=useState('all');
 const [result,setResult]=useState(null);
 useEffect(()=>{
  let active=true;
  setResult(null);
  if(user?.id) supabase.rpc('get_my_ev_geo',{p_period:period}).then(({data,error})=>{
   if(active)setResult({userId:user.id,period,rows:error?[]:data||[],error:!!error});
  }).catch(()=>{if(active)setResult({userId:user.id,period,rows:[],error:true});});
  return ()=>{active=false;};
 },[user?.id,period]);
 const current=result?.userId===user?.id&&result?.period===period?result:null;
 const rows=current?.rows||[];
 const max=Math.max(1,...rows.map(r=>Number(r.ev_count)));
 return <section style={{marginTop:20,color:'var(--app-text)'}}>
 <h3>Meu histórico geográfico</h3>
 <label>Período: <select value={period} onChange={e=>setPeriod(e.target.value)}>
 <option value="all">Todo o histórico</option><option value="24h">Últimas 24 horas</option><option value="7d">Últimos 7 dias</option><option value="30d">Últimos 30 dias</option>
 </select></label>
 {!current?<p>Carregando...</p>:current.error?<p role="alert">Histórico geográfico indisponível.</p>:!rows.length?<p>Nenhum EV com localização neste período.</p>:<>
 <p>{rows.reduce((sum,r)=>sum+Number(r.ev_count),0)} EVs com região registrada.</p>
 <svg viewBox="0 0 720 360" width="100%" role="img" aria-label="Distribuição de EVs em grade de latitude e longitude">
 <rect width="720" height="360" fill="var(--app-bg)" stroke="var(--app-border)"/>
 {Array.from({length:13},(_,i)=><line key={'x'+i} x1={i*60} x2={i*60} y1="0" y2="360" stroke="var(--app-border)"/>)}
 {Array.from({length:7},(_,i)=><line key={'y'+i} y1={i*60} y2={i*60} x1="0" x2="720" stroke="var(--app-border)"/>)}
 {rows.map(r=><circle key={r.lat_cell+':'+r.lon_cell} cx={r.lon_cell*10+5} cy={355-r.lat_cell*10} r={Math.sqrt(Number(r.ev_count)/max)*22} fill="var(--app-accent)" fillOpacity=".65"><title>{r.ev_count} EVs</title></circle>)}
 </svg>
 <p>Grade geográfica aproximada de 5°; área dos círculos proporcional à contagem.</p>
 <details><summary>Dados por região</summary><table><thead><tr><th>Latitude inicial</th><th>Longitude inicial</th><th>EVs</th></tr></thead><tbody>{rows.map(r=><tr key={r.lat_cell+':'+r.lon_cell}><td>{r.lat_cell*5-90}°</td><td>{r.lon_cell*5-180}°</td><td>{r.ev_count}</td></tr>)}</tbody></table></details>
 </>}
 </section>;
}
