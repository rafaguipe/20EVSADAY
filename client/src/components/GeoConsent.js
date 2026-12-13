import React, {useEffect,useState} from 'react';
import {supabase} from '../supabaseClient';
import {useAuth} from '../contexts/AuthContext';

export default function GeoConsent({invite=false}) {
 const {user}=useAuth();
 const [pref,setPref]=useState(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  setPref(null);
  if(user) supabase.rpc('get_ev_geo_preference').then(({data,error})=>{
   if(active && !error && data) setPref({ ...data, userId:user.id });
  });
  return ()=>{active=false;};
 },[user]);
 if(!user || !pref || pref.userId!==user.id || (invite && pref.decided)) return null;
 async function save(enabled){
  setBusy(true);setError('');
  try {
   const {error}=await supabase.rpc('set_ev_geo_preference',{p_enabled:enabled,p_version:'2026-12-v1'});
   if(error) throw error;
   setPref(p=>({...p,enabled,decided:true}));
  } catch(e){setError('Não foi possível salvar sua escolha. Tente novamente.');}
  finally{setBusy(false);}
 }
 return <section style={{padding:16,border:'1px solid var(--app-border)',borderRadius:12,background:'var(--app-card)',color:'var(--app-text)'}}>
 <h3>Mapa Mundial do Estado Vibracional</h3>
 <p>Compartilhe sua região aproximada durante o registro de EVs para compor estatísticas coletivas. A participação é voluntária e independente do ranking. Nenhum endereço ou coordenada exata será armazenado. Você pode retirar a autorização e excluir suas contribuições geográficas sem perder seus EVs.</p>
 <p>Participação: {pref.enabled?'ativada':'desativada'}</p>
 {pref.enabled?<button disabled={busy} onClick={()=>save(false)}>Desativar e excluir contribuições geográficas</button>:<button disabled={busy} onClick={()=>save(true)}>Sim, quero contribuir</button>}
 {invite && !pref.enabled && <button disabled={busy} onClick={()=>save(false)}>Agora não</button>}
 {error && <p role="alert">{error}</p>}
 </section>;
}
