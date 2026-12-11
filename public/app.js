'use strict';
const {personRoles,viewLabels,uploadLimits,duplicatePersonName,detectMediaType}=globalThis.RainShared;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion: reduce)');
function onMediaChange(query,listener){
 if(typeof query.addEventListener==='function')query.addEventListener('change',listener);
 else query.addListener(listener);
}
const chapters=[{name:'初次相遇',title:'兩個公會，一個歸處。',glyph:'合',art:'meeting',caption:'TWO GUILDS. ONE HOME.',text:'合服後，原會長抱著試試運氣的心情，私訊詢問是否有意願合併。剛好，緣分讓我們遇見了彼此，兩個公會也因此合而為一。'},{name:'並肩挑戰',title:'還弱小，也一起向前。',glyph:'戰',art:'challenge',caption:'WE LEARNED. WE GREW. TOGETHER.',text:'面對各式各樣的副本，還弱小的我們持續嘗試，一點一點長大。\n那些一起挑戰、一起摸索的日子，都留在了這段旅程裡。'},{name:'平凡日常',title:'只有我們懂的日常。',glyph:'伴',art:'everyday',caption:'ORDINARY NIGHTS. EXTRAORDINARY US.',text:'沒什麼大事發生，上線就是聊聊天。\n看手術刀女王損汁男、說著要刷ㄇㄉJ卡、信仰布丁神教——這些只有我們懂的日常，就是最熟悉的公會風景。'},{name:'未完待續',title:'想念時，隨時回來。',glyph:'續',art:'afterward',caption:'THE SERVER CLOSES. OUR STORY STAYS.',text:'雨落即將落幕，我們把名字與回憶留在這裡。以後想念的時候，還能回來說一聲：好久不見。'}];
const names=['神思月','微雨','聽風','星河','暮色','月白','流螢','拾光','南風','晴空','夜航','初雪','墨染','星眠','雲深'];
const officerRoles=['會長','副會長','副會長','指揮','理事','理事','理事','理事','魅力寶貝'];
let members=Array.from({length:18},(_,i)=>({id:'m'+i,kind:'member',role:officerRoles[i]||'成員',name:names[i]||'雨落夥伴 '+String(i-6).padStart(3,'0'),nickname:i===0?'—':'待留下的綽號',notes:i===0?'把名字與回憶留在這裡。\n以後想念的時候，還能回來說一聲：好久不見。':'示範資料：這裡可以留下這位夥伴的故事、口頭禪，以及想對大家說的一句話。',guild:'雨落傾城',seed:i,assets:[]}));
let guilds=['星海旅團','月光茶會','遠方來信'];
let friends=Array.from({length:9},(_,i)=>({id:'f'+i,kind:'friend',role:'公會好友',name:['晨星','晚風','星砂','小月','茶茶','眠兔','旅人','微光','歸舟'][i],nickname:'待留下的綽號',notes:'好友資料示範：記下我們相遇的契機、一起參加的活動，還有想留給彼此的一句話。',guild:guilds[Math.floor(i/3)],seed:i+23,assets:[]}));
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function avatar(p,angle=0){const h=(220+p.seed*29)%360,hair=['#b5c4e0','#bbb0d4','#d2c4ac','#858eac','#a8bac4'][p.seed%5],cloth=`hsl(${h} 32% 25%)`,edge=`hsl(${h} 42% 65%)`,back=angle===2,side=angle===1;return `<svg viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg" aria-label="${esc(p.name)}角色示意${['正面','側面','背面'][angle]}"><defs><radialGradient id="a${p.id}${angle}"><stop stop-color="${edge}" stop-opacity=".22"/><stop offset="1" stop-color="${cloth}" stop-opacity="0"/></radialGradient></defs><circle cx="120" cy="140" r="110" fill="url(#a${p.id}${angle})"/><circle cx="120" cy="133" r="79" fill="none" stroke="${edge}" opacity=".17"/><path d="M45 280L66 170Q75 148 101 143H139Q165 150 174 170L195 280Z" fill="${cloth}" stroke="${edge}" stroke-opacity=".4"/><path d="M77 165L61 270 96 260 115 166M163 165L179 270 144 260 125 166" fill="#101a30"/><path d="M92 145L120 174 149 145 139 191 120 204 101 190Z" fill="${edge}" opacity=".65"/><path d="M110 125H130V154L120 164 109 153Z" fill="#d9bca9"/><path d="M82 80Q78 38 120 36Q166 36 159 89L155 133 139 147H99L80 130Z" fill="${hair}"/>${back?`<path d="M84 76Q120 40 156 76L162 151Q120 166 78 151Z" fill="${hair}"/><path d="M95 59L88 147M110 50L108 154M132 52L136 153M146 66L153 144" stroke="#293449" stroke-opacity=".2" fill="none"/>`:`<path d="M91 75Q120 60 151 76L148 115Q145 138 120 145Q96 137 92 116Z" fill="#e4c9b7"/><path d="M83 83Q79 40 119 37Q162 36 160 83L143 73 145 98 127 73 116 91 109 68 91 100Z" fill="${hair}"/><path d="M96 107L109 105M130 105L143 107" stroke="#263451" stroke-width="3" stroke-linecap="round"/><path d="M99 109L107 108M133 108L141 109" stroke="${edge}" stroke-width="3"/><path d="M115 128Q120 131 125 128" stroke="#ad7b7b" fill="none"/>`}${side?'<path d="M68 34H115V158H68Z" fill="'+cloth+'" opacity=".7"/>':''}<path d="M82 200L64 270M158 200L177 270M120 205V286" stroke="${edge}" stroke-opacity=".45"/><path d="M106 181L120 174 134 181 120 198Z" fill="#d9b990"/><path d="M116 183L120 178 124 183 120 191Z" fill="${edge}"/><path d="M80 235L92 241 80 247 68 241Z" fill="${edge}" opacity=".7"/><path d="M156 237L164 245 156 253 148 245Z" stroke="#d9b990" fill="none"/><path d="M45 280Q120 297 195 280" stroke="${edge}" stroke-opacity=".3" fill="none"/></svg>`}
const portraitFrame=$('#portrait-frame').innerHTML;
$('.profile-media .image-frame').innerHTML=portraitFrame;
const angles=['front','side','back'];
let triptychId=0;
function assetView(p,asset){
 if(asset.view)return asset.view;
 return p.mode==='triptych'&&!['gif','mp4'].includes(asset.type)?'sheet':'gallery';
}
function views(p){
 if(!p.assets.length)return [{demo:0}];
 return p.assets.flatMap(asset=>assetView(p,asset)==='sheet'
  ?angles.map((view,crop)=>({...asset,view,crop}))
  :[{...asset,view:assetView(p,asset)}]);
}
function viewLabel(asset){
 if(asset.demo!==undefined)return '角色示意';
 const format=asset.type.toUpperCase();
 return asset.view==='gallery'?format:viewLabels[asset.view]+' · '+format;
}
function videoHTML(asset,autoplay=false,label='素材預覽'){
 const source=asset.url+(!autoplay&&!asset.poster?'#t=0.001':'');
 const preload='auto';
 return `<video src="${esc(source)}" ${autoplay?'autoplay':''} data-rotation-loop muted playsinline preload="${preload}" ${asset.poster?'poster="'+esc(asset.poster)+'"':''} aria-label="${esc(label)}"></video>`;
}
function mediaHTML(p,index=0,large=false){
 const a=views(p)[index];
 if(a.demo!==undefined)return avatar(p,a.demo);
 // Character MP4s need to start on cards too: mobile browsers otherwise keep
 // videos without a poster completely blank until the user opens the detail view.
 if(a.type==='mp4')return videoHTML(a,true,p.name+'角色影片');
 if(a.crop!==undefined){
  const edges=a.panelCuts?[0,...a.panelCuts,a.width]:[0,a.width/3,a.width*2/3,a.width];
  const left=edges[a.crop],panel=edges[a.crop+1]-left,height=a.height,clip='triptych-clip-'+ ++triptychId;
  // Inset one source pixel on each edge to prevent filtering across panel boundaries.
  const inset=Math.min(1,panel/4),width=panel-2*inset;
  return `<svg class="triptych-view" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(p.name+' '+viewLabel(a))}">
   <defs><clipPath id="${clip}"><rect width="${width}" height="${height}"/></clipPath></defs>
   <image href="${esc(a.url)}" x="${-left-inset}" width="${a.width}" height="${height}" clip-path="url(#${clip})"/>
  </svg>`;
 }
 const src=!large&&a.type==='gif'?(a.poster||a.url):a.url;
 return `${!large&&!src?'<span class="gif-placeholder" aria-hidden="true">GIF</span>':''}<img ${src?'src="'+src+'"':''} alt="${esc(p.name+' '+viewLabel(a))}" loading="eager" decoding="async">`;
}
function card(p,i){const gallery=views(p),label=viewLabel(gallery[0]);return `<article class="person-card" style="--card-delay:${Math.min(Math.abs(i%5-2)*80,160)}ms" data-person="${p.id}" tabindex="0" role="button" aria-label="${esc(p.role+' '+p.name)}"><div class="portrait" style="--h:${220+p.seed*29%100}"><div class="card-media"><div class="card-slide">${mediaHTML(p)}</div></div><span class="image-frame" aria-hidden="true">${portraitFrame}</span><span class="portrait-badge">${label}</span><span class="portrait-index">${String(i+1).padStart(3,'0')}</span>${gallery.length>1?`<button class="card-nav card-prev" data-card-dir="-1" aria-label="${esc(p.name)}上一張">‹</button><button class="card-nav card-next" data-card-dir="1" aria-label="${esc(p.name)}下一張">›</button><span class="card-view-count" aria-live="polite">1 / ${gallery.length}</span>`:''}</div><div class="person-label"><div><small>${esc(p.role)}</small><b>${esc(p.name)}</b>${p.kind==='friend'?'<small class="guild-name">'+esc(p.guild)+'</small>':''}</div><span>↗</span></div></article>`}
// A bundled, three-panel SVG demonstrates the crop interaction without external assets.
{const p=members[0];const sheet='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300">'+[0,1,2].map(i=>`<g transform="translate(${i*240},0)">${avatar(p,i).replace('<svg ','<svg x="0" y="0" width="240" height="300" ')}</g>`).join('')+'</svg>';p.mode='triptych';p.assets=[{type:'png',url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(sheet),name:'三視圖示意.svg',size:sheet.length,width:720,height:300}];}
const demoCover=members[0].assets[0];
const defaultRecords={
 members:members.map(person=>({...person,mode:person.mode||'single',archived:false,assets:person.assets.length?[{demo:true}]:[]})),
 friends:friends.map(person=>({...person,mode:'single',archived:false})),
 guilds:guilds.map(name=>({name,disabled:false})),
 tracks:[]
};
let adminRecords;
let changeRecords;
let uploadRecordMedia;
const cloudflareAccess=document.documentElement.dataset.accessLogin==='1';
const mediaUrl=(id,draft=false)=>(draft&&cloudflareAccess?'/api/admin/media/':'/media/')+id;
function hydrateAsset(asset,draft=false){
 if(asset.demo)return demoCover;
 return {...asset,url:mediaUrl(asset.id,draft),poster:asset.posterId?mediaUrl(asset.posterId,draft):null};
}
function applyRecords(records=defaultRecords,draft=false){
 const activeGuilds=records.guilds.filter(guild=>!guild.disabled).map(guild=>guild.name);
 const hydrate=person=>({...person,assets:person.assets.map(asset=>hydrateAsset(asset,draft))});
 members=records.members.filter(person=>!person.archived).map(hydrate);
 friends=records.friends.filter(person=>!person.archived&&activeGuilds.includes(person.guild)).map(hydrate);
 guilds=activeGuilds;
 if(!guilds.includes(guildFilter))guildFilter='全部公會';
 renderMembers();
 renderGuildFilters();
 renderFriends();
 RainMediaPreload.enqueue([...members,...friends],draft);
 const currentId=tracks[trackIndex]?.id;
 tracks=records.tracks.map(track=>({...track,url:mediaUrl(track.id,draft)}));
 const retainedIndex=tracks.findIndex(track=>track.id===currentId);
 trackIndex=retainedIndex>=0?retainedIndex:(isShuffle()?randomTrackIndex(-1):0);
 resetShuffle();
 if(tracks.length){
  setTrack(trackIndex);
 }else{
  audio.pause();
  audio.removeAttribute('src');
  $('#music-name').textContent='雨落的旋律';
  $('#music-sub').textContent='尚未加入 BGM';
 }
}
const mobile=matchMedia('(max-width:700px)');
let roleFilter='全部',showAll=false,memberPage=0,memberFilterKey='';
const gallerySize=4;
function galleryPage(list,page){const total=Math.max(1,Math.ceil(list.length/gallerySize));page=Math.max(0,Math.min(total-1,page));const start=page*gallerySize;return {page,total,start,visible:list.slice(start,start+gallerySize)}}
const memberPrevious=document.createElement('button');memberPrevious.id='member-previous';memberPrevious.className='btn outline';memberPrevious.textContent='← 上一組';$('#member-more').before(memberPrevious);
memberPrevious.onclick=()=>{memberPage--;renderMembers()};
function renderMembers(){
 const keyword=$('#member-search').value.trim().toLowerCase(),key=roleFilter+'|'+keyword;
 if(key!==memberFilterKey){memberPage=0;memberFilterKey=key}
 const list=members.filter(p=>(roleFilter==='全部'||p.role===roleFilter)&&p.name.toLowerCase().includes(keyword));
 const group=galleryPage(list,memberPage);memberPage=group.page;
 $('#member-grid').innerHTML=group.visible.map((p,i)=>card(p,group.start+i)).join('')||'<p class="empty">找不到這位夥伴，換個名字試試。</p>';
 memberPrevious.hidden=$('#member-more').hidden=list.length<=gallerySize;
 memberPrevious.disabled=memberPage===0;$('#member-more').disabled=memberPage===group.total-1;
 $('#member-more').textContent='下一組 →';
 $('#member-count').textContent=`${group.page+1} / ${group.total} 組 · 本頁 ${group.visible.length} 位 · 共 ${list.length} 位夥伴`;
 $$('#role-filters button').forEach(b=>{b.classList.toggle('active',b.textContent===roleFilter);b.setAttribute('aria-pressed',b.textContent===roleFilter)});
}
['全部',...personRoles].forEach(r=>{const b=document.createElement('button');b.textContent=r;b.onclick=()=>{roleFilter=r;showAll=false;renderMembers()};$('#role-filters').append(b)});$('#member-search').oninput=()=>{showAll=false;renderMembers()};$('#member-more').onclick=()=>{memberPage++;renderMembers()};onMediaChange(mobile,renderMembers);renderMembers();
let guildFilter='全部公會',friendOffset=0;function friendList(){return friends.filter(p=>guildFilter==='全部公會'||p.guild===guildFilter)}function renderGuildFilters(){$('#guild-filters').innerHTML='';['全部公會',...guilds].forEach(g=>{const b=document.createElement('button');b.textContent=g;b.classList.toggle('active',g===guildFilter);b.setAttribute('aria-pressed',g===guildFilter);b.onclick=()=>{guildFilter=g;friendOffset=0;renderGuildFilters();renderFriends()};$('#guild-filters').append(b)})}function renderFriends(){
 const list=friendList(),group=galleryPage(list,Math.floor(friendOffset/gallerySize));friendOffset=group.start;
 $('#friend-grid').innerHTML=group.visible.map((p,i)=>card(p,group.start+i)).join('')||'<p class="empty">這個公會的好友席位，等你來填。</p>';
 $('#friend-position').textContent=list.length?`${group.page+1} / ${group.total} 組 · 本頁 ${group.visible.length} 位 · 共 ${list.length} 位好友`:'尚無好友';
 $('#friend-prev').disabled=group.page===0;$('#friend-next').disabled=group.page===group.total-1;
 $('#friend-grid').classList.remove('stage-enter');void $('#friend-grid').offsetWidth;$('#friend-grid').classList.add('stage-enter');
}
$('#friend-prev').onclick=()=>{friendOffset-=gallerySize;renderFriends()};$('#friend-next').onclick=()=>{friendOffset+=gallerySize;renderFriends()};
onMediaChange(mobile,renderFriends);renderGuildFilters();renderFriends();
const friendPager=document.createElement('div');friendPager.className='gallery-group-pager';$('#friend-viewport').after(friendPager);friendPager.append($('#friend-prev'),$('#friend-next'));$('#friend-prev').textContent='← 上一組';$('#friend-next').textContent='下一組 →';$('#friend-prev').setAttribute('aria-label','上一組公會好友');$('#friend-next').setAttribute('aria-label','下一組公會好友');

