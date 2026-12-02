import {RECIPES,ITEMS} from './content.js';
import {Workshop} from './engine.js';
import {createPlatform} from './platform.js';

const $=s=>document.querySelector(s);
const platform=await createPlatform(),stored=await platform.load(),game=new Workshop(stored);
const root=$('#game'),modal=$('#modal'),dialog=$('#dialog');
let filter='all',page=0,columns=8,result=game.save.lastResult,opened=false,screen='game',returnTo='game';
let lastFocus=null,audio=null,elapsed=0,lastFrame=performance.now(),particles=[],drag=null,suppressClick=false;
let toastTimer,actTimer,search='',favoritesOnly=false,newItems=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paths={menu:'M4 6h16M4 12h16M4 18h16',book:'M12 5c-3-3-7-2-9-1v15c3-2 6-2 9 0m0-14c3-3 7-2 9-1v15c-3-2-6-2-9 0z',sound:'M11 4 5 9H2v6h3l6 5z M16 8c3 2 3 6 0 8 M19 4c6 4 6 12 0 16',mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',play:'m9 4 12 8-12 8z',gear:'m10 2-1 4-4 1-3 4 3 4 4 1 1 4h4l1-4 4-1 3-4-3-4-4-1-1-4z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',heart:'M12 21S1 14 2 7c1-5 8-5 10 0 2-5 9-5 10 0 1 7-10 14-10 14',help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4 M12 18v1'};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
$('#menu-open').innerHTML=icon('menu');$('#fullscreen').innerHTML=icon('full');
function sprite(id,htmlId=''){
  const i=ITEMS[id],rows=i.atlas?4:3;
  return `<span ${htmlId?`id="${htmlId}"`:''} class="sprite ${i.atlas?'result':''}" style="--sx:${i.index%4/3*100}%;--sy:${Math.floor(i.index/4)/(rows-1)*100}%" aria-hidden="true"></span>`;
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
function toast(text,ms=3800){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),ms);}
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
  const list=game.available.filter(id=>filter==='all'||ITEMS[id].category===filter),pages=Math.max(1,Math.ceil(list.length/columns));
  page=Math.min(page,pages-1);$('#page-status').textContent=`${page+1} / ${pages}`;$('#shelf-prev').disabled=page===0;$('#shelf-next').disabled=page===pages-1;
  $('#shelf').style.setProperty('--columns',columns);
  $('#shelf').innerHTML=list.length?list.slice(page*columns,(page+1)*columns).map(id=>`<button class="item-card ${game.slots.includes(id)?'selected':''}" data-item="${id}" aria-label="Добавить: ${ITEMS[id].name}" aria-pressed="${game.slots.includes(id)}" ${game.busy?'disabled':''}>${newItems.has(id)?'<i class="new-mark" aria-label="Новый предмет">✦</i>':''}${sprite(id)}<span>${ITEMS[id].name}</span></button>`).join(''):'<span class="empty-shelf">Здесь появятся твои находки. Попробуй смешать две вещи.</span>';
}
function slots(){
  game.slots.forEach((id,n)=>{
    const el=$(`#slot-${n}`);el.disabled=game.busy;el.classList.toggle('filled',Boolean(id));
    el.innerHTML=id?`${sprite(id)}<span class="slot-name">${ITEMS[id].name}</span><span class="slot-remove" aria-hidden="true">×</span>`:`<span class="slot-plus">+</span><span class="slot-name">${n?'Вторая вещь':'Первая вещь'}</span>`;
    el.setAttribute('aria-label',id?`${n?'Правый':'Левый'} ингредиент: ${ITEMS[id].name}. Нажми, чтобы убрать`:`${n?'Правый':'Левый'} ингредиент, пусто`);
  });
  $('#mix').disabled=!game.ready;$('#clear').disabled=game.busy||game.slots.every(id=>!id);
  $('#mix').textContent=game.busy?'Сейчас что-то будет…':game.ready?'Превратить!':game.slots.some(Boolean)?'Добавь ещё одну вещь':'Добавь две вещи';
  $('#pair-status').textContent=game.alreadyTried?'Эту пару ты уже пробовал. Можно повторить.':game.ready?'Две обычные вещи. Одно невозможное чудо.':'Нажми на предмет или перетащи его';
}
function goal(){
  const n=game.save.discovered.length,next=game.suggestion;$('#count').textContent=n;$('#found-badge').textContent=n;
  $('#goal-label').textContent=n===0?'ПЕРВОЕ ОТКРЫТИЕ':n===16?'МАСТЕРСКАЯ НЕВОЗМОЖНОГО':`${n} ИЗ 16 · ЕЩЁ ОДНА ИДЕЯ`;
  $('#goal-text').textContent=n===0?'Чайник + паровоз. А вдруг?':next?next.hint:'Все чудеса найдены. Оживляй любимые!';
}
function creation(){
  const item=ITEMS[result];$('#empty-stage').hidden=Boolean(item);
  for(const id of ['creation','reveal-label','result-actions'])$('#'+id).hidden=!item;
  if(!item)return;
  $('#creation-sprite').outerHTML=sprite(result,'creation-sprite');$('#creation').dataset.act=item.act;
  $('#creation').setAttribute('aria-label',`Оживить: ${item.name}`);$('#creation-name').textContent=item.name;$('#creation-line').textContent=item.line;
  const fav=game.save.favorites.includes(result);$('#favorite').textContent=fav?'♥':'♡';$('#favorite').setAttribute('aria-label',fav?'Убрать из избранного':'В избранное');
}
function render(){settingsUI();goal();slots();shelf();creation();}
function choose(id,n){
  if(opened||!game.select(id,n))return;
  result=null;newItems.delete(id);render();sound(420+ITEMS[id].index*24,.16);
}
function perform(){
  if(!result||opened||game.busy)return;
  const el=$('#creation'),item=ITEMS[result];clearTimeout(actTimer);el.classList.remove('acting');void el.offsetWidth;el.classList.add('acting');
  actTimer=setTimeout(()=>el.classList.remove('acting'),2100);sound(item.act==='sleep'?262:item.act==='choo'?392:640,.45);burst(18,item.act==='rain'?'rain':item.act==='bloom'?'flower':'stars');
}
function mix(){if(!game.begin())return;elapsed=0;result=null;root.classList.remove('reveal');root.classList.add('mixing');render();sound(220,.45);}
function finish(){
  const outcome=game.finish();root.classList.remove('mixing');elapsed=0;game.clear();
  if(outcome.kind==='creation'){
    result=outcome.recipe.id;outcome.unlocked.forEach(id=>newItems.add(id));if(outcome.isNew)newItems.add(result);
    render();$('#reveal-kicker').textContent=outcome.isNew?'НОВОЕ ОТКРЫТИЕ!':'ЗНАКОМОЕ ЧУДО';
    root.classList.remove('reveal');void root.offsetWidth;root.classList.add('reveal');
    $('#flash').classList.remove('burst');void $('#flash').offsetWidth;$('#flash').classList.add('burst');
    burst(outcome.isNew?85:35);chime();perform();const messages=[];
    if(outcome.unlocked.length)messages.push(`На полке новые вещи: ${outcome.unlocked.map(id=>ITEMS[id].name).join(', ')}!`);
    if(outcome.orderComplete)messages.push('Заказ дня выполнен. Чудо доставлено!');
    if(game.save.discovered.length===16)messages.push('Все 16 чудес найдены!');
    toast(messages.join(' ')||'Нажми на находку — у неё есть своя выходка.',5500);platform.score(game.save.discovered.length);
  }else if(outcome.kind==='fizzle'){
    result=null;render();$('#empty-stage').innerHTML='<span>Пых!</span><small>Пока только волшебный пар.</small><div class="idle-spark">☁</div>';burst(22,'puff');sound(180,.4);
    toast(outcome.repeat?'Эта пара уже пыхтела. На полке есть другие идеи.':'Эта пара пока не превращается. Попробуем другую?');
  }
  save();
}
$('#mix').onclick=mix;$('#creation').onclick=perform;
$('#clear').onclick=()=>{if(game.clear()){slots();shelf();sound(330);}};
for(let n=0;n<2;n++)$(`#slot-${n}`).onclick=()=>{if(game.slots[n]){game.remove(n);slots();shelf();}else toast('Выбери вещь на полке внизу.');};
$('#use-creation').onclick=()=>{if(result)choose(result);};
$('#favorite').onclick=()=>{if(game.favorite(result)){creation();save();}};
$('#shelf-prev').onclick=()=>{page=Math.max(0,page-1);shelf();};$('#shelf-next').onclick=()=>{page++;shelf();};
for(const button of document.querySelectorAll('[data-filter]'))button.onclick=()=>{
  if(game.busy)return;filter=button.dataset.filter;page=0;
  document.querySelectorAll('[data-filter]').forEach(el=>{el.classList.toggle('active',el===button);el.setAttribute('aria-pressed',String(el===button));});shelf();
};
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
function prepare(recipe){closeDialog();if(game.busy){toast('Сначала дождись текущего превращения.');return;}game.clear();recipe.pair.forEach(id=>game.select(id));result=null;render();toast('Пара готова. Нажми «Превратить!»');}
function menu(){
  screen='menu';open(`${heading('Мастерская чудес')}<p class="dialog-kicker">ТВОИ ОТКРЫТИЯ СОХРАНЕНЫ</p><nav class="menu-list" aria-label="Главное меню"><button id="resume">${icon('play')}Продолжить</button><button id="m-collection">${icon('book')}Моя коллекция · ${game.save.discovered.length}/16</button><button id="m-recipes">${icon('book')}Книга рецептов</button><button id="m-daily">${icon('heart')}Заказ дня ${game.save.daily.done?'· готово':''}</button><button id="m-settings">${icon('gear')}Настройки</button><button id="m-help">${icon('help')}Как играть</button></nav><p class="menu-foot">Ничего не расходуется. Ошибаться можно.<br>Прогресс — на этом устройстве.</p>`,'menu');
  $('#resume').onclick=closeDialog;
  for(const [id,fn] of Object.entries({'m-collection':collection,'m-recipes':recipes,'m-daily':daily,'m-settings':settings,'m-help':help}))$('#'+id).onclick=()=>{returnTo='menu';fn();};
}
function welcome(){
  screen='welcome';open(`<span class="welcome-icon">✦</span><p class="dialog-kicker">MINTYBERRIES GAMES</p><h2 id="dialog-title" class="welcome-title">А что, если<br>соединить…</h2><p class="dialog-copy">Две обычные вещи.<br>Одно совершенно невозможное чудо.</p><div class="welcome-steps"><span>Выбери две вещи</span><span>Преврати</span><span>Удивись</span></div><button id="enter" class="primary">Открыть мастерскую</button><p class="welcome-foot">Нажимай или перетаскивай · Без спешки и штрафов</p>`,'narrow');$('#enter').onclick=()=>{closeDialog();sound(523,.3);};
}
function hint(){
  if(game.busy)return;const next=game.suggestion;if(!next){returnTo='game';recipes();return;}
  screen='hint';open(`${heading('Есть одна идея…')}<p class="dialog-copy">${next.hint}</p><div class="dialog-actions"><button id="show-pair" class="primary">Показать пару</button><button id="try-myself" class="primary secondary">Попробую сам</button></div>`,'narrow');
  $('#show-pair').onclick=()=>prepare(next);$('#try-myself').onclick=closeDialog;
}
function collection(){
  screen='collection';open(`${heading(`Моя коллекция · ${game.save.discovered.length}/16`,true)}<div class="collection-toolbar"><input id="search" type="search" placeholder="Найти открытие…" aria-label="Поиск по коллекции"><button id="fav-only" aria-pressed="${favoritesOnly}" class="${favoritesOnly?'active':''}">♡ Избранное</button><button id="book-open">Книга рецептов</button></div><div id="collection-grid" class="collection-grid"></div>`);
  back();$('#search').value=search;$('#search').oninput=e=>{search=e.target.value;collectionCards();};
  $('#fav-only').onclick=()=>{favoritesOnly=!favoritesOnly;$('#fav-only').classList.toggle('active',favoritesOnly);$('#fav-only').setAttribute('aria-pressed',String(favoritesOnly));collectionCards();};$('#book-open').onclick=recipes;collectionCards();
}
function collectionCards(){
  const query=search.trim().toLocaleLowerCase('ru');
  const list=RECIPES.filter(r=>(!query||game.save.discovered.includes(r.id)&&r.name.toLocaleLowerCase('ru').includes(query))&&(!favoritesOnly||game.save.favorites.includes(r.id)));
  $('#collection-grid').innerHTML=list.length?list.map(r=>{
    const known=game.save.discovered.includes(r.id),available=r.pair.every(id=>game.available.includes(id));
    return `<button class="collection-card ${known?'':'locked'}" data-discovery="${r.id}" aria-label="${known?r.name:'Неоткрытое чудо, показать подсказку'}">${known?sprite(r.id):'<span class="mystery">?</span>'}${game.save.favorites.includes(r.id)?'<span class="heart-tag">♥</span>':''}<span>${known?r.name:'Ещё одно чудо'}</span><small>${known?'Нажми, чтобы оживить':available?'Уже можно найти':'Сначала найди другие'}</small></button>`;
  }).join(''):'<p class="dialog-copy">Пока ничего не нашлось. Добавляй любимые находки сердечком.</p>';
  for(const el of dialog.querySelectorAll('[data-discovery]'))el.onclick=()=>{
    const id=el.dataset.discovery;
    if(game.busy){toast('Сначала закончим текущее превращение.');return;}
    if(game.save.discovered.includes(id)){result=id;closeDialog();creation();$('#reveal-kicker').textContent='ИЗ ТВОЕЙ КОЛЛЕКЦИИ';perform();}
    else toast(ITEMS[id].pair.every(i=>game.available.includes(i))?ITEMS[id].hint:'Сначала найди другие чудеса — появятся новые вещи.',4500);
  };
}
function recipes(){
  screen='recipes';open(`${heading('Книга рецептов',true)}<p class="tiny-note">Знакомую пару можно подготовить одним нажатием. В закрытых рецептах — только намёки.</p>${RECIPES.map(r=>{
    const known=game.save.discovered.includes(r.id),available=r.pair.every(id=>game.available.includes(id));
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
  screen='help';open(`${heading('Попробуй. Удивись. Повтори.',true)}<ol class="help-steps"><li>Нажми на две вещи внизу — они попадут в установку. Можно и перетащить их в круглые ячейки.</li><li>Нажми «Превратить!». Ничего не расходуется, находка остаётся в коллекции.</li><li>Нажми на результат — он оживёт. Некоторые находки можно смешивать дальше!</li></ol><p class="tiny-note">Меню и коллекция всегда сверху. Фильтры и страницы — над полкой.<br>Клавиатура: Tab и Enter для выбора, Esc для меню. Звуки не нужны для прохождения.</p>`);back();
}
function daily(){
  game.refreshDay();const order=game.order;screen='daily';
  open(`${heading('Заказ дня',true)}<p class="dialog-kicker">${game.save.daily.done?'ДОСТАВЛЕНО С УЛЫБКОЙ':'МАСТЕРСКОЙ НУЖНО МАЛЕНЬКОЕ ЧУДО'}</p><div style="width:13cqw;min-width:100px;margin:auto">${sprite(order.id)}</div><h3 style="font:700 26px Georgia,serif;color:#ffe2a8">${order.name}</h3><p class="dialog-copy">${game.save.daily.done?'Спасибо! Завтра заглянет новый заказчик. А сегодня можно продолжать свои опыты.':order.pair.map(id=>ITEMS[id].name).join(' + ')}</p><button id="daily-play" class="primary">${game.save.daily.done?'Вернуться к опытам':'Подготовить заказ'}</button><p class="tiny-note">Заказ необязательный. Нет серии входов и штрафа за пропуск.</p>`,'narrow');back();$('#daily-play').onclick=()=>game.save.daily.done?closeDialog():prepare(order);
}
$('#menu-open').onclick=menu;$('#hint').onclick=hint;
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
  if(document.hidden){platform.stop();audio?.suspend();if(!opened)menu();save();}
  else{if(game.refreshDay())save();if(!opened){platform.start();audio?.resume();}}
});
window.addEventListener('pagehide',save);
new ResizeObserver(entries=>{const next=entries[0].contentRect.width<850?6:8;if(next!==columns){columns=next;page=0;shelf();}}).observe(root);
const canvas=$('#effects'),ctx=canvas.getContext('2d');
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
  if(!document.hidden){
    if(game.busy&&!opened){elapsed+=dt;if(elapsed>=(motion()?1.15:.3))finish();}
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
render();save();platform.ready();requestAnimationFrame(frame);if(!stored)welcome();else platform.start();
