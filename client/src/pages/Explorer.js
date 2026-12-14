import React,{useEffect,useState,useCallback} from 'react';
import {supabase} from '../supabaseClient';
import ExplorerPublish from '../components/ExplorerPublish';
import {fetchExplorerPhoto} from '../utils/explorerMedia';
function Photo({id}){
 const [src,setSrc]=useState('');useEffect(()=>{const c=new AbortController();let url;fetchExplorerPhoto(id,c.signal).then(b=>{if(!c.signal.aborted){url=URL.createObjectURL(b);setSrc(url);}}).catch(()=>{});return()=>{c.abort();if(url)URL.revokeObjectURL(url);};},[id]);
 return src?<img src={src} alt="Local compartilhado" style={{width:'100%',maxWidth:800,borderRadius:8}}/>:<p>Fotografia indisponível ou carregando.</p>;
}
export default function Explorer(){
 const [tab,setTab]=useState('community'),[rows,setRows]=useState([]),[msg,setMsg]=useState(''),[offset,setOffset]=useState(0);
 const load=useCallback(async()=>{setMsg('');const {data,error}=await supabase.rpc('explorer_list',{p_mine:tab==='mine',p_offset:offset});if(error){setRows([]);setMsg('Não foi possível carregar os locais.');}else setRows(data||[]);},[tab,offset]);
 useEffect(()=>{if(tab!=='publish')load();},[tab,load]);
 async function remove(id){if(!window.confirm('Remover esta publicação da comunidade?'))return;const {data}=await supabase.auth.getSession();if(!data.session)return;const r=await fetch('/api/explorer-media?id='+encodeURIComponent(id),{method:'DELETE',headers:{Authorization:'Bearer '+data.session.access_token}});await load();if(!r.ok)setMsg('Não foi possível confirmar a exclusão completa.');}
 return <section style={{maxWidth:800,margin:'auto',padding:'16px 16px 100px'}}><h1>EV Explorer</h1><p>Experiências compartilhadas em locais de acesso público. Verifique as condições antes de visitar.</p><nav aria-label="EV Explorer">{[['community','Comunidade'],['mine','Minhas publicações'],['publish','Compartilhar']].map(([v,t])=><button key={v} onClick={()=>{setRows([]);setOffset(0);setTab(v);}} aria-pressed={tab===v}>{t}</button>)}</nav>{tab==='publish'?<ExplorerPublish/>:<><button onClick={load}>Atualizar</button><p role="status">{msg}</p>{rows.map(r=><article key={r.id} style={{padding:12,border:'1px solid currentColor',margin:'12px 0',borderRadius:8}}><h2>{r.title}</h2><Photo id={r.id}/><p>{r.story}</p><p>{r.status==='waiting'?'Aguardando publicação':r.status==='review'?'Em revisão':'Disponível'}</p><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.lat+','+r.lon)} target="_blank" rel="noopener noreferrer">Ver localização no mapa</a>{r.mine&&<button onClick={()=>remove(r.id)}>Remover</button>}</article>)}{offset>0&&<button onClick={()=>setOffset(Math.max(0,offset-20))}>Anterior</button>}{rows.length===20&&<button onClick={()=>setOffset(offset+20)}>Próxima</button>}</>}</section>;
}
