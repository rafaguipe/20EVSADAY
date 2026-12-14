import React,{useState} from 'react';
import {supabase} from '../supabaseClient';
import {compressExplorerPhoto} from '../utils/explorerPhoto';
import {captureExplorerLocation} from '../utils/explorerLocation';
import {initialExplorerAccess,validateExplorerAccess} from '../utils/explorerAccess';
export default function ExplorerPublish(){
 const [a,setA]=useState(initialExplorerAccess),[photo,setPhoto]=useState(null),[loc,setLoc]=useState(null),[title,setTitle]=useState(''),[story,setStory]=useState(''),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState('');
 const field=(k,v)=>{setA(old=>({...old,[k]:v,confirmed:k==='access'?false:k==='confirmed'?v:old.confirmed}));setConsent(false);};
 const run=async(fn)=>{setBusy(true);setMsg('');try{await fn();}catch(e){setMsg(e.message||'Operação indisponível.');}finally{setBusy(false);}};
 const select=(key,label,options)=><label>{label}<select value={a[key]??''} onChange={e=>field(key,key==='difficulty'?Number(e.target.value):e.target.value)}>{options.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>;
 const suitability=[['desconhecido','Não sei'],['sim','Sim'],['nao','Não']];
 async function publish(e){e.preventDefault();await run(async()=>{
 if(!title.trim())throw new Error('Informe o título.');
 if(!photo)throw new Error('Selecione uma fotografia e aguarde a compressão.');
 if(!loc)throw new Error('Capture o GPS e aguarde a confirmação.');
 if(!consent)throw new Error('Autorize o compartilhamento das coordenadas e da fotografia.');
 const access_details=validateExplorerAccess(a,{publish:true});
 if(!photo||!loc||!consent)throw new Error('Fotografia, GPS e consentimento são necessários.');
 const {data,error}=await supabase.auth.getSession();if(error||!data.session)throw new Error('Entre novamente.');
 const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(photo);});
 const r=await fetch('/api/explorer-media',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({photo:encoded,details:{title,story,lat:loc.lat,lon:loc.lon,consent:'exact-v1',access_details}})});
 if(!r.ok)throw new Error('Não foi possível publicar ('+r.status+').');
 setPhoto(null);setLoc(null);setTitle('');setStory('');setConsent(false);setA(initialExplorerAccess);setMsg('Publicação recebida. Aguarde a disponibilização comunitária.');
 });}
 return <form onSubmit={publish}><h2>Compartilhar local de EV</h2><fieldset disabled={busy}>
 <label>Título<input required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label>
 <label>Relato<textarea maxLength={2000} value={story} onChange={e=>setStory(e.target.value)}/></label>
 <label>Fotografia<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files[0];setPhoto(null);setConsent(false);if(f)run(async()=>setPhoto(await compressExplorerPhoto(f)));}}/></label>
 {photo&&<p>Fotografia preparada: {Math.ceil(photo.size/1024)} KB</p>}
 <button type="button" onClick={()=>run(async()=>{setLoc(null);setConsent(false);setLoc(await captureExplorerLocation());})}>Capturar GPS</button>
 {loc&&<p>Localização: {loc.lat.toFixed(5)}, {loc.lon.toFixed(5)} (precisão {Math.round(loc.accuracy)} m)</p>}
 {select('difficulty','Dificuldade',[['','Selecione'],[1,'Muito fácil'],[2,'Fácil'],[3,'Moderado'],[4,'Difícil'],[5,'Muito difícil']])}
 {select('children','Adequado para crianças?',suitability)}{select('elderly','Adequado para idosos?',suitability)}{select('wheelchair','Acessível para cadeirantes?',suitability)}
 {select('access','Tipo de acesso',[['desconhecido','Não sei'],['publico','Público'],['pago','Público com ingresso'],['privado','Privado ou condomínio'],['autorizacao','Autorização individual']])}
 {select('hoursType','Horários',[['desconhecido','Não sei'],['livre','Livre'],['restrito','Restrito']])}
 {a.hoursType==='restrito'&&<label>Horários<input maxLength={300} required value={a.hours} onChange={e=>field('hours',e.target.value)}/></label>}
 <label>Orientações<textarea maxLength={1000} value={a.directions} onChange={e=>field('directions',e.target.value)}/></label>
 {['publico','pago'].includes(a.access)?<><label><input type="checkbox" checked={a.confirmed} onChange={e=>field('confirmed',e.target.checked)}/>Confirmo acesso público e respeito à privacidade.</label><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>Autorizo compartilhar fotografia, relato e coordenadas exatas com usuários autenticados.</label></>:<p>Este local não pode ser publicado.</p>}
 <button type="submit">Publicar</button>
 <p>Antes de publicar:</p><ul>{[[title.trim(),'Título'],[photo,'Fotografia processada'],[loc,'GPS capturado'],[a.difficulty>=1&&a.difficulty<=5,'Dificuldade'],[['publico','pago'].includes(a.access),'Acesso público'],[a.confirmed,'Confirmação de acesso'],[consent,'Consentimento de compartilhamento'],[a.hoursType!=='restrito'||a.hours.trim(),'Horários']].map(([ok,label])=><li key={label}>{ok?'✓':'Pendente:'} {label}</li>)}</ul></fieldset><p role="status">{msg}</p></form>;
}
