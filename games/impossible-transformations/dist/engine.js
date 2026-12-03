import {PACKS,ITEMS,RECIPES,RECIPE_MAP,pairKey,canonicalDiscovery,localDay,dailyOrder} from './content.js';
export function freshSave(){return {version:4,pack:0,round:0,discovered:[],legacy:[],tried:[],favorites:[],daily:{day:localDay(),done:false},settings:{sound:true,motion:true,largeUI:false},lastResult:null};}
export function normalizeSave(raw){
 const save=freshSave();if(!raw||typeof raw!=='object')return save;
 const strings=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[];
 save.discovered=[...new Set(strings(raw.discovered).map(canonicalDiscovery).filter(Boolean))];
 save.legacy=[...new Set([...strings(raw.legacy),...strings(raw.discovered).filter(id=>!canonicalDiscovery(id))])];
 save.favorites=[...new Set(strings(raw.favorites).map(canonicalDiscovery).filter(id=>save.discovered.includes(id)))];
 save.tried=[...new Set(strings(raw.tried))];
 save.settings={sound:raw.settings?.sound!==false,motion:raw.settings?.motion!==false,largeUI:raw.settings?.largeUI===true};
 save.lastResult=canonicalDiscovery(raw.lastResult);if(!save.discovered.includes(save.lastResult))save.lastResult=null;
 save.pack=Number.isInteger(raw.pack)&&raw.pack>=0&&raw.pack<PACKS.length?raw.pack:0;
 save.round=Number.isSafeInteger(raw.round)&&raw.round>=0?raw.round:0;
 return save;
}
export class Workshop {
 constructor(raw){this.save=normalizeSave(raw);this.slots=[null,null,null,null];this.busy=false;this.pending=null;}
 get pack(){return PACKS[this.save.pack];}
 get nextPack(){return PACKS[(this.save.pack+1)%PACKS.length];}
 get available(){return [...this.pack.items];}
 get selected(){return this.slots.filter(Boolean);}
 get ready(){return !this.busy&&this.selected.length>=2&&this.selected.length<=4&&RECIPE_MAP.has(pairKey(this.selected));}
 get undiscovered(){return RECIPES.filter(r=>r.pack===this.pack.id&&!this.save.discovered.includes(r.id));}
 get suggestion(){return this.undiscovered[0]??null;}
 get order(){return ITEMS[dailyOrder()];}
 get alreadyTried(){return this.selected.length>=2&&this.save.tried.includes(pairKey(this.selected));}
 select(id,slot){
  if(this.busy||!this.available.includes(id))return false;
  const existing=this.slots.indexOf(id);if(existing>=0){this.slots[existing]=null;return true;}
  const target=Number.isInteger(slot)&&slot>=0&&slot<4?slot:this.slots.indexOf(null);if(target<0)return false;
  this.slots[target]=id;return true;
 }
 remove(n){if(this.busy||!Number.isInteger(n)||n<0||n>3)return false;this.slots[n]=null;return true;}
 clear(){if(this.busy)return false;this.slots=[null,null,null,null];return true;}
 nextTray(){if(this.busy)return false;this.clear();this.save.pack=(this.save.pack+1)%PACKS.length;this.save.round++;this.save.lastResult=null;return true;}
 usePack(id){if(this.busy)return false;const n=PACKS.findIndex(p=>p.id===id);if(n<0)return false;this.clear();this.save.pack=n;return true;}
 refreshDay(){return false;}
 begin(){if(!this.ready)return null;this.busy=true;this.pending=[...this.selected];return [...this.pending];}
 finish(){
  if(!this.busy||!this.pending)return {kind:'ignored'};
  const recipe=RECIPE_MAP.get(pairKey(this.pending));this.pending=null;this.busy=false;
  if(!recipe)return {kind:'ignored'};
  const key=pairKey(recipe.pair);if(!this.save.tried.includes(key))this.save.tried.push(key);
  const isNew=!this.save.discovered.includes(recipe.id);if(isNew)this.save.discovered.push(recipe.id);
  this.save.lastResult=recipe.id;return {kind:'creation',recipe,isNew,unlocked:[],orderComplete:false};
 }
 cancel(){this.busy=false;this.pending=null;}
 favorite(id){if(!this.save.discovered.includes(id))return false;const list=this.save.favorites,n=list.indexOf(id);if(n>=0)list.splice(n,1);else list.push(id);return true;}
}
