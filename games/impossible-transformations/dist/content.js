export const BASE = [
  ['teapot','Чайник','things',0],['train','Паровоз','things',0],
  ['cloud','Облако','nature',0],['umbrella','Зонт','things',0],
  ['sock','Носок','things',1],['cactus','Кактус','nature',1],
  ['clock','Будильник','things',2],['moon','Луна','nature',2],
  ['book','Книга','things',4],['fish','Рыбка','nature',4],
  ['bulb','Лампочка','things',6],['key','Ключ','things',6]
].map(([id,name,category,gate],index)=>({id,name,category,gate,index}));

export const RECIPES = [
  ['teapot-train','Чайниковоз',['teapot','train'],'choo','Чай отправляется с первой платформы!','Один кипит, другой пыхтит. Им точно по пути.'],
  ['rainbrella','Тучезонт',['cloud','umbrella'],'rain','Сам себе дождик. Сам себе крыша.','А что, если дождь и его укрытие станут одним?'],
  ['cozy-cactus','Уютный колючкин',['sock','cactus'],'bounce','Колючий снаружи. В носочке внутри.','Кому-нибудь колючему тоже нужны тёплые ноги.'],
  ['moon-clock','Лунобудильник',['moon','clock'],'sleep','Будит только тех, кто выспался.','Ночное светило и очень утренний предмет.'],
  ['book-fish','Рыбопись',['book','fish'],'swim','Каждая страница — новый заплыв.','Кто-то плавает между страницами.'],
  ['key-light','Ключ к озарению',['bulb','key'],'glow','Нашёл идею? Теперь её можно открыть.','Один открывает дверь, другая зажигает идею.'],
  ['sky-train','Облакочайный экспресс',['teapot','train','cloud'],'fly','Следующая остановка — где-то над радугой.','Чайник, паровоз и немножко облака.'],
  ['moon-cactus','Лунный садовник',['cactus','moon'],'bloom','На Луне тоже кто-то забыл полить цветы.','Зелёный колючий сад на ночном светиле.'],
  ['cloud-pot','Чайная погода',['teapot','cloud'],'steam','Прогноз: небольшой чай с облачностью.','Пусть облако заглянет на чай.'],
  ['book-clock','Времятом',['book','clock'],'wobble','«Ещё одну главу» — и уже утро.','Книга знает, куда исчезают часы.'],
  ['walking-brella','Зонтопотам',['umbrella','sock'],'walk','Ушёл гулять. Хозяина не взял.','Даже зонту хочется погулять в тёплых носках.'],
  ['moon-fish','Золотая луноплавка',['fish','moon'],'swim','Поймала Луну. Теперь светится сама.','Кто умеет плавать и мечтает о ночном небе?'],
  ['clock-key','Заводной отмычник',['key','clock'],'wobble','Открывает дверь ровно вовремя.','У этого ключа время — на ручке.'],
  ['cactus-light','Колючее озарение',['cactus','bulb'],'glow','Расцвела идея. Руками не трогать!','Колючему растению нужна очень яркая мысль.'],
  ['dream-book','Сонная энциклопедия',['book','cloud'],'fly','Там, где закончилась страница, начинается сон.','Что получится, если книга окажется на облаке?'],
  ['moon-express','Полуночный экспресс',['teapot','train','cloud','moon'],'choo','Билеты проверяет Большая Медведица.','Чайник, паровоз, облако и Луна.']
].map(([id,name,pair,act,line,hint],index)=>({id,name,pair,act,line,hint,index,category:'creations',atlas:'creations'}));

const FIXED_ITEMS=Object.fromEntries([...BASE,...RECIPES].map(item=>[item.id,item]));
const BODY_ORDER=['teapot','train','cactus','fish','book','clock','umbrella','sock','bulb','key','moon','cloud'];
const PREFIX={teapot:'Чайно',train:'Паро',cloud:'Облако',umbrella:'Зонто',sock:'Носко',cactus:'Какту',clock:'Тик',moon:'Луно',book:'Книго',fish:'Рыбо',bulb:'Свето',key:'Ключе'};
const BODY_NAME={teapot:'чайник',train:'паровоз',cloud:'облачко',umbrella:'зонт',sock:'носок',cactus:'кактус',clock:'будильник',moon:'луна',book:'книга',fish:'рыбка',bulb:'лампа',key:'ключик'};
export function blendItem(id){
  if(typeof id!=='string'||!id.startsWith('blend:'))return null;
  const pair=id.slice(6).split('~');
  if(pair.length<2||pair.length>4||new Set(pair).size!==pair.length||!pair.every(key=>BASE.some(i=>i.id===key)))return null;
  if(id!==`blend:${[...pair].sort().join('~')}`)return null;
  const body=BODY_ORDER.find(key=>pair.includes(key)),parts=[body,...pair.filter(key=>key!==body)];
  const name=PREFIX[parts[1]]+BODY_NAME[body];
  return {id,name,pair,parts,body,hybrid:true,category:'creations',act:pair.includes('train')?'choo':pair.includes('fish')?'swim':pair.includes('cloud')?'fly':'bounce',line:'Вот это смесь! Нажми на неё — она оживёт.'};
}
export const ITEMS=new Proxy(FIXED_ITEMS,{get(target,key){return Object.hasOwn(target,key)?target[key]:blendItem(key);}});
export const pairKey=pair=>[...pair].sort().join('|');
export const RECIPE_MAP=new Map(RECIPES.map(recipe=>[pairKey(recipe.pair),recipe]));
export function localDay(date=new Date()){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function dailyOrder(day=localDay()){
  const hash=Array.from(day).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
  return ['teapot-train','rainbrella'][hash%2];
}
