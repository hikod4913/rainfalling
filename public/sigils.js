/* SVG geometry is generated once per unlock; CSS handles the animation. */
(()=>{
 'use strict';
 const effects=Object.freeze(['ink','orbits','gears','moon','foil']);
 const ring=(r,extra='')=>`<circle cx="300" cy="300" r="${r}" ${extra}/>`;
 const star=Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?84:182;return `${300+Math.cos(a)*r},${300+Math.sin(a)*r}`}).join(' ');
 const runes=Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5} 300 300)" d="M300 43V65M289 76L300 90 311 76"/>`).join('');
 const base=`${ring(250)}${ring(229,'stroke-dasharray="2 10"')}${ring(200)}<polygon points="${star}"/>${ring(108)}`;
 const group=(name,content)=>`<g class="sigil-${name}">${content}</g>`;
 const patterns={
  ink:group('trace',base+runes),
  orbits:group('orbit-a',`<ellipse cx="300" cy="300" rx="270" ry="125"/>${ring(240)}`)+group('orbit-b','<ellipse cx="300" cy="300" rx="125" ry="270"/>')+group('orbit-c','<ellipse cx="300" cy="300" rx="255" ry="155" transform="rotate(45 300 300)"/>')+group('form',`<polygon points="${star}"/>${ring(108)}`),
  gears:group('gear-a',ring(250)+runes)+group('gear-b',ring(205,'stroke-dasharray="16 8"')+`<polygon points="${star}"/>`)+group('gear-c',ring(108)+ring(126,'stroke-dasharray="5 12"')),
  moon:group('trace',base)+group('phases',Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,x=300+Math.sin(a)*226,y=300-Math.cos(a)*226;return `<g class="sigil-phase" style="--phase:${i}"><circle cx="${x}" cy="${y}" r="17" fill="currentColor" stroke="none"/><circle cx="${x+10*(1-i/7)}" cy="${y-4}" r="14" fill="#e3c896" stroke="none"/></g>`}).join('')),
  foil:group('foil-shadow',base+runes)+group('emboss',base+runes)+group('glint',base+runes)
 };
 function artwork(effect){return `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${patterns[effect]||patterns.ink}</g>`}
 globalThis.RainSigils=Object.freeze({effects,artwork});
})();
