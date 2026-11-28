/* Pure state: one unlock per document, no persistent browser storage. */
(function(root){
 'use strict';
 const timings=Object.freeze({turn:1500,fade:800,reveal:2000,sigilFade:300});
 function createEffectPicker(effects,random=Math.random){
  let previous;
  const pick=()=>{const choices=effects.filter(effect=>effect!==previous);return previous=choices[Math.floor(random()*choices.length)]};
  pick.reset=()=>{previous=undefined};return pick;
 }
 const returnEffects=['stardust','curl','ink','sweep','echo'];
 function createBookState(count,random=Math.random){
  let current=0,lastEffect;const unlocked=new Set([0]);
  return {get current(){return current},isUnlocked:index=>unlocked.has(index),
   plan(target){
    if(!Number.isInteger(target)||target<0||target>=count||target===current)return null;
    const back=target<current;
    const choices=returnEffects.filter(effect=>effect!==lastEffect);
    const effect=back?choices[Math.floor(random()*choices.length)]:'forward';
    return {from:current,target,back,effect,unlock:!unlocked.has(target)};
   },
   commit(plan){current=plan.target;unlocked.add(current);if(plan.back)lastEffect=plan.effect},
   reset(){current=0;lastEffect=undefined;unlocked.clear();unlocked.add(0)}
  };
 }
 root.RainBook={createBookState,returnEffects,createEffectPicker,timings};
})(globalThis);
