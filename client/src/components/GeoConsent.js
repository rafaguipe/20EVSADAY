import {requestGeoCell} from './evGeo';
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
 if(!user || !pref || pref.userId!==user.id || (invite && pref.decided && pref.version==='2026-12-v3')) return null;
 async function save(enabled){
  setBusy(true);setError('');
  try {
   if(enabled && !(await requestGeoCell())){setError('Localização indisponível ou não autorizada. Você pode tentar novamente no Perfil.');return;}
   const {error}=await supabase.rpc('set_ev_geo_preference',{p_enabled:enabled,p_version:'2026-12-v3'});
   if(error) throw error;
   setPref(p=>({...p,enabled,decided:true,version:'2026-12-v3'}));
   window.dispatchEvent(new Event('ev-geo-preference-changed'));
  } catch(e){setError('Não foi possível salvar sua escolha. Tente novamente.');}
  finally{setBusy(false);}
 }
 return <section style={{padding:16,border:'1px solid var(--app-border)',borderRadius:12,background:'var(--app-card)',color:'var(--app-text)'}}>
 <h3>O EV conecta o mundo</h3>
 <p>Autorize sua região aproximada durante o registro de EVs para construir seu mapa pessoal e contribuir para a pesquisa grupal. O mapa coletivo não exibe sua identidade. Nenhum endereço ou coordenada exata será armazenado. Somente participantes autorizados podem visualizar o mapa coletivo. Se desativar a participação, suas contribuições deixam de integrar o mapa coletivo e você perde acesso aos dados coletivos, mas mantém acesso ao seu histórico pessoal. Você pode alterar sua escolha no Perfil a qualquer momento.</p>
 <p>Participação: {pref.enabled?'ativada':'desativada'}</p>
 {pref.enabled?<button disabled={busy} onClick={()=>save(false)}>Desativar geolocalização</button>:<button disabled={busy} onClick={()=>save(true)}>Continuar e autorizar localização</button>}
 {invite && !pref.enabled && <button disabled={busy} onClick={()=>save(false)}>Continuar sem compartilhar localização</button>}
 {!invite && <button disabled={busy} onClick={async()=>{
 if(!window.confirm('Excluir definitivamente seu histórico geográfico, preservando os EVs?')) return;
 setBusy(true);setError('');
 try {const {error}=await supabase.rpc('delete_my_ev_geo_history');if(error)throw error;window.dispatchEvent(new Event('ev-geo-preference-changed'));}
 catch(e){setError('Não foi possível excluir o histórico.');}
 finally{setBusy(false);}
 }}>Excluir meu histórico geográfico</button>}
 {error && <p role="alert">{error}</p>}
 </section>;
}
