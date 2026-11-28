/* Download public MP4s two at a time; keep bytes on disk, not all in RAM. */
(()=>{
 'use strict';
 const pending=[],known=new Set(),ready=new Set(),activeURLs=new Map();
 // Begin as soon as the document is interactive instead of waiting for every
 // image, font, and audio asset to finish loading.
 let running=0,started=document.readyState!=='loading',cachePromise;
 const cache=()=>cachePromise||(cachePromise=caches.open('rainfalling-mp4-v1'));
 async function attach(video){
  const url=video.dataset.preloadSource||video.getAttribute('src')?.split('#')[0];
  if(!ready.has(url)||activeURLs.has(video)||!video.isConnected||!video.paused||video.currentTime>0)return;
  video.dataset.preloadSource=url;
  try{
   const response=await (await cache()).match(url);if(!response||!video.isConnected||activeURLs.has(video)||!video.paused)return;
   const blob=await response.blob();if(!video.isConnected||activeURLs.has(video)||!video.paused||video.currentTime>0)return;
   const local=URL.createObjectURL(blob);activeURLs.set(video,local);video.src=local;video.preload='auto';video.load();
   if(video.autoplay)video.play().catch(()=>{});
  }catch{/* The original network source remains available. */}
 }
 function refresh(){
  for(const [video,url] of activeURLs)if(!video.isConnected){URL.revokeObjectURL(url);activeURLs.delete(video)}
  document.querySelectorAll('video[data-rotation-loop]').forEach(attach);
 }
 async function pump(){
  if(!started||!('caches' in window))return;
  while(running<2&&pending.length){
   const url=pending.shift();running++;
   (async()=>{
    try{
     const store=await cache();let response=await store.match(url);
     if(!response){response=await fetch(url,{credentials:'same-origin'});if(!response.ok||response.status!==200)throw Error('Video unavailable');await store.put(url,response)}
     ready.add(url);refresh();
    }catch{known.delete(url)}finally{running--;pump()}
   })();
  }
 }
 globalThis.RainMediaPreload={enqueue(people,draft){
  if(draft)return;
  // Covers first, then the remaining views in each gallery.
  const assets=[...people.map(p=>p.assets[0]),...people.flatMap(p=>p.assets.slice(1))];
  for(const asset of assets){if(asset?.type!=='mp4'||!asset.url)continue;const url=asset.url.split('#')[0];if(!known.has(url)){known.add(url);pending.push(url)}}
  pump();
 }};
 addEventListener('DOMContentLoaded',()=>{started=true;pump()},{once:true});
 new MutationObserver(refresh).observe(document.body,{childList:true,subtree:true});
})();
