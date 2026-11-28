import '../public/shared.js';
const {personRoles,viewLabels,uploadLimits,duplicatePersonName,detectMediaType,mediaMime}=globalThis.RainShared;
const imageSlots=['home','chapter-0','chapter-1','chapter-2','chapter-3'];
const assetId=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const copyLimits={
 home:[100,160,800],story:[100,1600,100,800],memories:[100,800],
 'chapter-0':[100,1600],'chapter-1':[100,1600],'chapter-2':[100,1600],'chapter-3':[100,1600],
 members:[100,800],friends:[100,800],farewell:[100,160,1600]
};
const json=(data,status=200)=>Response.json(data,{
 status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const fail=(message,status)=>json({error:message},status);
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const jwtBytes=value=>Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0));
const sessionCookie='__Host-rain-admin';
const sessionSeconds=12*60*60;
const hex=bytes=>Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
const unhex=value=>Uint8Array.from(value.match(/../g),byte=>parseInt(byte,16));
const encode=value=>new TextEncoder().encode(value);
const tokenHash=async token=>hex(await crypto.subtle.digest('SHA-256',encode(token)));
function sessionToken(request){
 return request.headers.get('Cookie')?.split(';').map(cookie=>cookie.trim())
  .find(cookie=>cookie.startsWith(sessionCookie+'='))?.slice(sessionCookie.length+1);
}
function loginCookie(token,seconds=sessionSeconds){
 return sessionCookie+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+seconds;
}
async function isOwner(request,env){
 const token=sessionToken(request);
 if(!token||!/^[a-f0-9]{64}$/.test(token))return false;
 const session=await env.DB.prepare('SELECT expires_at FROM admin_sessions WHERE token_hash = ?')
  .bind(await tokenHash(token)).first();
 return Boolean(session&&session.expires_at>Math.floor(Date.now()/1000));
}
async function authenticate(request,env,path){
 if(request.method!=='POST')return fail('不支援的操作',405);
 if(request.headers.get('Origin')!==new URL(request.url).origin||
  request.headers.get('X-Rain-Admin')!=='1')return fail('來源驗證失敗',403);
 if(path==='logout'){
  const token=sessionToken(request);
  if(token&&/^[a-f0-9]{64}$/.test(token)){
   await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await tokenHash(token)).run();
  }
  const response=json({ok:true});
  response.headers.set('Set-Cookie',loginCookie('',0));
  return response;
 }
 if(path!=='login')return fail('操作不存在',404);
 if(!env.ADMIN_PASSWORD_VERIFIER||!env.GUILD_ADMIN_EMAIL)return fail('登入設定尚未完成',503);
 if(Number(request.headers.get('Content-Length'))>2048)return fail('內容太大',413);
 const text=await request.text();
 if(text.length>2048)return fail('內容太大',413);
 let body;
 try{body=JSON.parse(text)}catch{return fail('資料格式錯誤',400)}
 if(!isRecord(body)||typeof body.email!=='string'||body.email.length>254||
  typeof body.password!=='string'||body.password.length>256)return fail('帳號或密碼不正確',401);
 const now=Math.floor(Date.now()/1000);
 const address=await tokenHash(request.headers.get('CF-Connecting-IP')||'unknown');
 const attempt=await env.DB.prepare(
  'INSERT INTO admin_login_attempts (address, window_start, attempts) VALUES (?, ?, 1) '+
  'ON CONFLICT(address) DO UPDATE SET attempts = CASE WHEN window_start <= ? THEN 1 ELSE attempts + 1 END, '+
  'window_start = CASE WHEN window_start <= ? THEN excluded.window_start ELSE window_start END RETURNING attempts')
  .bind(address,now,now-900,now-900).first();
 if(attempt.attempts>10)return fail('登入嘗試過多，請於 15 分鐘後再試',429);
 const {salt,verifier}=JSON.parse(env.ADMIN_PASSWORD_VERIFIER);
 const material=await crypto.subtle.importKey('raw',encode(body.password),'PBKDF2',false,['deriveKey']);
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:100000},
  material,{name:'HMAC',hash:'SHA-256',length:256},false,['verify']);
 const valid=await crypto.subtle.verify('HMAC',key,unhex(verifier),encode('rainfalling-admin-login-v1'));
 if(!valid||body.email.trim().toLowerCase()!==env.GUILD_ADMIN_EMAIL.toLowerCase())return fail('帳號或密碼不正確',401);
 const token=hex(crypto.getRandomValues(new Uint8Array(32)));
 await env.DB.batch([
  env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').bind(now),
  env.DB.prepare('DELETE FROM admin_login_attempts WHERE window_start <= ? OR address = ?').bind(now-900,address),
  env.DB.prepare('INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)').bind(await tokenHash(token),now+sessionSeconds)
 ]);
 const previous=sessionToken(request);
 if(previous&&/^[a-f0-9]{64}$/.test(previous)){
  await env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await tokenHash(previous)).run();
 }
 const response=json({ok:true});
 response.headers.set('Set-Cookie',loginCookie(token));
 return response;
}


