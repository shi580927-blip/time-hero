export class LocalPlatform {
  constructor(){this.key='minty.impossible-transformations.v2';this.events=new EventTarget();}
  async init(){}
  async load(){try{return JSON.parse(localStorage.getItem(this.key));}catch{return null;}}
  async save(data){try{localStorage.setItem(this.key,JSON.stringify(data));return true;}catch{return false;}}
  emit(name,detail={}){this.events.dispatchEvent(new CustomEvent(name,{detail}));}
  ready(){this.emit('ready');}
  start(){this.emit('gameplayStart');}
  stop(){this.emit('gameplayStop');}
  async rewarded(){return {rewarded:false,reason:'unavailable'};}
  async score(value){this.emit('score',{value});}
}
export async function createPlatform(){const adapter=new LocalPlatform();await adapter.init();return adapter;}
