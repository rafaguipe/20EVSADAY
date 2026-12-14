import {supabase} from '../supabaseClient';
export async function fetchExplorerPhoto(id,signal){
 const {data,error}=await supabase.auth.getSession();
 if(error||!data.session)throw new Error('Entre novamente para visualizar a fotografia.');
 const response=await fetch('/api/explorer-media?id='+encodeURIComponent(id),{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store',signal});
 if(!response.ok)throw new Error('Fotografia indisponível.');
 const blob=await response.blob();
 if(blob.type!=='image/webp'||blob.size>153600)throw new Error('Fotografia inválida.');
 return blob;
}