const personMedia=['jpg','png','gif','webp','mp4'];
const personViews=Object.keys(viewLabels);
const shortText=(value,max,required=false)=>typeof value==='string'&&value.length<=max&&(!required||Boolean(value.trim()));
const onlyKeys=(value,keys)=>Object.keys(value).every(key=>keys.includes(key));
const validId=id=>typeof id==='string'&&assetId.test(id);

function validateRecords(records){
 if(!isRecord(records)||!onlyKeys(records,['members','friends','guilds','tracks'])||
  !Array.isArray(records.guilds)||records.guilds.length>200||!Array.isArray(records.tracks)||records.tracks.length>10)return false;
 const names=new Set();
 for(const guild of records.guilds){
  if(!isRecord(guild)||!onlyKeys(guild,['name','disabled'])||!shortText(guild.name,40,true)||
   ['雨落傾城','全部公會'].includes(guild.name)||names.has(guild.name)||typeof guild.disabled!=='boolean')return false;
  names.add(guild.name);
 }
 const ids=new Set();
 for(const kind of ['member','friend']){
  const people=records[kind==='member'?'members':'friends'];
  if(!Array.isArray(people)||people.length>500)return false;
  for(const person of people){
   if(!isRecord(person)||!onlyKeys(person,['id','kind','role','name','nickname','notes','guild','seed','assets','mode','archived'])||
    typeof person.id!=='string'||!(/^[mf][0-9]+$/.test(person.id)||validId(person.id))||ids.has(person.id)||
    person.kind!==kind||!shortText(person.name,40,true)||!shortText(person.nickname,60)||!shortText(person.notes,1000)||
    !Number.isInteger(person.seed)||person.seed<0||person.seed>999||!['single','triptych'].includes(person.mode)||
    typeof person.archived!=='boolean'||!Array.isArray(person.assets)||person.assets.length>30||
    (kind==='member'?person.guild!=='雨落傾城'||!personRoles.includes(person.role):!names.has(person.guild)||person.role!=='公會好友'))return false;
   ids.add(person.id);
   for(const asset of person.assets){
    if(isRecord(asset)&&person.id==='m0'&&asset.demo===true&&onlyKeys(asset,['demo']))continue;
    if(!isRecord(asset)||!onlyKeys(asset,['id','posterId','type','view','name','size','width','height','panelCuts'])||!validId(asset.id)||
     (asset.posterId!==undefined&&!validId(asset.posterId))||!personMedia.includes(asset.type)||
     (asset.view!==undefined&&!personViews.includes(asset.view))||
     (asset.view==='sheet'&&['gif','mp4'].includes(asset.type))||!shortText(asset.name,255,true)||![asset.size,asset.width,asset.height].every(n=>Number.isSafeInteger(n)&&n>0))return false;
    const cuts=asset.panelCuts;
    if(cuts!==undefined&&(!Array.isArray(cuts)||cuts.length!==2||!cuts.every(Number.isSafeInteger)||
     cuts[0]<=0||cuts[0]>=cuts[1]||cuts[1]>=asset.width||['gif','mp4'].includes(asset.type)))return false;
   }
  }
 }
 return records.tracks.every(track=>isRecord(track)&&onlyKeys(track,['id','name','size','addedAt'])&&validId(track.id)&&
  shortText(track.name,255,true)&&Number.isSafeInteger(track.size)&&track.size>0&&Number.isSafeInteger(track.addedAt));
}

function publicSnapshot(content){
 const snapshot=JSON.parse(content);
 if(snapshot.records){
  const records=snapshot.records;
  const guilds=records.guilds.filter(guild=>!guild.disabled);
  const active=new Set(guilds.map(guild=>guild.name));
  snapshot.records={guilds,tracks:records.tracks,members:records.members.filter(person=>!person.archived),
   friends:records.friends.filter(person=>!person.archived&&active.has(person.guild))};
 }
 return snapshot;
}