function swipe(el,prev,next){let x,y;el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){dx>0?prev():next()}},{passive:true})}swipe($('#friend-viewport'),()=>$('#friend-prev').click(),()=>$('#friend-next').click());
const profileDialog=$('#profile-dialog');
let activePerson=null,mediaIndex=0;function getPerson(id){return [...members,...friends].find(p=>p.id===id)}function renderProfile(){const p=activePerson,n=views(p).length;mediaIndex=(mediaIndex+n)%n;$('#profile-image').innerHTML=mediaHTML(p,mediaIndex,true);$('#profile-role').textContent=p.role;$('#profile-name').textContent=p.name;$('#profile-nickname').textContent=p.nickname||'—';$('#profile-guild').textContent=p.guild;$('#profile-notes').textContent=p.notes||'—';$('#media-prev').hidden=$('#media-next').hidden=n<=1;$('#media-dots').innerHTML=Array.from({length:n},(_,i)=>`<button class="${i===mediaIndex?'active':''}" data-media="${i}" aria-label="查看第 ${i+1} 張圖片" aria-pressed="${i===mediaIndex}"></button>`).join('');$('#profile-media-note').textContent=n>1?`${mediaIndex+1} / ${n} · ${viewLabel(views(p)[mediaIndex])} · 左右切換，首尾循環`:viewLabel(views(p)[mediaIndex]);}
function openProfile(card){
 endTouchPreview();
 if(!card.isConnected||document.querySelector('dialog[open]'))return;
 activePerson=getPerson(card.dataset.person);
 mediaIndex=Number(card.dataset.view||0);
 $$('.person-card').forEach(stopCardEffects);
 renderProfile();
 profileDialog.showModal();
 profileDialog.querySelector('.profile-details').scrollTop=0;
 document.documentElement.classList.add('profile-open');
}
document.addEventListener('click',event=>{
 const card=event.target.closest('[data-person]');
 if(card&&!profileDialog.open){
  if(touchPreview?.card===card&&event.detail>0){
   // A short tap can release before the browser paints the pressed frame.
   clearTimeout(touchPreview.timer);
   const remaining=Math.max(0,240-(performance.now()-touchPreview.started));
   touchPreview.timer=setTimeout(()=>openProfile(card),remaining);
  }else openProfile(card);
 }
 const dot=event.target.closest('[data-media]');
 if(dot){
  mediaIndex=Number(dot.dataset.media);
  renderProfile();
 }
});$('#media-prev').onclick=()=>{mediaIndex--;renderProfile()};$('#media-next').onclick=()=>{mediaIndex++;renderProfile()};swipe($('.profile-media'),()=>$('#media-prev').click(),()=>$('#media-next').click());$('#profile-dialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')$('#media-prev').click();if(e.key==='ArrowRight')$('#media-next').click()});$$('.dialog-close').forEach(b=>b.onclick=()=>b.closest('dialog').close());$$('dialog').forEach(dialog=>{
 if(dialog.id==='admin-dialog'){
  // Keep the modal open until the owner uses its close button.
  dialog.addEventListener('cancel',event=>event.preventDefault());
 }else{
  dialog.addEventListener('click',event=>{
   if(event.target!==dialog)return;
   const bounds=dialog.getBoundingClientRect();
   if(event.clientX<bounds.left||event.clientX>bounds.right||
    event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();
  });
 }
 dialog.addEventListener('close',()=>dialog.querySelectorAll('video').forEach(stopVideoPlayback));
});
const rotationLoopTimers=new WeakMap();
function stopVideoPlayback(video){
 clearTimeout(rotationLoopTimers.get(video));
 rotationLoopTimers.delete(video);
 video.pause();
}
document.addEventListener('pause',event=>{
 const video=event.target;
 if(!video.matches?.('video[data-rotation-loop]'))return;
 clearTimeout(rotationLoopTimers.get(video));
 rotationLoopTimers.delete(video);
},true);
document.addEventListener('ended',event=>{
 const video=event.target;
 if(!video.matches?.('video[data-rotation-loop]'))return;
 clearTimeout(rotationLoopTimers.get(video));
 video.currentTime=0;
 rotationLoopTimers.set(video,setTimeout(()=>{
  rotationLoopTimers.delete(video);
  const card=video.closest('.person-card');
  const dialog=video.closest('dialog');
  if(!video.isConnected||!video.getClientRects().length||
   (card&&(!card.hasAttribute('data-card-interaction')||profileDialog.open))||
   (dialog&&!dialog.open))return;
  video.play().catch(()=>{});
 },1000));
},true);
function syncCardPlayback(card,playing){
 const asset=views(getPerson(card.dataset.person))[Number(card.dataset.view||0)];
 const slide=card.querySelector('.card-slide:last-child');
 if(asset.type==='gif'){
  const img=slide.querySelector('img'),src=playing?asset.url:(asset.poster||asset.url);
  if(src&&img.getAttribute('src')!==src)img.src=src;
  else if(!src)img.removeAttribute('src');
 }
 const video=slide.querySelector('video');
 if(video&&playing&&!rotationLoopTimers.has(video))video.play().catch(()=>{});
 else if(video&&!playing){stopVideoPlayback(video);video.currentTime=0}
}
function endCardInteraction(card){
 card.removeAttribute('data-card-interaction');
 for(const property of ['--tilt-x','--tilt-y','--glow-x','--glow-y'])card.style.removeProperty(property);
 syncCardPlayback(card,false);
}
function stopCardEffects(card){
 if(card.hasAttribute('data-card-interaction'))endCardInteraction(card);
 card.querySelectorAll('.card-slide:not(:last-child)').forEach(slide=>slide.remove());
 card.getAnimations?.({subtree:true}).forEach(animation=>animation.cancel());
}
function startCardInteraction(card,kind){
 card.dataset.cardInteraction=kind;
 syncCardPlayback(card,true);
}
let touchPreview=null;
function endTouchPreview(){
 if(!touchPreview)return;
 clearTimeout(touchPreview.timer);
 endCardInteraction(touchPreview.card);
 touchPreview=null;
}
document.addEventListener('pointerdown',event=>{
 if(event.pointerType!=='touch'||!event.isPrimary||profileDialog.open||reduced.matches)return;
 const card=event.target.closest('.person-card');
 endTouchPreview();
 if(!card||event.target.closest('[data-card-dir]'))return;
 touchPreview={card,pointerId:event.pointerId,started:performance.now(),timer:undefined};
 startCardInteraction(card,'touch');
},{passive:true});
document.addEventListener('pointerup',event=>{
 if(touchPreview?.pointerId===event.pointerId)touchPreview.timer=setTimeout(endTouchPreview,350);
},{passive:true});
document.addEventListener('pointercancel',event=>{
 if(touchPreview?.pointerId===event.pointerId)endTouchPreview();
},{passive:true});
for(const [type,playing] of [['pointerover',true],['pointerout',false]]){
 document.addEventListener(type,event=>{
  const card=event.target.closest('.person-card');
  if(!card||profileDialog.open||reduced.matches||event.pointerType==='touch'||
   card.dataset.cardInteraction==='touch'||card.contains(event.relatedTarget))return;
  if(playing)startCardInteraction(card,'hover');
  else endCardInteraction(card);
 });
}
onMediaChange(reduced,()=>{
 if(!reduced.matches)return;
 endTouchPreview();
 $$('.person-card[data-card-interaction]').forEach(endCardInteraction);
});
profileDialog.addEventListener('close',()=>{
 document.documentElement.classList.remove('profile-open');
 $('#profile-image').replaceChildren();
});
let chapterIndex=-1;
let chapterTransition;
const chapterStage=$('.chapter-stage');
const chapterArt=$('#chapter-art');
const chapterTabs=$('.chapter-tabs');
const chapterEntrances={
  meeting:{opacity:0,transform:'translateX(42px)'},
  challenge:{opacity:0,transform:'translateY(34px)'},
  everyday:{opacity:0,transform:'scale(.92)'},
  afterward:{opacity:.65,clipPath:'inset(0 100% 0 0)'}
};
chapters.forEach((chapter,index)=>{
  const button=document.createElement('button');
  button.setAttribute('role','tab');
  button.innerHTML=`<small>0${index+1}</small>${chapter.name}`;
  button.onclick=()=>showChapter(index);
  chapterTabs.append(button);
});

function setPageImage(element,fallback,cover,draft=false){
  element.src=cover?mediaUrl(cover.id,draft):fallback;
  element.classList.toggle('has-custom-crop',Boolean(cover));
  if(cover){
    element.style.setProperty('--crop-desktop',cover.desktopX+'% '+cover.desktopY+'%');
    element.style.setProperty('--crop-mobile',cover.mobileX+'% '+cover.mobileY+'%');
  }
}

function renderChapter(index){
  const chapter=chapters[index];
  setPageImage(chapterArt,'./assets/memory-'+chapter.art+'.svg',chapter.cover,chapter.draft);
  $('#chapter-title').textContent=chapter.title;
  $('#chapter-text').textContent=chapter.text;
  $('#chapter-glyph').textContent=chapter.glyph;
  $('#chapter-caption').textContent=chapter.caption;
  $('#chapter-num').textContent='CHAPTER 0'+(index+1);
  $('#chapter-index').textContent='0'+(index+1)+' / 04';
}

function showChapter(index, animate=true){
  const next=(index+chapters.length)%chapters.length;
  if(next===chapterIndex&&animate)return;
  chapterIndex=next;
  [...chapterTabs.children].forEach((button,index)=>{
    const selected=index===next;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-selected',selected);
  });

  if(!animate||reduced.matches||typeof chapterStage.animate!=='function'){
    chapterTransition?.cancel();
    chapterTransition=null;
    renderChapter(next);
    return;
  }

  // Use the current visual position so repeated clicks can interrupt a transition.
  const {opacity,transform}=getComputedStyle(chapterStage);
  chapterTransition?.cancel();
  const exit=chapterStage.animate(
    [{opacity,transform},{opacity:0,transform:'translateX(-18px)'}],
    {duration:180,easing:'ease-in',fill:'forwards'}
  );
  chapterTransition=exit;
  exit.onfinish=()=>{
    if(chapterTransition!==exit)return;
    renderChapter(next);
    exit.cancel();
    const entrance=chapterEntrances[chapters[next].art];
    chapterTransition=chapterStage.animate(
      [entrance,{opacity:1,transform:'none',clipPath:'inset(0 0 0 0)'}],
      {duration:420,easing:'cubic-bezier(.2,.7,.3,1)'}
    );
  };
}
$('#chapter-prev').onclick=()=>showChapter(chapterIndex-1);
$('#chapter-next').onclick=()=>showChapter(chapterIndex+1);
showChapter(0,false);
let toastTimer;function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
let editPerson=null,stagedAssets=[],uploadBusy=false;
$('#edit-role').replaceChildren(...[...personRoles,'公會好友'].map(role=>new Option(role,role)));
const adminList=kind=>adminRecords[kind==='member'?'members':'friends'];
function renderAdminSearch(){
 const keyword=$('#admin-person-search').value.trim().toLowerCase();
 const results=$('#admin-person-search-results');
 results.hidden=!keyword;
 if(!keyword){results.replaceChildren();$('#admin-search-status').textContent='';return}
 const matches=[...adminRecords.members,...adminRecords.friends]
  .filter(person=>person.name.toLowerCase().includes(keyword));
 results.innerHTML=matches.map(person=>
  `<button type="button" class="btn outline" data-admin-search-person="${esc(person.id)}">${esc((person.archived?'已封存 · ':'')+(person.kind==='friend'?'好友 · ':'')+person.role+' · '+person.name)}</button>`
 ).join('');
 $('#admin-search-status').textContent=matches.length
  ?`找到 ${matches.length} 位人物，點選名稱即可編輯。`:'找不到符合姓名的人物，請換個字試試。';
}
$('#admin-person-search').oninput=renderAdminSearch;
$('#admin-person-search-results').onclick=event=>{
 const button=event.target.closest('[data-admin-search-person]');
 if(!button||uploadBusy)return;
 const person=[...adminRecords.members,...adminRecords.friends]
  .find(person=>person.id===button.dataset.adminSearchPerson);
 if(!person)return;
 $('#admin-kind').value=person.kind;
 adminPeople(person.id);
};
function adminPeople(selected){
 const kind=$('#admin-kind').value;
 $('#admin-person').innerHTML=adminList(kind).map(person=>
  `<option value="${person.id}">${esc((person.archived?'已封存 · ':'')+person.role+' · '+person.name)}</option>`
 ).join('')+'<option value="new">＋ 新增'+(kind==='member'?'成員':'好友')+'</option>';
 if(selected&&adminList(kind).some(person=>person.id===selected))$('#admin-person').value=selected;
 loadEditor();
 renderAdminSearch();
}
function populateGuildSelect(selected){
 const options=editPerson?.kind==='member'?['雨落傾城']:adminRecords.guilds
  .filter(guild=>!guild.disabled||guild.name===selected).map(guild=>guild.name);
 $('#edit-guild').replaceChildren(...options.map(name=>new Option(name,name)));
 if(options.includes(selected))$('#edit-guild').value=selected;
}
function loadEditor(){
 const kind=$('#admin-kind').value,id=$('#admin-person').value;
 editPerson=adminList(kind).find(person=>person.id===id)??{
  id:crypto.randomUUID(),kind,role:kind==='friend'?'公會好友':'成員',name:'',nickname:'',notes:'',
  guild:kind==='member'?'雨落傾城':'',seed:Math.floor(Math.random()*90),assets:[],mode:'single',archived:false
 };
 stagedAssets=[...editPerson.assets];
 $('#edit-mode').value=editPerson.mode;
 $('#edit-role').value=editPerson.role;
 $('#edit-name').value=editPerson.name;
 $('#edit-nickname').value=editPerson.nickname;
 $('#edit-notes').value=editPerson.notes;
 populateGuildSelect(editPerson.guild);
 $('#edit-guild').disabled=kind==='member';
 $('#inline-guild').hidden=kind!=='friend';
 $('#person-archive').hidden=id==='new';
 $('#person-delete').hidden=id==='new';
 $('#person-archive').textContent=editPerson.archived?'解除封存':'封存這筆資料';
 $('#person-upload').value='';
 $('#upload-feedback').textContent='';
 uploadQueue.length=0;
 renderQueue();
 renderUploadPreview();
}
$('#admin-kind').onchange=adminPeople;$('#admin-person').onchange=loadEditor;$$('[data-admin]').forEach(b=>b.onclick=()=>{$$('[data-admin]').forEach(x=>x.classList.toggle('active',x===b));$$('[data-admin]').forEach(tab=>$('#admin-'+tab.dataset.admin).hidden=tab!==b)});
const uploadPreview=$('#upload-preview');
function renderUploadPreview(){
 uploadPreview.innerHTML=stagedAssets.map((asset,i)=>{
  const a=hydrateAsset(asset,true);
  const options=Object.entries(viewLabels).filter(([value])=>value!=='sheet'||!['gif','mp4'].includes(a.type));
  const view=assetView({mode:$('#edit-mode').value},a);
  return `<div class="upload-item" data-asset-index="${i}">
    <button class="asset-drag" type="button" draggable="true" title="拖曳調整順序" aria-label="拖曳第 ${i+1} 張">⠿</button>
    ${a.type==='mp4'?videoHTML(a,true):`<img src="${a.poster||a.url}" alt="素材預覽">`}
    <small>${i+1} · ${a.type.toUpperCase()}<br>${esc(a.name)}</small>
    ${a.panelCuts&&view!=='sheet'?'<small>偵測到三個分離輪廓。請確認同一角色的正、側、背面後，再選「橫排三視圖」。</small>':''}
    ${i===0?'<span class="asset-cover-badge">目前封面</span>':''}
    ${asset.demo?'':`<label class="asset-view-field">圖片用途<select data-asset-view="${i}" aria-label="第 ${i+1} 張素材的分類">${options.map(([value,label])=>`<option value="${value}" ${value===view?'selected':''}>${label}</option>`).join('')}</select></label>`}
    <div class="asset-actions">
      <button type="button" data-asset-move="-1" aria-label="第 ${i+1} 張向前" ${i===0?'disabled':''}>← 往前</button>
      <button type="button" data-asset-move="1" aria-label="第 ${i+1} 張向後" ${i===stagedAssets.length-1?'disabled':''}>往後 →</button>
      <button type="button" data-cover ${i===0?'disabled':''}>設為封面</button>
      <button type="button" data-remove>移除</button>
    </div>
  </div>`;
 }).join('');
}
function moveAsset(from,to){
 if(from===to||from<0||from>=stagedAssets.length||to<0||to>=stagedAssets.length)return false;
 stagedAssets.splice(to,0,...stagedAssets.splice(from,1));
 renderUploadPreview();
 return true;
}
uploadPreview.onclick=e=>{
 const button=e.target.closest('button'),item=button?.closest('[data-asset-index]');
 if(!item)return;
 const i=Number(item.dataset.assetIndex);
 if(button.hasAttribute('data-cover'))moveAsset(i,0);
 if(button.hasAttribute('data-remove')){stagedAssets.splice(i,1);renderUploadPreview()}
 if(button.hasAttribute('data-asset-move')){
  const to=i+Number(button.dataset.assetMove);
  if(moveAsset(i,to))uploadPreview.querySelector(`[data-asset-index="${to}"] button[data-asset-move]:not(:disabled)`)?.focus();
 }
};
$('#edit-mode').onchange=renderUploadPreview;
uploadPreview.onchange=e=>{
 const select=e.target.closest('[data-asset-view]');
 if(select){const i=Number(select.dataset.assetView);stagedAssets[i]={...stagedAssets[i],view:select.value}}
};
let draggedAsset=null;
uploadPreview.ondragstart=e=>{
 const handle=e.target.closest('.asset-drag');
 if(!handle){e.preventDefault();return}
 draggedAsset=Number(handle.closest('[data-asset-index]').dataset.assetIndex);
 e.dataTransfer.effectAllowed='move';
 e.dataTransfer.setData('text/plain',String(draggedAsset));
};
uploadPreview.ondragover=e=>{
 const target=e.target.closest('[data-asset-index]');
 if(draggedAsset===null||!target)return;
 e.preventDefault();
 uploadPreview.querySelector('.asset-drop-target')?.classList.remove('asset-drop-target');
 target.classList.add('asset-drop-target');
};
function clearAssetDrag(){
 draggedAsset=null;
 uploadPreview.querySelector('.asset-drop-target')?.classList.remove('asset-drop-target');
}
uploadPreview.ondrop=e=>{
 const target=e.target.closest('[data-asset-index]');
 if(draggedAsset===null||!target)return;
 e.preventDefault();
 moveAsset(draggedAsset,Number(target.dataset.assetIndex));
 clearAssetDrag();
};
uploadPreview.ondragend=clearAssetDrag;
async function detectFile(file){
 const type=detectMediaType(new Uint8Array(await file.slice(0,32).arrayBuffer()));
 if(!type)throw Error('無法辨識或不支援的檔案格式');
 return type;
}
function suggestSheetCuts(image){
 const canvas=document.createElement('canvas');
 canvas.width=Math.min(image.naturalWidth,384);
 canvas.height=Math.min(image.naturalHeight,256);
 const context=canvas.getContext('2d');
 if(!context)return;
 context.drawImage(image,0,0,canvas.width,canvas.height);
 const {data}=context.getImageData(0,0,canvas.width,canvas.height);
 const runs=[];
 let start=-1,peak=0;
 for(let x=0;x<=canvas.width;x++){
  let occupied=0;
  if(x<canvas.width)for(let y=0;y<canvas.height;y++){
   if(data[(y*canvas.width+x)*4+3]>=200)occupied++;
  }
  if(occupied>=canvas.height*.06){
   if(start<0)start=x;
   peak=Math.max(peak,occupied);
  }else if(start>=0){
   if(x-start>=canvas.width*.1&&peak>=canvas.height*.35)runs.push({start,end:x});
   start=-1;
   peak=0;
  }
 }
 if(runs.length!==3)return;
 const gaps=[0,1].map(i=>[runs[i].end,runs[i+1].start]);
 if(gaps.some(([a,b])=>b-a<canvas.width*.02))return;
 return gaps.map(([a,b])=>Math.round((a+b)*image.naturalWidth/(2*canvas.width)));
}

function inspectMedia(f,type){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(f);
  const el=document.createElement(type==='mp4'?'video':'img');
  let settled=false;
  const timeout=setTimeout(()=>fail('檔案讀取逾時或已損壞'),12000);
  function fail(message){
   if(settled)return;
   settled=true;
   clearTimeout(timeout);
   URL.revokeObjectURL(url);
   reject(Error(message));
  }
  function finish(width,height){
   if(settled)return;
   if(!width||!height){fail('無效圖片或影片');return}
   let poster=null;
   if(type==='mp4'||type==='gif'){
    try{
     const canvas=document.createElement('canvas');
     const scale=Math.min(1,600/width);
     canvas.width=Math.max(1,Math.round(width*scale));
     canvas.height=Math.max(1,Math.round(height*scale));
     canvas.getContext('2d').drawImage(el,0,0,canvas.width,canvas.height);
     poster=canvas.toDataURL('image/png');
    }catch(error){
     if(type==='mp4'){fail('無法產生影片封面，請確認影片可正常播放');return}
    }
   }
   const panelCuts=type==='png'||type==='webp'?suggestSheetCuts(el):undefined;
   settled=true;
   clearTimeout(timeout);
   resolve({url,type,width,height,poster,panelCuts,name:f.name,size:f.size});
  }
  el.onerror=()=>fail('檔案無法解碼，請確認內容有效');
  if(type==='mp4'){
   el.muted=true;
   el.playsInline=true;
   el.preload='auto';
   el.onloadedmetadata=()=>{
    if(!el.videoWidth||!el.videoHeight){fail('無效影片');return}
    el.currentTime=Math.min(.001,Number.isFinite(el.duration)?el.duration/2:.001);
   };
   el.onseeked=()=>finish(el.videoWidth,el.videoHeight);
   el.onloadeddata=()=>{if(!el.seeking)finish(el.videoWidth,el.videoHeight)};
  }else el.onload=()=>finish(el.naturalWidth,el.naturalHeight);
  el.src=url;
 });
}

