import {RECIPES,ITEMS,PACKS,RECIPE_MAP,pairKey} from './content.js';
import {createImageLoader} from './image-loader.js';
import {Workshop} from './engine.js';
import {createPlatform} from './platform.js';

const $=s=>document.querySelector(s);
const platform=await createPlatform(),stored=await platform.load(),game=new Workshop(stored);
const root=$('#game'),modal=$('#modal'),dialog=$('#dialog');
let result=game.save.lastResult,opened=false,screen='game',returnTo='game';
let lastFocus=null,audio=null,elapsed=0,lastFrame=performance.now(),particles=[],drag=null,suppressClick=false;
let toastTimer,actTimer,search='',favoritesOnly=false,newItems=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paths={menu:'M4 6h16M4 12h16M4 18h16',book:'M12 5c-3-3-7-2-9-1v15c3-2 6-2 9 0m0-14c3-3 7-2 9-1v15c-3-2-6-2-9 0z',sound:'M11 4 5 9H2v6h3l6 5z M16 8c3 2 3 6 0 8 M19 4c6 4 6 12 0 16',mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',play:'m9 4 12 8-12 8z',gear:'m10 2-1 4-4 1-3 4 3 4 4 1 1 4h4l1-4 4-1 3-4-3-4-4-1-1-4z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',heart:'M12 21S1 14 2 7c1-5 8-5 10 0 2-5 9-5 10 0 1 7-10 14-10 14',help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4 M12 18v1'};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
$('#menu-open').innerHTML=icon('menu');$('#fullscreen').innerHTML=icon('full');
function sprite(id,htmlId=''){
 const i=ITEMS[id];if(!i)return '';
 if(i.image)return `<span ${htmlId?`id="${htmlId}"`:''} class="painted-art" style="background-image:url('${i.image}')" aria-hidden="true"></span>`;
 const rows=i.atlas?4:3;
 return `<span ${htmlId?`id="${htmlId}"`:''} class="sprite ${i.atlas?'result':''}" style="--sx:${i.index%4/3*100}%;--sy:${Math.floor(i.index/4)/(rows-1)*100}%" aria-hidden="true"></span>`;
}
let assetsReady=false,changingTray=false,mixImageReady=false;
const imageLoader=createImageLoader();
function loadPack(){return imageLoader.load('./assets/ingredients.webp');}
function loadResult(item){return imageLoader.load(item.image??'./assets/creations.webp');}
function prefetchResults(){
 const current=RECIPES.filter(r=>r.pack===game.pack.id),next=RECIPES.filter(r=>r.pack===game.nextPack.id);
 imageLoader.prefetch([...current,...next].map(r=>r.image));
}
async function readyTray(){
 assetsReady=false;render();
 try{await Promise.all([loadPack(),...(ITEMS[result]?[loadResult(ITEMS[result])]:[])]);assetsReady=true;render();root.classList.add('tray-drop');prefetchResults();}
 catch{toast('Картинки не загрузились. Нажми «Повторить загрузку».');$('#next-tray').disabled=false;$('#next-tray').textContent='Повторить загрузку';}
}
async function nextTray(){
 if(game.busy||changingTray)return;
 if(!assetsReady){readyTray();return;}
 changingTray=true;render();$('#next-tray').textContent='Готовим поддон…';
 try{
  await loadPack(game.nextPack);game.nextTray();result=null;changingTray=false;
  render();save();root.classList.remove('tray-drop');void root.offsetWidth;root.classList.add('tray-drop');
  sound(540,.25);
 }catch{changingTray=false;render();toast('Новый набор не загрузился. Этот поддон остаётся.');}
}
const motion=()=>game.save.settings.motion&&!reduced;
function sound(freq=523,duration=.2){
  if(!game.save.settings.sound||document.hidden||opened)return;
  try{
    audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume();
    const o=audio.createOscillator(),g=audio.createGain();
    o.frequency.setValueAtTime(freq,audio.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.85,audio.currentTime+duration);
    g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);
    o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);
  }catch{}
}
function chime(){[392,523,659,784].forEach((f,i)=>setTimeout(()=>sound(f,.6),i*110));}
async function save(){const ok=await platform.save(game.save);$('#save-note').textContent=ok?'':'Сохранение недоступно: прогресс останется только до перезагрузки.';}
function toast(text){$('#pair-status').textContent=text;}
function burst(count=50,type='stars'){
  if(!motion())return;
  for(let i=0;i<count;i++)particles.push({x:.5,y:.36,vx:(Math.random()-.5)*.4,vy:(Math.random()-.75)*.45,life:1.2+Math.random(),r:2+Math.random()*3,type,color:['#ffe6a0','#b6f3d9','#e9bfff','#fff5d5'][i%4]});
}
function settingsUI(){
  root.classList.toggle('reduce-motion',!motion());root.classList.toggle('large-ui',game.save.settings.largeUI);
  $('#sound-toggle').innerHTML=icon(game.save.settings.sound?'sound':'mute');
  $('#sound-toggle').setAttribute('aria-label',game.save.settings.sound?'Выключить звук':'Включить звук');
}
function shelf(){
 $('#shelf').innerHTML=game.available.map((id,n)=>`<button class="item-card ${game.slots.includes(id)?'selected':''}" data-item="${id}" style="--drop-delay:${n*85}ms;--tilt:${[-5,3,-2,5,-3][n]}deg" aria-label="${game.slots.includes(id)?'Убрать':'Добавить'}: ${ITEMS[id].name}" aria-pressed="${game.slots.includes(id)}" ${game.busy||!assetsReady||changingTray?'disabled':''}>${sprite(id)}<span>${ITEMS[id].name}</span></button>`).join('');
 $('#next-tray').disabled=game.busy||changingTray||!assetsReady;
 $('#next-tray').textContent=changingTray?'Готовим поддон…':'Насыпать новые';
 $('#next-tray').title=`Следующий набор: ${game.nextPack.name}`;
}
function slots(){
  game.slots.forEach((id,n)=>{
    const el=$(`#slot-${n}`);el.disabled=game.busy;el.hidden=!id;el.classList.toggle('filled',Boolean(id));
    el.style.setProperty('--pull',`${((game.selected.length-1)/2-game.selected.indexOf(id))*100}%`);
    el.innerHTML=id?`${sprite(id)}<span class="slot-name">${ITEMS[id].name}</span><span class="slot-remove" aria-hidden="true">×</span>`:`<span class="slot-plus">+</span><span class="slot-name">${n?'Вторая вещь':'Первая вещь'}</span>`;
    el.setAttribute('aria-label',id?`${ITEMS[id].name} в аппарате. Нажми, чтобы убрать`:'Пусто');
  });
  $('#mix').disabled=(!game.ready&&!result)||game.busy||!assetsReady||changingTray;$('#clear').disabled=game.busy||game.slots.every(id=>!id);
  const n=game.selected.length;root.classList.toggle('has-ingredients',n>0);
  $('#mix').textContent=!assetsReady?'Загружаем рисунки…':game.busy?'Смешиваем…':game.ready?'Превратить!':result?'Насыпать новые':n?'Добавь ещё вещь':'Соедини 2–4 предмета';
  $('#pair-status').textContent=game.busy?'Сейчас появится твоё чудо!':n===4?'Четыре вещи готовы. Нажимай «Превратить!»':n>=2?'Можно смешать сейчас или добавить ещё.':n===1?'Добавь ещё 1–3 вещи. Подойдёт любая!':'Выбери 2–4 предмета из поддона.';
}
function goal(){
  $('#count').textContent=game.save.discovered.length;
}
function creation(){
  root.classList.toggle('has-result',Boolean(ITEMS[result]));
  const item=ITEMS[result];$('#empty-stage').hidden=Boolean(item)||game.selected.length>0;
  for(const id of ['creation','reveal-label','result-actions'])$('#'+id).hidden=!item;
  if(!item)return;
  $('#creation-sprite').outerHTML=sprite(result,'creation-sprite');$('#creation').dataset.act=item.act;
  $('#creation').setAttribute('aria-label',`Оживить: ${item.name}`);$('#creation-name').textContent=item.name;$('#creation-line').textContent=item.line;
  $('#use-creation').textContent='Новый поддон';
  const fav=game.save.favorites.includes(result);$('#favorite').textContent=fav?'♥':'♡';$('#favorite').setAttribute('aria-label',fav?'Убрать из избранного':'В избранное');
}
function render(){settingsUI();goal();slots();shelf();creation();}
function choose(id,n){
  root.classList.remove('tray-drop');
  if(opened||!assetsReady||changingTray)return;
  if(!game.select(id,n)){if(!game.busy)toast('В аппарате уже 4 вещи. Нажми на одну, чтобы убрать.');return;}
  result=null;newItems.delete(id);render();const predicted=RECIPE_MAP.get(pairKey(game.selected));if(predicted)loadResult(predicted).catch(()=>{});sound(420+ITEMS[id].index*24,.16);
}
function perform(){
  if(!result||opened||game.busy)return;
  const el=$('#creation'),item=ITEMS[result];clearTimeout(actTimer);el.classList.remove('acting');void el.offsetWidth;el.classList.add('acting');
  actTimer=setTimeout(()=>el.classList.remove('acting'),2100);sound(item.act==='sleep'?262:item.act==='choo'?392:640,.45);burst(18,item.act==='rain'?'rain':item.act==='bloom'?'flower':'stars');
}
function mix(){
 if(result&&!game.selected.length){nextTray();return;}
 if(!assetsReady||changingTray)return;
 const input=game.begin();if(!input)return;
 elapsed=0;mixImageReady=false;result=null;root.classList.remove('reveal');root.classList.add('mixing');render();sound(220,.35);
 loadResult(RECIPE_MAP.get(pairKey(input))).then(()=>{mixImageReady=true;}).catch(()=>{
  game.cancel();root.classList.remove('mixing');elapsed=0;render();toast('Рисунок не загрузился. Нажми «Превратить!» ещё раз.');
 });
}
function finish(){
  const outcome=game.finish();root.classList.remove('mixing');elapsed=0;game.clear();
  if(outcome.kind==='creation'){
    result=outcome.recipe.id;outcome.unlocked.forEach(id=>newItems.add(id));if(outcome.isNew)newItems.add(result);
    render();$('#reveal-kicker').textContent=outcome.isNew?'НОВОЕ ОТКРЫТИЕ!':'ЗНАКОМОЕ ЧУДО';
    root.classList.remove('reveal');void root.offsetWidth;root.classList.add('reveal');
    $('#flash').classList.remove('burst');void $('#flash').offsetWidth;$('#flash').classList.add('burst');
    burst(outcome.isNew?65:25);chime();perform();
    toast('Попробуй другую смесь или насыпь новый поддон.');platform.score(game.save.discovered.length);
  }else if(outcome.kind==='fizzle'){
    result=null;render();$('#empty-stage').innerHTML='<span>Пых!</span><small>Пока только волшебный пар.</small><div class="idle-spark">☁</div>';burst(22,'puff');sound(180,.4);
    toast(outcome.repeat?'Эта пара уже пыхтела. На полке есть другие идеи.':'Эта пара пока не превращается. Попробуем другую?');
  }
  save();
}
$('#mix').onclick=mix;$('#creation').onclick=perform;
$('#clear').onclick=()=>{if(game.clear()){render();sound(330);}};
for(let n=0;n<4;n++)$(`#slot-${n}`).onclick=()=>{game.remove(n);render();};
$('#use-creation').onclick=nextTray;$('#next-tray').onclick=nextTray;
$('#favorite').onclick=()=>{if(game.favorite(result)){creation();save();}};
$('#shelf').addEventListener('click',e=>{const el=e.target.closest('[data-item]');if(el&&!suppressClick)choose(el.dataset.item);});
$('#shelf').addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-item]');if(!el||game.busy||opened||e.button!==0)return;
  drag={id:el.dataset.item,x:e.clientX,y:e.clientY,pointer:e.pointerId,active:false};
});
function clearDrag(){drag=null;$('#drag-ghost').hidden=true;document.querySelectorAll('.ingredient-slot').forEach(el=>el.classList.remove('target'));}
document.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){drag.active=true;$('#drag-ghost').innerHTML=sprite(drag.id);$('#drag-ghost').hidden=false;}
  if(drag.active){$('#drag-ghost').style.left=`${e.clientX}px`;$('#drag-ghost').style.top=`${e.clientY-15}px`;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ingredient-slot');document.querySelectorAll('.ingredient-slot').forEach(el=>el.classList.toggle('target',el===target));}
});
document.addEventListener('pointerup',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  if(drag.active){
    const id=drag.id,target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ingredient-slot'),rect=root.getBoundingClientRect();
    const x=(e.clientX-rect.x)/rect.width,y=(e.clientY-rect.y)/rect.height;
    suppressClick=true;setTimeout(()=>{suppressClick=false;},0);
    if(target)choose(id,Number(target.id.slice(-1)));else if(x>.3&&x<.7&&y>.2&&y<.65)choose(id);else toast('Предмет вернулся на полку. Можно просто нажать на него.',2500);
  }
  clearDrag();
});
document.addEventListener('pointercancel',clearDrag);