function publicAsset(snapshot,id){
 if(Object.values(snapshot.images).some(image=>image.id===id))return true;
 const records=snapshot.records;
 return Boolean(records&&(records.tracks.some(track=>track.id===id)||
  [...records.members,...records.friends].some(person=>person.assets.some(asset=>asset.id===id||asset.posterId===id))));
}

function validateDraft(value){
 if(!isRecord(value)||!isRecord(value.copy)||!isRecord(value.images))return false;
 for(const [section,values] of Object.entries(value.copy)){
  const limits=Object.hasOwn(copyLimits,section)&&copyLimits[section];
  if(!limits||!Array.isArray(values)||values.length!==limits.length||
   values.some((text,index)=>typeof text!=='string'||!text.trim()||text.length>limits[index]))return false;
 }
 for(const [slot,image] of Object.entries(value.images)){
  if(!imageSlots.includes(slot)||!isRecord(image)||typeof image.id!=='string'||!assetId.test(image.id)||
   [image.desktopX,image.desktopY,image.mobileX,image.mobileY].some(n=>!Number.isInteger(n)||n<0||n>100))return false;
 }
 return value.records===undefined||validateRecords(value.records);
}

function detectImage(bytes){
 const type=detectMediaType(bytes);
 return ['jpg','png','webp'].includes(type)?mediaMime[type]:null;
}
function detectMedia(bytes){return mediaMime[detectMediaType(bytes)]||null}

async function uploadFile(request,env,media){
 const limit=media?uploadLimits.media:uploadLimits.image;
 const stream=request.body?.getReader();
 if(!stream)return fail('請選擇圖片',400);
 const chunks=[];
 let size=0;
 while(true){
  const {value,done}=await stream.read();
  if(done)break;
  size+=value.byteLength;
  if(size>limit){await stream.cancel();return fail(media?'檔案上限為 25 MB':'圖片上限為 5 MB',413)}
  chunks.push(value);
 }
 const bytes=new Uint8Array(size);
 let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
 const type=media?detectMedia(bytes):detectImage(bytes);
 if(!type)return fail('檔案格式不支援',415);
 const id=crypto.randomUUID();
 await env.BUCKET.put(id,bytes,{httpMetadata:{contentType:type}});
 return json({id},201);
}

async function readState(env){
 return env.DB.prepare('SELECT revision, draft, published FROM content_state WHERE id = 1').first();
}

async function admin(request,env,path){
 if(!await isOwner(request,env))return fail('請先登入後台帳號',401);
 if(path.startsWith('media/')&&['GET','HEAD'].includes(request.method)){
  const id=path.slice(6);
  return assetId.test(id)?serveMedia(request,env,id):fail('找不到檔案',404);
 }
 if(path==='state'&&request.method==='GET'){
  const row=await readState(env);
  const history=await env.DB.prepare('SELECT version, published_at FROM content_versions ORDER BY version DESC LIMIT 40').all();
  return json({revision:row.revision,draft:JSON.parse(row.draft),history:history.results,
   dirty:row.draft!==row.published});
 }
 if(request.method!=='POST')return fail('操作不存在',404);
 if(request.headers.get('Origin')!==new URL(request.url).origin||
  request.headers.get('X-Rain-Admin')!=='1')return fail('來源驗證失敗',403);
 if(path==='image'||path==='media')return uploadFile(request,env,path==='media');

 const contentLength=Number(request.headers.get('Content-Length'));
 if(contentLength>1500000)return fail('內容太大',413);
 let body;
 try{const text=await request.text();if(text.length>1500000)return fail('內容太大',413);body=JSON.parse(text)}catch{return fail('資料格式錯誤',400)}
 if(!isRecord(body)||!Number.isSafeInteger(body.revision))return fail('資料版本錯誤',400);
 const revision=body.revision;
 let result;
 if(path==='draft'){
  if(!validateDraft(body.draft))return fail('欄位或圖片設定不正確',400);
  const duplicate=duplicatePersonName(body.draft.records);
  if(duplicate)return fail('人物名稱「'+duplicate+'」已存在，請更名或刪除重複角色後再儲存',422);
  result=await env.DB.prepare('UPDATE content_state SET draft = ?, revision = revision + 1 WHERE id = 1 AND revision = ?')
   .bind(JSON.stringify(body.draft),revision).run();
 }else if(path==='restore'){
  const version=Number.isSafeInteger(body.version)&&await env.DB.prepare('SELECT content FROM content_versions WHERE version = ?')
   .bind(body.version).first();
  if(!version)return fail('找不到這個版本',404);
  const duplicate=duplicatePersonName(JSON.parse(version.content).records);
  if(duplicate)return fail('此版本的人物名稱「'+duplicate+'」重複，無法還原',422);
  result=await env.DB.prepare('UPDATE content_state SET draft = ?, revision = revision + 1 WHERE id = 1 AND revision = ?')
   .bind(version.content,revision).run();
 }else if(path==='publish'){
  const row=await readState(env);
  if(row.revision!==revision)return fail('資料已更新，請重新載入草稿',409);
  const duplicate=duplicatePersonName(JSON.parse(row.draft).records);
  if(duplicate)return fail('人物名稱「'+duplicate+'」重複，請先更名或刪除重複角色再發布',422);
  [,result]=await env.DB.batch([
   env.DB.prepare('INSERT INTO content_versions (version, content) SELECT revision + 1, draft FROM content_state WHERE id = 1 AND revision = ? AND published <> draft').bind(revision),
   env.DB.prepare('UPDATE content_state SET published = draft, revision = revision + 1 WHERE id = 1 AND revision = ? AND published <> draft').bind(revision)
  ]);
 }else return fail('操作不存在',404);
 if(!result.meta.changes)return fail('資料已更新或沒有可發布的變更，請重新載入草稿',409);
 return json({revision:revision+1});
}

