import {BASE,RECIPES,ITEMS,RECIPE_MAP,pairKey,localDay,dailyOrder} from './content.js';

export function freshSave(){
  return {version:2,discovered:[],tried:[],favorites:[],daily:{day:localDay(),done:false},settings:{sound:true,motion:true,largeUI:false},lastResult:null};
}
export function normalizeSave(raw){
  const save=freshSave();
  if(!raw||typeof raw!=='object')return save;
  const unique=(arr,valid)=>Array.isArray(arr)?[...new Set(arr.filter(x=>typeof x==='string'&&valid(x)))]:[];
  save.discovered=unique(raw.discovered,id=>RECIPES.some(r=>r.id===id));
  save.tried=unique(raw.tried,key=>key.split('|').length===2&&key.split('|').every(id=>ITEMS[id]));
  save.favorites=unique(raw.favorites,id=>save.discovered.includes(id));
  if(raw.daily?.day===localDay())save.daily={day:localDay(),done:raw.daily.done===true};
  save.settings={sound:raw.settings?.sound!==false,motion:raw.settings?.motion!==false,largeUI:raw.settings?.largeUI===true};
  save.lastResult=save.discovered.includes(raw.lastResult)?raw.lastResult:null;
  return save;
}
export class Workshop {
  constructor(raw){this.save=normalizeSave(raw);this.slots=[null,null];this.busy=false;this.pending=null;}
  get available(){return [...BASE.filter(i=>i.gate<=this.save.discovered.length).map(i=>i.id),...this.save.discovered];}
  get undiscovered(){return RECIPES.filter(r=>!this.save.discovered.includes(r.id)&&r.pair.every(id=>this.available.includes(id)));}
  get suggestion(){return this.undiscovered[0]??null;}
  get ready(){return !this.busy&&this.slots.every(Boolean);}
  get order(){return ITEMS[dailyOrder(this.save.daily.day)];}
  get alreadyTried(){return this.slots.every(Boolean)&&this.save.tried.includes(pairKey(this.slots));}
  select(id,slot){
    if(this.busy||!this.available.includes(id))return false;
    const target=slot===0||slot===1?slot:this.slots.indexOf(null);
    this.slots[target<0?1:target]=id;return true;
  }
  remove(index){if(this.busy||![0,1].includes(index))return false;this.slots[index]=null;return true;}
  clear(){if(this.busy)return false;this.slots=[null,null];return true;}
  refreshDay(){if(this.save.daily.day===localDay())return false;this.save.daily={day:localDay(),done:false};return true;}
  begin(){if(!this.ready)return null;this.busy=true;this.pending=[...this.slots];return [...this.pending];}
  finish(){
    if(!this.busy||!this.pending)return {kind:'ignored'};
    const pair=this.pending;this.pending=null;this.busy=false;
    const key=pairKey(pair),repeat=this.save.tried.includes(key);
    if(!repeat)this.save.tried.push(key);
    const recipe=RECIPE_MAP.get(key);
    if(!recipe)return {kind:'fizzle',repeat,pair};
    const before=this.available,isNew=!this.save.discovered.includes(recipe.id);
    if(isNew)this.save.discovered.push(recipe.id);
    const unlocked=this.available.filter(id=>!before.includes(id)&&id!==recipe.id);
    this.save.lastResult=recipe.id;this.refreshDay();
    const orderComplete=this.order.id===recipe.id&&!this.save.daily.done;
    if(orderComplete)this.save.daily.done=true;
    return {kind:'creation',recipe,isNew,unlocked,orderComplete};
  }
  cancel(){this.busy=false;this.pending=null;}
  favorite(id){
    if(!this.save.discovered.includes(id))return false;
    const list=this.save.favorites,index=list.indexOf(id);
    if(index>=0)list.splice(index,1);else list.push(id);
    return true;
  }
}
