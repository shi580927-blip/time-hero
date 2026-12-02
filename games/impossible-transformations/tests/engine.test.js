import test from 'node:test';
import assert from 'node:assert/strict';
import {Workshop,normalizeSave} from '../dist/engine.js';
import {RECIPES,BASE,ITEMS,blendItem,pairKey} from '../dist/content.js';

function combine(game,...ids){game.clear();for(const id of ids)assert.equal(game.select(id),true);assert.ok(game.begin());return game.finish();}
function* combinations(items,n,start=0,prefix=[]){if(n===0){yield prefix;return;}for(let i=start;i<=items.length-n;i++)yield* combinations(items,n-1,i+1,[...prefix,items[i]]);}

test('all 781 combinations of 2–4 ingredients produce a result',()=>{
  const game=new Workshop();let count=0;
  assert.equal(game.available.length,12);
  for(let n=2;n<=4;n++)for(const input of combinations(game.available,n)){
    const outcome=combine(game,...input);assert.equal(outcome.kind,'creation');assert.equal(outcome.isNew,true);
    assert.deepEqual([...outcome.recipe.pair].sort(),[...input].sort());count++;
  }
  assert.equal(count,781);assert.equal(game.save.discovered.length,781);assert.equal(new Set(game.save.discovered).size,781);
});
test('all 16 illustrated results are reachable directly from base ingredients',()=>{
  const game=new Workshop();
  for(const recipe of RECIPES){assert.ok(recipe.pair.every(id=>BASE.some(i=>i.id===id)));assert.equal(combine(game,...recipe.pair).recipe.id,recipe.id);}
  assert.equal(combine(game,'teapot','train','cloud').recipe.id,'sky-train');
  assert.equal(combine(game,'teapot','train','cloud','moon').recipe.id,'moon-express');
});
test('order independence and repeated mixes never duplicate discoveries',()=>{
  const game=new Workshop();const first=combine(game,'teapot','umbrella','sock');const again=combine(game,'sock','teapot','umbrella');
  assert.equal(first.recipe.id,again.recipe.id);assert.equal(again.isNew,false);assert.equal(game.save.discovered.length,1);
});
test('selection toggles and limit of four distinct ingredients are enforced',()=>{
  const game=new Workshop();assert.equal(game.ready,false);game.select('teapot');assert.equal(game.ready,false);game.select('train');assert.equal(game.ready,true);
  game.select('cloud');game.select('moon');assert.equal(game.selected.length,4);assert.equal(game.select('fish'),false);
  game.select('cloud');assert.equal(game.selected.length,3);assert.equal(game.select('fish'),true);assert.equal(game.selected.length,4);
  assert.equal(game.select('made-up'),false);assert.equal(game.select('teapot-train'),false);
});
test('pending mix is locked and can only grant once',()=>{
  const game=new Workshop();game.select('teapot');game.select('train');game.begin();
  assert.equal(game.select('cloud'),false);assert.equal(game.clear(),false);assert.equal(game.remove(0),false);assert.equal(game.begin(),null);
  assert.equal(game.finish().kind,'creation');assert.equal(game.finish().kind,'ignored');assert.equal(game.save.discovered.length,1);
});
test('cancelling never grants a result and ingredients are never consumed',()=>{
  const game=new Workshop();game.select('teapot');game.select('moon');game.begin();game.cancel();assert.equal(game.finish().kind,'ignored');
  const before=game.available;combine(game,'teapot','moon');assert.deepEqual(game.available,before);
});
test('existing version-2 collection migrates without losing discoveries',()=>{
  const old={version:2,discovered:RECIPES.map(r=>r.id),favorites:['book-clock'],lastResult:'book-clock',settings:{sound:false}};
  const game=new Workshop(old);assert.equal(game.save.version,3);assert.equal(game.save.discovered.length,16);assert.equal(game.save.lastResult,'book-clock');assert.deepEqual(game.save.favorites,['book-clock']);assert.equal(game.save.settings.sound,false);
});
test('procedural results survive saving and malformed IDs are rejected',()=>{
  const game=new Workshop();const result=combine(game,'teapot','umbrella','key','sock');game.favorite(result.recipe.id);
  const restored=new Workshop(JSON.parse(JSON.stringify(game.save)));assert.equal(restored.save.lastResult,result.recipe.id);assert.equal(ITEMS[result.recipe.id].hybrid,true);
  assert.deepEqual(restored.save.favorites,[result.recipe.id]);
  for(const bad of ['blend:fake~teapot','blend:teapot~teapot','blend:teapot','blend:umbrella~cloud','__proto__'])assert.equal(blendItem(bad),null);
  assert.deepEqual(normalizeSave({discovered:['bad','__proto__','blend:fake~teapot']}).discovered,[]);
});
test('factory art uses every selected ingredient once and valid base sprite indices',()=>{
  const game=new Workshop();const r=combine(game,'teapot','umbrella','sock','bulb').recipe;
  assert.equal(r.hybrid,true);assert.equal(new Set(r.parts).size,4);assert.deepEqual([...r.parts].sort(),r.pair);
  for(const id of r.parts)assert.ok(Number.isInteger(ITEMS[id].index));
  assert.equal(new Set(RECIPES.map(r=>pairKey(r.pair))).size,16);
});
