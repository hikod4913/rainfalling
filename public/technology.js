 'use strict';
(() => {
const root=document.documentElement,sections=magicSections,pages=[$('#home'),...sections];
sections.forEach(section=>{const shell=document.createElement('div');shell.className='stage-content';shell.append(...section.childNodes);section.append(shell)});
const state=RainBook.createBookState(pages.length),loader=$('#memory-loader'),enter=$('#enter-memory');
const book=$('#memory-book'),turn=$('#book-turn'),magic=$('#book-magic');
const names=['序章 · 雨落傾城','關於雨落','回憶篇章','雨落成員','公會好友','未完待續'];
let entered=false,busy=false;
const pickReturn=RainBook.createEffectPicker(RainBook.returnEffects);
const pickSigil=RainBook.createEffectPicker(RainSigils.effects);
const {turn:turnTime,fade:fadeTime,reveal:revealTime,sigilFade}=RainBook.timings;
function sizeBook(){
 const height=Math.round(window.visualViewport?.height||innerHeight);
 root.style.setProperty('--book-viewport',height+'px');
 root.style.setProperty('--book-header',$('body > header').getBoundingClientRect().height+'px');
}
sizeBook();addEventListener('resize',sizeBook);window.visualViewport?.addEventListener('resize',sizeBook);

if('scrollRestoration' in history)history.scrollRestoration='manual';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function render(){
 pages.forEach((page,i)=>{page.hidden=i!==state.current;page.inert=i!==state.current});
 $('#book-prev').disabled=state.current===0||busy;
 $('#book-next').disabled=state.current===pages.length-1||busy;
 $('#book-page').textContent=names[state.current]+' · '+(state.current+1)+' / '+pages.length;
 $$('#main-nav a').forEach(a=>{const active=a.hash==='#'+pages[state.current].id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('.scroll-progress').style.transform=`scaleX(${(state.current+1)/pages.length})`;
}
function stamp(page){
 if(page.querySelector('.unlocked-seal'))return;
 const seal=document.createElement('div');seal.className='unlocked-seal';
 seal.innerHTML='<span aria-hidden="true"><svg viewBox="0 0 100 100" width="44" height="44" focusable="false"><path d="M50 15 60 40 87 42 66 59 73 85 50 70 27 85 34 59 13 42 40 40Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 15 50 52 87 42 50 52 73 85 50 52 27 85 50 52 13 42M50 52 50 70M50 52 40 40M50 52 60 40M50 52 34 59M50 52 66 59" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span><small>記憶已解鎖</small>';
 page.append(seal);
}
async function unlock(index){
 const bounds=book.getBoundingClientRect();
 Object.assign(magic.style,{top:bounds.top+'px',left:bounds.left+'px',width:bounds.width+'px',height:bounds.height+'px',right:'auto',bottom:'auto'});
 const effect=pickSigil();
 magic.dataset.sigil=effect;
 $('#book-sigil').innerHTML=RainSigils.artwork(effect);
 $('#book-magic-name').textContent=names[index];
 magic.style.setProperty('--sigil-duration',revealTime+'ms');
 magic.style.setProperty('--sigil-fade',sigilFade+'ms');
 magic.classList.add('is-active');
 try{
  await sleep(revealTime-sigilFade);
  magic.classList.add('sigil-fading');await sleep(sigilFade);
 }finally{magic.classList.remove('is-active','sigil-fading')}
}
function printLeaf(page){
 const leaf=turn.querySelector('.turn-leaf');leaf.replaceChildren();
 // Blank paper strips preserve the hinge and hide content during the turn.
 const back=turn.dataset.direction==='back';
 const width=parseFloat(turn.style.width)/(matchMedia('(max-width:760px)').matches?1:2);
 const count=20,ribbonWidth=width/count;
 turn.style.setProperty('--ribbon-width',ribbonWidth+'px');
 let parent=leaf;
 for(let index=0;index<count;index++){
  const ribbon=document.createElement('div');ribbon.className='paper-ribbon';
  const skin=document.createElement('div');skin.className='paper-skin';
  const print=document.createElement('div');print.className='leaf-print'+(page.id==='home'?' exhibition-hero':'');print.inert=true;
  const position=back?count-1-index:index;
  skin.style.backgroundSize=width+'px '+turn.style.height;
  skin.style.backgroundPosition=-position*ribbonWidth+'px 0';
  skin.style.setProperty('--bend-shade',String(Math.sin(index/(count-1)*Math.PI)));
  const offset=(back?0:page.clientWidth-width)+position*ribbonWidth;
  print.style.width=page.clientWidth+'px';print.style.left=-offset+'px';
  const style=getComputedStyle(page);print.style.padding=[style.paddingTop,style.paddingRight,style.paddingBottom,style.paddingLeft].join(' ');
  print.style.top=-page.scrollTop+'px';
  ribbon.append(skin);parent.append(ribbon);parent=ribbon;
 }
}
async function playStardust(page){
 const bounds=book.getBoundingClientRect(),layer=document.createElement('div');
 layer.className='stardust-spiral';layer.setAttribute('aria-hidden','true');
 Object.assign(layer.style,{left:bounds.left+book.clientLeft+'px',top:bounds.top+book.clientTop+'px',width:book.clientWidth+'px',height:book.clientHeight+'px'});
 const canvas=document.createElement('canvas'),width=book.clientWidth,height=book.clientHeight;
 const ratio=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
 layer.append(canvas);page.style.visibility='hidden';document.body.append(layer);
 const ctx=canvas.getContext('2d');
 try{
  if(!ctx){await sleep(revealTime);return}
  ctx.scale(ratio,ratio);
  const radius=Math.hypot(width,height)*.58;
  const stars=Array.from({length:120},(_,i)=>({angle:(i%4)*Math.PI/2+Math.floor(i/4)*.087,radius:radius*(.12+Math.floor(i/4)/34),tilt:(48+i%5*8)*Math.PI/180,plane:(i%4)*Math.PI/4,size:2+i%4}));
  await new Promise(resolve=>{
   let started;
   function frame(now){
    if(started===undefined)started=now;
    const progress=Math.min((now-started)/revealTime,1);
    ctx.clearRect(0,0,width,height);
    const points=stars.map(star=>{
     const angle=star.angle+progress*Math.PI*2,r=star.radius*Math.pow(1-progress,1.15);
     const x=Math.cos(angle)*r,y=Math.sin(angle)*r*Math.cos(star.tilt),z=Math.sin(angle)*r*Math.sin(star.tilt);
     const perspective=900/(900-z);
     return {x:width/2+(x*Math.cos(star.plane)-y*Math.sin(star.plane))*perspective,y:height/2+(x*Math.sin(star.plane)+y*Math.cos(star.plane))*perspective,z,size:star.size*perspective,alpha:Math.min(progress*10,1)*(1-Math.pow(progress,8))};
    }).sort((a,b)=>a.z-b.z);
    for(const point of points){
     ctx.globalAlpha=point.alpha;ctx.shadowColor='#ffca50';ctx.shadowBlur=point.z>0?12:5;
     ctx.fillStyle=point.z>0?'#fff4c9':'#d5a84f';
     ctx.beginPath();ctx.ellipse(point.x,point.y,point.size,point.size*.65,progress*6,0,Math.PI*2);ctx.fill();
     ctx.strokeStyle='#ffd270';ctx.lineWidth=Math.max(1,point.size*.4);ctx.beginPath();ctx.moveTo(point.x,point.y);ctx.lineTo(point.x-point.size*3,point.y+point.size);ctx.stroke();
    }
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    const glow=ctx.createRadialGradient(width/2,height/2,0,width/2,height/2,90);
    glow.addColorStop(0,'rgba(255,237,174,'+(Math.sin(progress*Math.PI)*.65)+')');glow.addColorStop(1,'rgba(255,198,62,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    if(progress<1)requestAnimationFrame(frame);else resolve();
   }
   requestAnimationFrame(frame);
  });
 }finally{layer.remove();page.style.visibility=''}
}
async function navigatePage(target){
 if(!entered||busy||document.querySelector('dialog[open]'))return;
 const plan=state.plan(target);if(!plan)return;
 busy=true;render();book.setAttribute('aria-busy','true');
 turn.dataset.effect='forward';turn.dataset.direction=plan.back?'back':'forward';
 turn.style.setProperty('--turn-duration',turnTime+'ms');
 const frame=book.getBoundingClientRect();
 const bounds={top:frame.top+book.clientTop,left:frame.left+book.clientLeft,width:book.clientWidth,height:book.clientHeight};
 Object.assign(turn.style,{top:bounds.top+'px',left:bounds.left+'px',width:bounds.width+'px',height:bounds.height+'px',bottom:'auto',right:'auto'});
 printLeaf(pages[plan.from]);
 // Conceal the departing spread before the first turn frame, including its exposed left half.
 pages[plan.from].inert=true;
 try{
  pages[plan.from].classList.add('page-fading');turn.classList.add('turning');
  await sleep(fadeTime);pages[plan.from].style.visibility='hidden';turn.classList.add('content-concealed');
  // Neither destination content nor its animation is exposed before the hinge finishes.
  await sleep(turnTime-fadeTime);
  pages[plan.from].hidden=true;pages[plan.from].inert=true;
  const next=pages[target];next.hidden=false;next.inert=true;
  next.style.visibility='hidden';next.scrollTop=0;
  turn.classList.remove('turning','content-concealed');
  if(plan.unlock&&fxEnabled)await unlock(target);
  next.style.visibility='';stamp(next);
  const content=next;
  if(!plan.unlock){
   const lastPlayback=pickReturn();
   if(lastPlayback==='stardust'){await playStardust(next)}else{content.dataset.returnEffect=lastPlayback;content.classList.remove('book-arriving');void content.offsetWidth;content.classList.add('book-arriving');await sleep(revealTime)}
  }
  state.commit(plan);
  history.replaceState(null,'','#'+next.id);
  content.classList.remove('book-arriving');
 }finally{
  magic.classList.remove('is-active');turn.classList.remove('turning','content-concealed');turn.querySelector('.turn-leaf').replaceChildren();
  pages.forEach(page=>{page.style.removeProperty('visibility');page.classList.remove('departing-left','departing-right','page-fading')});
  book.removeAttribute('aria-busy');busy=false;render();
  const heading=pages[state.current].querySelector('h1,h2');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 }
}
function navigateTo(index){navigatePage(index+1)}
$('#book-prev').onclick=()=>navigatePage(state.current-1);
$('#book-next').onclick=()=>navigatePage(state.current+1);
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="#"]');if(!a||a.closest('dialog'))return;
 const index=pages.findIndex(page=>'#'+page.id===a.hash);
 if(index<0)return;event.preventDefault();navigatePage(index);
 $('#main-nav').classList.remove('expanded');$('#nav-toggle').setAttribute('aria-expanded','false');
});
// Reuse the same admin button and login handler at every breakpoint.
const compactNavigation=matchMedia('(max-width:1100px), (hover:none) and (pointer:coarse)');
const adminButton=$('#admin-open'),header=$('body > header'),menu=$('#main-nav');
function placeAdminButton(){
 if(compactNavigation.matches)menu.append(adminButton);else header.append(adminButton);
 menu.classList.remove('expanded');$('#nav-toggle').setAttribute('aria-expanded','false');
}
placeAdminButton();compactNavigation.addEventListener('change',placeAdminButton);
adminButton.addEventListener('click',()=>{menu.classList.remove('expanded');$('#nav-toggle').setAttribute('aria-expanded','false')});
$('#nav-toggle').onclick=()=>{const open=$('#nav-toggle').getAttribute('aria-expanded')!=='true';$('#nav-toggle').setAttribute('aria-expanded',open);$('#main-nav').classList.toggle('expanded',open)};
$('#preview-magic').textContent='✧ 翻開第一章';$('#preview-magic').onclick=()=>navigatePage(1);
$('#fx-toggle').onclick=()=>{fxEnabled=!fxEnabled;$('#fx-toggle').textContent='魔法特效：'+(fxEnabled?'開':'關');$('#fx-toggle').setAttribute('aria-pressed',fxEnabled)};
// Vertical wheel/touch scrolling belongs entirely to the current leaf.
// Page changes use explicit buttons, navigation, or a predominantly horizontal swipe.
let start,gestureHidden;
function restoreGesture(){if(gestureHidden){gestureHidden.style.removeProperty('visibility');gestureHidden=undefined}}
book.addEventListener('touchmove',event=>{
 if(!start||busy||state.current===0||event.touches.length!==1)return;
 const t=event.touches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
 if(dx>85&&Math.abs(dx)>Math.abs(dy)*1.7&&!event.target.closest('button,input,select,textarea,.friend-viewport,.portrait')){
  gestureHidden=pages[state.current];gestureHidden.style.visibility='hidden';
 }else restoreGesture();
},{passive:true});
book.addEventListener('touchcancel',()=>{restoreGesture();start=null},{passive:true});
book.addEventListener('touchstart',event=>{if(event.touches.length===1)start={x:event.touches[0].clientX,y:event.touches[0].clientY}}, {passive:true});
book.addEventListener('touchend',event=>{
 if(!start)return;const t=event.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;restoreGesture();
 if(Math.abs(dx)>85&&Math.abs(dx)>Math.abs(dy)*1.7&&!event.target.closest('button,input,select,textarea,.friend-viewport,.portrait'))navigatePage(state.current+(dx<0?1:-1));
},{passive:true});
document.addEventListener('keydown',event=>{
 if(event.target.closest('input,textarea,select,button,[contenteditable],dialog')||event.altKey||event.ctrlKey||event.metaKey)return;
 if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();navigatePage(state.current+(event.key==='ArrowRight'?1:-1))}
});
// The homepage memory core: keyboard, pointer tilt, drag rotation and chapter links.
let coreRotation=0,dragOrigin=null,dragMoved=false,coreIsOpen=false;
function rotateCore(delta){coreRotation+=delta;$('#core-space').style.setProperty('--core-rotation',coreRotation+'deg')}
$('#core-rotate').onclick=()=>rotateCore(60);
const core=$('#memory-core');core.onclick=()=>{if(dragMoved){dragMoved=false;return}coreIsOpen=!coreIsOpen;core.setAttribute('aria-expanded',coreIsOpen);$('#core-chapters').hidden=!coreIsOpen;$('.core-module').classList.toggle('opened',coreIsOpen);$('#core-hint').textContent=coreIsOpen?'選一段記憶，再走一次':'點擊核心，展開四段記憶'};
core.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;dragOrigin={x:e.clientX,rotation:coreRotation};dragMoved=false;core.setPointerCapture(e.pointerId)});
core.addEventListener('pointermove',e=>{if(!dragOrigin||reduced.matches)return;const delta=e.clientX-dragOrigin.x;if(Math.abs(delta)>6)dragMoved=true;coreRotation=dragOrigin.rotation+delta;$('#core-space').style.setProperty('--core-rotation',coreRotation+'deg')});core.addEventListener('pointerup',()=>dragOrigin=null);core.addEventListener('pointercancel',()=>dragOrigin=null);
core.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotateCore(e.key==='ArrowLeft'?-30:30)}};
$$('[data-core-chapter]').forEach(b=>b.onclick=()=>{showChapter(Number(b.dataset.coreChapter),false);navigateTo(1)});
// Layered identity data stays independent of image navigation.
const profile=$('#profile-dialog');new MutationObserver(()=>{if(profile.open){profile.classList.remove('identity-ready');void profile.offsetWidth;profile.classList.add('identity-ready')}}).observe(profile,{attributes:true,attributeFilter:['open']});

