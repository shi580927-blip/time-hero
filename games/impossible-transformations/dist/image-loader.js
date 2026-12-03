// Image requests are shared; a selected result takes priority over background prefetch.
export function createImageLoader(makeImage=()=>new Image()){
 const images=new Map();
 function load(src,priority='high'){
  const cached=images.get(src);
  if(cached){if(priority==='high')cached.image.fetchPriority='high';return cached.promise;}
  const image=makeImage();image.decoding='async';image.fetchPriority=priority;
  const entry={image,promise:null};
  entry.promise=new Promise((resolve,reject)=>{
   image.onload=async()=>{try{if(image.decode)await image.decode();resolve();}catch(error){images.delete(src);reject(error);}};
   image.onerror=()=>{images.delete(src);reject(new Error('Не удалось загрузить рисунок'));};
  });
  images.set(src,entry);image.src=src;return entry.promise;
 }
 async function prefetch(sources){for(const src of [...new Set(sources)]){try{await load(src,'low');}catch{}}}
 return {load,prefetch};
}
