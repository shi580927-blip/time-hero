import {CHAPTERS,OBJECTS,dayKey,dailyPuzzle} from './content.js';
const safeInt=(n,max)=>Number.isInteger(n)&&n>=0?Math.min(n,max):0;
export function freshSave(){return {version:1,chapter:0,time:0,color:0,season:0,counts:{clock:0,mirror:0,phone:0,garden:0,box:0},relics:[],daily:{day:dayKey(),done:0},visits:0,lastVisit:0,sound:true};}
export function normalizeSave(raw){
 const s=freshSave(); if(!raw||typeof raw!=='object')return s;
 s.chapter=safeInt(raw.chapter,CHAPTERS.length);s.time=safeInt(raw.time,3);s.color=safeInt(raw.color,2);s.season=safeInt(raw.season,3);
 for(const key of Object.keys(s.counts))s.counts[key]=safeInt(raw.counts?.[key],1000000);
 s.relics=CHAPTERS.slice(0,s.chapter).map(c=>c.id);
 s.daily=raw.daily?.day===dayKey()?{day:dayKey(),done:safeInt(raw.daily.done,3)}:s.daily;
 s.visits=safeInt(raw.visits,1000000);s.lastVisit=Number.isFinite(raw.lastVisit)?raw.lastVisit:0;s.sound=raw.sound!==false;return s;
}
export class Game{
 constructor(save){this.save=normalizeSave(save);this.progress=[];this.idle=0;this.hint=0;this.solved=false;this.listening=false;this.echoHeard=false;this.mode='story';}
 get puzzle(){return this.save.chapter<CHAPTERS.length?CHAPTERS[this.save.chapter]:dailyPuzzle(this.save.daily.day,this.save.daily.done);}
 get dailyFinished(){return this.save.chapter>=CHAPTERS.length&&this.save.daily.done>=3;}
 get prediction(){const entries=Object.entries(this.save.counts).filter(([k])=>k!=='box');entries.sort((a,b)=>b[1]-a[1]);return entries[0][1]>=3?entries[0][0]:null;}
 tick(dt){if(!this.solved&&!this.listening)this.idle+=Math.min(Math.max(dt,0),.1);}
 act(id){
  if(!OBJECTS[id]||this.solved||this.listening||this.dailyFinished)return {kind:'ignored'};
  const p=this.puzzle;const waited=this.idle;this.idle=0;this.save.counts[id]++;
  if(id==='phone'&&p.type!=='sequence'){this.progress=[];if(p.type==='echo'){this.echoHeard=true;return {kind:'listen',sequence:p.displaySequence??p.sequence};}return {kind:'clue',text:p.clue};}
  if(id==='clock')this.save.time=(this.save.time+1)%4;
  if(id==='mirror')this.save.color=(this.save.color+1)%3;
  if(id==='garden')this.save.season=(this.save.season+1)%4;
  if(p.type==='tune'){
   if(id!=='box')return {kind:'change',id};
   const missing=Object.entries(p.target).filter(([k,v])=>this.save[k]!==v).map(([k])=>k);
   if(missing.length)return {kind:'miss',missing,text:`Пока не совпадает: ${missing.map(k=>({time:'время',color:'цвет',season:'сезон'}[k])).join(', ')}. Записка подскажет путь.`};
   return this.win();
  }
  if(p.type==='wait')return id==='box'&&waited>=p.wait?this.win():{kind:'wait',text:id==='box'?'Огонёк ещё собирает тишину. Дай ему пять секунд.':'Теперь дай комнате немного тишины.'};
  if(p.type==='echo'&&!this.echoHeard)return {kind:'miss',text:'Сначала послушай телефон. Он покажет воспоминание.'};
  const seq=p.sequence;
  if(id===seq[this.progress.length]){
   this.progress.push(id);if(this.progress.length===seq.length)return this.win();
   return {kind:'step',step:this.progress.length,total:seq.length};
  }
  this.progress=id===seq[0]?[id]:[];return {kind:'miss',text:p.type==='echo'?'Воспоминание звучит иначе. Телефон повторит его в любой момент.':'Попробуй ещё раз: порядок спрятан в записке.'};
 }
 win(){this.solved=true;return {kind:'win',relic:this.puzzle};}
 next(){if(!this.solved)return false;if(this.save.chapter<CHAPTERS.length){this.save.relics.push(this.puzzle.id);this.save.chapter++;}else this.save.daily.done++;this.solved=false;this.progress=[];this.idle=0;this.hint=0;this.echoHeard=false;return true;}
 refreshDay(){if(this.save.daily.day!==dayKey()){this.save.daily={day:dayKey(),done:0};this.progress=[];this.solved=false;this.idle=0;this.hint=0;this.echoHeard=false;return true;}return false;}
}
