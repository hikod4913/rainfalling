const {strict:assert}=require('node:assert');
require('../public/book-state.js');
for(let seed=0;seed<10;seed++){
 let n=seed;const state=RainBook.createBookState(6,()=>((n=(n*1664525+1013904223)>>>0)/2**32));
 assert.equal(state.current,0);assert(state.isUnlocked(0));assert.equal(state.plan(-1),null);assert.equal(state.plan(6),null);assert.equal(state.plan(0),null);
 let previous;
 for(let round=0;round<50;round++){
  const next=state.plan(3);assert.equal(next.unlock,round===0);state.commit(next);
  const back=state.plan(1);assert.notEqual(back.effect,previous);assert(RainBook.returnEffects.includes(back.effect));assert.equal(back.back,true);state.commit(back);previous=back.effect;
 }
 assert.equal(state.plan(3).unlock,false);state.reset();assert.equal(state.current,0);assert.equal(state.plan(3).unlock,true);
}
console.log('Passed: valid navigation, independent unlocks, reset, 500 non-repeating return selections');
