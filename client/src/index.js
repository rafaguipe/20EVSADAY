import React from 'react';
import {createRoot} from 'react-dom/client';
import EVWorldMap from './components/EVWorldMap';
const rows=[{lat_cell:12,lon_cell:26,ev_count:40},{lat_cell:21,lon_cell:39,ev_count:10},{lat_cell:26,lon_cell:17,ev_count:20}];
createRoot(document.getElementById('root')).render(<main style={{fontFamily:'sans-serif','--app-text':'#244059','--app-bg':'#eef6fb','--app-accent':'#157c65','--app-border':'#6a889a'}}>
<h1>Mapa de teste · dados fictícios</h1>
{[320,390,1024].map(width=><section key={width} style={{boxSizing:'border-box',width,maxWidth:'100%',padding:25,marginBottom:20,border:'2px solid #ccd'}}>
<h2>{width} px</h2><EVWorldMap collective rows={rows}/></section>)}</main>);