// All platform dependencies live behind this interface. The game never imports a vendor SDK.
export class LocalPlatform{
 constructor(){this.key='time-hero.room-zero.v1';this.events=new EventTarget();this.storageAvailable=true;}
 async init(){}
 async load(){try{return JSON.parse(localStorage.getItem(this.key));}catch{this.storageAvailable=false;return null;}}
 async save(data){try{localStorage.setItem(this.key,JSON.stringify(data));return true;}catch{this.storageAvailable=false;return false;}}
 emit(name,detail={}){this.events.dispatchEvent(new CustomEvent(name,{detail}));}
 ready(){this.emit('ready');}
 gameplayStart(){this.emit('gameplayStart');}
 gameplayStop(){this.emit('gameplayStop');}
 async showRewarded(){return {rewarded:false,reason:'unavailable'};}
 async submitScore(score){this.emit('score',{score});}
}
export async function createPlatform(){const adapter=new LocalPlatform();await adapter.init();return adapter;}
