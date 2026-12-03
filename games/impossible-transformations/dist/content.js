export const BASE = [
  ['teapot','Чайник','things',0],['train','Паровоз','things',0],
  ['cloud','Облако','nature',0],['umbrella','Зонт','things',0],
  ['sock','Носок','things',1],['cactus','Кактус','nature',1],
  ['clock','Будильник','things',2],['moon','Луна','nature',2],
  ['book','Книга','things',4],['fish','Рыбка','nature',4],
  ['bulb','Лампочка','things',6],['key','Ключ','things',6]
].map(([id,name,category,gate],index)=>({id,name,category,gate,index}));

export const LEGACY_RECIPES = [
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


export const PACKS = [
  {
    "id": "workshop",
    "name": "Чайная мастерская",
    "items": [
      "teapot",
      "train",
      "cloud",
      "umbrella",
      "cactus"
    ]
  },
  {
    "id": "dreams",
    "name": "Сонные истории",
    "items": [
      "sock",
      "clock",
      "moon",
      "book",
      "fish"
    ]
  }
];
export const RECIPES = [
  {
    "id": "paint:teapot~train",
    "name": "Чайниковоз",
    "pair": [
      "teapot",
      "train"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 0,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cloud~teapot",
    "name": "Чайная погода",
    "pair": [
      "teapot",
      "cloud"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 1,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cloud~train",
    "name": "Облачный экспресс",
    "pair": [
      "train",
      "cloud"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 2,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cloud~teapot~train",
    "name": "Облакочайный экспресс",
    "pair": [
      "teapot",
      "train",
      "cloud"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 3,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:teapot~umbrella",
    "name": "Зонточайник",
    "pair": [
      "teapot",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 4,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:train~umbrella",
    "name": "Зонтолокомотив",
    "pair": [
      "train",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 5,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:teapot~train~umbrella",
    "name": "Чайный дождевоз",
    "pair": [
      "teapot",
      "train",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 6,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cloud~umbrella",
    "name": "Тучезонт",
    "pair": [
      "cloud",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 7,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cloud~teapot~umbrella",
    "name": "Чай под дождём",
    "pair": [
      "teapot",
      "cloud",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-0.webp",
    "cell": 8,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cloud~train~umbrella",
    "name": "Дождевой экспресс",
    "pair": [
      "train",
      "cloud",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 0,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cloud~teapot~train~umbrella",
    "name": "Чайный небоплав",
    "pair": [
      "teapot",
      "train",
      "cloud",
      "umbrella"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 1,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~teapot",
    "name": "Какточайник",
    "pair": [
      "teapot",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 2,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:cactus~train",
    "name": "Колючий паровоз",
    "pair": [
      "train",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 3,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~teapot~train",
    "name": "Чайноколючий экспресс",
    "pair": [
      "teapot",
      "train",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 4,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud",
    "name": "Облачный сад",
    "pair": [
      "cloud",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 5,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud~teapot",
    "name": "Чайный садовник",
    "pair": [
      "teapot",
      "cloud",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 6,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud~train",
    "name": "Небесный садовоз",
    "pair": [
      "train",
      "cloud",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 7,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud~teapot~train",
    "name": "Чайная оранжерея",
    "pair": [
      "teapot",
      "train",
      "cloud",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-1.webp",
    "cell": 8,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~umbrella",
    "name": "Кактозонт",
    "pair": [
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 0,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:cactus~teapot~umbrella",
    "name": "Колючий зонточай",
    "pair": [
      "teapot",
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 1,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:cactus~train~umbrella",
    "name": "Садовый дождевоз",
    "pair": [
      "train",
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 2,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~teapot~train~umbrella",
    "name": "Цветущий чаевоз",
    "pair": [
      "teapot",
      "train",
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 3,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud~umbrella",
    "name": "Сад под облаками",
    "pair": [
      "cloud",
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 4,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud~teapot~umbrella",
    "name": "Небесный чайный сад",
    "pair": [
      "teapot",
      "cloud",
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 5,
    "category": "creations",
    "act": "fly",
    "line": ""
  },
  {
    "id": "paint:cactus~cloud~train~umbrella",
    "name": "Облачный кактусовоз",
    "pair": [
      "train",
      "cloud",
      "umbrella",
      "cactus"
    ],
    "pack": "workshop",
    "image": "./assets/painted/workshop-2.webp",
    "cell": 6,
    "category": "creations",
    "act": "choo",
    "line": ""
  },
  {
    "id": "paint:clock~sock",
    "name": "Тик-носок",
    "pair": [
      "sock",
      "clock"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 0,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:moon~sock",
    "name": "Лунный носочек",
    "pair": [
      "sock",
      "moon"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 1,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:clock~moon",
    "name": "Лунобудильник",
    "pair": [
      "clock",
      "moon"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 2,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:clock~moon~sock",
    "name": "Сонный тик-носок",
    "pair": [
      "sock",
      "clock",
      "moon"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 3,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~sock",
    "name": "Носкокнига",
    "pair": [
      "sock",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 4,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~clock",
    "name": "Времятом",
    "pair": [
      "clock",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 5,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~clock~sock",
    "name": "Тёплый времятом",
    "pair": [
      "sock",
      "clock",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 6,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~moon",
    "name": "Лунная сказка",
    "pair": [
      "moon",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 7,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~moon~sock",
    "name": "Уютная лунная сказка",
    "pair": [
      "sock",
      "moon",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-0.webp",
    "cell": 8,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~clock~moon",
    "name": "Полуночный сказочник",
    "pair": [
      "clock",
      "moon",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 0,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:book~clock~moon~sock",
    "name": "Сонный хранитель сказок",
    "pair": [
      "sock",
      "clock",
      "moon",
      "book"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 1,
    "category": "creations",
    "act": "wobble",
    "line": ""
  },
  {
    "id": "paint:fish~sock",
    "name": "Тёплая рыбка",
    "pair": [
      "sock",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 2,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:clock~fish",
    "name": "Тик-рыбка",
    "pair": [
      "clock",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 3,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:clock~fish~sock",
    "name": "Рыбка-будильносок",
    "pair": [
      "sock",
      "clock",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 4,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:fish~moon",
    "name": "Золотая луноплавка",
    "pair": [
      "moon",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 5,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:fish~moon~sock",
    "name": "Сонная лунорыбка",
    "pair": [
      "sock",
      "moon",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 6,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:clock~fish~moon",
    "name": "Лунный рыбобудильник",
    "pair": [
      "clock",
      "moon",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 7,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:clock~fish~moon~sock",
    "name": "Уютный луноплав",
    "pair": [
      "sock",
      "clock",
      "moon",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-1.webp",
    "cell": 8,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~fish",
    "name": "Рыбопись",
    "pair": [
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 0,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~fish~sock",
    "name": "Уютная рыбопись",
    "pair": [
      "sock",
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 1,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~clock~fish",
    "name": "Рыбный летописец",
    "pair": [
      "clock",
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 2,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~clock~fish~sock",
    "name": "Тёплый рыбохронограф",
    "pair": [
      "sock",
      "clock",
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 3,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~fish~moon",
    "name": "Лунная рыбопись",
    "pair": [
      "moon",
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 4,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~fish~moon~sock",
    "name": "Сонная рыбная сказка",
    "pair": [
      "sock",
      "moon",
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 5,
    "category": "creations",
    "act": "swim",
    "line": ""
  },
  {
    "id": "paint:book~clock~fish~moon",
    "name": "Лунный рыбохронограф",
    "pair": [
      "clock",
      "moon",
      "book",
      "fish"
    ],
    "pack": "dreams",
    "image": "./assets/painted/dreams-2.webp",
    "cell": 6,
    "category": "creations",
    "act": "swim",
    "line": ""
  }
];
export const pairKey=pair=>[...pair].sort().join('|');
export const RECIPE_MAP=new Map(RECIPES.map(recipe=>[pairKey(recipe.pair),recipe]));
export const ITEMS=Object.assign(Object.create(null),Object.fromEntries([...BASE,...LEGACY_RECIPES,...RECIPES].map(item=>[item.id,item])));
export function canonicalDiscovery(id){
 if(typeof id!=='string')return null;
 if(id.startsWith('blend:'))return RECIPE_MAP.get(pairKey(id.slice(6).split('~')))?.id??null;
 const item=ITEMS[id];if(item?.category!=='creations')return null;
 return RECIPE_MAP.get(pairKey(item.pair))?.id??item.id;
}
export function localDay(date=new Date()){return date.toISOString().slice(0,10);}
export function dailyOrder(){return 'teapot-train';}
