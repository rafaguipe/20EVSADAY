import React,{useState} from 'react';
import PersonalEVMap from '../components/PersonalEVMap';
import CollectiveEVMap from '../components/CollectiveEVMap';

export default function Mapa(){
 const [view,setView]=useState('personal');
 return <main style={{maxWidth:1000,margin:'0 auto',padding:'20px 12px 100px',color:'var(--app-text)',boxSizing:'border-box'}}>
 <h1 style={{fontSize:24,textAlign:'center'}}>Mapa</h1>
 <div role="group" aria-label="Tipo de mapa" style={{display:'flex',gap:8,marginBottom:16}}>
 { [['personal','Meu mapa'],['collective','Mapa coletivo']].map(([id,label])=><button key={id} type="button" aria-pressed={view===id} onClick={()=>setView(id)} style={{flex:1,minHeight:44,padding:10,font:'inherit',fontWeight:600,border:'1px solid var(--app-border)',borderRadius:10,color:'var(--app-text)',background:view===id?'var(--app-soft)':'var(--app-card)',cursor:'pointer'}}>{label}</button>)}
 </div>
 <section style={{background:'var(--app-card)',border:'1px solid var(--app-border)',borderRadius:14,padding:'clamp(8px,3vw,20px)'}}>
 {view==='personal'?<PersonalEVMap/>:<CollectiveEVMap/>}
 </section>
 </main>;
}