const uploadQueue=[];function renderQueue(){$('#upload-queue').innerHTML=uploadQueue.map((q,i)=>`<div class="queue-row"><span>${esc(q.file.name)}</span><b>${esc(q.status)}</b><progress max="100" value="${q.progress}"></progress>${q.error?`<small>${esc(q.error)}</small><button type="button" data-retry="${i}">重試</button>`:''}</div>`).join('')}
async function processItem(q){q.status='辨識與解碼中';q.error='';q.progress=25;renderQueue();try{if(q.file.size>uploadLimits.media)throw Error('單檔上限為 25 MB');const type=await detectFile(q.file);if(type==='mp3')throw Error('請到背景音樂分頁加入 MP3');q.progress=55;renderQueue();const inspected=await inspectMedia(q.file,type);
 try{
  const {id}=await uploadRecordMedia(q.file);
  const poster=inspected.poster?await uploadRecordMedia(await fetch(inspected.poster).then(response=>response.blob())):null;
  q.asset={id,type,view:'gallery',name:inspected.name.slice(0,255),size:inspected.size,width:inspected.width,height:inspected.height,
   ...(poster?{posterId:poster.id}:{}),...(inspected.panelCuts?{panelCuts:inspected.panelCuts}:{})};
 }finally{URL.revokeObjectURL(inspected.url)}q.status='完成 · '+type.toUpperCase();q.progress=100}catch(err){q.status='失敗';q.error=err.message;q.progress=0}renderQueue()}
