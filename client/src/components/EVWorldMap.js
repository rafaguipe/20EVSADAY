import React,{useState} from 'react';
import land from './worldLand.json';
export default function EVWorldMap({rows=[],collective=false}){
 const [zoom,setZoom]=useState(1);
 const [center,setCenter]=useState([360,180]);
 const w=720/zoom,h=360/zoom;
 const x=Math.max(0,Math.min(720-w,center[0]-w/2)),y=Math.max(0,Math.min(360-h,center[1]-h/2));
 const max=Math.max(1,...rows.map(r=>Number(r.ev_count)));
 function pan(dx,dy){setCenter([Math.max(w/2,Math.min(720-w/2,x+w/2+dx*w/4)),Math.max(h/2,Math.min(360-h/2,y+h/2+dy*h/4))]);}
 return <div style={{minWidth:0,maxWidth:"100%"}}>
 <div role="group" aria-label="Navegação do mapa" style={{display:'flex',gap:6,flexWrap:'wrap'}}>
 <button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} onClick={()=>setZoom(z=>Math.min(8,z*2))} disabled={zoom===8} aria-label="Ampliar">+</button>
 <button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} onClick={()=>setZoom(z=>Math.max(1,z/2))} disabled={zoom===1} aria-label="Reduzir">−</button>
 {[[0,-1,'Norte'],[-1,0,'Oeste'],[1,0,'Leste'],[0,1,'Sul']].map(([dx,dy,label])=><button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} key={label} disabled={zoom===1} onClick={()=>pan(dx,dy)}>{label}</button>)}
 <button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} onClick={()=>{setZoom(1);setCenter([360,180]);}}>Mundo</button>
 </div>
 <svg viewBox={[x,y,w,h].join(' ')} width="100%" style={{display:'block',aspectRatio:'2 / 1'}} role="img" aria-label="Mapa mundial de regiões aproximadas de EVs">
 <rect width="720" height="360" fill="var(--app-bg)"/>
 {land.map((d,i)=><path key={i} d={d} fill="var(--app-text)" fillOpacity=".18" fillRule="evenodd" stroke="var(--app-border)" strokeWidth=".5"/>)}
 {[...rows].sort((a,b)=>Number(b.ev_count)-Number(a.ev_count)).map(r=><circle key={r.lat_cell+':'+r.lon_cell} cx={r.lon_cell*10+5} cy={355-r.lat_cell*10} r={Math.sqrt(Number(r.ev_count)/max)*22/zoom} fill="var(--app-accent)" fillOpacity=".7"><title>{collective?"≈ ":""}{r.ev_count} EVs</title></circle>)}
 </svg><small>Made with Natural Earth · Regiões aproximadas</small>
 {rows.length>0 && <details style={{marginTop:12}}>
  <summary style={{cursor:'pointer',padding:'12px 0'}}>{collective?'Contagens aproximadas por região':'Dados por região'}</summary>
  <div style={{overflowX:'auto'}}>
   <table style={{width:'100%',fontVariantNumeric:'tabular-nums'}}>
    <caption>Limites das células de 5°</caption>
    <thead><tr><th scope="col">Latitude</th><th scope="col">Longitude</th><th scope="col">{collective?'EVs (aprox.)':'EVs'}</th></tr></thead>
    <tbody>{rows.map(r=>{
     const south=r.lat_cell*5-90,west=r.lon_cell*5-180;
     return <tr key={r.lat_cell+':'+r.lon_cell}>
      <td>{south}° a {south+5}°</td><td>{west}° a {west+5}°</td><td>{r.ev_count}</td>
     </tr>;
    })}</tbody>
   </table>
  </div>
 </details>}
 </div>;
}