function open(html,kind='wide'){
  clearDrag();if(!opened)lastFocus=document.activeElement;
  opened=true;platform.stop();audio?.suspend();dialog.className=kind;dialog.innerHTML=html;modal.hidden=false;
  for(const el of root.children)if(el!==modal&&el.id!=='toast')el.inert=true;
  dialog.focus();const close=dialog.querySelector('[data-close]');if(close)close.onclick=closeDialog;
}
function closeDialog(){
  modal.hidden=true;opened=false;screen='game';for(const el of root.children)el.inert=false;
  lastFrame=performance.now();if(lastFocus?.isConnected)lastFocus.focus();if(!document.hidden){platform.start();audio?.resume();}
}
function heading(title,back=false){return `<div class="dialog-header"><h2 id="dialog-title">${title}</h2><button class="close-dialog" ${back?'data-back':'data-close'} aria-label="${back?'Назад':'Закрыть'}">${back?'‹':'×'}</button></div>`;}
function back(){dialog.querySelector('[data-back]').onclick=()=>returnTo==='menu'?menu():closeDialog();}
async function prepare(recipe){
 if(game.busy||changingTray)return;
 if(!recipe.pack){toast('Этот состав сохранён из прежней версии.');return;}
 changingTray=true;
 try{await Promise.all([loadPack(),loadResult(recipe)]);if(game.busy)return;game.usePack(recipe.pack);closeDialog();game.clear();recipe.pair.forEach(id=>game.select(id));result=null;assetsReady=true;}
 catch{toast('Картинки не загрузились. Попробуй ещё раз.');}
 finally{changingTray=false;render();save();}
}
function menu(){
  screen='menu';open(`${heading('Мастерская чудес')}<nav class="menu-list" aria-label="Главное меню"><button id="resume">${icon('play')}Продолжить</button><button id="m-collection">${icon('book')}Мои чудеса · ${game.save.discovered.length}</button><button id="m-settings">${icon('gear')}Настройки</button><button id="m-help">${icon('help')}Как играть</button></nav><p class="menu-foot">Добавляй любые 2–4 разные вещи.<br>Каждая смесь получится!</p>`,'menu');
  $('#resume').onclick=closeDialog;
  for(const [id,fn] of Object.entries({'m-collection':collection,'m-settings':settings,'m-help':help}))$('#'+id).onclick=()=>{returnTo='menu';fn();};
}
function collection(){
  screen='collection';open(`${heading(`Мои чудеса · ${game.save.discovered.length}`,true)}<div class="collection-toolbar"><input id="search" type="search" placeholder="Название или ингредиент…" aria-label="Поиск по коллекции"><button id="fav-only" aria-pressed="${favoritesOnly}" class="${favoritesOnly?'active':''}">♡ Любимые</button><button id="book-open">Мои смеси</button></div><div id="collection-grid" class="collection-grid"></div>`);
  back();$('#search').value=search;$('#search').oninput=e=>{search=e.target.value;collectionCards();};
  $('#fav-only').onclick=()=>{favoritesOnly=!favoritesOnly;$('#fav-only').classList.toggle('active',favoritesOnly);$('#fav-only').setAttribute('aria-pressed',String(favoritesOnly));collectionCards();};$('#book-open').onclick=recipes;collectionCards();
}
function collectionCards(){
  const query=search.trim().toLocaleLowerCase('ru');
  const list=[...game.save.discovered].reverse().map(id=>ITEMS[id]).filter(r=>(!query||`${r.name} ${r.pair.map(id=>ITEMS[id].name).join(' ')}`.toLocaleLowerCase('ru').includes(query))&&(!favoritesOnly||game.save.favorites.includes(r.id)));
  $('#collection-grid').innerHTML=list.length?list.map(r=>{
    const known=game.save.discovered.includes(r.id),available=Boolean(r.pack);
    return `<button class="collection-card ${known?'':'locked'}" data-discovery="${r.id}" aria-label="${known?r.name:'Неоткрытое чудо, показать подсказку'}">${known?sprite(r.id):'<span class="mystery">?</span>'}${game.save.favorites.includes(r.id)?'<span class="heart-tag">♥</span>':''}<span>${known?r.name:'Ещё одно чудо'}</span><small>${known?'Нажми, чтобы оживить':available?'Уже можно найти':'Сначала найди другие'}</small></button>`;
  }).join(''):'<p class="dialog-copy">Здесь будут твои чудеса. Смешай любые 2–4 вещи!</p>';
  for(const el of dialog.querySelectorAll('[data-discovery]'))el.onclick=async()=>{
    const id=el.dataset.discovery;
    if(game.busy){toast('Сначала закончим текущее превращение.');return;}
    if(game.save.discovered.includes(id)){el.disabled=true;el.setAttribute('aria-busy','true');try{await loadResult(ITEMS[id]);result=id;closeDialog();creation();$('#reveal-kicker').textContent='ИЗ ТВОЕЙ КОЛЛЕКЦИИ';perform();}catch{el.disabled=false;el.removeAttribute('aria-busy');el.querySelector('small').textContent='Не загрузилось. Нажми ещё раз.';}}
    else toast(ITEMS[id].pair.every(i=>game.available.includes(i))?ITEMS[id].hint:'Сначала найди другие чудеса — появятся новые вещи.',4500);
  };
}
function recipes(){
  screen='recipes';open(`${heading('Мои смеси',true)}<p class="tiny-note">Повторить смесь можно из её набора. Он загрузится автоматически.</p>${[...game.save.discovered].reverse().map(id=>ITEMS[id]).map(r=>{
    const known=game.save.discovered.includes(r.id),available=Boolean(r.pack);
    return `<article class="recipe-row">${known?sprite(r.id):'<span class="mystery" style="height:auto;width:5cqw;font-size:28px;min-height:44px">?</span>'}<div><strong>${known?r.name:'Неоткрытое чудо'}</strong><small>${known?r.pair.map(id=>ITEMS[id].name).join(' + '):available?r.hint:'Сначала открой больше чудес'}</small></div>${available?`<button data-recipe="${r.id}">${known?'Повторить':'Пара'}</button>`:''}</article>`;
  }).join('')}`);back();for(const el of dialog.querySelectorAll('[data-recipe]'))el.onclick=()=>prepare(ITEMS[el.dataset.recipe]);
}
function settings(){
  screen='settings';const labels={sound:['Звуки','Тоны предметов и открытия'],motion:['Анимация','Движение и частицы; рецепты не меняются'],largeUI:['Крупные подписи','Названия предметов и подсказки']};
  open(`${heading('Настройки',true)}${Object.entries(labels).map(([id,[label,note]])=>`<div class="setting-row"><span>${label}<small>${note}</small></span><button class="toggle" data-setting="${id}"></button></div>`).join('')}<p class="tiny-note">Настройки запоминаются. Прогресс хранится отдельно от других игр. Очистка данных браузера удалит локальное сохранение.</p>`,'narrow');back();
  for(const el of dialog.querySelectorAll('[data-setting]')){
    const update=()=>{const on=game.save.settings[el.dataset.setting];el.textContent=on?'Вкл':'Выкл';el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',`${labels[el.dataset.setting][0]}: ${on?'включено':'выключено'}`);};
    el.onclick=()=>{game.save.settings[el.dataset.setting]=!game.save.settings[el.dataset.setting];settingsUI();update();save();};update();
  }
}
function help(){
  screen='help';open(`${heading('Насыпь. Смешай. Удивись!',true)}<ol class="help-steps"><li>В поддон насыпались пять вещей. Нажми на любые 2–4 из них. Они попадут в аппарат.</li><li>Нажми «Превратить!». Любая смесь даст чудо. Можно пробовать разные составы из этих пяти вещей.</li><li>Нажми на чудо — оно оживёт! Находки останутся в коллекции. «Насыпать новые» сменит набор.</li></ol><p class="tiny-note">Чтобы убрать вещь, нажми на неё ещё раз. Можно и перетаскивать.<br>Tab и Enter — выбор, Esc — меню.</p>`);back();
}
$('#menu-open').onclick=menu;
$('#collection-open').onclick=()=>{returnTo='game';collection();};
$('#sound-toggle').onclick=()=>{game.save.settings.sound=!game.save.settings.sound;settingsUI();if(!game.save.settings.sound)audio?.suspend();else sound(523);save();};
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen();}catch{toast('Полный экран недоступен. Всё работает и в обычном окне.');}};
$('#portrait-dismiss').onclick=menu;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();if(!opened)menu();else if(screen==='menu'||screen==='welcome'||returnTo!=='menu')closeDialog();else menu();return;}
  if(opened&&e.key==='Tab'){
    const controls=[...dialog.querySelectorAll('button:not(:disabled),input,a[href]')].filter(el=>el.getClientRects().length),first=controls[0],last=controls.at(-1);
    if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  }
});
document.addEventListener('visibilitychange',()=>{
  lastFrame=performance.now();clearDrag();
  if(document.hidden){platform.stop();audio?.suspend();save();}
  else{if(game.refreshDay())save();if(!opened){platform.start();audio?.resume();}}
});
window.addEventListener('pagehide',save);
const canvas=$('#effects'),ctx=canvas.getContext('2d');
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
  if(!document.hidden){
    if(game.busy&&!opened){elapsed+=dt;if(elapsed>=(motion()?.55:.15)){if(mixImageReady)finish();else $('#mix').textContent='Загружаем рисунок…';}}
    if(game.refreshDay())save();const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(rect.width*dpr)||canvas.height!==Math.round(rect.height*dpr)){canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,rect.width,rect.height);
    if(motion()&&!opened){
      particles=particles.filter(p=>p.life>0);
      for(const p of particles){
        p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*.15;ctx.globalAlpha=Math.max(0,p.life/2.2);ctx.fillStyle=p.color;ctx.shadowColor=p.color;ctx.shadowBlur=6;
        const x=p.x*rect.width,y=p.y*rect.height;
        if(p.type==='rain')ctx.fillRect(x,y,2,9);
        else if(p.type==='stars'){ctx.save();ctx.translate(x,y);ctx.rotate(p.life*2);ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?p.r*.3:p.r;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.restore();}
        else{ctx.beginPath();ctx.arc(x,y,p.r*(p.type==='puff'?4:1.5),0,Math.PI*2);ctx.fill();}
      }
      ctx.globalAlpha=1;ctx.shadowBlur=0;
    }
  }
  requestAnimationFrame(frame);
}
render();save();platform.ready();requestAnimationFrame(frame);platform.start();readyTray();