async function runQueue(){uploadBusy=true;$('#person-form button[type="submit"]').disabled=true;$('#admin-person-search').disabled=$('#admin-kind').disabled=$('#admin-person').disabled=true;let cursor=0;async function worker(){while(cursor<uploadQueue.length){const q=uploadQueue[cursor++];if(q.status==='排隊中')await processItem(q)}}await Promise.all([worker(),worker()]);stagedAssets.push(...uploadQueue.filter(q=>q.asset&&!q.applied).map(q=>{q.applied=true;return q.asset}));renderUploadPreview();$('#upload-feedback').textContent='批次處理完成：'+uploadQueue.filter(q=>q.asset).length+' 個成功；儲存成員草稿後才會保留。';uploadBusy=false;$('#person-form button[type="submit"]').disabled=false;$('#admin-person-search').disabled=$('#admin-kind').disabled=$('#admin-person').disabled=false}
$('#person-upload').onchange=async e=>{if(uploadBusy)return;if(!$('#edit-name').value.trim()||!$('#edit-guild').value){e.target.value='';toast('請先選擇公會並輸入成員名稱');return}const files=[...e.target.files];if(files.length>10||stagedAssets.length+files.length>30){e.target.value='';toast('每批最多 10 個，每位最多保留 30 個檔案');return}uploadQueue.length=0;files.forEach(file=>uploadQueue.push({file,status:'排隊中',progress:0}));renderQueue();await runQueue()};$('#upload-queue').onclick=async e=>{const b=e.target.closest('[data-retry]');if(!b||uploadBusy)return;const q=uploadQueue[Number(b.dataset.retry)];q.status='排隊中';await runQueue()};
$('#person-form').onsubmit=event=>{
 event.preventDefault();
 if(uploadBusy)return;
 const name=$('#edit-name').value.trim();
 const guild=$('#edit-guild').value;
 if(!name)return;
 if(!guild){toast('請先新增並選擇好友所屬公會');return}
 const person={...editPerson,name,guild,mode:$('#edit-mode').value,
  role:editPerson.kind==='friend'?'公會好友':$('#edit-role').value,
  nickname:$('#edit-nickname').value.trim(),notes:$('#edit-notes').value.trim(),assets:[...stagedAssets]};
 changeRecords(records=>{
  const list=records[person.kind==='member'?'members':'friends'];
  const index=list.findIndex(item=>item.id===person.id);
  if(index===-1)list.push(person);
  else list[index]=person;
 },'成員或好友草稿已儲存。',person.id);
};