function resetBook(){state.reset();pickReturn.reset();pickSigil.reset();pages.forEach(page=>{page.querySelector('.unlocked-seal')?.remove();page.style.visibility='';page.scrollTop=0});render()}
enter.onclick=async()=>{
 if(entered||busy||enter.disabled)return;
 busy=true;enter.disabled=true;musicRequested=true;startBackgroundMusic();resetBook();root.classList.remove('js-booting');
 const closed=$('.closed-book'),seal=$('.cover-star'),aura=$('.cover-awakening'),bookRect=closed.getBoundingClientRect(),sealRect=seal.getBoundingClientRect();
 aura.style.left=`${sealRect.left+sealRect.width/2-bookRect.left}px`;aura.style.top=`${sealRect.top+sealRect.height/2-bookRect.top}px`;
 loader.classList.add('opening-magic');await sleep(2400);
 const from=closed.getBoundingClientRect(),bounds=book.getBoundingClientRect();
 const single=matchMedia('(max-width:760px)').matches,width=bounds.width/(single?1:2);
 pages[0].style.visibility='hidden';Object.assign(turn.style,{top:bounds.top+'px',left:bounds.left+'px',width:bounds.width+'px',height:bounds.height+'px',bottom:'auto',right:'auto'});
 turn.dataset.direction='forward';turn.dataset.effect='opening';printLeaf(pages[0]);
 const count=20,ribbonWidth=width/count;
 turn.querySelectorAll('.paper-skin').forEach((skin,index)=>{
  const cover=closed.cloneNode(true);cover.className='closed-book opening-cover-print';cover.removeAttribute('style');
  cover.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));cover.querySelectorAll('button,.seal-sparks').forEach(node=>node.remove());
  Object.assign(cover.style,{width:width+'px',height:bounds.height+'px',left:-index*ribbonWidth+'px'});cover.inert=true;skin.replaceChildren(cover);
 });
 const drift=single?0:-width/2,rise=from.top+from.height/2-bounds.top-bounds.height/2;
 book.style.setProperty('--opening-drift',drift+'px');turn.style.setProperty('--opening-drift',drift+'px');
 book.style.setProperty('--opening-rise',rise+'px');turn.style.setProperty('--opening-rise',rise+'px');
 turn.style.setProperty('--opening-scale-x',from.width/width);turn.style.setProperty('--opening-scale-y',from.height/bounds.height);
 turn.classList.add('opening-spread','turning');loader.classList.remove('opening-magic');loader.hidden=true;loader.inert=true;
 const openingMotion=turn.animate([{transform:`translate(${drift}px,${rise}px) scale(${from.width/width},${from.height/bounds.height})`},{transform:'translate(0,0) scale(1,1)'}],{duration:2000,easing:'cubic-bezier(.25,.8,.25,1)',fill:'both'});
 await sleep(2000);
 openingMotion.cancel();turn.classList.remove('turning','opening-spread');book.classList.remove('opening-spread');turn.querySelector('.turn-leaf').replaceChildren();
 loader.classList.remove('opening-magic');await unlock(0);pages[0].style.visibility='';stamp(pages[0]);
 entered=true;busy=false;render();$('main').inert=false;$('header').inert=false;$('#music-bar').inert=false;
 const url=new URL(location.href),adminReturn=url.searchParams.get('admin')==='1';url.hash='';url.searchParams.delete('admin');history.replaceState(null,'',url);
 if(adminReturn)document.dispatchEvent(new Event('rain-admin-return'));
};
// A history restoration is a new visit, so no unlocked state survives the bfcache.
addEventListener('pageshow',event=>{if(event.persisted){musicRequested=false;audio.pause();resetBook();entered=false;busy=false;root.classList.add('js-booting');loader.hidden=false;loader.inert=false;enter.disabled=false;$('main').inert=true;$('header').inert=true;$('#music-bar').inert=true}});
$('main').inert=true;$('header').inert=true;$('#music-bar').inert=true;
render();enter.disabled=false;
})();
