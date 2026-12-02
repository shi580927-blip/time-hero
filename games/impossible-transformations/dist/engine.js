import {BASE,RECIPES,ITEMS,RECIPE_MAP,pairKey,localDay,dailyOrder} from './content.js';

export function freshSave(){
  return {version:3,discovered:[],tried:[],favorites:[],daily:{day:localDay(),done:false},settings:{sound:true,motion:true,largeUI:false},lastResult:null};
}
export function normalizeSave(raw){
  const save=freshSave();
  if(!raw||typeof raw!=='object')return save;
  const unique=(arr,valid)=>Array.isArray(arr)?[...new Set(arr.filter(x=>typeof x==='string'&&valid(x)))]:[];
  save.discovered=unique(raw.discovered,id=>ITEMS[id]?.category==='creations');
  save.tried=unique(raw.tried,key=>{const parts=key.split('|');return parts.length>=2&&parts.length<=4&&parts.every(id=>Boolean(ITEMS[id]));});
  save.favorites=unique(raw.favorites,id=>save.discovered.includes(id));
  if(raw.daily?.day===localDay())save.daily={day:localDay(),done:raw.daily.done===true};
  save.settings={sound:raw.settings?.sound!==false,motion:raw.settings?.motion!==false,largeUI:raw.settings?.largeUI===true};
  save.lastResult=save.discovered.includes(raw.lastResult)?raw.lastResult:null;
  return save;
}
export class Workshop {
  constructor(raw){this.save=normalizeSave(raw);this.slots=[null,null,null,null];this.busy=false;this.pending=null;}
  get available(){return BASE.map(i=>i.id);}
  get selected(){return this.slots.filter(Boolean);}
  get undiscovered(){return RECIPES.filter(r=>!this.save.discovered.includes(r.id));}
  get suggestion(){return this.undiscovered[0]??null;}
  get ready(){return !this.busy&&this.selected.length>=2&&this.selected.length<=4;}
  get order(){return ITEMS[dailyOrder(this.save.daily.day)];}
  get alreadyTried(){return this.selected.length>=2&&this.save.tried.includes(pairKey(this.selected));}
  select(id,slot){
    if(this.busy||!this.available.includes(id))return false;
    const existing=this.slots.indexOf(id);
    if(existing>=0){this.slots[existing]=null;return true;}
    const target=Number.isInteger(slot)&&slot>=0&&slot<4?slot:this.slots.indexOf(null);
    if(target<0)return false;
    this.slots[target]=id;return true;
  }
  remove(index){if(this.busy||!Number.isInteger(index)||index<0||index>=4)return false;this.slots[index]=null;return true;}
  clear(){if(this.busy)return false;this.slots=[null,null,null,null];return true;}
  refreshDay(){if(this.save.daily.day===localDay())return false;this.save.daily={day:localDay(),done:false};return true;}
  begin(){if(!this.ready)return null;this.busy=true;this.pending=[...this.selected];return [...this.pending];}
  finish(){
    if(!this.busy||!this.pending)return {kind:'ignored'};
    const pair=this.pending;this.pending=null;this.busy=false;
    const key=pairKey(pair);
    if(!this.save.tried.includes(key))this.save.tried.push(key);
    const recipe=RECIPE_MAP.get(key)??ITEMS[`blend:${[...pair].sort().join('~')}`];
    const isNew=!this.save.discovered.includes(recipe.id);
    if(isNew)this.save.discovered.push(recipe.id);
    this.save.lastResult=recipe.id;this.refreshDay();
    return {kind:'creation',recipe,isNew,unlocked:[],orderComplete:false};
  }
  cancel(){this.busy=false;this.pending=null;}
  favorite(id){
    if(!this.save.discovered.includes(id))return false;
    const list=this.save.favorites,index=list.indexOf(id);
    if(index>=0)list.splice(index,1);else list.push(id);
    return true;
  }
}