$('#person-archive').onclick=()=>{
 if(uploadBusy||$('#admin-person').value==='new')return;
 const {id,kind,archived}=editPerson;
 changeRecords(records=>{
  records[kind==='member'?'members':'friends'].find(person=>person.id===id).archived=!archived;
 },archived?'已在草稿解除封存。':'已在草稿封存，發布後會從前台隱藏。',id);
};

$('#person-delete').onclick=()=>{
 if(uploadBusy||$('#admin-person').value==='new')return;
 const {id,kind,name}=editPerson;
 if(!confirm('確定刪除「'+name+'」的角色資料？刪除會先儲存至草稿，發布後從前台移除。'))return;
 changeRecords(records=>{
  const key=kind==='member'?'members':'friends';
  records[key]=records[key].filter(person=>person.id!==id);
 },'角色已從草稿刪除，發布後會從前台移除。');
};

function validGuildName(name,except){
 return Boolean(name)&&!['雨落傾城','全部公會'].includes(name)&&
  !adminRecords.guilds.some(guild=>guild.name===name&&guild.name!==except);
}
$('#inline-add-guild').onclick=()=>{$$('[data-admin]').find(b=>b.dataset.admin==='guilds').click();$('#new-guild-name').focus()};
$('#guild-form').onsubmit=event=>{
 event.preventDefault();
 const input=$('#new-guild-name');
 const name=input.value.trim();
 if(!validGuildName(name)){toast('請輸入不重複的公會名稱');return}
 changeRecords(records=>{records.guilds.push({name,disabled:false})},'公會已加入草稿。')
  .then(saved=>{if(saved)input.value=''});
};

