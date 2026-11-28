'use strict';

(() => {
 const personRoles=Object.freeze(['會長','副會長','指揮','理事','魅力寶貝','成員']);
 const viewLabels=Object.freeze({
  gallery:'相簿圖片',front:'正面',side:'側面',back:'背面',group:'合照',
  sheet:'橫排三視圖（確認有三個角色）'
 });
 const uploadLimits=Object.freeze({image:5*1024*1024,media:25*1024*1024});

 function duplicatePersonName(records){
  const names=new Set();
  for(const person of [...(records?.members||[]),...(records?.friends||[])]){
   const name=person.name.normalize('NFKC').trim().toLowerCase();
   if(names.has(name))return person.name;
   names.add(name);
  }
 }

 const mediaMime=Object.freeze({jpg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',mp4:'video/mp4',mp3:'audio/mpeg'});
 function detectMediaType(bytes){
  const ascii=(a,b)=>String.fromCharCode(...bytes.subarray(a,b));
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'jpg';
  if(ascii(0,8)==='\x89PNG\r\n\x1a\n')return 'png';
  if(/^GIF8[79]a/.test(ascii(0,6)))return 'gif';
  if(ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP')return 'webp';
  if(ascii(4,8)==='ftyp'&&['isom','iso2','mp41','mp42','avc1','M4V '].includes(ascii(8,12)))return 'mp4';
  if(ascii(0,3)==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224))return 'mp3';
  return null;
 }
 globalThis.RainShared=Object.freeze({personRoles,viewLabels,uploadLimits,duplicatePersonName,detectMediaType,mediaMime});
})();
