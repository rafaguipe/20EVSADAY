import React,{useState} from 'react';
import land from './worldLand.json';
export default function EVWorldMap({rows=[]}){
 const [zoom,setZoom]=useState(1);
 const [center,setCenter]=useState([360,180]);
 const w=720/zoom,h=360/zoom;
 const x=Math.max(0,Math.min(720-w,center[0]-w/2)),y=Math.max(0,Math.min(360-h,center[1]-h/2));
 const max=Math.max(1,...rows.map(r=>Number(r.ev_count)));
 function pan(dx,dy){setCenter([Math.max(w/2,Math.min(720-w/2,x+w/2+dx*w/4)),Math.max(h/2,Math.min(360-h/2,y+h/2+dy*h/4))]);}
 return <div>
 <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
 <button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} onClick={()=>setZoom(z=>Math.min(8,z*2))} disabled={zoom===8} aria-label="Ampliar">+</button>
 <button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} onClick={()=>setZoom(z=>Math.max(1,z/2))} disabled={zoom===1} aria-label="Reduzir">−</button>
 {[[0,-1,'Norte'],[-1,0,'Oeste'],[1,0,'Leste'],[0,1,'Sul']].map(([dx,dy,label])=><button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} key={label} disabled={zoom===1} onClick={()=>pan(dx,dy)}>{label}</button>)}
 <button type="button" style={{minHeight:44,minWidth:44,fontSize:16}} onClick={()=>{setZoom(1);setCenter([360,180]);}}>Mundo</button>
 </div>
 <svg viewBox={[x,y,w,h].join(' ')} width="100%" style={{display:'block',aspectRatio:'2 / 1'}} role="img" aria-label="Mapa mundial de regiões aproximadas de EVs">
 <rect width="720" height="360" fill="var(--app-bg)"/>
 {land.map((d,i)=><path key={i} d={d} fill="var(--app-text)" fillOpacity=".18" fillRule="evenodd" stroke="var(--app-border)" strokeWidth=".5"/>)}
 {rows.map(r=><circle key={r.lat_cell+':'+r.lon_cell} cx={r.lon_cell*10+5} cy={355-r.lat_cell*10} r={Math.sqrt(Number(r.ev_count)/max)*22/zoom} fill="var(--app-accent)" fillOpacity=".7"><title>{r.ev_count} EVs</title></circle>)}
 </svg><small>Made with Natural Earth · Regiões aproximadas</small>
 </div>;
}
