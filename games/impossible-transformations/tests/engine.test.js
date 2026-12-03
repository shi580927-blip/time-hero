import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Workshop,normalizeSave} from '../dist/engine.js';
import {RECIPES,PACKS,ITEMS,LEGACY_RECIPES,pairKey} from '../dist/content.js';
function* combinations(items,n,start=0,prefix=[]){if(n===0){yield prefix;return;}for(let i=start;i<=items.length-n;i++)yield* combinations(items,n-1,i+1,[...prefix,items[i]]);}
function combine(game,ids){game.clear();for(const id of ids)assert.ok(game.select(id));assert.ok(game.begin());return game.finish();}
test('every 2–4 item mixture in each five-item tray has its own painted result',()=>{
 const game=new Workshop();let count=0;
 for(const pack of PACKS){assert.ok(game.usePack(pack.id));assert.equal(game.available.length,5);
  for(let n=2;n<=4;n++)for(const input of combinations(game.available,n)){
   const outcome=combine(game,input);assert.equal(outcome.kind,'creation');assert.equal(outcome.isNew,true);
   assert.deepEqual([...outcome.recipe.pair].sort(),[...input].sort());assert.ok(outcome.recipe.image);assert.equal(outcome.recipe.hybrid,undefined);count++;
  }
 }
 assert.equal(count,50);assert.equal(game.save.discovered.length,50);
 assert.equal(new Set(RECIPES.map(r=>`${r.image}:${r.cell}`)).size,50);
 for(const r of RECIPES){assert.ok(existsSync(new URL('../dist/'+r.image,import.meta.url)));assert.ok(r.cell>=0&&r.cell<=8);}
});
test('no ingredients outside the tray or more than four selected items',()=>{
 const game=new Workshop();assert.equal(game.select('sock'),false);assert.equal(game.select('paint:teapot~train'),false);
 for(const id of game.available.slice(0,4))assert.ok(game.select(id));assert.equal(game.select(game.available[4]),false);
 game.select(game.available[0]);assert.equal(game.selected.length,3);assert.ok(game.select(game.available[4]));
});
test('pending mix locks tray changes and awards only once',()=>{
 const game=new Workshop();game.select('teapot');game.select('train');game.begin();
 assert.equal(game.nextTray(),false);assert.equal(game.usePack('dreams'),false);assert.equal(game.clear(),false);assert.equal(game.remove(0),false);
 assert.equal(game.finish().kind,'creation');assert.equal(game.finish().kind,'ignored');assert.equal(game.save.discovered.length,1);
});
test('switching trays clears selection and survives reload',()=>{
 const game=new Workshop();game.select('teapot');assert.ok(game.nextTray());assert.equal(game.pack.id,'dreams');assert.equal(game.selected.length,0);
 const restored=new Workshop(JSON.parse(JSON.stringify(game.save)));assert.deepEqual(restored.available,game.available);assert.ok(restored.nextTray());assert.equal(restored.pack.id,'workshop');
});
test('order independence, repeat reward and cancellation',()=>{
 const game=new Workshop();const first=combine(game,['teapot','train','cactus']);const again=combine(game,['cactus','train','teapot']);
 assert.equal(first.recipe.id,again.recipe.id);assert.equal(again.isNew,false);game.begin();game.cancel();assert.equal(game.finish().kind,'ignored');
});
test('old discoveries migrate to paintings or stay archived without displaying collages',()=>{
 const old={version:3,discovered:[...LEGACY_RECIPES.map(r=>r.id),'blend:teapot~umbrella','blend:sock~teapot'],favorites:['blend:teapot~umbrella'],lastResult:'blend:teapot~umbrella',settings:{sound:false}};
 const save=normalizeSave(old);assert.equal(save.version,4);assert.equal(save.settings.sound,false);assert.ok(save.discovered.includes('paint:teapot~umbrella'));assert.deepEqual(save.favorites,['paint:teapot~umbrella']);assert.ok(save.legacy.includes('blend:sock~teapot'));
 assert.equal(save.lastResult,'paint:teapot~umbrella');for(const id of save.discovered)assert.equal(ITEMS[id].hybrid,undefined);
 for(const r of LEGACY_RECIPES)assert.ok(save.discovered.some(id=>pairKey(ITEMS[id].pair)===pairKey(r.pair)));
});
test('current paintings and favorites persist; invalid active IDs are rejected',()=>{
 const game=new Workshop();const r=combine(game,['teapot','umbrella','cactus']);game.favorite(r.recipe.id);
 const restored=new Workshop(JSON.parse(JSON.stringify(game.save)));assert.equal(restored.save.lastResult,r.recipe.id);assert.deepEqual(restored.save.favorites,[r.recipe.id]);
 assert.deepEqual(normalizeSave({discovered:['__proto__','paint:fake'],pack:99}).discovered,[]);assert.equal(normalizeSave({pack:99}).pack,0);
});
