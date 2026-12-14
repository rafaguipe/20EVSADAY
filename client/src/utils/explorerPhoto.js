export async function compressExplorerPhoto(file) {
 if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20*1024*1024) throw new Error('Selecione uma imagem JPEG, PNG ou WebP de até 20 MB.');
 const bitmap = await createImageBitmap(file);
 try {
  const scale = Math.min(1,800/bitmap.width,600/bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext('2d');
  if(!ctx) throw new Error('Não foi possível processar a foto.');
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  for(const quality of [0.8,0.65,0.5,0.35,0.2]){
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
   if(blob && blob.type==='image/webp' && blob.size<=100*1024)return blob;
  }
  throw new Error('Não foi possível reduzir a imagem a 100 KB.');
 } finally {bitmap.close();}
}