function renderGuildAdmin(){
 $('#guild-list').innerHTML=adminRecords.guilds.map((guild,index)=>`<div class="guild-row">
  <input aria-label="公會名稱 ${index+1}" value="${esc(guild.name)}" maxlength="40">
  <small>${guild.disabled?'已停用':'使用中'}</small>
  <button type="button" data-rename="${index}">儲存名稱</button>
  <button type="button" data-guild-toggle="${index}">${guild.disabled?'重新啟用':'停用'}</button>
 </div>`).join('');
}
$('#guild-list').onclick=event=>{
 const button=event.target.closest('[data-rename],[data-guild-toggle]');
 if(!button)return;
 const index=Number(button.dataset.rename??button.dataset.guildToggle);
 const guild=adminRecords.guilds[index];
 if(button.hasAttribute('data-guild-toggle')){
  changeRecords(records=>{records.guilds[index].disabled=!guild.disabled},
   guild.disabled?'已在草稿重新啟用公會。':'已在草稿停用公會，發布後會隱藏相關好友。');
  return;
 }
 const name=button.parentElement.querySelector('input').value.trim();
 if(!validGuildName(name,guild.name)){toast('請輸入不重複的公會名稱');return}
 changeRecords(records=>{
  records.guilds[index].name=name;
  records.friends.filter(person=>person.guild===guild.name).forEach(person=>{person.guild=name});
 },'公會名稱已更新至草稿。');
};
let tracks=[],trackIndex=-1,musicRequested=false;
const modeNames={all:'全部循環',one:'單曲循環',shuffle:'隨機播放',shuffleAll:'隨機播放＋全部循環'};
let musicMode='shuffleAll',shuffleQueue=[],shuffleFinished=false;
try{const saved=localStorage.getItem('rainfalling-music-mode');if(Object.prototype.hasOwnProperty.call(modeNames,saved))musicMode=saved}catch{}
function isShuffle(){return musicMode==='shuffle'||musicMode==='shuffleAll'}
function resetShuffle(){shuffleQueue=tracks.map((_,i)=>i).filter(i=>i!==trackIndex);for(let i=shuffleQueue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffleQueue[i],shuffleQueue[j]]=[shuffleQueue[j],shuffleQueue[i]]}shuffleFinished=false}
function nextMusic(manual=false){if(!tracks.length)return;if(musicMode==='one'&&!manual){audio.currentTime=0;startBackgroundMusic();return}if(isShuffle()){if(!shuffleQueue.length){if(musicMode==='shuffle'&&!manual){musicRequested=false;shuffleFinished=true;showMusicState(false);return}resetShuffle()}setTrack(shuffleQueue.length?shuffleQueue.shift():trackIndex)}else setTrack(trackIndex+1)}
function updateMusicLabel(){if(tracks.length)$('#music-sub').textContent=`${trackIndex+1} / ${tracks.length} · ${modeNames[musicMode]}`}
const modeSelect=$('#music-mode');modeSelect.value=musicMode;modeSelect.onchange=()=>{musicMode=modeSelect.value;audio.loop=musicMode==='one';resetShuffle();updateMusicLabel();try{localStorage.setItem('rainfalling-music-mode',musicMode)}catch{}};
const audio=$('#bgm');
audio.volume=.5;audio.loop=musicMode==='one';

