import {requestGeoCell} from './evGeo';
import React, {useEffect,useState} from 'react';
import {supabase} from '../supabaseClient';
import {useAuth} from '../contexts/AuthContext';

export default function GeoConsent({invite=false}) {
 const {user}=useAuth();
 const [pref,setPref]=useState(null);
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  setPref(null);
  if(user) supabase.rpc('get_ev_geo_preference').then(({data,error})=>{
   if(active && !error && data) setPref({ ...data, enabled:data.enabled && data.version==="2026-12-v5", userId:user.id });
  });
  return ()=>{active=false;};
 },[user]);
 if(!user || !pref || pref.userId!==user.id || (invite && pref.decided && pref.version==='2026-12-v5')) return null;
 async function save(enabled){
  setBusy(true);setError('');setNotice('');
  try {
   const {error}=await supabase.rpc('set_ev_geo_preference',{p_enabled:enabled,p_version:'2026-12-v5'});
   if(error) throw error;
   setPref(p=>({...p,enabled,decided:true,version:'2026-12-v5'}));
   window.dispatchEvent(new Event('ev-geo-preference-changed'));
   if(enabled) void requestGeoCell();
  } catch(e){setError('Não foi possível salvar sua escolha. Tente novamente.');}
  finally{setBusy(false);}
 }
 const buttonStyle={padding:'12px 16px',borderRadius:10,font:'inherit',fontWeight:600,cursor:busy?'wait':'pointer',minHeight:44,border:'1px solid var(--app-border)'};
 const primary={...buttonStyle,background:'#236b49',color:'#fff',borderColor:'#236b49'};
 const secondary={...buttonStyle,background:'var(--app-card)',color:'var(--app-text)'};
 return <section aria-labelledby="geo-consent-title" style={{padding:'clamp(16px,4vw,24px)',marginBottom:16,border:'1px solid var(--app-border)',borderRadius:16,background:'var(--app-card)',color:'var(--app-text)',lineHeight:1.6}}>
 <h3 id="geo-consent-title" style={{margin:'0 0 10px',fontSize:20}}>O EV conecta o mundo</h3>
 <p>Participe da pesquisa geográfica e acompanhe a distribuição dos EVs no mundo.</p>
 <ul style={{paddingLeft:20,margin:'12px 0'}}>
 <li>O navegador pode solicitar a localização ao participar ou ao registrar um EV. A adesão não depende de obter a localização imediatamente. No registro de EVs, enviamos somente regiões aproximadas de 5° × 5°, nunca endereços ou coordenadas exatas.</li>
 <li>O mapa coletivo é acessível somente a participantes e mostra contagens por região, imediatamente após cada registro, mesmo quando há apenas um participante. Alterações nas contagens podem revelar quando houve atividade na região. Não exibe nomes ou aliases, mas informações externas podem permitir inferências sobre sua participação. Ao aderir, você autoriza a inclusão do seu histórico geográfico existente.</li>
 <li>Você pode desativar a participação no Perfil. Suas contribuições sairão do mapa coletivo. Seu histórico pessoal será preservado, mas você perderá acesso ao mapa coletivo.</li>
 </ul>
 <p style={{fontSize:14}}>Sem permissão ou localização disponível, seus EVs continuam sendo registrados normalmente.</p>
 {!invite && <p><strong>Participação:</strong> {pref.enabled?'ativada':'desativada'}</p>}
 <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:16}}>
 {pref.enabled?<button type="button" style={secondary} disabled={busy} onClick={()=>save(false)}>Desativar participação</button>:<button type="button" style={primary} disabled={busy} onClick={()=>save(true)}>{busy?'Salvando...':'Participar e continuar'}</button>}
 {invite && !pref.enabled && <button type="button" style={secondary} disabled={busy} onClick={()=>save(false)}>Continuar sem participar</button>}
 {!invite && pref.enabled && <button type="button" style={secondary} disabled={busy} onClick={async()=>{setBusy(true);setError('');setNotice('');try{if(await requestGeoCell(setError))setNotice('Localização disponível. Este teste não salva a região. Registre um novo EV para vê-la em Meu mapa.');}finally{setBusy(false);}}}>Verificar localização</button>}
 {!invite && <button type="button" style={secondary} disabled={busy} onClick={async()=>{
 if(!window.confirm('Excluir definitivamente seu histórico geográfico, preservando os EVs?')) return;
 setBusy(true);setError('');setNotice('');
 try {const {error}=await supabase.rpc('delete_my_ev_geo_history');if(error)throw error;setNotice('Histórico geográfico excluído. Seus EVs foram preservados.');window.dispatchEvent(new Event('ev-geo-preference-changed'));}
 catch(e){setError('Não foi possível excluir o histórico.');}
 finally{setBusy(false);}
 }}>Excluir meu histórico geográfico</button>}
 </div>
 {notice && <p role="status">{notice}</p>}
 {error && <p role="alert">{error}</p>}
 </section>;
}
