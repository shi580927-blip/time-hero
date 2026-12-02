import test from 'node:test';
import assert from 'node:assert/strict';
import {Workshop,normalizeSave} from '../dist/engine.js';
import {RECIPES,BASE,ITEMS,pairKey,localDay,dailyOrder} from '../dist/content.js';

function combine(game,a,b){game.clear();assert.equal(game.select(a),true);assert.equal(game.select(b),true);assert.ok(game.begin());return game.finish();}
test('all 16 recipes are reachable from the four starting ingredients',()=>{
  const game=new Workshop();assert.equal(game.available.length,4);
  let guard=0;
  while(game.suggestion&&guard++<20){const r=game.suggestion;assert.equal(combine(game,...r.pair).kind,'creation');}
  assert.equal(game.save.discovered.length,16);assert.equal(game.available.length,28);assert.equal(game.suggestion,null);
});
test('every recipe has unique pair and valid artwork index',()=>{
  assert.equal(new Set(RECIPES.map(r=>pairKey(r.pair))).size,16);
  for(const [index,r] of RECIPES.entries()){assert.equal(r.index,index);assert.ok(r.pair.every(id=>ITEMS[id]));assert.ok(r.line);}
  assert.equal(BASE.length,12);
});
test('ingredients are reusable and order of pair does not matter',()=>{
  const game=new Workshop();const first=combine(game,'teapot','train');
  assert.equal(first.isNew,true);assert.deepEqual(first.unlocked,['sock','cactus']);
  const again=combine(game,'train','teapot');assert.equal(again.isNew,false);
  assert.equal(game.save.discovered.length,1);assert.equal(game.save.tried.length,1);
});
test('chain recipes accept discovered inventions as ingredients',()=>{
  const game=new Workshop();combine(game,'teapot','train');
  assert.equal(combine(game,'teapot-train','cloud').recipe.id,'sky-train');
  assert.equal(combine(game,'sky-train','moon').recipe.id,'moon-express');
});
test('invalid pairs fizzle consistently without losing items or progress',()=>{
  const game=new Workshop();const before=[...game.available];
  assert.equal(combine(game,'teapot','umbrella').kind,'fizzle');
  assert.equal(combine(game,'umbrella','teapot').repeat,true);
  assert.deepEqual(game.available,before);assert.equal(game.save.discovered.length,0);
});
test('busy lock prevents changing a pending recipe or double granting',()=>{
  const game=new Workshop();game.select('teapot');game.select('train');game.begin();
  assert.equal(game.begin(),null);assert.equal(game.select('cloud'),false);assert.equal(game.clear(),false);assert.equal(game.remove(0),false);
  assert.equal(game.finish().recipe.id,'teapot-train');assert.equal(game.finish().kind,'ignored');
  assert.equal(game.save.discovered.length,1);
});
test('unavailable items and invalid slots cannot be used; cancel clears pending action',()=>{
  const game=new Workshop();assert.equal(game.select('moon'),false);assert.equal(game.select('unknown'),false);assert.equal(game.remove(99),false);
  game.select('cloud');game.select('umbrella');game.begin();game.cancel();assert.equal(game.finish().kind,'ignored');assert.equal(game.save.discovered.length,0);
});
test('save reload retains discovered items, favorites and settings; bad fields normalize',()=>{
  const game=new Workshop();combine(game,'teapot','train');game.favorite('teapot-train');game.save.settings.sound=false;
  const restored=new Workshop(JSON.parse(JSON.stringify(game.save)));
  assert.equal(restored.save.lastResult,'teapot-train');assert.deepEqual(restored.save.favorites,['teapot-train']);assert.equal(restored.save.settings.sound,false);
  const bad=normalizeSave({discovered:['bad','teapot-train','teapot-train'],favorites:['moon','bad'],tried:[false,'junk'],settings:'bad'});
  assert.deepEqual(bad.discovered,['teapot-train']);assert.deepEqual(bad.favorites,[]);assert.deepEqual(bad.tried,[]);
});
test('daily recipe is starter-accessible; completion is once per local date',()=>{
  const game=new Workshop();const id=dailyOrder();assert.ok(['teapot-train','rainbrella'].includes(id));
  assert.equal(combine(game,...ITEMS[id].pair).orderComplete,true);assert.equal(combine(game,...ITEMS[id].pair).orderComplete,false);
  game.save.daily={day:'2000-01-01',done:true};assert.equal(game.refreshDay(),true);assert.equal(game.save.daily.day,localDay());assert.equal(game.save.daily.done,false);
});