async function serveMedia(request,env,id){
 const range=request.headers.get('Range');
 const metadata=await env.BUCKET.head(id);
 if(!metadata)return fail('找不到檔案',404);
 const {size}=metadata;
 const headers={
  'Content-Type':metadata.httpMetadata.contentType,'Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'
 };
 let options,status=200;
 if(range){
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  const start=match?.[1]?Number(match[1]):Math.max(0,size-Number(match?.[2]));
  const end=match?.[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(!match||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||start>end){
   return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  }
  const length=end-start+1;
  options={range:{offset:start,length}};
  headers['Content-Range']=`bytes ${start}-${end}/${size}`;
  headers['Content-Length']=String(length);
  status=206;
 }else headers['Content-Length']=String(size);
 const object=request.method==='HEAD'?null:await env.BUCKET.get(id,options);
 if(request.method!=='HEAD'&&!object)return fail('找不到檔案',404);
 return new Response(object?.body??null,{status,headers});
}

export default {
 async fetch(request,env){
  const {pathname}=new URL(request.url);
  try{
   if(pathname.startsWith('/api/auth/'))return await authenticate(request,env,pathname.slice(10));
   if(pathname.startsWith('/api/admin/'))return await admin(request,env,pathname.slice(11));
   if(request.method!=='GET'&&request.method!=='HEAD')return fail('不支援的操作',405);
   if(['/admin','/admin/'].includes(pathname)){
    return new Response(null,{status:303,headers:{Location:'/?admin=1','Cache-Control':'no-store'}});
   }
   if(pathname==='/api/content'){
    const {published}=await readState(env);
    return new Response(request.method==='HEAD'?null:JSON.stringify(publicSnapshot(published)),{
     headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
    });
   }
   if(pathname.startsWith('/media/')){
    const id=pathname.slice(7);
    if(!assetId.test(id))return fail('找不到圖片',404);
    if(env.ACCESS_TEAM_DOMAIN||!await isOwner(request,env)){
     const {published}=await readState(env);
     if(!publicAsset(publicSnapshot(published),id))return fail('找不到圖片',404);
    }
    return await serveMedia(request,env,id);
   }
   const assetPath=pathname==='/'?'/index.html':pathname;
   if(env.ASSETS){
    if(assetPath==='/index.html'&&env.ACCESS_TEAM_DOMAIN){
     const page=await env.ASSETS.fetch(new Request(new URL('/',request.url),{method:request.method}));
     return new HTMLRewriter().on('html',{element(element){element.setAttribute('data-access-login','1')}})
      .transform(new Response(request.method==='HEAD'?null:page.body,{status:page.status,headers:{
       'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'
      }}));
    }
    return env.ASSETS.fetch(request);
   }
   const asset=assets[assetPath];
   if(!Array.isArray(asset))return fail('找不到頁面',404);
   const [type,encoded]=asset;
   let body=request.method==='HEAD'?null:jwtBytes(encoded);
   if(body&&assetPath==='/index.html'&&env.ACCESS_TEAM_DOMAIN){
    body=new TextDecoder().decode(body).replace('<html ','<html data-access-login="1" ');
   }
   return new Response(body,{
    headers:{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}
   });
  }catch(error){
   console.error(error);
   return fail('暫時無法讀取或儲存資料，請稍後再試',503);
  }
 }
};