function randomTrackIndex(exclude=trackIndex){
 if(!tracks.length)return 0;
 if(tracks.length===1)return 0;
 const choices=tracks.map((_,index)=>index).filter(index=>index!==exclude);
 return choices[Math.floor(Math.random()*choices.length)];
}

function startBackgroundMusic(manual=false){
 if(!musicRequested||!tracks.length||(!audio.paused&&!audio.ended))return;
 audio.play().catch(error=>{
  if(error.name==='AbortError')return;
  if(manual)toast(error.name==='NotAllowedError'?'請再按一次播放開始音樂':'無法播放這個檔案');
 });
}

function setTrack(i){
 if(!tracks.length)return;
 trackIndex=(i+tracks.length)%tracks.length;
 const track=tracks[trackIndex];
 if(audio.getAttribute('src')!==track.url){
  audio.pause();
  audio.src=track.url;
 }
 $('#music-name').textContent=track.name;
 updateMusicLabel();
 if(audio.ended)audio.currentTime=0;
 startBackgroundMusic();
}

$('#music-toggle').onclick=()=>{
 if(!tracks.length){toast('目前沒有可播放的背景音樂');return}
 musicRequested=audio.paused;
 if(musicRequested){if(shuffleFinished){resetShuffle();audio.currentTime=0}startBackgroundMusic(true);}
 else audio.pause();
};
$('#music-next').onclick=()=>{if(!tracks.length)return toast('尚未加入歌曲');nextMusic(true)};
$('#music-volume').oninput=e=>audio.volume=Number(e.target.value);
audio.onended=()=>{if(musicRequested)nextMusic(false)};
function showMusicState(playing){
 $('#music-bar').classList.toggle('playing',playing);
 $('#music-toggle').textContent=playing?'Ⅱ':'▶';
 $('#music-toggle').setAttribute('aria-label',playing?'暫停背景音樂':'播放背景音樂');
}
audio.onplay=()=>showMusicState(true);
audio.onpause=()=>showMusicState(false);
audio.onerror=()=>{if(tracks.length)toast('音訊無法播放，請重新上傳有效的 MP3')};
function renderMusicList(){
 const list=adminRecords.tracks;
 $('#music-list').innerHTML=list.length?list.map((track,index)=>`<div class="music-row">
  <span>${index+1}. ${esc(track.name)}</span><small>${(track.size/1024/1024).toFixed(2)} MB</small>
  <button type="button" data-move-track="${index}">${index===0?'下移':'上移'}</button>
  <button type="button" data-remove-track="${index}">移除</button>
 </div>`).join(''):'<p class="demo-caption">尚未加入音樂。</p>';
 $('#music-list').querySelectorAll('[data-move-track]').forEach(button=>{button.disabled=list.length<2});
}
$('#music-list').onclick=event=>{
 const button=event.target.closest('[data-move-track],[data-remove-track]');
 if(!button)return;
 const move=button.hasAttribute('data-move-track');
 changeRecords(records=>{
  if(move){
   const index=Number(button.dataset.moveTrack);
   const target=index===0?1:index-1;
   [records.tracks[index],records.tracks[target]]=[records.tracks[target],records.tracks[index]];
  }else records.tracks.splice(Number(button.dataset.removeTrack),1);
 },move?'播放順序已儲存到草稿。':'歌曲已從草稿移除。');
};
$('#music-upload').onchange=async event=>{
 const files=[...event.target.files];
 event.target.value='';
 if(!files.length)return;
 const remaining=Math.max(0,10-(adminRecords?.tracks?.length||0));
 if(files.length>remaining){toast(remaining===0?'已達 10 首歌曲上限':`最多保留 10 首，目前還能加入 ${remaining} 首`);return}
 const feedback=[];
 await changeRecords(async records=>{
  for(const file of files){
   try{
    if(file.size>25*1024*1024)throw Error('單檔上限 25 MB');
    if(await detectFile(file)!=='mp3')throw Error('請選擇有效的 MP3 檔案');
    const {id}=await uploadRecordMedia(file);
    const addedAt=Math.max(Date.now(),...records.tracks.map(track=>track.addedAt+1));
    records.tracks.push({id,name:(file.name.replace(/\.mp3$/i,'').trim()||'未命名歌曲').slice(0,255),size:file.size,addedAt});
    feedback.push('已加入 '+file.name);
   }catch(error){feedback.push(file.name+'：'+error.message)}
  }
 },'音樂草稿已處理。');
 $('#music-feedback').textContent=feedback.join(' ／ ');
};
// Five distinct, viewport-centered chapter transitions.
const magicInfo=[['雨落的開始','01 / OUR HOME','fade','#c4d3ff'],['回憶正在展開','02 / OUR JOURNEY','split','#b2d9eb'],['每一個你，都在','03 / OUR PEOPLE','trace','#d9b990'],['同行，不分旗幟','04 / OUR FRIENDS','bloom','#d3bdf2'],['雨會停，故事不會','05 / UNTIL WE MEET AGAIN','ascend','#d0d9fb']];let fxEnabled=true,magicTimer,lastMagic=-1;function polygon(n,r,offset=0){return Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n+offset;return `${300+Math.cos(a)*r},${300+Math.sin(a)*r}`}).join(' ')}
function sigil(i){let details='';const n=[8,12,6,10,16][i];for(let j=0;j<n;j++){const a=j*360/n;details+=`<g transform="rotate(${a} 300 300)"><path d="M300 48L307 65 300 78 293 65Z"/><path d="M300 105V124M294 115H306"/></g>`}const inner=i===0?`<polygon points="${polygon(8,165,Math.PI/8)}"/><polygon points="${polygon(4,190)}"/>`:i===1?'<circle cx="300" cy="300" r="177"/><circle cx="300" cy="300" r="142" stroke-dasharray="4 12"/>':i===2?`<polygon points="${polygon(3,193,-Math.PI/2)}"/><polygon points="${polygon(3,193,Math.PI/2)}"/>`:i===3?`<polygon points="${polygon(5,180,-Math.PI/2)}"/><polygon points="${polygon(5,180,Math.PI/2)}"/>`:`<polygon points="${polygon(4,180,Math.PI/4)}"/><circle cx="300" cy="300" r="165"/><path d="M300 50V170M300 430V550M50 300H170M430 300H550"/>`;const base=`<g class="magic-ring outer-ring"><circle cx="300" cy="300" r="245"/><circle cx="300" cy="300" r="228" stroke-dasharray="2 10"/>${details}</g><g class="magic-ring magic-inner">${inner}<circle cx="300" cy="300" r="115"/></g>`;return i===1?`<defs><clipPath id="left-half"><rect width="300" height="600"/></clipPath><clipPath id="right-half"><rect x="300" width="300" height="600"/></clipPath></defs><g class="half-left" clip-path="url(#left-half)">${base}</g><g class="half-right" clip-path="url(#right-half)">${base}</g>`:base}
// Navigation and transitions are coordinated by technology.js after required media loads.
const magicSections=['story','memories','members','friends','farewell'].map(id=>$('#'+id));
let candle=false;try{candle=localStorage.getItem('rainfall-candle')==='1'}catch{}function renderCandle(){$('#light-candle').textContent=candle?'✦ 這盞燈，為雨落亮著':'✧ 為雨落留一盞燈';$('#light-candle').setAttribute('aria-pressed',candle);$('#light-status').textContent=candle?'你留下的微光，下次回來還會在。':''}renderCandle();$('#light-candle').onclick=()=>{candle=!candle;try{localStorage.setItem('rainfall-candle',candle?'1':'0')}catch{}renderCandle();if(candle&&!reduced.matches){for(let i=0;i<12;i++){const el=document.createElement('i');el.className='lantern';el.style.left=(12+i*6.5)+'%';el.style.setProperty('--wind',(i-6)*18+'px');el.style.animationDelay=(i%4)*.1+'s';$('.farewell').append(el);el.onanimationend=()=>el.remove()}}};
// Lightweight rain remains decorative and pauses when out of view or hidden.
const canvas=$('#rain'),ctx=canvas.getContext('2d');let drops=[],rainTime=0,frameId;function sizeRain(){canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;drops=Array.from({length:mobile.matches?35:75},(_,i)=>({x:(i*197)%canvas.width,y:(i*137)%canvas.height,s:1+(i%4)*.3,l:10+i%18}))}sizeRain();addEventListener('resize',sizeRain);function drawRain(time){frameId=requestAnimationFrame(drawRain);if(reduced.matches||document.hidden||scrollY>canvas.height||time-rainTime<32)return;rainTime=time;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#becfff24';ctx.lineWidth=.7;for(const d of drops){d.y+=d.s*6;d.x-=d.s;if(d.y>canvas.height){d.y=-30;d.x=Math.random()*canvas.width}if(d.x<0)d.x=canvas.width;ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-3,d.y+d.l);ctx.stroke()}}if(!reduced.matches&&!document.body.classList.contains('grimoire'))frameId=requestAnimationFrame(drawRain);

// Card controls stay separate from opening a portrait.
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-card-dir]');
 if(!nav)return;
 e.preventDefault();
 e.stopImmediatePropagation();
 const card=nav.closest('[data-person]'),person=getPerson(card.dataset.person),gallery=views(person);
 const i=(Number(card.dataset.view||0)+Number(nav.dataset.cardDir)+gallery.length)%gallery.length;
 syncCardPlayback(card,false);
 const host=card.querySelector('.card-media'),previous=host.lastElementChild;
 const slide=document.createElement('div');
 slide.className='card-slide';
 slide.innerHTML=mediaHTML(person,i);
 host.replaceChildren(previous,slide);
 card.dataset.view=i;
 card.querySelector('.portrait-badge').textContent=viewLabel(gallery[i]);
 card.querySelector('.card-view-count').textContent=`${i+1} / ${gallery.length}`;
 if(!reduced.matches&&typeof slide.animate==='function'){
  if(host.querySelector('.triptych-view'))previous.remove();
  else{
   previous.setAttribute('aria-hidden','true');
   previous.animate([{opacity:1},{opacity:0}],{duration:230,easing:'ease-out'}).onfinish=()=>previous.remove();
  }
  slide.animate([{opacity:0},{opacity:1}],{duration:230,easing:'ease-out'});
  card.querySelector('.frame-runner').animate([{strokeDashoffset:100},{strokeDashoffset:0}],{duration:460});
 }else previous.remove();
 syncCardPlayback(card,card.hasAttribute('data-card-interaction'));
},true);
document.addEventListener('keydown',e=>{const c=e.target.closest('.person-card');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click()}});
document.addEventListener('pointermove',e=>{if(profileDialog.open||reduced.matches||e.pointerType==='touch')return;const c=e.target.closest('.person-card[data-card-interaction="hover"]');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--tilt-x',((.5-y)*9)+'deg');c.style.setProperty('--tilt-y',((x-.5)*12)+'deg');c.style.setProperty('--glow-x',x*100+'%');c.style.setProperty('--glow-y',y*100+'%')});

