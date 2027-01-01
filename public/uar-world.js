// UAR Modo Mundo: a separate fictional adventure, independent of main-world,
// written stories, wardrobe progress, concert rooms and their saved data.
const $=id=>document.getElementById(id);
const canvas=$('world-canvas'),ctx=canvas.getContext('2d'),body=document.body;
const WIDTH=2100,HEIGHT=1460,GET_KEY='kda-uar-world-v1';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const IDOLS={
 ahri:{name:'Ahri',icon:'🦊',asset:'ahri',friend:'sett'},
 akali:{name:'Akali',icon:'⚡',asset:'akali',friend:'kayn'},
 kaisa:{name:'Kai’Sa',icon:'💎',asset:'kaisa',friend:'ezreal'},
 evelynn:{name:'Evelynn',icon:'🎭',asset:'evelynn',friend:'yone'}
};
const FRIENDS=[
 {id:'sett',name:'Sett',x:535,y:735,asset:'avatars/sett-rival.webp',pair:'ahri',image:'uar/ahri-sett.webp',place:'Jardín de las flores'},
 {id:'kayn',name:'Kayn',x:1580,y:745,asset:'uar/kayn-avatar.webp',pair:'akali',image:'uar/kayn-akali.webp',place:'Paseo neón'},
 {id:'ezreal',name:'Ezreal',x:1050,y:415,asset:'avatars/ezreal-npc.webp',pair:'kaisa',image:'uar/ezreal-kaisa.webp',place:'Observatorio del cometa'},
 {id:'yone',name:'Yone',x:1510,y:1280,asset:'uar/yone-avatar.webp',pair:'evelynn',image:'uar/evelynn-yone.webp',place:'Terraza del ensayo'}
];
for(const f of FRIENDS){f.homeX=f.x;f.homeY=f.y}
const surpriseArt={
 sett:['uar/world/sett-surprised.webp','uar/world/sett-laugh.webp'],
 kayn:['uar/world/kayn-dash1.webp','uar/world/kayn-dash2.webp'],
 ezreal:['uar/world/ezreal-jump.webp','uar/world/ezreal-cheer.webp'],
 yone:['uar/world/yone-reaction.webp','uar/yone-avatar.webp']
};
const surpriseInfo={
 sett:{duration:2.8,toast:'✦ ¡Sett no se esperaba ese brillo! Vuelve a hablar con él.',start:'✨ ¡Mira la reacción de Sett!'},
 kayn:{duration:3.3,toast:'😅 Kayn volvió, más tranquilo. Puedes hablarle otra vez.',start:'💨 Kayn: ¡Una vuelta rápida y vuelvo!'},
 ezreal:{duration:2.8,toast:'🌟 ¡Ezreal celebró como si hubiera ganado un concierto!',start:'😆 ¡Ezreal salta de alegría!'},
 yone:{duration:2.7,toast:'📋 Yone recuperó su agenda: ¡drama aprobado! Vuelve a saludarlo.',start:'🎭 ¡Yone intenta organizar el drama!'}
};
const JOURNEYS={
 sett:{name:'Estrellas del jardín',icon:'✦',color:'#ffd877',reward:'La estrella amiga',points:[[400,805],[685,625],[620,930]]},
 kayn:{name:'Notas neón',icon:'♫',color:'#baffec',reward:'El ritmo compartido',points:[[1450,890],[1730,625],[1790,865]]},
 ezreal:{name:'Fragmentos de cometa',icon:'✧',color:'#b2e5ff',reward:'El cometa azul',points:[[900,440],[1205,335],[1180,515]]},
 yone:{name:'Tarjetas de ensayo',icon:'♫',color:'#ffe3a6',reward:'La agenda del espectáculo',points:[[1450,1130],[1690,1240],[1570,1370]]}
};
function readSave(){
 let d={};try{d=JSON.parse(localStorage.getItem(GET_KEY)||'{}')||{}}catch{}
 const old=d.encounters&&typeof d.encounters==='object'?d.encounters:{},quests=d.quests&&typeof d.quests==='object'?d.quests:{};
 const encounters={},journeys={};
 for(const f of FRIENDS){
  if(typeof old[f.id]==='string'&&['amigos','baile','aventura','abrazo','ritmo'].includes(old[f.id]))encounters[f.id]=old[f.id];
  const v=quests[f.id]||{};journeys[f.id]={active:Boolean(v.active),done:Boolean(v.done),found:Array.isArray(v.found)?[...new Set(v.found.filter(x=>Number.isInteger(x)&&x>=0&&x<3))]:[]};
  if(journeys[f.id].done)journeys[f.id].active=false;
 }
 const number=(v,fallback,max)=>Number.isFinite(v)?clamp(v,80,max-80):fallback;
 const moments={};for(const f of FRIENDS){const v=d.moments?.[f.id];if(v==='done'||v==='seen')moments[f.id]=v}
 return {idol:Object.prototype.hasOwnProperty.call(IDOLS,d.idol)?d.idol:'ahri',x:number(d.x,1050,WIDTH),y:number(d.y,1070,HEIGHT),encounters,journeys,moments};
}
const saved=readSave();
const RECONNECT_KEY='kda-uar-reconnect-v1';
const RECONNECT_POINTS=[
 {x:760,y:1280,label:'🎫',title:'El recuerdo del ensayo',clue:'Busca una entrada antigua cerca de la cafetería, al suroeste de la plaza.',line:'Kayn recuerda: «Akali me preguntó si vendría al ensayo. Estaba molesto con otra cosa y no la escuché. Después entendí que también estaba decepcionada».',note:'Primero: escuchar lo que sintió.'},
 {x:1070,y:270,label:'✉',title:'La carta sin enviar',clue:'Viaja hacia el observatorio del norte. Al otro lado del santuario quedó una carta.',line:'Kayn escribió: «No fue justo dejar de hablarte sin explicarme. No quiero justificar lo que hice. Lo siento». Nunca se atrevió a entregarla.',note:'Después: reconocer el error y pedir disculpas.'},
 {x:365,y:830,label:'♫',title:'Una canción interrumpida',clue:'Cruza el mundo hasta el jardín de flores del oeste y busca el papel de una canción.',line:'Akali recuerda: «Me gustaba hacer música contigo, pero necesito que me preguntes qué quiero. No tienes que decidir por los dos».',note:'Al final: preguntar y respetar su respuesta.'}
];
function readReconnect(){let d={};try{d=JSON.parse(localStorage.getItem(RECONNECT_KEY)||'{}')||{}}catch{}return {stage:Number.isInteger(d.stage)?clamp(d.stage,-1,3):-1,endings:Array.isArray(d.endings)?[...new Set(d.endings.filter(x=>x==='novios'||x==='tiempo'))]:[]}}
const reconnect=readReconnect();let reconnectHint=false;
function saveReconnect(){try{localStorage.setItem(RECONNECT_KEY,JSON.stringify(reconnect))}catch{}}

let idol=saved.idol,player={x:saved.x,y:saved.y,dir:1},cam={x:player.x,y:player.y},target=null,walkPhase=0,elapsed=0,last=performance.now(),lastSave=0,pose='idle',waveUntil=0,blinkAt=3;
// Reloading a save beside a character is not a new approach. The player
// can continue walking or use Hablar; entering the area again triggers anew.
const savedNearby=FRIENDS.find(f=>f.pair===idol&&distance(player,f)<108);
let activeBeat=null;
let near=null,lastApproach=savedNearby?savedNearby.id+':'+idol:'',opened=null,dialogNode='',toastUntil=0,viewW=1,viewH=1,scale=1,zoom=1,worldReady=false,frameCount=0;
const keys=new Set(),images=new Map(),failedImages=new Set(),attempts=new Map();
// Do not make optional artwork a global movement gate. Decode only the art
// needed for the current idol and nearby scene, and retry a failed request once.
function startImage(path,retry=false){const im=new Image();images.set(path,im);const attempt=(attempts.get(path)||0)+1;attempts.set(path,attempt);im.decoding='async';im.onload=()=>{if(images.get(path)===im){failedImages.delete(path);attempts.set(path,0)}};im.onerror=()=>{if(images.get(path)!==im)return;failedImages.add(path);if(attempt<2)setTimeout(()=>{if(images.get(path)===im&&!loaded(im))startImage(path,true)},900)};im.src=path+(retry?(path.includes('?')?'&':'?')+'reintento='+Date.now():'');return im}
function image(path){return images.get(path)||startImage(path)}
function loaded(im){return im&&im.complete&&im.naturalWidth>0}
function pathFor(id){return 'avatars/'+IDOLS[id].asset+'.webp'}
function preloadIdol(id){image(pathFor(id));image('animations/'+IDOLS[id].asset+'.webp')}
preloadIdol(idol);
const blushPath='uar/world/kayn-blush.webp',hugPath='uar/world/ezreal-kaisa-hug.webp';
$('asset-retry').onclick=()=>{for(const path of [...failedImages]){attempts.set(path,0);failedImages.delete(path);startImage(path,true)}$('asset-retry').hidden=true;toast('Reintentando cargar los dibujos…')};
const scenery=[
 {asset:'star-garden',x:535,y:620,h:360},{asset:'secret-stall',x:1580,y:625,h:245},{asset:'valley-shrine',x:1050,y:305,h:300},
 {asset:'fountain',x:1050,y:910,h:190},
 {asset:'tree',x:330,y:600,h:215},{asset:'tree',x:710,y:580,h:210},{asset:'tree',x:300,y:935,h:205},{asset:'tree',x:790,y:960,h:205},
 {asset:'valley-tree',x:875,y:320,h:195},{asset:'valley-tree',x:1240,y:315,h:195},{asset:'valley-rock',x:830,y:550,h:116},{asset:'valley-rock',x:1260,y:515,h:116},
 {asset:'tree',x:1350,y:615,h:203},{asset:'tree',x:1815,y:605,h:198},{asset:'valley-tree',x:1390,y:980,h:180},{asset:'valley-tree',x:1870,y:955,h:200},
 {asset:'ramen-cafe',x:780,y:1240,h:222},{asset:'village-table',x:1350,y:1240,h:140},{asset:'tree',x:1380,y:1115,h:180},
 {asset:'tree',x:910,y:1120,h:190},{asset:'tree',x:1190,y:1120,h:190},
 {asset:'valley-tree',x:140,y:228,h:205},{asset:'valley-tree',x:1900,y:320,h:225},{asset:'valley-tree',x:235,y:1210,h:240},{asset:'valley-tree',x:1880,y:1240,h:240},
 // Groves around the banks, rather than repetitive trees on every plaza.
 {asset:'valley-tree',x:1420,y:162,h:178},{asset:'valley-tree',x:1690,y:145,h:224},{asset:'valley-tree',x:1860,y:215,h:203},
 {asset:'valley-tree',x:1920,y:455,h:168},{asset:'valley-rock',x:1720,y:445,h:85},
 {asset:'tree',x:165,y:490,h:183},{asset:'tree',x:505,y:210,h:172},{asset:'tree',x:655,y:340,h:186},
 {asset:'valley-rock',x:180,y:365,h:88},{asset:'tree',x:210,y:805,h:156},
 {asset:'valley-tree',x:520,y:1100,h:164},{asset:'tree',x:415,y:1400,h:165},{asset:'valley-rock',x:625,y:1370,h:80},
 {asset:'valley-tree',x:1950,y:1100,h:171},{asset:'tree',x:1800,y:1400,h:164}
];
// Scenery is loaded as it enters the visible area, not all at startup.
const signs=[
 {x:775,y:925,label:'← Jardín de flores'},{x:1335,y:925,label:'Paseo neón →'},{x:1050,y:690,label:'↑ Observatorio'},
 {x:1050,y:1155,label:'Plaza de las flores'},{x:1280,y:1130,label:'Terraza del ensayo →'}
];
function save(){
 try{localStorage.setItem(GET_KEY,JSON.stringify({idol,x:player.x,y:player.y,encounters:saved.encounters,quests:saved.journeys,moments:saved.moments}))}catch{}
}
function areaAt(x,y){
 const lake=lagoons.find(l=>lakeDistance(l,x,y)<1.17);if(lake)return lake.name;
 if(riverAt(x,y))return 'Río de las estrellas';
 if(x<760&&y<480)return 'Pradera de las mariposas';
 if(x>1350&&y<480)return 'Bosque del cometa';
 if(x<650&&y>1080)return 'Bosque dorado';
 if(y<600&&x>750&&x<1350)return 'Observatorio del cometa';
 if(x<830&&y>480&&y<1080)return 'Jardín de las flores';
 if(x>1270&&y>480&&y<1080)return 'Paseo neón';
 if(x>1250&&y>=1080)return 'Terraza del ensayo';
 return 'Plaza de las flores';
}
function toast(text){$('world-toast').textContent=text;$('world-toast').hidden=false;toastUntil=elapsed+3}
// Hints are transient: enabling one never changes the player's saved progress.
let hintFriend=null;
function directionHint(x,y){
 const dx=x-player.x,dy=y-player.y,d=Math.hypot(dx,dy),steps=Math.max(1,Math.ceil(d/28));
 const compass=['→ Derecha','↘ Abajo y derecha','↓ Abajo','↙ Abajo e izquierda','← Izquierda','↖ Arriba e izquierda','↑ Arriba','↗ Arriba y derecha'];
 const angle=(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8;
 return compass[angle]+' · ≈ '+steps+(steps===1?' paso':' pasos')+(d<70?' · ¡Muy cerca!':'');
}
const reconnectHud=document.createElement('div');reconnectHud.id='reconnect-hud';reconnectHud.style.cssText='border-top:1px solid #d4bce3;padding-top:6px;margin-top:6px';reconnectHud.hidden=true;
reconnectHud.innerHTML='<div id="reconnect-summary"></div><button id="reconnect-hint-btn" type="button" aria-pressed="false" style="width:100%;margin-top:5px;padding:6px 8px;min-height:36px;font-size:11px;pointer-events:auto;box-shadow:none;border-radius:10px">🔎 Pista de historia</button><div id="reconnect-clue" style="font-size:11px;margin-top:4px;color:#654583" hidden></div>';
$('quest-hud').append(reconnectHud);
$('reconnect-hint-btn').onclick=()=>{if(idol!=='akali'||reconnect.stage<0||modalOpen())return;reconnectHint=!reconnectHint;updateQuestHUD('kayn')};
function updateReconnectHUD(friendId){
 const active=friendId==='kayn'&&reconnect.stage>=0;
 reconnectHud.hidden=!active&&!(friendId==='kayn'&&reconnect.endings.length);
 if(reconnectHud.hidden)return;
 $('quest-hud').hidden=false;
 $('reconnect-summary').textContent=active?(reconnect.stage===3?'💬 Volver a Kayn':'💌 Reconectar · '+reconnect.stage+'/3'):'💌 Volver a conectar ✓';
 $('reconnect-hint-btn').hidden=!active;
 $('reconnect-hint-btn').setAttribute('aria-pressed',String(active&&reconnectHint));
 $('reconnect-hint-btn').textContent=reconnectHint?'🙈 Ocultar pista':'🔎 Pista de historia';
 const clue=$('reconnect-clue');clue.hidden=!active||!reconnectHint;
 if(!clue.hidden){const p=reconnect.stage===3?FRIENDS.find(f=>f.id==='kayn'):RECONNECT_POINTS[reconnect.stage];clue.textContent=(reconnect.stage===3?'Vuelve con Kayn: ':p.clue+' · ')+directionHint(p.x,p.y)}
}
function updateQuestHUD(friendId){
 const v=saved.journeys[friendId],j=JOURNEYS[friendId],f=FRIENDS.find(f=>f.id===friendId);
 const panel=$('quest-hud'),summary=$('quest-summary'),button=$('quest-hint-button'),clue=$('quest-hint');
 const active=v.active&&!v.done,returning=v.found.length===j.points.length;
 panel.hidden=!active&&!v.done;button.hidden=!active;
 if(!active&&hintFriend===friendId)hintFriend=null;
 if(active)summary.textContent=returning?'↩ Vuelve a '+f.name:'✨ '+j.name+' · '+v.found.length+'/'+j.points.length;
 else summary.textContent=v.done?'🎁 '+j.reward:'';
 const showing=active&&hintFriend===friendId;
 button.setAttribute('aria-pressed',String(showing));button.textContent=showing?'🙈 Ocultar pista':'🔎 Pista';
 clue.hidden=!showing;
 updateReconnectHUD(friendId);
 if(!showing){clue.textContent='';return}
 if(returning){
  clue.textContent=distance(player,f)<150?'💬 Ya estás cerca: pulsa Hablar con '+f.name+'.':'Regresa con '+f.name+': '+directionHint(f.x,f.y);
  return;
 }
 let nearest=null,best=Infinity;
 j.points.forEach(([x,y],i)=>{if(v.found.includes(i))return;const d=distance(player,{x,y});if(d<best){best=d;nearest={x,y}}});
 clue.textContent=nearest?'Objeto más cercano: '+directionHint(nearest.x,nearest.y):'';
}
$('quest-hint-button').onclick=()=>{
 const friendId=IDOLS[idol].friend,v=saved.journeys[friendId];
 if(!v.active||v.done||modalOpen())return;
 hintFriend=hintFriend===friendId?null:friendId;updateQuestHUD(friendId);
};
function updateHUD(){
 const profile=IDOLS[idol];$('player-name').textContent=profile.icon+' '+profile.name;$('world-hud-title').textContent='💗 UAR · Modo Mundo';
 $('world-count').textContent=Object.keys(saved.encounters).length+'/'+FRIENDS.length+' encuentros · '+Object.keys(saved.moments).length+'/'+FRIENDS.length+' momentos';
 const area=areaAt(player.x,player.y);if($('area-label').textContent!==area)$('area-label').textContent=area;
 updateQuestHUD(profile.friend);
 $('interact').disabled=!near||Boolean(activeBeat);$('interact').textContent=activeBeat?'🎬 ¡Mira la reacción!':near?'💬 Hablar con '+near.name:'💬 Acércate';
 const artReady=loaded(image(pathFor(idol)))||loaded(image('animations/'+IDOLS[idol].asset+'.webp'));
 body.dataset.uarArtReady=String(artReady);body.dataset.uarAssetFailures=String(failedImages.size);
 $('asset-retry').hidden=failedImages.size===0;$('asset-retry').textContent='🔄 Reintentar dibujos';
 $('world-help').textContent=!artReady?(failedImages.has(pathFor(idol))||failedImages.has('animations/'+IDOLS[idol].asset+'.webp')?'No cargó el dibujo. Puedes caminar.':'Cargando dibujos… Puedes caminar.'):near?'¡Estás cerca!':waterAt(player.x,player.y)?'💧 Agua poco profunda · puedes cruzar.':'Flechas o toca el camino.';
}
function clearMove(){keys.clear();target=null;for(const b of document.querySelectorAll('[data-key]'))b.classList.remove('pressed')}
function setIdol(id){
 if(!IDOLS[id])return;cancelSurprise();hintFriend=null;reconnectHint=false;idol=id;preloadIdol(id);clearMove();waveUntil=0;lastApproach='';$('idol-dialog').hidden=true;save();updateHUD();toast('Exploras con '+IDOLS[id].name);
}
function openIdols(){
 clearMove();$('idol-dialog').hidden=false;
 for(const b of document.querySelectorAll('[data-idol]'))b.setAttribute('aria-pressed',String(b.dataset.idol===idol));
}
$('change-idol').onclick=openIdols;$('close-idol').onclick=()=>{$('idol-dialog').hidden=true};
for(const b of document.querySelectorAll('[data-idol]'))b.onclick=()=>setIdol(b.dataset.idol);
function modalOpen(){return !$('idol-dialog').hidden||!$('encounter-dialog').hidden}
function closeEncounter(){
 stopRain();extraBlush(false);$('encounter-dialog').hidden=true;opened=null;dialogNode='';clearMove();save();updateHUD();
}
$('close-encounter').onclick=closeEncounter;
function cancelSurprise(){
 if(activeBeat){activeBeat.friend.x=activeBeat.friend.homeX;activeBeat.friend.y=activeBeat.friend.homeY;activeBeat=null}
}
function startSurprise(f){
 if(!f||f.pair!==idol||activeBeat)return;
 const info=surpriseInfo[f.id];closeEncounter();activeBeat={friend:f,at:elapsed,duration:info.duration,side:player.x<=f.homeX?1:-1};lastApproach=f.id+':'+idol;toast(info.start);
}
function updateSurprise(){
 if(!activeBeat)return;
 const b=activeBeat,f=b.friend,p=clamp((elapsed-b.at)/b.duration,0,1);
 if(f.id==='kayn'){f.x=f.homeX+Math.sin(p*Math.PI)*136;f.y=f.homeY+Math.sin(p*Math.PI)*28}
 else if(f.id==='yone'){f.x=f.homeX+b.side*Math.sin(p*Math.PI)*58;f.y=f.homeY+8*Math.sin(p*Math.PI)}
 else{f.x=f.homeX+b.side*Math.sin(p*Math.PI)*116;f.y=f.homeY-12*Math.sin(p*Math.PI)}
 if(p>=1){
  f.x=f.homeX;f.y=f.homeY;saved.moments[f.id]='done';activeBeat=null;lastApproach=f.id+':'+idol;save();toast(surpriseInfo[f.id].toast);updateHUD()
 }
}
const STORIES={
 sett:{
  intro:{title:'Una pregunta inesperada',speaker:'Sett',line:'¿Eres una zorrita? 🦊',choices:[['¡Sí! Soy Ahri y tengo nueve colas.','tails'],['Jajaja, ¿tú qué crees?','joke'],['Soy una idol y también un espíritu zorro.','tails'],['✨ ¡Muéstrale tus nueve colas!','wow']]},
  wow:{title:'¡¿NUEVE COLAS?!',speaker:'Sett',line:'Ahri hace brillar sus nueve colas. Sett abre los ojos como platos: «¡Espera, espera! ¡¿NUEVE?! ¡Yo apenas puedo con mis orejas!»',image:surpriseArt.sett[0],portrait:true,choices:[['🎬 Ver la reacción en el jardín','surprise'],['🌷 Pasear tranquilamente','friends']]},
  aftermath:{title:'Una carcajada entre estrellas',speaker:'Sett',line:'¡No me esperaba eso! Se ríe y se sacude los pétalos del pelo. «¿Me enseñas el jardín? Prometo no contar las colas otra vez.»',image:surpriseArt.sett[1],portrait:true,momentSeen:true,choices:[['🌷 Pasear como amigos','friends'],['✦ Buscar las tres estrellas','quest'],['💗 Imaginar un baile especial','dance'],['🔁 Repetir la sorpresa','wow']]},
  tails:{title:'¡Nueve colas!',speaker:'Ahri',line:'¡Exacto! Mis colas brillan cuando me emociono. ¿Me acompañas un rato por el jardín?',choices:[['🌷 Pasear como amigos','friends'],['💗 Proponer un baile especial (UAR)','dance'],['✦ Explorar y buscar tres estrellas','quest']]},
  joke:{title:'Un pequeño misterio',speaker:'Sett',line:'¡Lo sabía! Entre esas orejitas y tus colas luminosas, parecía que había una estrella disfrazada. ¿Qué hacemos?',choices:[['🌷 Pasear como amigos','friends'],['💗 Preguntarle si quiere bailar','dance'],['✦ Buscar las estrellas escondidas','quest']]},
  dance:{title:'Una invitación',speaker:'Sett',line:'Si a los dos nos apetece, podemos practicar un baile romántico en este universo imaginario. Y si no, ¡seguimos siendo amigos!',choices:[['Ambos quieren bailar','romance'],['Prefieren ser amigos','friends']]},
  friends:{title:'Amigos entre flores',speaker:'Ahri',line:'¡Qué buen paseo, Sett! Me gusta que podamos hablar, reír y seguir con nuestras aventuras como amigos.',outcome:'amigos'},
  romance:{title:'Un baile de fantasía',speaker:'Ahri',line:'¡Los dos aceptaron bailar! Entre pétalos y estrellas, compartieron un pequeño baile romántico en el UAR.',outcome:'baile'},
  quest:{title:'Las estrellas del jardín',speaker:'Sett',line:'Dicen que hay tres estrellas doradas escondidas entre las flores. ¡Encuéntralas caminando y vuelve a contarme!',outcome:'aventura',quest:true},
  reward:{title:'¡La estrella amiga!',speaker:'Sett',line:'¡Encontraste las tres! Guardemos ese brillo como un recuerdo del jardín. ¡Gran exploradora!',reward:true}
 },
 kayn:{
  intro:{title:'¡Kayn se pone rojo!',speaker:'Kayn',line:'Se sonroja enterito, desvía la mirada y evita el contacto visual. «A-Akali… ¡Hola! Qué… casualidad.» 😳',image:blushPath,portrait:true,choices:[['😄 Hola, Kayn. No tienes que ponerte nervioso.','calm'],['🎧 ¿Ensayamos un ritmo juntos?','music'],['🌷 ¿Te gustaría hablar un ratito?','talk'],['😆 ¿Por qué estás tan rojo?','panic']]},
  panic:{title:'Kayn.exe dejó de funcionar',speaker:'Kayn',line:'¡Faaaah! Kayn se pone TODAVÍA MÁS ROJO hasta la nariz. «¡N-NO ESTOY ROJO! ¡ES EL CALOR DEL ESTUDIO!». Se tapa media cara con la mano. Akali se ríe y le deja espacio. «¡Doy una vuelta y vuelvo!»',image:blushPath,portrait:true,extraBlush:true,choices:[['🎬 Dale un momento a Kayn','surprise'],['😌 Hablar con calma','calm']]},
  aftermath:{title:'¡El atleta ha regresado!',speaker:'Kayn',line:'«Listo. Tres segundos de entrenamiento», dice Kayn, intentando parecer serio. Akali se ríe con él. Él respira hondo y sonríe: «¿Un ritmo? ¡Eso sí se me da bien!»',image:blushPath,portrait:true,momentSeen:true,choices:[['🎧 Inventar un ritmo','music'],['🌟 Quedarse como amigos','friends'],['♫ Buscar notas mágicas','quest'],['😆 ¿Por qué estás tan rojo?','panic']]},
  calm:{title:'Akali lo tranquiliza',speaker:'Akali',line:'Relájate. No tienes que mirar a nadie si no quieres. Podemos hablar cuando te sientas cómodo. ¿Qué te apetece hacer?',image:blushPath,portrait:true,choices:[['🌟 Pasar el rato como amigos','friends'],['🎧 Inventar un ritmo','music'],['♫ Buscar notas mágicas','quest']]},
  talk:{title:'Una conversación sincera',speaker:'Kayn',line:'¡Gracias! Me dio un poco de vergüenza porque me gusta pasar tiempo contigo. Podemos ser amigos o imaginar una salida especial en el UAR.',choices:[['🤝 Prefieren ser amigos','friends'],['💗 Proponer un baile, si ambos quieren','dance'],['♫ Buscar notas neón','quest']]},
  music:{title:'El reto del ritmo',speaker:'Akali',line:'¡Trato hecho! Yo invento un compás y tú el siguiente. Sin presiones: lo importante es divertirnos.',choices:[['🎤 Preparar un dúo amistoso','friends'],['💗 Preguntar si quiere bailar','dance'],['♫ Buscar notas para el ensayo','quest']]},
  dance:{title:'¿Un baile especial?',speaker:'Kayn',line:'Todavía estoy un poquito rojo… Pero si te apetece a ti también, podemos imaginar un baile romántico. Si no, ¡choquemos los cinco!',choices:[['Ambos aceptan bailar','romance'],['Prefieren ser amigos','friends']]},
  friends:{title:'Compañeros de ritmo',speaker:'Kayn',line:'¡Eso estuvo genial! Ya me siento mucho más tranquilo. Somos un gran equipo de amigos, Akali.',outcome:'amigos'},
  romance:{title:'Baile bajo el neón',speaker:'Akali',line:'Los dos eligen bailar juntos en este universo alternativo. Kayn sonríe un poco más tranquilo, ¡y Akali inventa un paso nuevo!',outcome:'baile'},
  quest:{title:'Las notas del paseo',speaker:'Kayn',line:'¡Perdí tres notas luminosas cerca del estudio! ¿Las encuentras? Brillan como pequeñas chispas de música.',outcome:'aventura',quest:true},
  reward:{title:'¡El ritmo compartido!',speaker:'Akali',line:'¡Las tres notas volvieron! Kayn y Akali celebran el hallazgo con un saludo de manos y un ritmo original.',reward:true}
 },
 ezreal:{
  intro:{title:'¡Una bienvenida emocionante!',speaker:'Ezreal',line:'¡Kai’Saaaaaaa! 😆 ¡Qué alegría verte! Corre hacia ella y abre los brazos para saludarla con un abrazo.',choices:[['🤗 Kai’Sa acepta el abrazo','hug'],['✋ Kai’Sa prefiere chocar los cinco','highfive'],['🔭 ¡Vamos a ver el cometa!','comet'],['😆 ¡Celebremos el reencuentro!','cheer']]},
  cheer:{title:'¡EZREAL MODO FIESTA!',speaker:'Ezreal',line:'«¡Tenemos una aventura, un cometa y a Kai’Sa! ¡ESTE ES EL MEJOR DÍA!» Se entusiasma tanto que empieza a celebrar antes de que alguien le dé el premio.',image:surpriseArt.ezreal[0],portrait:true,choices:[['🎬 Ver su celebración','surprise'],['🤗 Saludar con un abrazo amistoso','hug'],['🔭 Buscar el cometa','comet']]},
  aftermath:{title:'Ahora sí, ¡a explorar!',speaker:'Kai’Sa',line:'«Respira, Ezreal. Todavía nos falta encontrar el cometa.» Los dos se ríen. Ezreal saluda como si estuviera en un concierto y promete apuntar al cielo, no al suelo.',image:surpriseArt.ezreal[1],portrait:true,momentSeen:true,choices:[['🤗 Un abrazo amistoso','hug'],['🔭 Buscar juntos el cometa','comet'],['🌟 Seguir como amigos','friends'],['🔁 Repetir la celebración','cheer']]},
  hug:{title:'¡Un abrazo de amigos!',speaker:'Kai’Sa',line:'¡Ezreal! Kai’Sa sonríe y abre los brazos también. Los dos comparten un abrazo alegre y amistoso. ¡Qué bonito volver a verse!',image:hugPath,outcome:'abrazo',choices:[['🌟 Seguir charlando como amigos','friends'],['🔭 Buscar juntos el cometa','comet'],['💗 Imaginar una salida especial (UAR)','ask']]},
  highfive:{title:'¡Cinco!',speaker:'Kai’Sa',line:'¡Me alegra verte! Choca los cinco con Ezreal y los dos se ríen. ¿Exploramos?',choices:[['🌟 Charlar como amigos','friends'],['🔭 Buscar el cometa','comet'],['💗 Proponer una salida especial','ask']]},
  comet:{title:'Una aventura brillante',speaker:'Ezreal',line:'¡Mira ese cristal! Por aquí cayeron tres fragmentos de luz del cometa. ¡Podemos recogerlos caminando!',choices:[['✧ Buscar los tres fragmentos','quest'],['🌟 Disfrutar la vista como amigos','friends']]},
  ask:{title:'Una pregunta en el observatorio',speaker:'Ezreal',line:'En esta historia alternativa, ¿te apetece planificar una salida romántica algún día? Podemos hacer otra aventura de amigos también.',choices:[['💗 Ambos quieren una salida especial','romance'],['🤝 Prefieren ser amigos','friends']]},
  friends:{title:'Exploradores amigos',speaker:'Ezreal',line:'¡Me encanta ser tu compañero de aventuras, Kai’Sa! La próxima vez buscaremos otro cometa.',outcome:'amigos'},
  romance:{title:'Un paseo entre cometas',speaker:'Kai’Sa',line:'Ambos eligen imaginar un paseo romántico en este universo alternativo. Miran juntos el cielo y hacen planes para otra aventura.',outcome:'baile'},
  quest:{title:'Tres fragmentos azules',speaker:'Ezreal',line:'Busca los tres fragmentos luminosos alrededor del observatorio y vuelve conmigo. ¡Son pedacitos mágicos de luz!',outcome:'aventura',quest:true},
  reward:{title:'¡El cometa azul!',speaker:'Kai’Sa',line:'¡Lo encontramos! Kai’Sa y Ezreal celebran con un gran saludo, orgullosos de su aventura.',reward:true}
 },
 yone:{
  intro:{title:'La agenda contra el drama',speaker:'Yone',line:'Evelynn, son las cinco. Ensayo a las cinco, descanso a las cinco y cinco… ¿Has leído mi agenda?',choices:[['🎭 «¡Falta mi entrada espectacular!»','chaos'],['📋 Organizar el ensayo juntos','plan'],['🌟 Charlar como amigos','friends']]},
  chaos:{title:'¡Eso NO estaba en el horario!',speaker:'Yone',line:'Evelynn pide luces, pétalos y aplausos. Yone levanta su agenda, sorprendido: «¿También tengo que programar tus aplausos?» ¡Los dos se ríen!',image:surpriseArt.yone[0],portrait:true,choices:[['🎬 Ver a Yone recuperarse del drama','surprise'],['📋 Hacer un plan juntos','plan'],['♫ Buscar tarjetas de ensayo','quest']]},
  aftermath:{title:'¡El drama está aprobado!',speaker:'Yone',line:'«17:05, drama terminado. 17:06, respirar», lee Yone de su agenda. Eve sonríe: «¿Ves? ¡Organizar el caos también es un talento!»',image:surpriseArt.yone[0],portrait:true,momentSeen:true,choices:[['🌟 Quedarse como amigos','friends'],['♫ Buscar tarjetas del espectáculo','quest'],['💗 Imaginar un baile especial','dance'],['🔁 Repetir la entrada teatral','chaos']]},
  plan:{title:'Un ensayo organizado… más o menos',speaker:'Evelynn',line:'Tú controlas el horario y yo el estilo, ¿trato? Solo necesito cinco minutitos de espectáculo. ¡Nada de obligaciones!',choices:[['🤝 Colaborar como amigos','friends'],['♫ Preparar una misión de ensayo','quest'],['💗 Preguntar si quiere bailar','dance']]},
  dance:{title:'Cinco minutos sin horario',speaker:'Yone',line:'En este universo alternativo, podemos imaginar un baile romántico solo si ambos queremos. También podemos seguir siendo amigos y preparar el ensayo.',choices:[['💗 Los dos aceptan bailar','romance'],['🤝 Prefieren amistad','friends'],['♫ Mejor organizar una aventura','quest']]},
  friends:{title:'Amigos del calendario',speaker:'Evelynn',line:'¡La agenda del señor organizado y mis ideas dramáticas hacen un buen equipo! Los dos ríen y siguen colaborando como amigos.',outcome:'amigos'},
  romance:{title:'Baile sin horario',speaker:'Yone',line:'Ambos aceptan un baile romántico imaginario en el UAR. Yone guarda su reloj un momento y Eve hace una reverencia elegante. ¡Una historia alternativa!',outcome:'baile'},
  quest:{title:'Las tarjetas del ensayo',speaker:'Yone',line:'¡Tres tarjetas luminosas se volaron con la entrada dramática! Están cerca de la terraza. ¿Me ayudas a encontrarlas caminando y vuelves conmigo?',outcome:'aventura',quest:true},
  reward:{title:'¡La agenda del espectáculo!',speaker:'Evelynn',line:'¡Tres tarjetas recuperadas! Yone las coloca en orden y Eve celebra con una entrada teatral. «17:10: misión cumplida», anotan como recuerdo.',reward:true}
 }
};
function setEncounterOutcome(node){
 if(node.momentSeen){saved.moments[opened.id]='seen';save()}
 if(node.outcome){saved.encounters[opened.id]=node.outcome;save()}
 if(node.quest){const v=saved.journeys[opened.id];if(!v.done){v.active=true;toast('Nueva aventura: '+JOURNEYS[opened.id].name)}save()}
 if(node.reward){const v=saved.journeys[opened.id];v.done=true;v.active=false;save();toast('¡Recuerdo conseguido! '+JOURNEYS[opened.id].reward)}
 updateHUD();
}
// The blush effect is a separately rendered, animated transparent SVG layer.
// Coordinates are in exactly the same 387 × 620 source frame as kayn-blush.webp.
const blushOverlay=document.createElement('img');
blushOverlay.id='kayn-extra-blush';blushOverlay.alt='';blushOverlay.setAttribute('aria-hidden','true');
blushOverlay.className='sprite-mode';blushOverlay.hidden=true;
blushOverlay.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="387" height="620" viewBox="0 0 387 620"><defs><radialGradient id="b"><stop offset="0" stop-color="#f74655" stop-opacity=".98"/><stop offset=".48" stop-color="#fa5365" stop-opacity=".88"/><stop offset="1" stop-color="#ff6579" stop-opacity="0"/></radialGradient></defs><ellipse cx="183" cy="70" rx="13" ry="10" fill="url(#b)"/><ellipse cx="201" cy="70" rx="10" ry="9" fill="url(#b)"/><ellipse cx="192" cy="73" rx="9" ry="6" fill="url(#b)"/><g stroke="#b53d4f" stroke-width=".8" stroke-linecap="round" opacity=".8"><path d="M176 70l3 4m1-5 3 4m2-5 3 4m9-5 2 4m1-5 2 4m1-5 2 4"/></g></svg>');
blushOverlay.style.cssText='position:absolute;inset:0;pointer-events:none;background:none;z-index:2';
$('encounter-image').parentElement.append(blushOverlay);
const blushStyle=document.createElement('style');
blushStyle.textContent='#kayn-extra-blush[hidden]{display:none!important}#kayn-extra-blush:not([hidden]){animation:kaynBlushUp .55s ease-out both}@keyframes kaynBlushUp{0%{opacity:0}100%{opacity:1}}@media(prefers-reduced-motion:reduce){#kayn-extra-blush:not([hidden]){animation:none}}';
document.head.append(blushStyle);
function extraBlush(show){blushOverlay.hidden=!show}
function renderDialogue(nodeId){
 stopRain();if(!opened)return;
 const n=STORIES[opened.id][nodeId];if(!n)return;dialogNode=nodeId;extraBlush(opened.id==='kayn'&&n.extraBlush===true);
 $('encounter-title').textContent=n.title;$('encounter-speaker').textContent=n.speaker;$('encounter-line').textContent=n.line;
 const im=$('encounter-image'),path=n.image||opened.image;im.src=path;im.alt=n.title;im.classList.toggle('sprite-mode',Boolean(n.portrait));
 const choices=$('encounter-choices');choices.replaceChildren();
 for(const [title,next] of n.choices||[['✨ Volver a explorar','close']]){
  const b=document.createElement('button');b.textContent=title;b.dataset.next=next;b.onclick=()=>next==='close'?closeEncounter():next==='surprise'?startSurprise(opened):renderDialogue(next);choices.append(b);
 }
 if(opened.id==='kayn'&&idol==='akali')addReconnectButton();
 if(opened.pair===idol)addRainButton(opened);
 if(n.outcome||n.reward||n.momentSeen)setEncounterOutcome(n);
}
function addReconnectButton(){
 const b=document.createElement('button');b.textContent=reconnect.stage>=0?'💌 Continuar: Volver a conectar':reconnect.endings.length?'💌 Repetir: Volver a conectar':'💌 Nueva historia: Volver a conectar';b.dataset.next='reconnect';b.onclick=reconnectMenu;$('encounter-choices').append(b);
 if(reconnect.stage===-1&&reconnect.endings.length){const replay=document.createElement('button');replay.textContent='🎬 Repetir discusión y final';replay.dataset.next='reconnect-quick-replay';replay.onclick=replayReconnectScenes;$('encounter-choices').append(replay)}
}
function reconnectScene({title,speaker,line,portrait,art,choices}){
 stopRain();extraBlush(false);clearMove();opened=FRIENDS.find(f=>f.id==='kayn');$('encounter-dialog').hidden=false;dialogNode='reconnect';
 $('encounter-title').textContent=title;$('encounter-speaker').textContent=speaker;$('encounter-line').textContent=line;
 const im=$('encounter-image');im.src=art||(portrait==='akali'?'avatars/akali.webp':portrait==='kayn'?blushPath:opened.image);im.alt=title;im.classList.toggle('sprite-mode',Boolean(portrait));
 const c=$('encounter-choices');c.replaceChildren();for(const [text,fn,id] of choices){const b=document.createElement('button');b.textContent=text;b.dataset.next=id||'reconnect-step';b.onclick=fn;c.append(b)}
}
function reconnectMenu(){
 if(idol!=='akali')return;
 if(reconnect.stage===3){reconnectDisagreement(()=>reconnectTrial());return}
 if(reconnect.stage>=0){const p=RECONNECT_POINTS[reconnect.stage];reconnectScene({title:'Volver a conectar · '+reconnect.stage+'/3',speaker:'Akali',line:p.clue+' Los recuerdos son pistas, no una obligación de volver juntos.',portrait:'akali',choices:[['Seguir explorando',closeEncounter,'close'],['Ver recuerdos encontrados',reconnectNotes,'reconnect-notes']]});return}
 reconnectScene({title:'Volver a conectar',speaker:'Kayn · su punto de vista',line:'En este universo alternativo, Akali y yo éramos novios. Nos malentendimos y terminamos. Quiero hablar con ella, pero no sé cómo empezar. ¿Podemos recordar qué pasó sin presionarla?',portrait:'kayn',choices:[['Aceptar la historia',()=>{reconnect.stage=0;reconnectHint=false;saveReconnect();reconnectScene({title:'Una conversación pendiente',speaker:'Akali',line:'Podemos hablar, Kayn. Pero antes quiero pensar en lo que pasó. Busquemos tres recuerdos y luego decidiremos los dos. '+RECONNECT_POINTS[0].clue,portrait:'akali',choices:[['Ir a buscar el primer recuerdo',closeEncounter,'close']]})},'reconnect-start'],...(reconnect.endings.length?[['🎬 Ver nuevas escenas guardadas',replayReconnectScenes,'reconnect-replay-scenes']]:[]),['Más tarde',closeEncounter,'close']]});
}
function reconnectNotes(){reconnectScene({title:'Recuerdos de la historia',speaker:'Akali',line:RECONNECT_POINTS.slice(0,reconnect.stage).map(p=>p.note).join(' ')||'Aún no encontramos recuerdos.',portrait:'akali',choices:[['Volver a la historia',reconnectMenu,'reconnect-menu'],['Seguir explorando',closeEncounter,'close']]})}
function collectReconnect(){
 if(idol!=='akali'||modalOpen()||reconnect.stage<0||reconnect.stage>=3)return;
 const p=RECONNECT_POINTS[reconnect.stage];if(distance(player,p)>=45)return;
 reconnect.stage++;saveReconnect();toast('💌 Recuerdo '+reconnect.stage+'/3');
 reconnectScene({title:p.title,speaker:'Recuerdo · '+(reconnect.stage===3?'Akali':'Kayn'),line:p.line+' '+p.note,portrait:reconnect.stage===3?'akali':'kayn',choices:[['Continuar',()=>reconnectScene({title:reconnect.stage===3?'La conversación final':'La siguiente pista',speaker:'Akali',line:reconnect.stage===3?'Ya tenemos los tres recuerdos. Volvamos con Kayn para decidir cómo hablar de esto.':RECONNECT_POINTS[reconnect.stage].clue,portrait:'akali',choices:[['Seguir caminando',closeEncounter,'close']]}),'reconnect-next']]});
}
const reconnectQuestions=[
 {ask:'Kayn: «Quiero explicarle lo que siento. ¿Qué debería hacer primero?»',opts:['Escuchar lo que sintió Akali','Insistir en que ya no importa','Decidir por los dos'],answer:0},
 {ask:'Kayn: «La dejé sin explicación. ¿Qué paso viene ahora?»',opts:['Cambiar de tema','Reconocer mi error y disculparme','Prometer algo que no puedo cumplir'],answer:1},
 {ask:'Kayn: «Ya le pedí disculpas. ¿Qué falta?»',opts:['Esperar que responda exactamente lo que quiero','Dar por hecho que volvimos','Preguntar qué quiere y respetar su respuesta'],answer:2}
];
function reconnectTrial(){let step=0;function paint(note=''){
 const q=reconnectQuestions[step];reconnectScene({title:'Preparar la conversación · '+step+'/3',speaker:'Kayn',line:(note?note+' ':'')+q.ask,portrait:'kayn',choices:[...q.opts.map((text,i)=>[text,()=>{if(i!==q.answer){step=0;paint('Pensemos otra vez.');return}step++;if(step===reconnectQuestions.length)reconnectChoice();else paint('Bien, vamos al siguiente paso.')},'reconnect-answer-'+i]),['📒 Consultar recuerdos',()=>paint(RECONNECT_POINTS.map(p=>p.note).join(' ')),'reconnect-notes'],['Más tarde',closeEncounter,'close']]});
 }paint()}
// The additional drama takes place before the apology puzzle. It never changes
// older saved endings, and the optional embrace requires mutual agreement.
const reconnectHugArt='uar/world/akayn-reconnect-hug.webp';
const reconnectAngryArt='uar/world/akali-angry.webp';
function reconnectDisagreement(next){
 function answer(needSpace){
  reconnectScene({title:needSpace?'Kayn se queda en silencio':'Kayn baja la mirada',speaker:'Kayn',line:needSpace?'Está bien. No voy a interrumpirte. Tómate el tiempo que necesites. Me equivoqué y entiendo por qué estás enojada.':'Tienes razón. Me dio vergüenza admitir que me equivoqué y me cerré. No fue justo contigo. Quiero escucharte, no discutir.',portrait:'kayn',choices:[['Akali: Sí, pero escúchame de verdad',()=>reconnectScene({title:'No quiero volver a sentirme así',speaker:'Akali',line:'¡Yo estaba esperando una explicación! Me dolió pensar que no te importaba. No quiero fingir que no pasó nada. Si vamos a hablar, quiero que seas sincero conmigo.',portrait:'akali',art:reconnectAngryArt,choices:[['Kayn: Te escucho. No voy a justificarme',next,'reconnect-listen']]}),'reconnect-hear-akali']]});
 }
 reconnectScene({title:'¡Eso me dolió, Kayn!',speaker:'Akali',line:'¡¿En serio, Kayn?! ¡Me dejaste esperando TODO el ensayo! Y después desapareciste como si nada. ¡Ni siquiera me preguntaste cómo estaba! Estoy ENOJADA. No puedes decidir por los dos que todo está bien.',portrait:'akali',art:reconnectAngryArt,choices:[['Escuchar a Kayn',()=>answer(false),'reconnect-anger-next'],['Akali: ¡Espera! Todavía no he terminado',()=>answer(true),'reconnect-anger-space']]});
}
function reconnectHug(next){
 reconnectScene({title:'Un abrazo de reconciliación',speaker:'Akali y Kayn',line:'Akali: «¿Un abrazo?». Kayn: «Sí, me encantaría». Los dos se abrazan con una sonrisa de alivio. Akali: «Esta vez hablemos cuando algo nos moleste». Kayn: «Trato hecho».',art:reconnectHugArt,choices:[['Continuar',next,'reconnect-hug-end']]});
}
function reconnectReunion(next){
 reconnectScene({title:'Novios de nuevo',speaker:'Akali y Kayn',line:'Akali: «Sí, quiero intentarlo otra vez, despacio y hablando cuando algo nos moleste». Kayn: «Yo también quiero. Gracias por confiar en mí». Los dos deciden volver a ser novios en este UAR.',choices:[['🤗 Akali pregunta si pueden abrazarse',()=>reconnectHug(next),'reconnect-hug'],['Guardar este final sin abrazo',next,'reconnect-finish-novios']]});
}
function reconnectTime(next){reconnectScene({title:'Un paso a la vez',speaker:'Akali y Kayn',line:'Akali: «Te perdono, pero prefiero que seamos amigos por ahora». Kayn: «Lo entiendo. No tienes que decidir hoy. Me alegra poder hablar contigo». Los dos respetan el tiempo del otro.',choices:[['Continuar',next,'reconnect-finish-tiempo']]})}
function replayReconnectEnding(ending){
 if(!reconnect.endings.includes(ending))return;
 reconnectDisagreement(()=>ending==='novios'?reconnectReunion(closeEncounter):reconnectTime(closeEncounter))
}
function replayReconnectScenes(){replayReconnectEnding(reconnect.endings.includes('novios')?'novios':'tiempo')}
function reconnectChoice(){
 reconnectScene({title:'Lo que no dije antes',speaker:'Kayn',line:'Akali, lo siento. Te escucho. Si tú quieres, me gustaría que volviéramos a ser novios, pero entenderé si todavía necesitas tiempo. ¿Qué piensas?',portrait:'kayn',choices:[['Akali: Yo también quiero volver a ser tu novia',()=>reconnectReunion(()=>finishReconnect('novios')),'reconnect-novios'],['Akali: Prefiero que nos demos tiempo',()=>reconnectTime(()=>finishReconnect('tiempo')),'reconnect-tiempo']]});
}
function finishReconnect(ending){if(reconnect.stage!==3)return;if(!reconnect.endings.includes(ending))reconnect.endings.push(ending);reconnect.stage=-1;reconnectHint=false;saveReconnect();updateHUD();toast('🎁 Recuerdo: Volver a conectar');reconnectScene({title:'💌 Recuerdo guardado',speaker:'Historia UAR',line:'Has guardado el final «'+(ending==='novios'?'Novios de nuevo':'Un paso a la vez')+'». Puedes repetir esta historia para descubrir el otro final. Recuerdos: '+reconnect.endings.length+'/2.',choices:[['Volver a explorar',closeEncounter,'close']]})}
function openEncounter(f){
 if(!f||modalOpen()||activeBeat)return;stopRain();extraBlush(false);clearMove();opened=f;$('encounter-dialog').hidden=false;
 if(f.pair!==idol){
  $('encounter-title').textContent='Un saludo';$('encounter-speaker').textContent=f.name;$('encounter-line').textContent='¡Hola, '+IDOLS[idol].name+'! Qué bonito está este lugar. ¡Nos vemos en el ensayo!';
  const im=$('encounter-image');im.src=f.asset;im.alt=f.name;im.classList.add('sprite-mode');
  const b=document.createElement('button');b.textContent='👋 ¡Hasta luego!';b.dataset.next='close';b.onclick=closeEncounter;$('encounter-choices').replaceChildren(b);dialogNode='neutral';return;
 }
 const quest=saved.journeys[f.id];
 if(quest.active&&quest.found.length<3){
  $('encounter-title').textContent='¡Vamos a explorar!';$('encounter-speaker').textContent=f.name;$('encounter-line').textContent='Ya tienes '+quest.found.length+'/3. Sigue buscando las luces cerca de este lugar; vuelves cuando estén las tres.';
  const im=$('encounter-image');im.src=f.image;im.alt=f.name;im.classList.remove('sprite-mode');
  const b=document.createElement('button');b.textContent='✨ Seguir explorando';b.dataset.next='close';b.onclick=closeEncounter;$('encounter-choices').replaceChildren(b);dialogNode='progress';if(f.id==='kayn'&&idol==='akali')addReconnectButton();addRainButton(f);return;
 }
 renderDialogue(quest.active&&quest.found.length===3?'reward':saved.moments[f.id]==='done'?'aftermath':'intro');
}
$('interact').onclick=()=>openEncounter(near);
$('wave').onclick=()=>{if(!modalOpen()){waveUntil=elapsed+1.2;toast('👋 '+IDOLS[idol].name+' saluda')}};
const normalizedKey=k=>({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'})[k];
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&modalOpen()){if(opened)closeEncounter();else $('idol-dialog').hidden=true;return;}
 if(modalOpen())return;
 const k=normalizedKey(e.key);if(k){e.preventDefault();target=null;keys.add(k)}
 if((e.key==='Enter'||e.key===' ')&&near&&document.activeElement===canvas){e.preventDefault();openEncounter(near)}
});
addEventListener('keyup',e=>{const k=normalizedKey(e.key);if(k)keys.delete(k)});
addEventListener('blur',clearMove);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearMove();save()}});
for(const b of document.querySelectorAll('[data-key]')){
 let pointer=null;const k=b.dataset.key;
 b.addEventListener('pointerdown',e=>{if(modalOpen())return;e.preventDefault();pointer=e.pointerId;try{b.setPointerCapture(pointer)}catch{}target=null;keys.add(k);b.classList.add('pressed')});
 const release=e=>{if(pointer===null||e.pointerId===pointer){pointer=null;keys.delete(k);b.classList.remove('pressed')}};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);
}
canvas.addEventListener('pointerdown',e=>{
 if(modalOpen())return;e.preventDefault();const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left-viewW/2)/zoom+cam.x,y=(e.clientY-r.top-viewH/2)/zoom+cam.y;target={x:clamp(x,80,WIDTH-80),y:clamp(y,80,HEIGHT-80)};keys.clear();
});
addEventListener('pagehide',save);

const terrain=document.createElement('canvas');terrain.width=WIDTH;terrain.height=HEIGHT;const t=terrain.getContext('2d');
function roundedRect(c,x,y,w,h,r){c.beginPath();if(typeof c.roundRect==='function'){c.roundRect(x,y,w,h,r);return}r=Math.min(r,w/2,h/2);c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
// Biomes share the same navigable map. Water here is intentionally shallow,
// so existing quests and previously saved positions are always reachable.
const lagoons=[
 {x:321,y:265,rx:143,ry:104,name:'Laguna de los nenúfares',colors:['#b9e9ce','#68c6b9','#488da4']},
 {x:1555,y:300,rx:195,ry:122,name:'Laguna del cometa',colors:['#c1e8ed','#72b7d5','#567cac']},
 {x:490,y:1280,rx:143,ry:84,name:'Laguna dorada',colors:['#d1eedc','#8ecac0','#528d9d']}
];
const rivers=[
 {width:47,nodes:sampleRiver([[690,30],[655,76],[580,95],[507,155],[445,180],[398,219],[321,265]])},
 {width:51,nodes:sampleRiver([[1555,300],[1675,342],[1728,402],[1850,440],[1905,500],[2085,530]])}
];
function sampleRiver(points){const nodes=[];for(let i=0;i<points.length-1;i++){const a=points[Math.max(i-1,0)],b=points[i],c=points[i+1],d=points[Math.min(i+2,points.length-1)];for(let j=0;j<10;j++){let t=j/10;const k=n=>.5*((2*b[n])+(-a[n]+c[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(-a[n]+3*b[n]-3*c[n]+d[n])*t*t*t);nodes.push({x:k(0),y:k(1)})}}const lastPoint=points[points.length-1];nodes.push({x:lastPoint[0],y:lastPoint[1]});return nodes}
function riverDistance(r,x,y){let best=Infinity;for(let i=1;i<r.nodes.length;i++){let a=r.nodes[i-1],b=r.nodes[i],dx=b.x-a.x,dy=b.y-a.y,v=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);best=Math.min(best,Math.hypot(x-a.x-dx*v,y-a.y-dy*v))}return best}
function riverAt(x,y){return rivers.find(r=>riverDistance(r,x,y)<r.width*.45)}
const hills=[{x:117,y:150,rx:205,ry:230,h:380},{x:620,y:305,rx:245,ry:210,h:265},{x:1880,y:140,rx:285,ry:285,h:420},{x:2000,y:750,rx:220,ry:340,h:250},{x:220,y:1360,rx:260,ry:235,h:300},{x:2000,y:1370,rx:235,ry:220,h:210}];
// Broad continuous hills, flattened gently at waterbeds. Heights are in map units.
function reliefHeight(x,y){let h=6;for(const v of hills){const d=((x-v.x)/v.rx)**2+((y-v.y)/v.ry)**2;h+=v.h*Math.exp(-d*1.9)}let factor=1;for(const l of lagoons)factor=Math.min(factor,clamp((lakeDistance(l,x,y)-.83)*.95,0,1));for(const r of rivers)factor=Math.min(factor,clamp((riverDistance(r,x,y)-r.width*.35)/(r.width*1.5),0,1));return h*factor}
let reliefDirection=(dx,dy)=>({dx,dy});
const spatialMarkers=[];function mark3D(key,x,y,icon,title){spatialMarkers.push({key,x,y,icon,title})}
function lakeDistance(l,x,y){return Math.hypot((x-l.x)/l.rx,(y-l.y)/l.ry)}
function waterAt(x,y){return lagoons.find(l=>lakeDistance(l,x,y)<.86)||riverAt(x,y)}
function terrainKind(x,y){
 if(waterAt(x,y))return 'water';
 if(x<760&&y<490)return 'meadow';
 if(x>1340&&y<480)return 'forest';
 if(x<760&&y>1080)return 'amber';
 if(x<830&&y<1080&&y>480)return 'garden';
 if(x>1270&&y>480&&y<1080)return 'neon';
 if(y<600&&x>750&&x<1350)return 'stone';
 if(x>1250&&y>=1080)return 'terrace';
 return 'plaza'
}
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296}}
function irregular(c,l,f=1){
 c.beginPath();for(let i=0;i<=80;i++){const a=i*2*Math.PI/80,r=1+.055*Math.sin(a*3+.8)+.035*Math.cos(a*5);const x=l.x+Math.cos(a)*l.rx*r*f,y=l.y+Math.sin(a)*l.ry*r*f;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()
}
function lakePaint(l){
 const rng=seeded(l.x);
 irregular(t,l,1.14);t.fillStyle='#819d83';t.fill();
 irregular(t,l,1.07);t.fillStyle='#d7c69c';t.fill();
 irregular(t,l,1);const g=t.createRadialGradient(l.x-l.rx*.2,l.y-l.ry*.25,12,l.x,l.y,l.rx);g.addColorStop(0,l.colors[2]);g.addColorStop(.66,l.colors[1]);g.addColorStop(1,l.colors[0]);t.fillStyle=g;t.fill();
 t.save();irregular(t,l);t.clip();
 for(let i=0;i<72;i++){let a=rng()*6.28,r=Math.sqrt(rng())*.95,x=l.x+Math.cos(a)*l.rx*r,y=l.y+Math.sin(a)*l.ry*r;
  t.strokeStyle=i%4===0?'#f4fff5a0':'#d8f8ec55';t.lineWidth=1+rng()*1.7;t.beginPath();t.moveTo(x-6,y);t.quadraticCurveTo(x+4,y-3,x+8+rng()*15,y);t.stroke()
 }
 t.restore();
 for(let i=0;i<24;i++){const a=i*6.28/24+.1,r=.82+rng()*.25,x=l.x+Math.cos(a)*l.rx*r,y=l.y+Math.sin(a)*l.ry*r;
  if(i%4===0){t.fillStyle='#4c966f';t.beginPath();t.ellipse(x,y,10,5,.2,0,6.28);t.fill();t.strokeStyle='#90cf8e';t.lineWidth=1.5;t.beginPath();t.moveTo(x,y);t.lineTo(x+9,y-2);t.stroke();if(i%8===0){t.fillStyle='#fbe5ef';for(let z=0;z<5;z++){t.beginPath();t.ellipse(x+Math.cos(z*1.26)*3,y-2+Math.sin(z*1.26)*3,3,2,z,0,6.28);t.fill()}}}
  else if(r>1){t.fillStyle='#b7b6a0';t.beginPath();t.ellipse(x,y,3+rng()*5,2+rng()*3,a,0,6.28);t.fill()}
  if(i%5===1){const bx=l.x+Math.cos(a)*l.rx*1.08,by=l.y+Math.sin(a)*l.ry*1.08;t.strokeStyle='#5d8c64';t.lineWidth=2;for(let z=-2;z<=2;z++){t.beginPath();t.moveTo(bx+z*3,by+2);t.quadraticCurveTo(bx+z*7,by-9,bx+z*5,by-17-Math.abs(z)*2);t.stroke()}t.fillStyle='#b69769';t.beginPath();t.ellipse(bx+5,by-22,2.3,6,0,0,6.28);t.fill()}
 }
}
function ground(){
 const g=t.createLinearGradient(0,0,WIDTH,HEIGHT);g.addColorStop(0,'#9cc98f');g.addColorStop(.48,'#bfd2a6');g.addColorStop(1,'#b9bdaa');t.fillStyle=g;t.fillRect(0,0,WIDTH,HEIGHT);
 const zones=[
 [360,320,530,'#83bc83'],[1650,280,540,'#699d89'],[480,1260,480,'#c2a86e'],
 [535,720,450,'#bddb91'],[1580,720,435,'#a8b9cb'],[1050,310,380,'#a6c9be'],
 [1050,1020,510,'#d0d0ac'],[1540,1260,330,'#cdb5a9']];
 for(const [x,y,r,col] of zones){const v=t.createRadialGradient(x,y,40,x,y,r);v.addColorStop(0,col);v.addColorStop(.6,col+'c0');v.addColorStop(1,col+'00');t.fillStyle=v;t.fillRect(x-r,y-r,2*r,2*r)}
 const rng=seeded(21871),palettes={meadow:['#4c975e','#bfe4a7','#e8edb0'],forest:['#427c67','#8cbf8a','#cee5bd'],amber:['#94763f','#dcc17e','#e5cf9b'],garden:['#7aaf5b','#d5e9b0','#f9e1cd'],neon:['#76899e','#c3d4d9','#d0b7dc'],stone:['#7fa6a2','#ccdcd7','#b5aeb2'],terrace:['#9f8279','#e6ccb7','#d1bca0'],plaza:['#8fa676','#e3e5bd','#b8c69a']};
 // Fine, world-anchored ground texture, with grass blades, pebbles and petals.
 for(let i=0;i<9200;i++){let x=rng()*WIDTH,y=rng()*HEIGHT,k=terrainKind(x,y);if(k==='water')continue;let p=palettes[k]||palettes.plaza,r=1+rng()*2.8;t.fillStyle=p[i%3];t.strokeStyle=p[i%3];t.globalAlpha=.22+rng()*.36;
  if((k==='meadow'||k==='garden'||k==='forest')&&i%3===0){t.lineWidth=1.25;t.beginPath();t.moveTo(x-3,y);t.lineTo(x,y-3-r*1.5);t.lineTo(x+1,y);t.moveTo(x+1,y);t.lineTo(x+4,y-4);t.stroke()}
  else{t.beginPath();t.ellipse(x,y,r*1.5,r*.6,rng()*6.28,0,6.28);t.fill()}
 }
 t.globalAlpha=1;t.lineCap='round';t.lineJoin='round';
 const routes=[
 {color:'#d5c4a1',edge:'#a8a38a',route:c=>{c.moveTo(1050,1320);c.bezierCurveTo(1065,1065,1030,900,1050,610);c.lineTo(1050,410)}},
 {color:'#d6b881',edge:'#aa986e',route:c=>{c.moveTo(1050,1010);c.bezierCurveTo(820,1010,650,930,535,735);c.lineTo(535,600)}},
 {color:'#c8bdd9',edge:'#9b9cb9',route:c=>{c.moveTo(1050,1010);c.bezierCurveTo(1310,1010,1460,930,1580,745);c.lineTo(1580,600)}},
 {color:'#dbb6a0',edge:'#b5a18d',route:c=>{c.moveTo(1050,1010);c.bezierCurveTo(1230,1080,1400,1100,1510,1280)}}
 ];
 for(const {route,color,edge} of routes){for(const [w,col] of [[146,edge],[132,'#e6dbb9'],[119,color]]){t.lineWidth=w;t.strokeStyle=col;t.beginPath();route(t);t.stroke()}}
 // Each gathering place has a different paving material and pattern.
 for(const [x,y,rx,ry,col,line,style] of [[535,745,200,150,'#d9be86','#bca16b','dirt'],[1580,745,215,160,'#c4b9d9','#988eaf','tile'],[1050,410,220,151,'#bacecf','#8ca5a5','stone'],[1050,990,260,200,'#e6d9bf','#baa991','tile'],[1510,1280,218,135,'#e3c5b3','#b9998b','tile']]){
  t.fillStyle=line;t.beginPath();t.ellipse(x,y,rx+6,ry+6,0,0,6.28);t.fill();
  t.fillStyle=col;t.beginPath();t.ellipse(x,y,rx,ry,0,0,6.28);t.fill();
  t.save();t.clip();t.strokeStyle=line;t.lineWidth=1;t.globalAlpha=.45;
  if(style==='tile'){for(let yy=y-ry;yy<y+ry;yy+=28){t.beginPath();t.moveTo(x-rx,yy);t.lineTo(x+rx,yy);t.stroke();for(let xx=x-rx+(Math.round((yy-y)/28)%2)*18;xx<x+rx;xx+=36){t.beginPath();t.moveTo(xx,yy);t.lineTo(xx,yy+28);t.stroke()}}}
  else{for(let i=0;i<260;i++){let xx=x+(rng()*2-1)*rx,yy=y+(rng()*2-1)*ry,r=2+rng()*4;t.fillStyle=line;t.beginPath();t.ellipse(xx,yy,r,style==='stone'?r*.65:r*.3,rng()*6.28,0,6.28);t.fill()}}
  t.restore();t.strokeStyle='#fff9dd90';t.lineWidth=3;t.beginPath();t.ellipse(x,y,rx-9,ry-9,0,0,6.28);t.stroke()
 }
 // Meandering tributaries: sandy banks, turquoise water, curved glints.
 for(const r of rivers){for(const [w,col] of [[r.width+14,'#829e87'],[r.width+7,'#d6c69d'],[r.width,'#73bfc5'],[r.width*.70,'#7fcad1']]){t.beginPath();r.nodes.forEach((p,i)=>i?t.lineTo(p.x,p.y):t.moveTo(p.x,p.y));t.strokeStyle=col;t.lineWidth=w;t.stroke()}for(let i=2;i<r.nodes.length;i+=5){const q=r.nodes[i];t.strokeStyle='#e4ffff97';t.lineWidth=2;t.beginPath();t.moveTo(q.x-8,q.y);t.quadraticCurveTo(q.x,q.y-3,q.x+9,q.y);t.stroke()}}
 for(const l of lagoons)lakePaint(l);
 // Wildflowers grow in clusters, not uniformly across paths and water.
 for(const [cx,cy,r,colors] of [[420,450,130,['#fff5bd','#e9a9d5','#f9f3e3']],[205,900,125,['#f7b8d4','#fff2bc']],[620,1140,85,['#ffda8a','#fff3bc']],[1780,350,135,['#c3e2ed','#e2d5f8']],[1860,1120,80,['#f3c6dc','#fff1ce']]]){
  for(let i=0;i<85;i++){const a=rng()*6.28,d=r*Math.sqrt(rng()),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(lagoons.some(l=>lakeDistance(l,x,y)<1.08))continue;const size=1.6+rng()*1.7;t.fillStyle=colors[i%colors.length];for(let j=0;j<5;j++){t.beginPath();t.ellipse(x+Math.cos(j*1.257)*size,y+Math.sin(j*1.257)*size,size*.75,size*.6,j,0,6.28);t.fill()}t.fillStyle='#e5b85c';t.beginPath();t.arc(x,y,1.2,0,6.28);t.fill()}
 }
 t.strokeStyle='#799a81';t.lineWidth=20;roundedRect(t,20,20,WIDTH-40,HEIGHT-40,48);t.stroke();t.strokeStyle='#d0dec0';t.lineWidth=4;roundedRect(t,32,32,WIDTH-64,HEIGHT-64,38);t.stroke();
}
function drawLakeMotion(){
 for(const l of lagoons){if(!screenNear(l.x,l.y,270))continue;ctx.save();irregular(ctx,l,.92);ctx.clip();
  for(let i=0;i<9;i++){const a=i*2.399,r=.2+(i%4)*.16,x=l.x+Math.cos(a)*l.rx*r+Math.sin(elapsed*.65+i)*8,y=l.y+Math.sin(a)*l.ry*r;ctx.globalAlpha=.28+.22*Math.sin(elapsed*1.1+i);ctx.strokeStyle='#f1fff7';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x-12,y);ctx.quadraticCurveTo(x,y-3,x+13,y);ctx.stroke()}
  ctx.restore()
 }
 if(waterAt(player.x,player.y)){ctx.save();ctx.strokeStyle='#e8ffffb8';ctx.lineWidth=2;for(let i=0;i<3;i++){const r=10+(elapsed*19+i*14)%42;ctx.globalAlpha=(1-r/55)*.65;ctx.beginPath();ctx.ellipse(player.x,player.y,r,r*.38,0,0,6.28);ctx.stroke()}ctx.restore()}
}
ground();
function resize(){
 const r=canvas.getBoundingClientRect();viewW=Math.max(1,r.width);viewH=Math.max(1,r.height);scale=Math.min(1.65,devicePixelRatio||1);
 canvas.width=Math.round(viewW*scale);canvas.height=Math.round(viewH*scale);
 zoom=clamp(viewW/560,.63,1.18);cam.x=clamp(player.x,Math.min(viewW/zoom/2,WIDTH/2),Math.max(WIDTH-viewW/zoom/2,WIDTH/2));cam.y=clamp(player.y,Math.min(viewH/zoom/2,HEIGHT/2),Math.max(HEIGHT-viewH/zoom/2,HEIGHT/2));
}
resize();addEventListener('resize',resize,{passive:true});
function shadow(x,y,w,h=14,opacity=.24){
 ctx.fillStyle='rgba(75,49,100,'+opacity+')';ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,6.28);ctx.fill();
}
function drawImageBottom(im,x,y,h,dir=1){
 if(!loaded(im))return false;
 const w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();return true;
}
function drawPlaceholder(x,y,h,icon){ctx.save();ctx.fillStyle='#e4c9f3';ctx.strokeStyle='#9e7cb9';ctx.lineWidth=3;roundedRect(ctx,x-27,y-h*.64,54,h*.64,21);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(x,y-h*.72,24,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#76508f';ctx.font='bold 25px system-ui';ctx.textAlign='center';ctx.fillText(icon,x,y-h*.48);ctx.restore()}
function drawAvatar(x,y){
 const a=image('animations/'+IDOLS[idol].asset+'.webp'),idle=image(pathFor(idol)),h=154;
 shadow(x,y+2,28,10,.23);
 if(loaded(a)&&(pose!=='idle'||!loaded(idle))){
  const index={'step-left':0,'step-right':1,blink:2,wave:3}[pose]??0,sw=a.naturalWidth/4,sh=a.naturalHeight/4,w=h*sw/sh;
  ctx.save();ctx.translate(x,y);ctx.scale(player.dir,1);ctx.drawImage(a,0,index*sh,sw,sh,-w/2,-h,w,h);ctx.restore();
 } else if(!drawImageBottom(idle,x,y,h,player.dir))drawPlaceholder(x,y,h,IDOLS[idol].icon);
 ctx.fillStyle='#f9f1ff';ctx.strokeStyle='#ac81d3';ctx.lineWidth=2;roundedRect(ctx,x-42,y-h-26,84,22,11);ctx.fill();ctx.stroke();ctx.fillStyle='#664783';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(IDOLS[idol].name,x,y-h-11);
}
function drawFriend(f){
 const active=f.id==='kayn'&&idol==='akali'&&distance(player,f)<160;
 const beat=activeBeat?.friend===f?activeBeat:null,p=beat?clamp((elapsed-beat.at)/beat.duration,0,1):0;
 let im=active&&loaded(image(blushPath))?image(blushPath):image(f.asset),jump=0,dir=1;
 if(beat){
  const frames=surpriseArt[f.id],idx=f.id==='kayn'?Math.floor(elapsed*7)%2:p<.45?0:1,c=image(frames[idx]);
  if(loaded(c))im=c;
  if(f.id==='kayn')dir=p<.5?1:-1;
  else if(f.id==='ezreal')jump=Math.abs(Math.sin(p*Math.PI*3))*32;
  else if(f.id!=='yone')jump=Math.sin(p*Math.PI)*10;
 }
 shadow(f.x,f.y+2,25,9);if(!drawImageBottom(im,f.x,f.y-jump,154,dir))drawPlaceholder(f.x,f.y-jump,154,'♫');
 if(beat){ctx.save();ctx.globalAlpha=Math.sin(Math.PI*p)*.92;for(let i=0;i<7;i++){const ang=i*Math.PI*2/7+p*1.4,rad=43+16*Math.sin(p*Math.PI);ctx.fillStyle=i%2?'#ffdc8e':'#ffeafa';ctx.font='bold '+(17+i%3*3)+'px system-ui';ctx.textAlign='center';ctx.fillText(f.id==='kayn'?(i%2?'💨':'✦'):f.id==='yone'?(i%2?'♫':'✦'):i%2?'✦':'✨',f.x+Math.cos(ang)*rad,f.y-125-jump+Math.sin(ang)*rad*.73)}ctx.restore()}
 ctx.fillStyle='#fff2e5';ctx.strokeStyle='#cdaecb';ctx.lineWidth=2;roundedRect(ctx,f.x-38,f.y-185,76,22,10);ctx.fill();ctx.stroke();ctx.fillStyle='#634776';ctx.font='bold 13px system-ui';ctx.textAlign='center';
 ctx.fillText(f.name,f.x,f.y-170);
 if(distance(player,f)<180){ctx.fillStyle='#fff7d9';ctx.beginPath();ctx.arc(f.x+42,f.y-150,17,0,6.28);ctx.fill();ctx.fillStyle='#976cb3';ctx.font='bold 18px system-ui';ctx.fillText(active?'😳':'…',f.x+42,f.y-145)}
}
function drawSign(s){
 ctx.fillStyle='#976e9a';ctx.fillRect(s.x-5,s.y-16,10,28);
 ctx.fillStyle='#fff3e0';ctx.strokeStyle='#be98c8';ctx.lineWidth=3;roundedRect(ctx,s.x-86,s.y-47,172,34,10);ctx.fill();ctx.stroke();ctx.fillStyle='#684f78';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(s.label,s.x,s.y-25);
}
function drawQuest(f,i,x,y){
 const j=JOURNEYS[f.id],b=Math.sin(elapsed*4+i)*3;ctx.save();ctx.shadowColor=j.color;ctx.shadowBlur=12;ctx.fillStyle=j.color;ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.fillText(j.icon,x,y-12+b);ctx.restore();
 ctx.strokeStyle='#fff9e6c0';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,15,6,0,0,6.28);ctx.stroke();
}
// Optional illustrated moving vignettes. Their stage and camera are independent
// from the player's real location and world climate. All frames are existing art.
const RAIN_KEY='kda-uar-rain-v1';
const RAIN_STORIES={
 sett:{title:'Un día que no salió bien',speaker:'Sett',opening:'La lluvia sorprende a Ahri en el jardín. Sett se queda a su lado, sin sus bromas de siempre.',question:'Sett: «Hoy intenté animar al grupo y todo salió al revés. A veces siento que debo estar bien por todos. ¿Puedo simplemente estar triste un rato?»',choices:[['Sentarnos y escuchar','Ahri: «Claro. No tienes que hacer reír a nadie ahora». Sett respira y deja que caiga la lluvia.'],['Caminar hasta el refugio','Ahri: «Ven, podemos esperar a que pare bajo las flores». Sett: «Gracias por no pedirme que finja estar bien».']],reward:'🌧️ La calma del jardín',side:-1},
 kayn:{title:'Lo que cuesta decir',speaker:'Kayn',opening:'Akali camina hacia el paseo neón. Kayn hace una seña y se queda más tranquilo al verla.',question:'Kayn: «Hoy me frustré durante el ensayo. Me fui sin decir nada otra vez. No quiero que creas que es por ti. Me cuesta hablar cuando estoy así».',choices:[['Akali: Habla, te escucho','Akali: «No tienes que resolverlo todo solo, pero avísame cuando necesites espacio». Kayn: «Lo intentaré de verdad».'],['Akali: Podemos hablar después','Akali: «Te doy tiempo, pero no desaparezcas sin avisar». Kayn: «De acuerdo. Te diré cuando esté listo».']],reward:'🌧️ Una promesa sincera',side:1},
 ezreal:{title:'No era una carrera',speaker:'Ezreal',opening:'Kai’Sa alcanza a Ezreal cerca del observatorio. Él deja de celebrar y señala el cielo cubierto.',question:'Ezreal: «Preparé una sorpresa para el concierto, pero la lluvia arruinó todo. Pensé que tenía que salir perfecto para hacerte feliz».',choices:[['Kai’Sa: No tiene que ser perfecto','Kai’Sa: «Me gusta pasar tiempo contigo, no ganar una carrera». Ezreal sonríe aliviado: «Entonces… ¡otra aventura!».'],['Kai’Sa: Inventemos otro plan','Kai’Sa: «Podemos guardar la sorpresa para mañana». Ezreal: «¡Y hoy hacemos algo más sencillo!».']],reward:'🌧️ Una estrella entre nubes',side:-1},
 yone:{title:'Fuera del horario',speaker:'Yone',opening:'Evelynn llega a la terraza del ensayo. Yone se detiene para mirar los charcos, con la agenda bajo el brazo.',question:'Yone: «Organicé cada minuto y aun así el ensayo salió mal. A veces me cuesta admitir que estoy cansado».',choices:[['Eve: Hoy puedes descansar','Evelynn: «No tienes que controlar cada segundo. Descansa un momento». Yone: «Anotaré… nada. Una pausa de verdad».'],['Eve: Hagamos el plan juntos','Evelynn: «Mañana lo organizamos entre todos». Yone: «Gracias. Pedir ayuda también cuenta».']],reward:'🌧️ Una pausa sin reloj',side:1}
};
// This is an independent UAR festival vignette, not a replacement for
// earlier relationship choices, rain memories, story quests or the main canon.
const FIREWORKS_KEY='kda-uar-fireworks-v1';
const FIREWORKS_STORIES={
 sett:{title:'Las estrellas que no conté',speaker:'Sett',opening:'Ahri llega al jardín durante el festival. Sett señala un destello dorado sobre el puente y se queda sin palabras por un instante.',question:'Sett: «Ahri, siempre hago bromas, pero hoy quiero decir algo en serio. Te quiero, Ahri. Me haces sentir en casa, incluso cuando no hacemos nada especial. Me gustaría estar contigo de una manera más especial. ¿Tú también quieres?»',choices:[['Ahri: Yo también te quiero','Ahri: «Sett, yo también te quiero. Me hace feliz compartir estos momentos contigo». Sett: «¡En serio! Me alegra tanto oírlo».'],['Ahri: Te quiero como amigo','Ahri: «Para mí eres un gran amigo». Sett: «¡Eso también es especial!». Se quedan disfrutando del festival.']],reward:'🎆 Estrella dorada del jardín',side:-1,palette:['#ffe6a3','#ffbcd7','#f3caff']},
 kayn:{title:'Una confesión sin excusas',speaker:'Kayn',opening:'Akali encuentra a Kayn en el paseo neón. Él intenta fingir que mira los destellos, pero se pone rojo cuando ella se acerca.',question:'Kayn: «A-Akali… esta vez no voy a salir corriendo. Te amo, Akali. Me cuesta decirlo, pero esta vez no quiero esconderme detrás de un chiste. Cuando estoy contigo, puedo ser yo mismo. ¿Tú también sientes eso?»',choices:[['Akali: Yo también te amo','Akali: «Yo también te amo, Kayn. Me gusta que hayas sido sincero». Kayn: «¡Faaaah! ¿En serio? ¡No puedo creer que dije eso sin salir corriendo!»'],['Akali: Quiero ir despacio','Akali: «Me importas, pero prefiero ir despacio». Kayn: «Lo entiendo. Gracias por decírmelo». Los dos miran los fuegos sin presiones.']],reward:'🎆 Chispa neón compartida',side:1,palette:['#f8a7ec','#a6ffc9','#cbb5ff']},
 ezreal:{title:'La estrella que encontré',speaker:'Ezreal',opening:'Kai’Sa llega al observatorio. Ezreal señala una estrella de colores, pero al verla olvida por completo el discurso que ensayó.',question:'Ezreal: «Kai’Saaaa… había preparado una frase espectacular. ¡Se me borró! Solo quería decirte que te quiero mucho, Kai’Sa. Mis aventuras son mejores contigo. ¿Tú también quieres estar conmigo?»',choices:[['Kai’Sa: Yo también te quiero','Kai’Sa: «Yo también te quiero, Ezreal. No necesitabas un discurso para decírmelo». Ezreal: «¡KAI’SAAAA! ¡Me haces muy feliz!»'],['Kai’Sa: Una aventura de amigos','Kai’Sa: «Prefiero que sea una aventura entre amigos». Ezreal: «¡Eso también cuenta como un descubrimiento!». Se ríen bajo las luces.']],reward:'🎆 Cometa azul del festival',side:-1,palette:['#b2edff','#fff2b6','#d9b6ff']},
 yone:{title:'Algo que no estaba previsto',speaker:'Yone',opening:'Evelynn se acerca a la terraza. Yone cierra la agenda mientras las primeras luces dibujan figuras en el cielo.',question:'Yone: «Evelynn, anoté el horario de todo menos de esta conversación. Te quiero, Evelynn. Estar contigo me ha enseñado que no todo debe seguir un horario. Quisiera compartir algo especial contigo, si tú también lo quieres».',choices:[['Eve: Yo también te quiero','Evelynn: «Yo también te quiero, Yone. ¡Y eso no estaba en tus planes!». Yone: «No. Pero es la mejor sorpresa de la noche».'],['Eve: Sigamos siendo amigos','Evelynn: «Me gusta nuestra amistad tal como es». Yone: «Lo respeto. Gracias por hablar con sinceridad». Eve sonríe y se quedan viendo las luces.']],reward:'🎆 Luz sin horario',side:1,palette:['#ffdba6','#dbb9ff','#ffadca']}
};
const FESTIVAL_HUGS={
 sett:{art:'uar/world/sett-ahri-festival-hug.webp',offer:'Sett: «¿Puedo darte un abrazo?». Ahri: «¡Claro! Yo también quiero».',line:'Ahri y Sett se acercan y se abrazan bajo las estrellas doradas. Ahri sonríe: «Gracias por decírmelo». Sett se queda feliz.'},
 kayn:{art:'uar/world/akayn-reconnect-hug.webp',offer:'Akali: «¿Te gustaría un abrazo?». Kayn, rojísimo: «¡S-sí! Por favor».',line:'Akali y Kayn se abrazan suavemente mientras brillan las luces neón. Kayn: «No me voy a escapar esta vez». Akali se ríe de felicidad.'},
 ezreal:{art:'uar/world/ezreal-kaisa-hug.webp',offer:'Ezreal: «¿Un abrazo?». Kai’Sa: «¡Sí, ven aquí!».',line:'Ezreal y Kai’Sa se abrazan con alegría bajo los destellos azules. Ezreal: «¡La mejor aventura de mi vida!». Kai’Sa sonríe.'},
 yone:{art:'uar/world/yone-eve-festival-hug.webp',offer:'Evelynn: «¿Y si nos damos un abrazo?». Yone: «Sí, me gustaría».',line:'Evelynn y Yone se abrazan con una sonrisa tranquila. Por una vez, Yone no mira la hora. Evelynn: «Así está perfecto».'}
};
let fireworksSaved={};try{const raw=JSON.parse(localStorage.getItem(FIREWORKS_KEY)||'{}');for(const id of Object.keys(FIREWORKS_STORIES))if(Array.isArray(raw?.[id]))fireworksSaved[id]=[...new Set(raw[id].filter(n=>n===0||n===1))]}catch{}
let rainSaved={};try{const raw=JSON.parse(localStorage.getItem(RAIN_KEY)||'{}');for(const id of Object.keys(RAIN_STORIES))if(Array.isArray(raw?.[id]))rainSaved[id]=[...new Set(raw[id].filter(n=>n===0||n===1))]}catch{}
let rainScene=null,rainPausedMedia=[];
const rainCanvas=document.createElement('canvas');rainCanvas.id='uar-rain-cinematic';rainCanvas.width=620;rainCanvas.height=465;rainCanvas.hidden=true;rainCanvas.setAttribute('aria-label','Cinemática animada con personajes y lluvia');
rainCanvas.style.cssText='width:100%;height:100%;display:block;object-fit:contain;pointer-events:none';$('encounter-image').parentElement.append(rainCanvas);
const rainCss=document.createElement('style');rainCss.textContent='#uar-rain-cinematic[hidden]{display:none!important}';document.head.append(rainCss);
const rainCtx=rainCanvas.getContext('2d');
const rainReduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function addRainButton(f){
 if(!RAIN_STORIES[f.id]||f.pair!==idol)return;
 const b=document.createElement('button');b.textContent=rainSaved[f.id]?.length?'🌧️ Repetir escena bajo la lluvia':'🌧️ Escena bajo la lluvia';b.dataset.next='rain-scene';b.onclick=()=>startRain(f);$('encounter-choices').append(b);
 const fire=document.createElement('button');fire.textContent=fireworksSaved[f.id]?.length?'🎆 Repetir confesión bajo los fuegos':'🎆 Confesión bajo los fuegos';fire.dataset.next='fireworks-scene';fire.onclick=()=>startRain(f,'fireworks');$('encounter-choices').append(fire)
}
function stopRain(){for(const m of rainPausedMedia)try{m.play().catch(()=>{})}catch{}rainPausedMedia=[];rainScene=null;rainCanvas.hidden=true;$('encounter-image').style.display='';body.dataset.rainPhase='';body.dataset.rainActorPose='';body.dataset.cinematicKind='';body.dataset.festivalHugArt=''}
function rainDialog(title,speaker,line,choices){
 $('encounter-title').textContent=title;$('encounter-speaker').textContent=speaker;$('encounter-line').textContent=line;
 const c=$('encounter-choices');c.replaceChildren();for(const [text,fn,id] of choices){const b=document.createElement('button');b.textContent=text;b.dataset.next=id;b.onclick=fn;c.append(b)}
}
function startRain(f,kind='rain'){
 if(!f||f.pair!==idol)return;extraBlush(false);clearMove();opened=f;dialogNode='rain';$('encounter-dialog').hidden=false;
 const story=(kind==='fireworks'?FIREWORKS_STORIES:RAIN_STORIES)[f.id];if(!rainScene){rainPausedMedia=[...document.querySelectorAll('audio,video')].filter(m=>!m.paused);rainPausedMedia.forEach(m=>m.pause())}rainScene={f,story,kind,at:elapsed,phase:'walk',end:0};rainCanvas.setAttribute('aria-label',kind==='fireworks'?'Cinemática animada con personajes y destellos de colores':'Cinemática animada con personajes y lluvia');rainCanvas.hidden=false;$('encounter-image').style.display='none';
 preloadIdol(f.pair);image(f.asset);if(kind==='fireworks')image(FESTIVAL_HUGS[f.id].art);if(f.id==='kayn')image(blushPath);for(const p of surpriseArt[f.id]||[])image(p);
 rainDialog(story.title,story.speaker,story.opening,[['⏩ Saltar movimiento',rainQuestion,kind==='fireworks'?'fireworks-skip':'rain-skip']]);
 drawRain();
}
function rainQuestion(){
 if(!rainScene||rainScene.phase!=='walk')return;
 rainScene.phase='question';const {story,kind}=rainScene;
 rainDialog(story.title,story.speaker,story.question,story.choices.map((a,i)=>[a[0],()=>finishRain(i),kind+'-choice-'+i]))
}
function finishRain(i){
 if(!rainScene||rainScene.phase!=='question')return;
 if(rainScene.kind==='fireworks'&&i===0){festivalConfession();return}
 recordCinematicOutcome(i);
}
function recordCinematicOutcome(i){
 if(!rainScene)return;const {f,story,kind}=rainScene;const memories=kind==='fireworks'?fireworksSaved:rainSaved;
 rainScene.phase='ending';rainScene.end=elapsed;const list=memories[f.id]||[];if(!list.includes(i))list.push(i);memories[f.id]=list;try{localStorage.setItem(kind==='fireworks'?FIREWORKS_KEY:RAIN_KEY,JSON.stringify(memories))}catch{}
 rainDialog(kind==='fireworks'?'Un recuerdo entre luces':'Un recuerdo bajo la lluvia',story.speaker,story.choices[i][1]+' '+story.reward+' · Recuerdo '+list.length+'/2.',[['Volver al mundo',closeEncounter,kind+'-close'],['🔁 Repetir escena',()=>startRain(f,kind),kind+'-replay']])
}
function festivalConfession(){
 if(!rainScene||rainScene.kind!=='fireworks')return;const {f,story}=rainScene,h=FESTIVAL_HUGS[f.id];rainScene.phase='confession';rainScene.end=elapsed;
 rainDialog('Una confesión de verdad',IDOLS[f.pair].name+' y '+f.name,story.choices[0][1]+' '+h.offer,[['🤗 Los dos quieren abrazarse',festivalHug,'fireworks-hug'],['Guardar sin abrazo',()=>recordCinematicOutcome(0),'fireworks-no-hug']]);
}
function festivalHug(){
 if(!rainScene||rainScene.phase!=='confession')return;rainScene.phase='embrace-walk';rainScene.hugAt=elapsed;
 rainDialog('Se acercan bajo los destellos',IDOLS[rainScene.f.pair].name+' y '+rainScene.f.name,'Los dos dan un pequeño paso para abrazarse.',[['⏩ Ver abrazo',festivalReveal,'fireworks-hug-skip']]);
}
function festivalReveal(){
 if(!rainScene||rainScene.phase!=='embrace-walk')return;
 const {f,story}=rainScene,h=FESTIVAL_HUGS[f.id];rainScene.phase='embrace';rainScene.hugAt=elapsed;
 const list=fireworksSaved[f.id]||[];if(!list.includes(0))list.push(0);fireworksSaved[f.id]=list;try{localStorage.setItem(FIREWORKS_KEY,JSON.stringify(fireworksSaved))}catch{}
 rainDialog('Un abrazo bajo los fuegos',IDOLS[f.pair].name+' y '+f.name,h.line+' '+story.reward+' · Recuerdo '+list.length+'/2.',[['Volver al mundo',closeEncounter,'fireworks-close'],['🔁 Repetir escena',()=>startRain(f,'fireworks'),'fireworks-replay']]);
}
function drawRain(){
 if(!rainScene)return;const {f,story,kind}=rainScene,c=rainCtx,W=rainCanvas.width,H=rainCanvas.height;
 const clock=rainReduced()?4:Math.max(0,elapsed-rainScene.at),progress=clamp(clock/3.5,0,1),ease=progress*progress*(3-2*progress);
 // Start with a wide shot, then pan toward the two characters and gently close in.
 const approach=rainScene.phase==='embrace-walk'?clamp(rainReduced()?1:(elapsed-rainScene.hugAt)/1.45,0,1):rainScene.phase==='embrace'?1:0,approachEase=approach*approach*(3-2*approach);
 const side=story.side,ax=f.homeX+side*(205-128*ease-48*approachEase),ay=f.homeY+55-24*ease-10*approachEase,fx=f.homeX-side*(12-8*approachEase),fy=f.homeY+17;
 const cameraX=f.homeX+side*(75-67*ease),cameraY=f.homeY-49-38*ease,z=1.3+1.05*ease;
 c.clearRect(0,0,W,H);c.fillStyle='#b8c9d1';c.fillRect(0,0,W,H);c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-cameraX,-cameraY);
 c.drawImage(terrain,0,0);
 if(kind==='fireworks'){c.fillStyle='#48367542';c.fillRect(0,0,WIDTH,HEIGHT)}
 const shadowAt=(x,y,w)=>{c.fillStyle='#665b842e';c.beginPath();c.ellipse(x,y+2,w,9,0,0,Math.PI*2);c.fill()};
 const sprite=(im,x,y,h,dir=1)=>{if(!loaded(im))return false;const w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(x,y);c.scale(dir,1);c.drawImage(im,-w/2,-h,w,h);c.restore();return true};
 // Small independently animated mouth shapes in the original art's own face
 // coordinates. No sound, voice, body distortion or full-image swaps for speech.
 // Measured against the unscaled idle WebP source frames (not approximate
 // proportions): mouth center X/Y, half-width, open half-height, rotation.
 const mouthSites={sett:[179,51,5.8,3.7,.18],kayn:[191,80,6.2,4.1,.02],ezreal:[118,62,7.4,4.2,.34],yone:[163,70,5.5,3.6,-.09],ahri:[265,76,5.1,3.7,.02],akali:[158,91,5.3,3.6,-.05],kaisa:[147,72,4.8,3.4,.04],evelynn:[158,70,5.4,3.5,-.1]};
 const speaking=rainScene.phase==='question'?f.id:['ending','confession'].includes(rainScene.phase)?((clock-(rainScene.end-rainScene.at))%4<2.4?f.pair:f.id):null;
 const mouthFrame=rainReduced()?0:[0,1,2,1,0,2][Math.floor(clock*8)%6];
 const mouth=(im,x,y,h,dir,id)=>{if(speaking!==id||!loaded(im)||!mouthFrame)return;const m=mouthSites[id];if(!m)return;const k=h/im.naturalHeight,mx=x+dir*(m[0]-im.naturalWidth/2)*k,my=y-h+m[1]*k;
 c.save();c.translate(mx,my);c.rotate(dir*m[4]);c.fillStyle='#743d46';c.beginPath();c.ellipse(0,0,m[2]*k,m[3]*k*(mouthFrame===2?1:.5),0,0,Math.PI*2);c.fill();if(mouthFrame===2){c.fillStyle='#dfabb0';c.beginPath();c.ellipse(0,m[3]*k*.45,m[2]*k*.45,m[3]*k*.22,0,0,Math.PI*2);c.fill()}c.restore()};
 const fallback=(x,y,name)=>{c.fillStyle='#f0def5';c.beginPath();c.ellipse(x,y-68,29,50,0,0,Math.PI*2);c.fill();c.fillStyle='#71578f';c.font='bold 18px system-ui';c.textAlign='center';c.fillText(name,x,y-62)};
 const items=[];for(const s of scenery){if(Math.abs(s.x-cameraX)>390||Math.abs(s.y-cameraY)>350)continue;items.push({y:s.y,draw:()=>sprite(image('scenery/'+s.asset+'.webp'),s.x,s.y,s.h)})}
 // The walking idol uses alternating real pose cels, not warped still artwork.
 const phase=(progress<.99||rainScene.phase==='embrace-walk')?(Math.floor(clock*7)%2?'step-right':'step-left'):speaking!==f.pair&&rainScene.phase==='ending'&&clock-(rainScene.end-rainScene.at)<1.3?'wave':speaking!==f.pair&&Math.floor(clock*3)%13===0?'blink':'idle';
 items.push({y:ay,draw:()=>{shadowAt(ax,ay,26);const idle=image(pathFor(f.pair)),a=image('animations/'+IDOLS[f.pair].asset+'.webp');if(phase!=='idle'&&loaded(a)){const i={'step-left':0,'step-right':1,blink:2,wave:3}[phase],sw=a.naturalWidth/4,sh=a.naturalHeight/4,h=154,w=h*sw/sh;c.save();c.translate(ax,ay);c.scale(-side,1);c.drawImage(a,0,i*sh,sw,sh,-w/2,-h,w,h);c.restore()}else if(!sprite(idle,ax,ay,154,-side))fallback(ax,ay,IDOLS[f.pair].name);else mouth(idle,ax,ay,154,-side,f.pair)}});
 items.push({y:fy,draw:()=>{shadowAt(fx,fy,25);let im=image(f.id==='kayn'?blushPath:f.asset);if(rainScene.phase==='ending'&&rainScene.end&&elapsed-rainScene.end<1.2&&f.id!=='kayn'&&speaking!==f.id){const gesture=image(surpriseArt[f.id][1]);if(loaded(gesture))im=gesture}if(!sprite(im,fx,fy,154,side))fallback(fx,fy,f.name);else mouth(im,fx,fy,154,side,f.id)}});
 items.sort((a,b)=>a.y-b.y).forEach(s=>s.draw());c.restore();
 // After the approaching walk, the actual two-person embrace artwork is
 // revealed. It is a gently moving cinematic shot with animated lights, not
 // an overlap of unrelated standing sprites. The standing art never warps.
 if(rainScene.phase==='embrace'&&kind==='fireworks'){
  const im=image(FESTIVAL_HUGS[f.id].art);
  if(loaded(im)){const p=rainReduced()?0:clamp((elapsed-rainScene.hugAt)/3,0,1),k=Math.max(W/im.naturalWidth,H/im.naturalHeight)*(1+.045*p),w=im.naturalWidth*k,h=im.naturalHeight*k;
   c.fillStyle='#39305e';c.fillRect(0,0,W,H);c.drawImage(im,(W-w)/2,(H-h)/2,w,h);body.dataset.festivalHugArt='true'
  }else{body.dataset.festivalHugArt='false';c.fillStyle='#fff6eacc';c.fillRect(10,H-37,W-20,27);c.fillStyle='#574265';c.font='bold 15px system-ui';c.textAlign='center';c.fillText('Cargando ilustración del abrazo…',W/2,H-18)}
 }else body.dataset.festivalHugArt='';

 // Each event is cosmetic and confined to this cinematic. No audio or
 // real-world pyrotechnics: just an illustrated festival's soft light shapes.
 if(kind==='fireworks'){
  const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#3521639c');sky.addColorStop(.4,'#5c4b9c20');sky.addColorStop(1,'#a675bc13');c.fillStyle=sky;c.fillRect(0,0,W,H);
  const fclock=rainReduced()?1.8:clock,palette=story.palette;
  for(let n=0;n<4;n++){const cycle=(fclock*.38+n*.23)%1.0,alpha=.32+Math.sin(Math.PI*cycle)*.65,cx=[87,235,450,552][n],cy=[70,42,80,48][n],r=22+cycle*(58+n*5);
   c.save();c.globalAlpha=alpha;c.strokeStyle=palette[n%palette.length];c.lineWidth=2.5;c.shadowColor=palette[n%palette.length];c.shadowBlur=11;c.beginPath();
   for(let i=0;i<13;i++){const theta=i*Math.PI*2/13+n*.42;const rr=r*(.85+(i%4)*.055);c.moveTo(cx+Math.cos(theta)*rr*.65,cy+Math.sin(theta)*rr*.65);c.lineTo(cx+Math.cos(theta)*rr,cy+Math.sin(theta)*rr)}
   c.stroke();c.fillStyle=palette[(n+1)%palette.length];for(let i=0;i<13;i++){const theta=i*Math.PI*2/13+n*.42;const rr=r*(.85+(i%4)*.055);c.beginPath();c.arc(cx+Math.cos(theta)*rr,cy+Math.sin(theta)*rr,2.0,0,Math.PI*2);c.fill()}c.restore()
  }
  for(let i=0;i<25;i++){const twinkle=.42+.32*Math.sin(fclock*1.8+i*1.5);c.save();c.globalAlpha=twinkle;c.fillStyle=palette[i%3];const x=(i*83+35)%W,y=16+(i*47)%150;c.beginPath();c.arc(x,y,1+i%3*.45,0,Math.PI*2);c.fill();c.restore()}
 }else{
 c.fillStyle='#507bb014';c.fillRect(0,0,W,H);
 const rclock=rainReduced()?1:clock;
 c.strokeStyle='#e5f7ffb5';c.lineWidth=1.45;c.beginPath();for(let i=0;i<75;i++){const x=(i*123.47+rclock*67)%W,y=(i*83.19+rclock*(170+i%8*13))%H;c.moveTo(x,y);c.lineTo(x-8,y+20+i%4*2)}c.stroke();
 for(let i=0;i<9;i++){const a=(rclock*.8+i*.17)%1;c.strokeStyle='rgba(224,248,255,'+(.58*(1-a))+')';c.beginPath();c.ellipse((i*137+65)%W,270+(i*47)%170,4+a*20,2+a*6,0,0,Math.PI*2);c.stroke()}
 }
 c.fillStyle='#fff8f2d9';c.font='bold 17px system-ui';c.textAlign='left';c.fillText(kind==='fireworks'?'🎆 CINEMÁTICA · FESTIVAL':'🌧️ CINEMÁTICA',14,24);
 body.dataset.cinematicKind=kind;
 body.dataset.rainPhase=rainScene.phase;body.dataset.rainActorX=ax.toFixed(2);body.dataset.rainActorPose=phase;body.dataset.rainCameraX=cameraX.toFixed(2);body.dataset.rainClock=clock.toFixed(2);body.dataset.rainSpeaker=speaking||'';body.dataset.rainMouth=String(mouthFrame);
 if(rainScene.phase==='walk'&&progress>=1)rainQuestion();else if(rainScene.phase==='embrace-walk'&&approach>=1)festivalReveal();
}
function screenNear(x,y,extra=260){return Math.abs(x-cam.x)<viewW/zoom/2+extra&&Math.abs(y-cam.y)<viewH/zoom/2+extra}
function draw(){
 spatialMarkers.length=0;ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,viewW,viewH);
 ctx.fillStyle='#c4d2cd';ctx.fillRect(0,0,viewW,viewH);
 ctx.save();ctx.translate(viewW/2,viewH/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
 ctx.drawImage(terrain,0,0);drawLakeMotion();
 const current=IDOLS[idol].friend;
 const f=FRIENDS.find(f=>f.id===current),q=saved.journeys[current];
 if(q.active&&!q.done)JOURNEYS[current].points.forEach(([x,y],i)=>{if(!q.found.includes(i)){mark3D('journey-'+i,x,y,JOURNEYS[current].icon,'Pista');if(screenNear(x,y))drawQuest(f,i,x,y)}});
 if(idol==='akali'&&reconnect.stage>=0&&reconnect.stage<3){const p=RECONNECT_POINTS[reconnect.stage];mark3D('reconnect',p.x,p.y,p.label,'Recuerdo');if(screenNear(p.x,p.y)){ctx.save();ctx.fillStyle='#fff4dc';ctx.shadowColor='#ff91c8';ctx.shadowBlur=16;ctx.beginPath();ctx.arc(p.x,p.y-21+Math.sin(elapsed*3)*3,23,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#9964a6';ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.fillText(p.label,p.x,p.y-12+Math.sin(elapsed*3)*3);ctx.restore()}}
 const renderables=[];
 for(const s of scenery)if(screenNear(s.x,s.y,400))renderables.push({y:s.y,draw:()=>{if(loaded(image('scenery/'+s.asset+'.webp'))){shadow(s.x,s.y+3,s.h*.43,s.h*.085,.16);drawImageBottom(image('scenery/'+s.asset+'.webp'),s.x,s.y,s.h)}}});
 for(const s of signs)if(screenNear(s.x,s.y))renderables.push({y:s.y,draw:()=>drawSign(s)});
 for(const f of FRIENDS)if(screenNear(f.x,f.y))renderables.push({y:f.y,draw:()=>drawFriend(f)});
 renderables.push({y:player.y,draw:()=>drawAvatar(player.x,player.y)});
 renderables.sort((a,b)=>a.y-b.y).forEach(x=>x.draw());
 ctx.restore();
}
function checkQuest(){
 const friendId=IDOLS[idol].friend,q=saved.journeys[friendId],j=JOURNEYS[friendId];
 if(!q.active||modalOpen())return;
 j.points.forEach(([x,y],i)=>{if(!q.found.includes(i)&&distance(player,{x,y})<42){q.found.push(i);if(q.found.length===3)lastApproach='';save();toast((q.found.length===3?'¡Ya están los tres! Vuelve con '+FRIENDS.find(f=>f.id===friendId).name:'¡Encontraste '+q.found.length+'/3!'));updateHUD()}});
}
function canMove(){return !modalOpen()&&worldReady}
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now;elapsed+=dt;frameCount++;
 // World terrain and controls are ready independently of image downloads.
 if(!worldReady){worldReady=true;body.dataset.worldReady='true'}
 let dx=0,dy=0;
 if(canMove()){
  dx=(keys.has('right')?1:0)-(keys.has('left')?1:0);dy=(keys.has('down')?1:0)-(keys.has('up')?1:0);
  if(dx||dy){const v=reliefDirection(dx,dy);dx=v.dx;dy=v.dy}
  if(!dx&&!dy&&target){dx=target.x-player.x;dy=target.y-player.y;if(Math.hypot(dx,dy)<8){target=null;dx=dy=0}}
 }
 const speed=waterAt(player.x,player.y)?165:245,mag=Math.hypot(dx,dy);let moved=0;
 if(mag>0){
  const step=Math.min(speed*dt,target?mag:speed*dt),oldX=player.x,oldY=player.y;
  player.x=clamp(player.x+dx/mag*step,65,WIDTH-65);player.y=clamp(player.y+dy/mag*step,65,HEIGHT-65);moved=Math.hypot(player.x-oldX,player.y-oldY);
  if(Math.abs(dx)>.15*Math.abs(dy))player.dir=dx>0?1:-1;walkPhase=(walkPhase+moved/94)%1;
 }
 pose=moved>.1?['step-left','idle','step-right','idle'][Math.floor(walkPhase*4)]:waveUntil>elapsed?'wave':elapsed>blinkAt&&elapsed<blinkAt+.16?'blink':'idle';
 if(elapsed>blinkAt+.16)blinkAt=elapsed+3.1;
 const maxX=Math.max(WIDTH-viewW/zoom/2,WIDTH/2),minX=Math.min(viewW/zoom/2,WIDTH/2),maxY=Math.max(HEIGHT-viewH/zoom/2,HEIGHT/2),minY=Math.min(viewH/zoom/2,HEIGHT/2);
 const follow=1-Math.pow(.008,dt);cam.x+=(clamp(player.x,minX,maxX)-cam.x)*follow;cam.y+=(clamp(player.y,minY,maxY)-cam.y)*follow;
 near=FRIENDS.reduce((best,f)=>distance(player,f)<150&&(!best||distance(player,f)<distance(player,best))?f:best,null);
 updateSurprise();
 const approach=near&&distance(player,near)<108?near.id+':'+idol:'';
 if(!approach)lastApproach='';
 // Open after a directional touch has been released, not underneath the
 // player's still-pressed finger (which could accidentally dismiss the dialog).
 if(approach&&approach!==lastApproach&&near.pair===idol&&!modalOpen()&&!activeBeat&&worldReady&&keys.size===0&&!target&&moved<.1){
  lastApproach=approach;const journey=saved.journeys[near.id];if(!journey.active||journey.found.length===3)openEncounter(near)
 }
 checkQuest();collectReconnect();
 if(elapsed>lastSave+7){lastSave=elapsed;save()}
 if(elapsed>toastUntil)$('world-toast').hidden=true;
 if(frameCount%4===0){updateHUD();body.dataset.uarIdol=idol;body.dataset.uarArea=areaAt(player.x,player.y);body.dataset.uarX=player.x.toFixed(1);body.dataset.uarY=player.y.toFixed(1);body.dataset.uarPose=pose;body.dataset.uarNear=near?.id||'';body.dataset.uarEncounter=opened?.id||'';body.dataset.uarDialog=dialogNode;body.dataset.uarQuestFound=String(saved.journeys[IDOLS[idol].friend].found.length);body.dataset.uarMoments=String(Object.keys(saved.moments).length);body.dataset.uarBeat=activeBeat?.friend.id||'';body.dataset.uarBeatX=activeBeat?activeBeat.friend.x.toFixed(1):''}
 draw();if(rainScene)drawRain();
}
updateHUD();requestAnimationFrame(loop);
// Optional UAR Mundo adventures; concatenate inside existing world module.
// No connection to a real person, no external requests, and no changes to old saves.
(function installDuoAdventures(){
'use strict';
const KEY='kda-uar-duo-adventures-v1';
const ADVENTURES={
 sett:{title:'Las linternas de la amistad',reward:'🏮 Farol de las nueve estrellas',icon:'🏮',color:'#ffd993',intro:'Sett: «El viento se llevó las piezas del farol del jardín. ¡Vamos los dos! Tú descubres los caminos y yo llevo las piezas». Ahri: «Pero sin contar mis colas».',stops:[
  {x:270,y:770,icon:'🎀',title:'La cinta entre las flores',clue:'Al oeste del jardín de las flores, junto al prado.',ask:'Sett intenta alcanzar una cinta sin pisar las flores. ¿Cómo ayudan juntos?',opts:['Ahri señala las flores y Sett alcanza la cinta.','Correr por encima de las flores.','Tirar de la cinta sin mirar.'],answer:0,success:'Ahri muestra el hueco entre las flores. Sett recupera la cinta sin pisarlas: «¡Equipo zorrito!»',hint:'Cuidar las flores y avisar dónde pisar.'},
  {x:1110,y:235,icon:'⭐',title:'La estrella del mirador',clue:'Al norte del observatorio, más allá del santuario.',ask:'La estrella responde a dos saludos: primero una luz, luego un aplauso. ¿Qué hacen?',opts:['Los dos aplauden primero.','Ahri enciende la luz y Sett aplaude después.','Se van sin probar.'],answer:1,success:'La estrella se enciende. Sett: «¡La fuerza de las nueve colas y un aplauso!»',hint:'Recuerda el orden: luz y después aplauso.'},
  {x:710,y:1320,icon:'🏮',title:'El farol de la plaza',clue:'Al suroeste de la plaza, detrás de la cafetería.',ask:'Hay una cinta, una estrella y un farol. ¿Cómo montan el recuerdo?',opts:['Guardar todo por separado.','Dejar que el viento lo lleve otra vez.','Ahri ata la cinta mientras Sett sostiene el farol.'],answer:2,success:'El farol ilumina a los dos. Ahri: «Así brilla mucho más».',hint:'Una persona sostiene y la otra ata.'}
 ],end:'Sett coloca el farol recuperado junto al camino. «Gracias, Ahri. ¡El jardín nunca había brillado tanto!» Ahri sonríe: «Fue trabajo de los dos». '},
 kayn:{title:'El ritmo perdido',reward:'🎛️ Mezcla de dos ritmos',icon:'🎵',color:'#bbffe5',intro:'Kayn: «¡Mi demo de ensayo desapareció! Bueno, no desapareció… la dejé en tres sitios». Akali: «Vamos. Pero esta vez no salgas corriendo».' ,stops:[
  {x:1865,y:750,icon:'🎤',title:'Una pista en el paseo neón',clue:'Al extremo este del paseo neón.',ask:'El micrófono tiene dos señales: rojo = espera, verde = graba. Kayn se apresura. ¿Qué hacen?',opts:['Grabar cuando está rojo.','Akali avisa cuando cambia a verde y Kayn graba.','Apagarlo sin escuchar.'],answer:1,success:'Akali da la señal y Kayn graba a tiempo: «¡FAAAAH! ¡Lo hicimos!»',hint:'El verde es la señal para grabar.'},
  {x:460,y:390,icon:'♫',title:'El segundo compás',clue:'En los prados al noroeste del mundo, arriba del jardín.',ask:'Akali encuentra una secuencia de cuatro símbolos: 🎵 ⭐ 🎵 ❓. ¿Qué falta para repetir el patrón?',opts:['💎','🌸','⭐'],answer:2,success:'Kayn marca el último compás: «¡Ahora sí suena perfecto!»',hint:'El patrón alterna nota y estrella.'},
  {x:1135,y:1300,icon:'🎛️',title:'La mezcla del final',clue:'Al sur de la plaza, hacia el camino de la terraza.',ask:'Akali propone una versión distinta y Kayn tiene otra. ¿Cómo prueban las dos ideas?',opts:['Escuchan ambas y crean una mezcla de las dos.','Kayn borra la idea de Akali.','Akali decide sin escuchar.'],answer:0,success:'¡El ritmo final combina ambas ideas! Kayn sonríe: «Tu parte es genial». Akali: «Y la tuya también».',hint:'Un buen dúo escucha las dos ideas.'}
 ],end:'Akali y Kayn guardan su pista original de fantasía. Kayn: «Mejor con tu ritmo». Akali: «Pues no pierdas esta copia». Los dos se ríen. '},
 ezreal:{title:'El telescopio del cometa',reward:'☄️ Brújula de los cometas',icon:'☄️',color:'#b5e9ff',intro:'Ezreal: «¡He encontrado un mapa celestial! Aunque… está al revés». Kai’Sa: «Voltéalo. Vamos a buscar las tres señales juntos».',stops:[
  {x:850,y:160,icon:'🧭',title:'La primera brújula',clue:'Al noroeste del observatorio, junto al límite del prado.',ask:'El mapa indica norte, luego este. ¿Qué camino deben buscar?',opts:['Abajo y luego izquierda.','Solo hacia el sur.','Arriba y luego derecha.'],answer:2,success:'Kai’Sa gira el mapa. Ezreal: «¡Ahora todo tiene sentido!»',hint:'Norte es arriba; este es derecha.'},
  {x:1800,y:455,icon:'🔭',title:'La lente brillante',clue:'Al noreste del paseo neón, más allá de los árboles.',ask:'Hay tres lentes, pero solo sirve la que tiene forma de círculo. ¿Cuál eligen?',opts:['🟠 La redonda','🔺 La triangular','🔶 La romboidal'],answer:0,success:'Kai’Sa coloca la lente mientras Ezreal sostiene el telescopio. Un destello azul aparece.',hint:'Busca la forma sin esquinas.'},
  {x:350,y:1160,icon:'☄️',title:'La señal del cometa',clue:'Al suroeste del jardín, en el campo abierto.',ask:'Kai’Sa ve el rastro del cometa mientras Ezreal mira el telescopio. ¿Cómo lo encuentran los dos?',opts:['Ezreal sigue mirando sin escuchar.','Kai’Sa guía a Ezreal hacia el rastro y enfocan juntos.','Se apartan en sentidos opuestos.'],answer:1,success:'Los dos enfocan el rastro: ¡es una lluvia de estrellas de colores!',hint:'Compartir lo que encontró cada uno ayuda a enfocar.'}
 ],end:'Ezreal: «¡La mejor expedición del universo!». Kai’Sa le enseña la brújula que armaron juntos. «¿La próxima vez lees el mapa antes de salir?» '},
 yone:{title:'El gran ensayo sorpresa',reward:'🎭 Programa de un dúo estelar',icon:'🎭',color:'#ffe3b9',intro:'Yone tiene el horario perfecto, pero una ráfaga desordenó el programa. Eve: «Tranquilo, señor agenda. ¡Hagamos un espectáculo improvisado juntos!»',stops:[
  {x:1280,y:180,icon:'📜',title:'El programa desordenado',clue:'Al noreste del observatorio, más arriba del santuario.',ask:'El programa empieza con un saludo, luego música y al final agradecimientos. ¿Cuál es el orden?',opts:['Agradecimientos → saludo → música.','Saludo → música → agradecimientos.','Música → agradecimientos → saludo.'],answer:1,success:'Yone ordena las tarjetas. Eve: «¡Y faltan los aplausos dramáticos!»',hint:'Inicio, actuación y despedida.'},
  {x:265,y:1045,icon:'🎨',title:'El telón de colores',clue:'Al oeste de la plaza, abajo del jardín.',ask:'Yone prefiere un telón azul; Eve uno violeta. Hay espacio para dos colores. ¿Qué acuerdan?',opts:['Solo el de Yone.','Ninguno, mejor no hacer el ensayo.','Combinan las dos ideas en el diseño.'],answer:2,success:'El telón queda azul y violeta. Yone: «17:09: diseño aprobado». Eve: «¡Por fin!»',hint:'Si caben los dos colores, no hace falta descartar uno.'},
  {x:1770,y:1320,icon:'🎭',title:'El ensayo compartido',clue:'Al extremo sureste de la terraza del ensayo.',ask:'Eve necesita tiempo para practicar y Yone quiere empezar puntual. ¿Cómo se organizan?',opts:['Reservan una pausa breve y ensayan juntos después.','Yone empieza sin Eve.','Eve cambia todo sin avisar.'],answer:0,success:'La pausa funciona. Yone: «¡El mejor retraso planificado!» Eve: «Así me gusta».',hint:'Una pausa acordada permite que ambos participen.'}
 ],end:'Evelynn hace una última reverencia y Yone sonríe. «¡Programa completo!» En el recuerdo guardado aparecen las dos firmas del equipo. '}
};
function read(){
 let raw={};try{raw=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 const all={};for(const id of Object.keys(ADVENTURES)){
  const r=raw[id]||{},stage=Number.isInteger(r.stage)?clamp(r.stage,-1,2):-1;
  all[id]={stage,running:stage>=0&&r.running===true,completed:r.completed===true,wins:Number.isInteger(r.wins)?clamp(r.wins,0,999):0};
 }return all;
}
const state=read();
function write(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
const getFriend=()=>FRIENDS.find(f=>f.pair===idol);
const active=()=>{const f=getFriend();return f&&state[f.id].running&&state[f.id].stage>=0?f:null};
let followed=null,lastFollow=elapsed,showHint=false,followSide=1,followMoving=false,followDir=1,prompted='';
function resetFollow(){
 if(followed){if(activeBeat?.friend===followed)cancelSurprise();followed.x=followed.homeX;followed.y=followed.homeY}
 followed=null;followMoving=false;prompted='';lastFollow=elapsed;
}
function beginFollow(f){
 if(followed&&followed!==f)resetFollow();
 followed=f;lastFollow=elapsed;followSide=player.x<=f.x?1:-1;followDir=player.dir;
 // A resumed adventure begins with the companion visible beside the current idol.
 if(distance(player,f)>180){f.x=clamp(player.x+followSide*100,80,WIDTH-80);f.y=clamp(player.y+12,80,HEIGHT-80)}
 lastApproach=f.id+':'+idol;
}
function button(text,fn,id){const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.next=id;b.onclick=fn;return b}
function scene(f,title,line,choices,speaker=f.name){
 stopRain();extraBlush(false);clearMove();opened=f;dialogNode='duo-adventure';$('encounter-dialog').hidden=false;
 $('encounter-title').textContent=title;$('encounter-speaker').textContent=speaker;$('encounter-line').textContent=line;
 const im=$('encounter-image');im.src=f.image;im.alt=title;im.classList.remove('sprite-mode');
 const box=$('encounter-choices');box.replaceChildren();for(const [text,fn,id] of choices)box.append(button(text,fn,id));
}
function start(f){
 if(f.pair!==idol)return;const v=state[f.id];v.stage=0;v.running=true;showHint=false;prompted='';write();beginFollow(f);
 const a=ADVENTURES[f.id];scene(f,a.title,a.intro+' Primera pista: '+a.stops[0].clue,[['🤝 ¡Vamos juntos!',closeEncounter,'duo-walk'],['Más tarde',()=>pause(f),'duo-pause']]);
}
function pause(f){
 state[f.id].running=false;write();if(followed===f)resetFollow();showHint=false;closeEncounter();toast('Aventura guardada. Puedes continuar cuando quieras.');
}
function resume(f){
 state[f.id].running=true;showHint=false;prompted='';write();beginFollow(f);closeEncounter();toast('🤝 '+f.name+' te acompaña de nuevo');
}
function menu(f){
 if(f.pair!==idol)return;const a=ADVENTURES[f.id],v=state[f.id];
 if(v.stage>=0){
  const p=a.stops[v.stage];
  scene(f,a.title+' · '+v.stage+'/3',(v.running?'¡Seguimos juntos! ':'Tu aventura está guardada. ')+p.clue,
   [...(v.running?[['Seguir explorando',closeEncounter,'duo-walk'],['🔎 Mostrar pista',()=>{showHint=true;closeEncounter()},'duo-menu-hint'],['Pausar aventura',()=>pause(f),'duo-pause']]:[['🤝 Continuar aventura',()=>resume(f),'duo-resume'],['Más tarde',closeEncounter,'duo-later']])]);
 }else scene(f,a.title,(v.completed?'Recuerdo guardado: '+a.reward+' · '+v.wins+' veces. ¿Otra expedición? ':a.intro+' ¿Quieren comenzar esta aventura en equipo? '),
  [[v.completed?'🔁 Repetir aventura':'🤝 Comenzar aventura',()=>start(f),'duo-start'],['Ahora no',closeEncounter,'duo-later']]);
}
function challenge(f,stage,note=''){
 const v=state[f.id];if(!v.running||v.stage!==stage)return;
 const p=ADVENTURES[f.id].stops[stage];
 scene(f,p.title,(note?note+' ':'')+p.ask,
  [...p.opts.map((label,i)=>[label,()=>{if(v.running&&v.stage===stage){if(i===p.answer)solve(f,stage);else challenge(f,stage,'¡Casi! Intentemos otra vez.')}},'duo-answer-'+i]),
   ['🔎 Una pista',()=>challenge(f,stage,p.hint),'duo-challenge-hint'],['Volver al camino',closeEncounter,'duo-later']]);
}
function solve(f,stage){
 const v=state[f.id],a=ADVENTURES[f.id],p=a.stops[stage];if(v.stage!==stage||!v.running)return;
 if(stage===2){
  v.stage=-1;v.running=false;v.completed=true;v.wins=Math.min(v.wins+1,999);write();resetFollow();showHint=false;
  scene(f,'¡Aventura en pareja completada!',p.success+' '+a.end+' Recuerdo: '+a.reward,
   [['🎁 Guardar recuerdo y volver',closeEncounter,'duo-finish'],['🔁 Repetir aventura',()=>start(f),'duo-replay']],'Recuerdo del equipo');
 }else{
  v.stage++;write();prompted='';const next=a.stops[v.stage];
  scene(f,'¡Objetivo '+(stage+1)+'/3!',p.success+' Siguiente parada: '+next.clue,[['🤝 Seguir caminando',closeEncounter,'duo-next'],['Pausar por ahora',()=>pause(f),'duo-pause']],'Trabajo en equipo');
 }
}
const panel=document.createElement('div');panel.id='duo-adventure-hud';panel.hidden=true;panel.style.cssText='border-top:1px solid #d4bce3;padding-top:6px;margin-top:6px;line-height:1.3';
const status=document.createElement('div'),hint=document.createElement('div');status.id='duo-adventure-summary';hint.id='duo-adventure-hint';hint.style.cssText='font-size:11px;color:#654583;font-weight:750;margin-top:4px';
const btnStyle='width:100%;margin-top:5px;padding:6px 8px;min-height:36px;font-size:11px;pointer-events:auto;box-shadow:none;border-radius:10px';
const clueBtn=button('🔎 Pista de aventura',()=>{if(!modalOpen()){showHint=!showHint;updateDuoHUD()}},'duo-hud-hint');clueBtn.id='duo-adventure-hint-button';clueBtn.style.cssText=btnStyle;
const menuBtn=button('🤝 Mi compañero',()=>{if(!modalOpen()){const f=getFriend();if(f)menu(f)}},'duo-hud-menu');menuBtn.id='duo-adventure-menu-button';menuBtn.style.cssText=btnStyle;
panel.append(status,clueBtn,hint,menuBtn);$('quest-hud').append(panel);
function updateDuoHUD(){
 const f=getFriend(),v=f&&state[f.id],a=f&&ADVENTURES[f.id];
 panel.hidden=!v||v.stage<0;
 body.dataset.duoAdventure=f?.id||'';body.dataset.duoStage=String(v?.stage??-1);body.dataset.duoActive=String(Boolean(v?.running));
 body.dataset.duoCompanionX=followed?followed.x.toFixed(1):'';body.dataset.duoCompanionY=followed?followed.y.toFixed(1):'';
 if(panel.hidden)return;
 $('quest-hud').hidden=false;
 status.textContent='🤝 '+f.name+' · '+v.stage+'/3 '+(v.running?'':'(pausada)');
 menuBtn.textContent=v.running?'🤝 Mi compañero':'▶ Continuar aventura';
 clueBtn.hidden=!v.running;clueBtn.setAttribute('aria-pressed',String(showHint&&v.running));clueBtn.textContent=showHint?'🙈 Ocultar pista':'🔎 Pista de aventura';
 hint.hidden=!showHint||!v.running;
 if(!hint.hidden){const p=a.stops[v.stage];hint.textContent=p.clue+' · '+directionHint(p.x,p.y)}
}
const originalHUD=updateQuestHUD;
updateQuestHUD=function(friendId){originalHUD(friendId);updateDuoHUD()};
const prevButton=addRainButton;
addRainButton=function(f){prevButton(f);if(f.pair===idol&&ADVENTURES[f.id]){
 const v=state[f.id],b=button(v.stage>=0?'🤝 Continuar aventura en pareja':v.completed?'🤝 Repetir aventura en pareja':'🤝 Aventura en pareja',()=>menu(f),'duo-adventure');
 $('encounter-choices').append(b)
}};
const originalSetIdol=setIdol;
setIdol=function(id){if(id!==idol){resetFollow();showHint=false}originalSetIdol(id);if(active())beginFollow(active())};
const originalSurprise=updateSurprise;
updateSurprise=function(){
 originalSurprise();const f=active();
 if(!f){if(followed)resetFollow();return}
 if(f!==followed)beginFollow(f);
 const dt=clamp(elapsed-lastFollow,0,.06);lastFollow=elapsed;
 if(activeBeat?.friend===f)return;
 if(!modalOpen()){
  const dx=f.x-player.x,dy=f.y-player.y,d=Math.hypot(dx,dy);
  // Follow at a visible, walkable distance instead of stacking sprites.
  if(d>112){const step=Math.min(d-100,dt*300);f.x=clamp(f.x-dx/d*step,65,WIDTH-65);f.y=clamp(f.y-dy/d*step,65,HEIGHT-65);if(Math.abs(dx)>8)followDir=dx<0?1:-1;followMoving=step>.3}
  else if(d<83){const rx=d>1?dx/d:followSide,ry=d>1?dy/d:0;const step=Math.min(98-d,dt*180);f.x=clamp(f.x+rx*step,65,WIDTH-65);f.y=clamp(f.y+ry*step,65,HEIGHT-65);followMoving=step>.3}
  else followMoving=false;
 }
 // The companion is conversational, not a repeated automatic pop-up.
 if(near===f&&distance(player,f)<108)lastApproach=f.id+':'+idol;
};
const originalFriend=drawFriend;
drawFriend=function(f){
 if(f!==followed||activeBeat?.friend===f){originalFriend(f);return}
 shadow(f.x,f.y+2,25,9);
 const im=image(f.asset);if(!drawImageBottom(im,f.x,f.y,154,followDir))drawPlaceholder(f.x,f.y,154,'🤝');
 ctx.fillStyle='#fff2e5';ctx.strokeStyle='#cdaecb';ctx.lineWidth=2;roundedRect(ctx,f.x-52,f.y-185,104,22,10);ctx.fill();ctx.stroke();ctx.fillStyle='#634776';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('🤝 '+f.name,f.x,f.y-170);
 if(followMoving&&Math.sin(elapsed*11)>.25){ctx.save();ctx.globalAlpha=.64;ctx.fillStyle='#fff2bd';ctx.font='bold 17px system-ui';ctx.fillText('✧',f.x-followDir*32,f.y-4);ctx.restore()}
};
const originalDraw=draw;
draw=function(){
 originalDraw();const f=active();if(!f)return;const p=ADVENTURES[f.id].stops[state[f.id].stage];mark3D('duo',p.x,p.y,p.icon,'Aventura');if(!screenNear(p.x,p.y))return;
 ctx.save();ctx.setTransform(scale,0,0,scale,0,0);ctx.translate(viewW/2,viewH/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
 const b=Math.sin(elapsed*3)*3;
 ctx.fillStyle='#fff4dc';ctx.shadowColor=ADVENTURES[f.id].color;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(p.x,p.y-24+b,23,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.fillText(p.icon,p.x,p.y-14+b);ctx.font='bold 12px system-ui';ctx.fillStyle='#654583';ctx.fillText('🤝 '+(state[f.id].stage+1)+'/3',p.x,p.y+15);ctx.restore();
};
const prevCheck=checkQuest;
checkQuest=function(){
 prevCheck();const f=active();if(!f||modalOpen())return;
 const v=state[f.id],p=ADVENTURES[f.id].stops[v.stage],key=f.id+':'+v.stage;
 if(distance(player,p)>62){if(prompted===key)prompted='';return}
 // Wait for release after touch walking. No accidental choice activation.
 if(distance(player,p)<54&&prompted!==key&&!target&&!keys.size){prompted=key;clearMove();challenge(f,v.stage)}
};
if(active())beginFollow(active());updateDuoHUD();
})();
// UAR extra: secret letters, deliberately isolated from existing quests and saves.
(() => {
 'use strict';
 const KEY='kda-uar-secret-letters-v1';
 const LETTERS={
  sett:{title:'Una estrella de papel',stamp:'🌼',color:'#c8913c',x:304,y:1040,clue:'Desde el jardín de flores, camina hacia abajo y a la izquierda. Busca debajo del árbol del sur, donde termina el pasto.',from:'Sett',to:'Ahri',text:'Ahri:\nMe encanta verte dirigir los ensayos, pero también me encanta cuando olvidas el reloj y te ríes de mis bromas. Gracias por escucharme cuando no sé qué decir. Esta pequeña estrella es para ti.\n— Sett',romance:'Ahri: «Gracias por pensar en mí, Sett. Me alegra compartir estos momentos tan bonitos contigo».',friendship:'Ahri: «Eres un amigo estupendo. Gracias por estar siempre dispuesto a animar a los demás».',answerLove:'Sett: «¡Sabía que las estrellas traían suerte! Me hace muy feliz saberlo».',answerFriend:'Sett: «¡Equipo de amigos por siempre! Me alegra que te gustara mi carta».'},
  kayn:{title:'Lo que no me atreví a escribir',stamp:'🍓',color:'#b34a87',x:1810,y:1050,clue:'Desde el paseo neón, baja hacia el árbol del extremo derecho y sigue un poquito más hasta el pasto rosado.',from:'Kayn',to:'Akali',text:'Akali:\nEscribir esto me da más nervios que subir al escenario. Tu música me recuerda que puedo ser yo mismo. Me importas mucho, incluso cuando no encuentro las palabras correctas. P.D.: NO dibujé ese corazoncito.\n— Kayn',romance:'Akali: «El corazoncito te delató. Yo también te quiero, Kayn».',friendship:'Akali: «La carta me hizo sonreír. Gracias por confiar en mí; sigamos creando música como amigos».',answerLove:'Kayn: «¿E-EL CORAZÓN? ¡Faaaaah! Bueno… sí lo dibujé». 😳',answerFriend:'Kayn: «Eso significa mucho para mí. ¡La próxima canción será buenísima!»'},
  ezreal:{title:'La brújula de las estrellas',stamp:'💫',color:'#548fbc',x:1315,y:220,clue:'Desde el observatorio, ve hacia arriba y a la derecha. En el prado detrás de la roca del norte hay un sobre azul.',from:'Ezreal',to:'Kai’Sa',text:'Kai’Sa:\nHe recorrido caminos increíbles, pero mi recuerdo favorito es cuando encontramos aquel cometa y nos reímos tanto que perdimos la cuenta. Gracias por hacer de cada camino una nueva aventura.\n— Ezreal',romance:'Kai’Sa: «Mi explorador favorito. Me encantaría descubrir más estrellas contigo».',friendship:'Kai’Sa: «¡Gracias, compañero de aventuras! Siempre podemos descubrir nuevos lugares como amigos».',answerLove:'Ezreal: «¡Kai’Saaaa! Entonces queda pendiente nuestra próxima expedición estelar».',answerFriend:'Ezreal: «¡Pacto de exploradores! Tenemos muchísimos lugares por descubrir».'},
  yone:{title:'Una pausa sin partitura',stamp:'🎵',color:'#9d5e9c',x:700,y:1360,clue:'Desde la terraza del ensayo, camina mucho hacia la izquierda hasta la cafetería de ramen. Mira un poco abajo y a la izquierda de la cafetería.',from:'Yone',to:'Evelynn',text:'Evelynn:\nSuelo organizar cada minuto del día. Sin embargo, hay conversaciones contigo que me hacen querer cerrar la agenda y escuchar. Gracias por recordarme que no todo tiene que salir perfecto.\n— Yone',romance:'Evelynn: «Una agenda cerrada y una carta tan bonita… Me alegra que disfrutes estar conmigo».',friendship:'Evelynn: «Gracias, Yone. Tu amistad también merece ocupar un lugar en esa agenda tan llena».',answerLove:'Yone: «Apartaré un rato para ti. Sin alarmas, sin horarios; solo una conversación».',answerFriend:'Yone: «Anotaré algo importante: descansar y cuidar nuestras amistades».'}
 };
 const ids=Object.keys(LETTERS),pair=()=>IDOLS[idol].friend,friend=id=>FRIENDS.find(f=>f.id===id);
 let data={};try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');if(raw&&typeof raw==='object')for(const id of ids){const s=raw[id]||{};data[id]={active:s.active===true&&s.found!==true,found:s.found===true,replies:Array.isArray(s.replies)?[...new Set(s.replies.filter(x=>x==='romance'||x==='friendship'))]:[]}}}catch{}
 for(const id of ids)if(!data[id])data[id]={active:false,found:false,replies:[]};
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}};
 const total=()=>ids.filter(id=>data[id].found).length;
 const addBtn=(parent,text,fn,next)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.next=next;b.onclick=fn;parent.append(b);return b};
 const css=document.createElement('style');css.textContent=`#secret-letter-hud[hidden]{display:none!important}#secret-letter-hud{border-top:1px solid #d7bdcf;padding-top:6px;margin-top:4px}#secret-letter-hint{width:100%;margin-top:4px;padding:6px 8px;min-height:36px;font-size:11px;pointer-events:auto;box-shadow:none;border-radius:10px;background:#f7e1ed}#secret-letter-clue{font-size:11px;margin-top:4px;color:#654583;line-height:1.35}body[data-uar-letter-view] #encounter-line{background:#fff4db;border:1px solid #d4b58b;color:#674c59;white-space:pre-line;line-height:1.55;padding:12px;font-family:Georgia,serif}body[data-uar-letter-view] #encounter-title{color:#80526b}body[data-uar-letter-view] #encounter-dialog .scene{border:2px solid #e6c8a7}body[data-uar-letter-view] #encounter-speaker{color:#955876}`;document.head.append(css);
 const hud=document.createElement('div');hud.id='secret-letter-hud';hud.hidden=true;
 const summary=document.createElement('div');summary.id='secret-letter-summary';hud.append(summary);
 const hint=addBtn(hud,'🔎 Pista de carta',()=>{if(modalOpen())return;revealHint=!revealHint;updateQuestHUD(pair())},'secret-letter-hint');hint.id='secret-letter-hint';hint.setAttribute('aria-pressed','false');
 const clue=document.createElement('div');clue.id='secret-letter-clue';clue.hidden=true;hud.append(clue);$('quest-hud').append(hud);
 let revealHint=false,shownPair=pair();
 const oldUpdate=updateQuestHUD;
 updateQuestHUD=function(id){oldUpdate(id);if(shownPair!==id){shownPair=id;revealHint=false}const l=LETTERS[id],s=data[id];hud.hidden=!l||!s.active||s.found;if(hud.hidden){clue.hidden=true;return}$('quest-hud').hidden=false;summary.textContent='💌 Carta escondida';hint.textContent=revealHint?'🙈 Ocultar pista':'🔎 Pista de carta';hint.setAttribute('aria-pressed',String(revealHint));clue.hidden=!revealHint;if(revealHint)clue.textContent=l.clue+' · '+directionHint(l.x,l.y)};
 // This wrapper composes with rain/firework, adventure and festival cleanup.
 const oldStop=stopRain;
 stopRain=function(){oldStop();delete body.dataset.uarLetterView};
 function show(id,title,speaker,line,buttons,view='menu'){
  stopRain();extraBlush(false);clearMove();opened=friend(pair());dialogNode='secret-letter';$('encounter-dialog').hidden=false;body.dataset.uarLetterView=view;
  $('encounter-title').textContent=title;$('encounter-speaker').textContent=speaker;$('encounter-line').textContent=line;
  const im=$('encounter-image');im.src=friend(id).image;im.alt=LETTERS[id].from+' y '+LETTERS[id].to;im.classList.remove('sprite-mode');
  const choices=$('encounter-choices');choices.replaceChildren();for(const [t,fn,next] of buttons)addBtn(choices,t,fn,next);
  $('encounter-dialog').querySelector('.box').scrollTop=0;
 }
 const close=()=>closeEncounter();
 function menu(){const id=pair(),l=LETTERS[id],s=data[id],buttons=[];
  if(s.found)buttons.push(['📜 Leer la carta de '+l.from,()=>read(id),'letter-read']);
  else if(s.active)buttons.push(['🌸 Seguir buscando',close,'letter-search']);
  else buttons.push(['🔍 Aceptar la pista',()=>{s.active=true;revealHint=false;store();show(id,'💌 Una carta para '+l.to,l.from,'He dejado una carta en un lugar especial. Si quieres leerla, aquí está la pista: '+l.clue,[['Ir a buscarla',close,'letter-search']]);},'letter-start']);
  buttons.push(['📚 Mi colección ('+total()+'/4)',album,'letter-album'],['Volver al mundo',close,'letter-close']);
  show(id,'💌 Cartas secretas',l.from,s.found?'Encontraste mi carta. Puedes volver a leerla y elegir una respuesta distinta cuando quieras.':s.active?l.clue:'Escribí algo para ti y lo guardé en un lugar especial. Encontrarlo es una pequeña aventura. Leer y responder será siempre tu decisión.',buttons);
 }
 function album(){const id=pair();const buttons=ids.filter(i=>data[i].found).map(i=>[LETTERS[i].stamp+' '+LETTERS[i].title+' · '+LETTERS[i].from,()=>read(i),'letter-album-'+i]);buttons.push(['↩ Volver a las pistas',menu,'letter-menu'],['Volver al mundo',close,'letter-close']);
  show(id,'📚 Álbum de cartas · '+total()+'/4','Recuerdos guardados',total()?'Aquí están las cartas que encontraste. Elige una para volver a leerla.':'Tu álbum aún está vacío. Habla con cada compañero desde su idol y sigue la pista para encontrar su carta.',buttons);
 }
 function read(id){if(!data[id].found)return;const l=LETTERS[id],s=data[id],buttons=[];if(id===pair())buttons.push(['💗 Responder con cariño',()=>reply(id,'romance'),'letter-reply-romance'],['🤝 Responder como amigos',()=>reply(id,'friendship'),'letter-reply-friendship']);buttons.push(['📚 Guardar sin responder / álbum',album,'letter-album'],['Volver al mundo',close,'letter-close']);
  show(id,l.stamp+' '+l.title,'Carta de '+l.from+' para '+l.to,l.text+(id!==pair()?'\n\nPuedes leerla aquí. Cambia a '+l.to+' para responderla.':s.replies.length?'\n\nRecuerdo guardado · '+s.replies.length+'/2 respuestas.':''),buttons,'read');
 }
 function reply(id,kind){if(id!==pair()||!data[id].found)return;const l=LETTERS[id],s=data[id];if(!s.replies.includes(kind))s.replies.push(kind);store();show(id,'✉️ Respuesta guardada',l.to+' y '+l.from,l[kind]+'\n\n'+(kind==='romance'?l.answerLove:l.answerFriend),[['📜 Leer carta otra vez',()=>read(id),'letter-read'],['📚 Mi colección',album,'letter-album'],['Volver al mundo',close,'letter-close']],'reply');}
 const oldAdd=addRainButton;
 addRainButton=function(f){oldAdd(f);if(f.pair!==idol)return;addBtn($('encounter-choices'),'💌 Cartas secretas · '+total()+'/4',menu,'letter-menu')};
 // Pickup markers are visible only during that idol's selected letter quest.
 const oldDraw=draw;
 draw=function(){oldDraw();const id=pair(),l=LETTERS[id],s=data[id];if(!s.active||s.found)return;mark3D('letter',l.x,l.y,'✉','Carta');if(!screenNear(l.x,l.y))return;
  ctx.save();ctx.setTransform(scale,0,0,scale,0,0);ctx.translate(viewW/2,viewH/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);const yy=l.y-26+(matchMedia('(prefers-reduced-motion:reduce)').matches?0:Math.sin(elapsed*3)*3);
  ctx.fillStyle='#fff5d1';ctx.shadowColor='#f8d1ff';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(l.x,yy,28,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fffcf7';ctx.strokeStyle=l.color;ctx.lineWidth=2;roundedRect(ctx,l.x-20,yy-14,40,28,4);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(l.x-20,yy-14);ctx.lineTo(l.x,yy+3);ctx.lineTo(l.x+20,yy-14);ctx.stroke();ctx.fillStyle=l.color;ctx.beginPath();ctx.arc(l.x,yy+4,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 8px system-ui';ctx.fillText('♥',l.x,yy+7);ctx.restore();
 };
 const oldCheck=checkQuest;
 checkQuest=function(){oldCheck();const id=pair(),l=LETTERS[id],s=data[id];if(!s.active||s.found||modalOpen()||activeBeat||distance(player,l)>45)return;s.active=false;s.found=true;revealHint=false;store();toast('💌 ¡Carta encontrada! ('+total()+'/4)');read(id);updateQuestHUD(id)};
})();
/* UAR · Festival de chispas — independent optional outing and minigames.
   Append after the world module's source; no new globals or save mutations. */
(() => {
  'use strict';
  const KEY='kda-uar-festival-games-v1';
  const stand={x:1250,y:1010};
  const friends=Object.fromEntries(FRIENDS.map(f=>[f.id,f]));
  const names={pairs:'Farolitos gemelos',stars:'Atrapaestrellas',order:'Reto de chispas'};
  const art={pairs:'🏮',stars:'🌟',order:'✨'};
  const icons=['🌸','🌟','🎀','🦋','💎','🍒'];
  const dateStories={
    sett:{request:'Sett: «Ahri, hay un festival en la plaza. A mí me encantaría ir contigo, si tú también quieres. ¿Vamos?»',accept:'Ahri: «Sí, ¡vamos juntos!». Sett: «¡Eso quería oír!». Ahri se ríe cuando él intenta escoger el farol más grande.',friendly:'Ahri: «Me gustaría ir, pero como amigos». Sett: «¡Claro! Lo importante es pasarla bien».',activity:'Escoger un farol juntos',end:'Sett le ofrece un farol dorado a Ahri. Ella escoge el que parece una estrella; caminan juntos entre las luces.',friendEnd:'Ahri y Sett compiten por encontrar el farol más grande y se ríen del empate.'},
    kayn:{request:'Kayn: «Akali, antes de que se me olvide… eh… ¿quieres venir al festival conmigo? Si te apetece, como cita». Se sonroja y mira sus zapatos.',accept:'Akali: «Sí, Kayn, me encantaría». Kayn: «¿E-en serio? ¡Faaaah!». Los dos sonríen y se ponen de acuerdo.',friendly:'Akali: «Vamos como amigos, ¿sí?». Kayn: «Sí, por supuesto. No tenemos que decidir nada más».',activity:'Compartir ramen de la feria',end:'Se sientan frente a las luces de papel con dos tazones de ramen. Kayn se sonroja cuando Akali le ofrece una servilleta y ambos se ríen.',friendEnd:'Akali reta a Kayn a encontrar el ramen más rico del festival. Comparten las recomendaciones sin prisa.'},
    ezreal:{request:'Ezreal: «¡Kai’Saaaa! Descubrí un festival con juegos. ¿Quieres que sea nuestra próxima cita? Solo si te apetece».',accept:'Kai’Sa: «Me encantaría». Ezreal: «¡La aventura perfecta!». Kai’Sa sonríe y señala el camino.',friendly:'Kai’Sa: «Prefiero ir de aventura como amigos». Ezreal: «¡Hecho! Tengo un mapa imaginario».',activity:'Elegir una estrella de papel',end:'Kai’Sa elige una estrella azul y Ezreal una dorada. Juntan los dos recuerdos junto al mural de luces y celebran su paseo.',friendEnd:'Ezreal y Kai’Sa inventan nombres graciosos para las estrellas y guardan el mapa imaginario.'},
    yone:{request:'Yone: «Evelynn, hoy dejé una hora libre en la agenda. El festival se ve hermoso. ¿Te gustaría pasear conmigo como una cita?»',accept:'Evelynn: «Sí. Pero esta vez, nada de cronómetros». Yone: «Trato hecho». Los dos sonríen.',friendly:'Evelynn: «Un paseo de amigos me parece perfecto». Yone: «De acuerdo, sin horarios ni presión».',activity:'Pasear entre las luces',end:'Yone guarda su agenda. Evelynn señala unos faroles violetas y ambos recorren la plaza a su propio ritmo.',friendEnd:'Evelynn y Yone eligen sus faroles favoritos y disfrutan de un descanso de los ensayos.'}
  };
  const blank=()=>({visited:false,best:{},wins:{},dates:{}});
  let record=blank();
  try{
    const raw=JSON.parse(localStorage.getItem(KEY)||'{}');
    record.visited=Boolean(raw.visited);
    for(const k of Object.keys(names)){
      if(Number.isFinite(raw.best?.[k])&&raw.best[k]>=0&&raw.best[k]<=999)record.best[k]=raw.best[k];
      if(raw.wins?.[k])record.wins[k]=true;
    }
    for(const k of Object.keys(dateStories)){
      const val=raw.dates?.[k];
      if(Array.isArray(val))record.dates[k]=[...new Set(val.filter(v=>v==='cita'||v==='amistad'))];
    }
  }catch{}
  const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(record))}catch{}};
  const stage=document.createElement('div');
  stage.id='festival-games-dialog';stage.className='overlay';stage.hidden=true;
  stage.innerHTML='<div class="box fg-box" role="dialog" aria-modal="true" aria-labelledby="fg-title"><div class="fg-head"><div><div class="eyebrow">UAR · Experiencia opcional</div><h2 id="fg-title">Festival de chispas</h2></div><button type="button" data-fg-action="close" aria-label="Salir del festival">×</button></div><div id="fg-content"></div><div class="fg-foot"><button type="button" data-fg-action="menu">🎡 Puestos</button><button type="button" data-fg-action="close">Volver al mundo</button></div></div>';
  const style=document.createElement('style');style.textContent=`
#festival-games-dialog{z-index:11;background:#34254f7a}
#festival-games-dialog .fg-box{width:min(460px,100%);background:linear-gradient(155deg,#fff8f0,#fff2f8);border-color:#d39fc2;padding:14px;max-height:92vh;max-height:92dvh}
.fg-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.fg-head h2{line-height:1.15;color:#6b417d}.fg-head button{font-size:23px;line-height:1;width:44px;padding:5px;min-height:44px;background:#f9dcec}
#fg-content{margin-top:5px}.fg-banner{position:relative;border-radius:15px;overflow:hidden;color:#fff7ef;padding:14px;background:radial-gradient(ellipse at 20% 15%,#bb749d90,transparent 65%),linear-gradient(155deg,#4c3e79,#745992 60%,#aa739c);border:1px solid #b18cad;min-height:102px}
.fg-banner strong{font-size:24px;display:block;letter-spacing:-.025em}.fg-banner span{display:block;font-size:13px;color:#ffe8ea;margin-top:4px;max-width:260px}.fg-kicker{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#ffe0a2;font-weight:850}.fg-lights{float:right;font-size:35px;margin:5px 0 0 8px;letter-spacing:-8px}.fg-sub{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0 8px;font-size:12px;color:#795687;font-weight:800}
.fg-pill{border:1px solid #dfb8ca;background:#fae3ec;padding:5px 9px;border-radius:999px}.fg-items{display:grid;gap:7px}.fg-item{display:grid!important;grid-template-columns:44px 1fr auto;align-items:center;gap:8px;text-align:left;padding:9px 10px!important;border-radius:14px!important;background:#fff8fd!important;box-shadow:0 2px 8px #55386412}
.fg-item>span:first-child{font-size:26px;display:grid;place-items:center;width:44px;height:44px;background:#f2d9f6;border-radius:12px}.fg-item strong{display:block;font-size:14px;color:#624278}.fg-item small{display:block;font-weight:550;color:#7a6379;font-size:11px;margin-top:2px}.fg-item>span:last-child{color:#985f99;font-size:19px}
.fg-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:11px 0}.fg-board button{aspect-ratio:1.26;min-height:52px;box-shadow:0 3px 9px #7b4f9d24;border-radius:15px;font-size:clamp(20px,7vw,35px);padding:7px;background:linear-gradient(145deg,#f1d8f7,#e4c7ef);touch-action:manipulation;color:#6a408b}
.fg-board button.fg-shown{background:#fff9ee;border-color:#e5b97b}.fg-board button.fg-matched{background:#d9edda;border-color:#9bc8a8;opacity:1;color:#345e4e}.fg-board button.fg-star{background:radial-gradient(circle,#fff5bb,#fad4a4);border:2px solid #e6b968;color:#66512c;box-shadow:0 0 11px #f5c47985}.fg-board button:disabled{opacity:1}.fg-note{font-size:13px;color:#684c7e;min-height:30px;margin:7px 0 4px;padding:8px 10px;background:#f2e2f5;border-radius:10px;line-height:1.4}
.fg-actions{display:grid;gap:6px;margin-top:9px}.fg-actions button{text-align:left;background:#ecd4f2;border-radius:12px;font-size:13px;min-height:44px}.fg-foot{display:flex;gap:7px;justify-content:space-between;margin-top:13px}.fg-foot button{width:50%;background:#f0e0e4;font-size:12px;padding:8px}
.fg-result{background:linear-gradient(150deg,#ffeac6,#f8dcef);border:1px solid #ddb6cd;border-radius:15px;text-align:center;padding:16px}.fg-result .fg-medal{display:block;font-size:44px}.fg-result strong{display:block;font-size:20px;color:#6b417c;margin:5px}.fg-result p{font-size:13px;margin:4px}
.fg-sequence{display:flex;justify-content:center;align-items:center;gap:6px;min-height:52px;background:#e7d6f0;padding:6px;border-radius:13px}.fg-sequence span{display:grid;place-items:center;font-size:25px;width:40px;min-height:39px;background:#fff7e9;border:1px solid #d9b9d6;border-radius:9px}.fg-order{grid-template-columns:repeat(2,minmax(0,1fr))}.fg-order button{aspect-ratio:2.5}
.fg-date-art{height:185px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 25% 25%,#c88cc3,#544777 85%);border-radius:15px;border:1px solid #c29ecf;display:flex;justify-content:center;align-items:flex-end}
.fg-date-art:before{position:absolute;content:"✧　✦　✧　✦　✧　✦";color:#fff1b3;white-space:nowrap;left:0;right:0;text-align:center;top:10px;font-size:19px}.fg-date-art img{position:relative;height:91%;min-width:0;max-width:52%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 4px 4px #2b1d4a55)}.fg-date-art.together img{animation:fg-approach .8s ease-out both}.fg-date-art.together img:nth-of-type(2){animation-name:fg-approach-right}.fg-date-line{background:#f1e1f5;border-radius:12px;padding:10px;margin:9px 0;font-size:15px;line-height:1.5}
@keyframes fg-approach{from{transform:translateX(-16px)}to{transform:translateX(7px)}}@keyframes fg-approach-right{from{transform:translateX(16px)}to{transform:translateX(-7px)}}@media(prefers-reduced-motion:reduce){.fg-date-art img{animation:none!important}}
#festival-visit{font-size:13px;background:linear-gradient(135deg,#ffeabd,#f1c8df);border:1px solid #cda2c4;min-height:44px;max-width:190px}#festival-visit[hidden]{display:none}
@media(max-height:540px){#festival-games-dialog .fg-box{max-height:96vh;max-height:96dvh}.fg-banner{min-height:72px;padding:9px}.fg-banner strong{font-size:19px}.fg-board button{aspect-ratio:2.25}.fg-date-art{height:135px}.fg-result{padding:8px}.fg-result .fg-medal{font-size:30px}.fg-head h2{font-size:18px}.fg-foot{margin-top:8px}}
`;
  document.head.append(style);document.body.append(stage);
  const content=stage.querySelector('#fg-content'),title=stage.querySelector('#fg-title');
  const button=document.createElement('button');button.id='festival-visit';button.hidden=true;button.type='button';button.textContent='🎡 Entrar al festival';
  $('action-wrap').insertBefore(button,$('wave'));
  const prevModal=modalOpen;modalOpen=function(){return !stage.hidden||prevModal.apply(this,arguments)};
  const prevHUD=updateHUD;updateHUD=function(){
    prevHUD.apply(this,arguments);
    const close=distance(player,stand)<155;
    button.hidden=!close||!stage.hidden||prevModal();
    if(close&&!modalOpen()&&!near)$('world-help').textContent='¡Festival! Entra para jugar.';
    body.dataset.festivalNear=String(close);
  };
  // Use an existing hand-painted scene prop at a new position, with a special
  // festival sign. Sorted by the world's own y-depth, so walking stays intact.
  scenery.push({asset:'secret-stall',x:stand.x,y:stand.y,h:188});
  signs.push({x:stand.x,y:stand.y+18,label:'🎡 Festival de chispas'});
  const prevDraw=draw;draw=function(){
    prevDraw.apply(this,arguments);
    mark3D('festival',stand.x,stand.y,'🎡','Festival');if(!screenNear(stand.x,stand.y,100))return;
    ctx.save();ctx.translate(viewW/2,viewH/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
    const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const waveClock=reduced?0:elapsed;
    // Floating paper stars above the canopy, not actual pyrotechnics.
    for(let i=0;i<5;i++){const x=stand.x-72+i*36,y=stand.y-196+Math.sin(waveClock*1.2+i*.65)*2;ctx.fillStyle=['#ffd78c','#efb0cf','#f5cefa','#ffd78c','#bbe5d8'][i];ctx.strokeStyle='#fff6d8';ctx.shadowColor='#fff1aa';ctx.shadowBlur=7;ctx.beginPath();
      for(let a=0;a<8;a++){const rad=a%2===0?8:3.3,ang=-Math.PI/2+a*Math.PI/4;const xx=x+Math.cos(ang)*rad,yy=y+Math.sin(ang)*rad;if(a===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.closePath();ctx.fill();ctx.stroke();
    }ctx.restore();
  };
  const prevEncounter=addRainButton;
  addRainButton=function(f){prevEncounter.apply(this,arguments);if(!f||f.pair!==idol)return;
    const b=document.createElement('button');b.type='button';b.textContent='🎡 Invitar al festival';b.dataset.next='festival-invite';b.onclick=()=>{
      closeEncounter();toast('🎡 Festival de chispas: desde la plaza, busca el puesto con farolitos dorados.');showFestivalInvite(f);
    };$('encounter-choices').append(b);
  };
  // No reward or date completion for merely accepting an invitation remotely.
  // The next step is to actually walk to the festival stand.
  let pendingInvite=null,screen='menu',generation=0,timers=[];
  function clearTimers(){generation++;for(const id of timers)clearTimeout(id);timers=[]}
  function later(fn,ms){const token=generation;const handle=setTimeout(()=>{timers=timers.filter(t=>t!==handle);if(token===generation&&!stage.hidden)fn()},ms);timers.push(handle)}
  function screenTo(t,html){clearTimers();screen=t;title.textContent=t==='menu'?'Festival de chispas':t==='invite'?'Una invitación':t==='date'?'Un paseo entre luces':names[t]||'Recuerdo del festival';content.innerHTML=html;stage.dataset.fgScreen=t;content.scrollTop=0;stage.querySelector('.fg-box').scrollTop=0;stage.querySelector('[data-fg-action=menu]').hidden=t==='menu'}
  function openStage(){clearMove();stage.hidden=false;button.hidden=true}
  function closeStage(){clearTimers();stage.hidden=true;clearMove();updateHUD()}
  function rewardCount(){return Object.keys(record.wins).length+Object.values(record.dates).reduce((n,v)=>n+v.length,0)}
  const menuItem=(k,icon,heading,desc,tail='›')=>'<button class="fg-item" type="button" data-fg-action="'+k+'"><span>'+icon+'</span><span><strong>'+heading+'</strong><small>'+desc+'</small></span><span>'+tail+'</span></button>';
  function menu(){
    record.visited=true;persist();
    const f=friends[IDOLS[idol].friend],ready=Boolean(pendingInvite&&pendingInvite.id===f.id);
    screenTo('menu','<div class="fg-banner"><div class="fg-lights">🏮✨</div><div class="fg-kicker">La plaza está de fiesta</div><strong>¡Jugamos!</strong><span>Gana recuerdos sin gastar nada y comparte un paseo.</span></div><div class="fg-sub"><span class="fg-pill">🏅 '+Object.keys(record.wins).length+'/3 premios</span><span class="fg-pill">🎟️ '+rewardCount()+'/11 recuerdos</span></div><div class="fg-items">'+
      menuItem('pairs','🏮',names.pairs,'Encuentra las tres parejas iguales',record.wins.pairs?'✓':'›')+
      menuItem('stars','🌟',names.stars,'Atrapa 10 estrellas, a tu ritmo',record.wins.stars?'✓':'›')+
      menuItem('order','✨',names.order,'Memoriza una fila de chispas',record.wins.order?'✓':'›')+
      menuItem('date','🎡','Paseo con '+f.name,ready?'Tu invitación está lista':'Invita a tu compañero; cita o amistad',record.dates[f.id]?.length?'♥':'›')+
      '</div>');
  }
  button.onclick=()=>{if(distance(player,stand)>=155||modalOpen())return;openStage();menu()};
  function showFestivalInvite(f){
    openStage();
    screenTo('invite','<div class="fg-date-art"><img src="'+pathFor(f.pair)+'" alt="'+IDOLS[f.pair].name+'"><img src="'+f.asset+'" alt="'+f.name+'"></div><p class="fg-date-line">'+dateStories[f.id].request+'</p><div class="fg-actions"><button data-fg-action="walk-festival">🎡 Sí, vamos al festival</button><button data-fg-action="close">Quizá más tarde</button></div><div class="fg-note">El puesto está al este de la Plaza de las flores. Primero camina hasta allí.</div>');
    content.querySelector('[data-fg-action=walk-festival]').onclick=()=>{
      pendingInvite={id:f.id};closeStage();toast('🎡 Busca el puesto: '+directionHint(stand.x,stand.y));
    };
    // Prevent accessing the menu until physically nearby.
    stage.querySelector('[data-fg-action=menu]').hidden=true;
  }
  const shuffled=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function updateWin(k,score,won,lower=false){
    const old=record.best[k];if(old===undefined||(lower?score<old:score>old))record.best[k]=score;
    if(won)record.wins[k]=true;persist();
  }
  function result(k,score,detail,won){
    screenTo(k,'<div class="fg-result"><span class="fg-medal">'+(won?'🏆':'🌟')+'</span><strong>'+(won?'¡Recuerdo conseguido!':'¡Buen intento!')+'</strong><p>'+score+'</p><p>'+detail+'</p></div><div class="fg-actions"><button data-fg-action="'+k+'">🔁 Jugar otra vez</button><button data-fg-action="menu">🎡 Otro puesto</button></div>');
  }
  function pairs(){
    const deck=shuffled(['🌸','🌸','🏮','🏮','🌟','🌟']);let first=-1,second=-1,matched=[],moves=0,locked=false;
    screenTo('pairs','<p>Descubre dos farolitos iguales. ¡Sin prisa! Encuentra las tres parejas.</p><div class="fg-sub"><span class="fg-pill" id="fg-pairs-score">0/3 parejas</span><span class="fg-pill" id="fg-moves">0 intentos</span></div><div class="fg-board" id="fg-pairs-board"></div><div class="fg-note" id="fg-game-note" aria-live="polite">Elige el primer farolito.</div>');
    const board=content.querySelector('#fg-pairs-board'),note=content.querySelector('#fg-game-note');
    const tiles=deck.map((_,i)=>{const b=document.createElement('button');b.type='button';b.textContent='❔';b.setAttribute('aria-label','Farolito '+(i+1));b.dataset.fgTile=i;board.append(b);return b});
    const flip=(i,show)=>{const b=tiles[i];b.classList.toggle('fg-shown',show);b.textContent=show?deck[i]:'❔';b.setAttribute('aria-label',show?'Farolito '+(i+1)+': '+deck[i]:'Farolito '+(i+1))};
    tiles.forEach((b,i)=>b.onclick=()=>{
      if(locked||matched.includes(i)||i===first)return;flip(i,true);
      if(first<0){first=i;note.textContent='Ahora busca su pareja.';return}
      second=i;moves++;content.querySelector('#fg-moves').textContent=moves+' intentos';
      if(deck[first]===deck[second]){
        matched.push(first,second);for(const j of [first,second]){tiles[j].classList.add('fg-matched');tiles[j].disabled=true}
        first=second=-1;content.querySelector('#fg-pairs-score').textContent=matched.length/2+'/3 parejas';note.textContent='¡Una pareja encontrada!';
        if(matched.length===6){locked=true;updateWin('pairs',moves,true,true);later(()=>result('pairs','3 parejas · '+moves+' intentos','Premio: 🏮 Farolito gemelo. Mejor marca: '+record.best.pairs+' intentos.',true),650)}
      }else{
        locked=true;note.textContent='No son iguales, recuerda dónde están.';
        later(()=>{flip(first,false);flip(second,false);first=second=-1;locked=false;note.textContent='Inténtalo otra vez.'},780);
      }
    });
  }
  function stars(){
    // Tap-based precision, no timer pressure or random reward. Every round
    // displays a single star; 10 attempts, each tile is comfortably sized.
    let round=0,score=0,star=-1,lastStar=-1,resolving=false;
    screenTo('stars','<p>Toca la estrella dorada, ¡no las nubes! Tienes diez rondas, sin límite de tiempo.</p><div class="fg-sub"><span class="fg-pill" id="fg-star-round">Ronda 1/10</span><span class="fg-pill" id="fg-star-score">0/10 estrellas</span></div><div class="fg-board" id="fg-stars-board"></div><div class="fg-note" id="fg-game-note" aria-live="polite">¡Busca la estrella!</div>');
    const board=content.querySelector('#fg-stars-board'),note=content.querySelector('#fg-game-note');
    const cells=Array.from({length:9},(_,i)=>{const b=document.createElement('button');b.type='button';b.dataset.fgStarCell=i;board.append(b);return b});
    function next(){
      if(round>=10){updateWin('stars',score,score>=8);result('stars',score+'/10 estrellas',score>=8?'Premio: 🌟 Estrella de bolsillo. Récord: '+record.best.stars+'/10.':'Necesitas 8 para el premio. Récord: '+record.best.stars+'/10. ¡Puedes repetir!',score>=8);return}
      round++;lastStar=star;const choices=Array.from({length:9},(_,i)=>i).filter(i=>i!==lastStar);star=choices[Math.floor(Math.random()*choices.length)];resolving=false;
      content.querySelector('#fg-star-round').textContent='Ronda '+round+'/10';
      cells.forEach((b,i)=>{b.disabled=false;b.classList.toggle('fg-star',i===star);b.textContent=i===star?'🌟':'☁️';b.setAttribute('aria-label',i===star?'Estrella dorada':'Nube '+(i+1))});
    }
    cells.forEach((b,i)=>b.onclick=()=>{
      if(resolving)return;resolving=true;cells.forEach(x=>x.disabled=true);
      if(i===star){score++;note.textContent='¡Estrella atrapada!';content.querySelector('#fg-star-score').textContent=score+'/10 estrellas'}
      else{note.textContent='¡Era una nube! No pasa nada.';b.textContent='💨'}
      later(next,340);
    });next();
  }
  function order(){
    let round=1,sequence=[],selected=[],playing=false;
    const symbols=icons.slice(0,4);
    screenTo('order','<p>Observa el orden de las chispas. Luego repítelo. Puedes tomarte tu tiempo para memorizar.</p><div class="fg-sub"><span class="fg-pill" id="fg-order-round">Ronda 1/3</span></div><div class="fg-sequence" id="fg-sequence" aria-live="polite"></div><div class="fg-actions" id="fg-order-actions"><button id="fg-ready">¡Ya lo memoricé!</button></div><div class="fg-board fg-order" id="fg-order-board" hidden></div><div class="fg-note" id="fg-game-note" aria-live="polite">Memoriza la fila.</div>');
    const seqView=content.querySelector('#fg-sequence'),note=content.querySelector('#fg-game-note'),board=content.querySelector('#fg-order-board'),actions=content.querySelector('#fg-order-actions');
    const show=(values)=>{seqView.replaceChildren(...values.map(v=>{const s=document.createElement('span');s.textContent=v;return s}))};
    const choices=symbols.map(s=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.dataset.fgSymbol=s;board.append(b);return b});
    function memorize(newSeq=true){
      playing=false;selected=[];if(newSeq)sequence=Array.from({length:round+2},()=>symbols[Math.floor(Math.random()*symbols.length)]);
      content.querySelector('#fg-order-round').textContent='Ronda '+round+'/3';
      show(sequence);board.style.display='none';actions.style.display='grid';note.textContent='Memoriza la fila de '+sequence.length+' chispas.';
    }
    content.querySelector('#fg-ready').onclick=()=>{if(playing)return;playing=true;selected=[];show(sequence.map(()=>'?'));board.style.display='grid';actions.style.display='none';note.textContent='Repítelas en el mismo orden.'};
    choices.forEach((b,i)=>b.onclick=()=>{
      if(!playing)return;
      if(symbols[i]!==sequence[selected.length]){playing=false;note.textContent='Casi. Mira la misma fila otra vez.';later(()=>memorize(false),600);return}
      selected.push(symbols[i]);show(sequence.map((_,j)=>selected[j]??'?'));
      if(selected.length===sequence.length){
        playing=false;note.textContent='¡Orden perfecto!';
        later(()=>{if(round===3){updateWin('order',3,true);result('order','3/3 secuencias','Premio: ✨ Pulsera de chispas. ¡Memoria brillante!',true)}else{round++;memorize()}},650);
      }
    });memorize();
  }
  function date(){
    const f=friends[IDOLS[idol].friend],s=dateStories[f.id];
    screenTo('date','<div class="fg-date-art"><img src="'+pathFor(f.pair)+'" alt="'+IDOLS[f.pair].name+'"><img src="'+f.asset+'" alt="'+f.name+'"></div><p class="fg-date-line">'+s.request+'</p><div class="fg-actions"><button data-fg-action="date-yes">💗 Sí, me gustaría una cita</button><button data-fg-action="date-friend">🤝 Mejor, como amigos</button><button data-fg-action="menu">Otro día</button></div>');
    const confirm=(kind)=>{
      screenTo('date','<div class="fg-date-art together"><img src="'+pathFor(f.pair)+'" alt="'+IDOLS[f.pair].name+'"><img src="'+f.asset+'" alt="'+f.name+'"></div><p class="fg-date-line">'+(kind==='cita'?s.accept:s.friendly)+'</p><div class="fg-actions"><button data-fg-action="date-finish">'+(kind==='cita'?'✨ '+s.activity:'🎡 Pasear como amigos')+'</button><button data-fg-action="menu">Volver a los puestos</button></div>');
      content.querySelector('[data-fg-action=date-finish]').onclick=()=>{
        const arr=record.dates[f.id]||[];if(!arr.includes(kind))arr.push(kind);record.dates[f.id]=arr;pendingInvite=null;persist();
        screenTo('date','<div class="fg-date-art together"><img src="'+pathFor(f.pair)+'" alt="'+IDOLS[f.pair].name+'"><img src="'+f.asset+'" alt="'+f.name+'"></div><p class="fg-date-line">'+(kind==='cita'?s.end:s.friendEnd)+'</p><div class="fg-note">🎟️ Recuerdo guardado · '+arr.length+'/2 de '+f.name+'.</div><div class="fg-actions"><button data-fg-action="date">🔁 Repetir paseo</button><button data-fg-action="menu">Volver a los puestos</button></div>');
      };
    };
    content.querySelector('[data-fg-action=date-yes]').onclick=()=>confirm('cita');
    content.querySelector('[data-fg-action=date-friend]').onclick=()=>confirm('amistad');
  }
  stage.addEventListener('click',e=>{
    const a=e.target.closest('[data-fg-action]')?.dataset.fgAction;
    if(!a)return;
    if(a==='close'){closeStage();return}
    if(a==='menu'){if(distance(player,stand)<155)menu();else closeStage();return}
    if(distance(player,stand)>=155)return;
    if(a==='pairs')pairs();else if(a==='stars')stars();else if(a==='order')order();else if(a==='date')date();
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!stage.hidden)closeStage()});
  addEventListener('pagehide',clearTimers);
  updateHUD();
})();
// Optional fictional dates. This IIFE is concatenated into uar-world.js.
(function installCafeAndWalkDates(){
'use strict';
const KEY='kda-uar-date-cafe-walk-v1',ALBUM='kda-uar-date-album-v1';
const CAFE={x:780,y:1240,label:'Cafetería de ramen',icon:'🍜'};
const FOOD=[
 {id:'ramen',name:'🍜 Ramen caliente',detail:'Caldo, fideos y verduras'},
 {id:'mochi',name:'🍡 Mochis de fresa',detail:'Un postre dulce para la mesa'},
 {id:'tea',name:'🫖 Té y pastelitos',detail:'Una pausa tranquila'}
];
const STORIES={
 sett:{inv:'Sett: «¿Vamos a comer algo y luego a mirar las flores? Prometo no contar tus colas otra vez». Ahri se ríe.',
  meals:['Sett: «¡Ramen para recuperar fuerzas! Aunque contigo se me olvida el entrenamiento». Ahri le ofrece los palillos de repuesto y ambos se ríen.',
         'Sett mira los mochis: «¡Son como pequeñas lunas!». Ahri elige uno de fresa y Sett dice que es su nuevo postre favorito.',
         'Sett: «Un té sin prisa. Eso sí que no estaba en mi agenda». Ahri le cuenta una anécdota del ensayo que le hace reír.'],
  stops:[{x:620,y:660,label:'Entrada del jardín',icon:'🌸',line:'Sett encuentra una flor caída y la mira con sorpresa. «Ahri, esta tiene tu color favorito. ¿La guardamos en el cuaderno o hacemos un dibujo?»',opts:[['🌸 Guardarla en el cuaderno','La guardan entre las páginas. Sett promete no sentarse encima del cuaderno.'],['✏️ Dibujarla juntos','Ahri dibuja los pétalos y Sett inventa una firma enorme junto a ellos.']]},
         {x:390,y:1020,label:'Prado de los pétalos',icon:'🦋',line:'Una mariposa pasa junto a las orejas de Sett. «¡La vi antes que tú! ¿Nos quedamos a mirarla o damos una vuelta entre las flores?»',opts:[['🦋 Mirarla en silencio','Los dos se sientan a observar. Sett baja la voz para no espantarla.'],['🌷 Dar otra vuelta','Caminan entre las flores; Ahri le enseña su rincón favorito.']]},
         {x:990,y:980,label:'Fuente de la plaza',icon:'✨',line:'Sett: «Qué bonito estar aquí sin tener que ganar nada. ¿Pedimos un deseo a la fuente o nos quedamos con este recuerdo?»',opts:[['✨ Pedir un deseo','Ahri y Sett desean tener más días tranquilos y divertidos como este.'],['📸 Guardar el recuerdo','Los dos sonríen junto a los destellos del agua. No hace falta que el día sea perfecto.']]}]},
 kayn:{inv:'Kayn: «¿Ramen, Akali? ¡Esta vez no voy a fingir que no tengo hambre! Podemos ir juntos… si quieres».',
  meals:['Kayn: «¡Sabía que escogerías ramen!». Akali se ríe cuando él intenta atrapar un fideo larguísimo. Kayn: «¡No le cuentes a Sett!».',
         'Akali parte un mochi y Kayn descubre que eligieron el mismo sabor. «Eh… los gustos también pueden coincidir». Se pone rojo.',
         'Kayn pasa el té a Akali y murmura: «Gracias por escucharme incluso cuando hago bromas». Ella sonríe y le recuerda que puede ser él mismo.'],
  stops:[{x:1730,y:800,label:'Mural neón',icon:'🎨',line:'Akali descubre un dibujo divertido al pie del mural. Kayn: «¡Eso no lo hice yo!… bueno, quizá un poquito». ¿Qué hacen?',opts:[['🎨 Añadir un pepino al dibujo','Akali dibuja un pepino diminuto. Kayn lo bautiza oficialmente como mascota del mural.'],['📷 Guardar una foto del mural','Kayn posa como si fuera una estrella y Akali casi se cae de risa.']]},
         {x:1390,y:960,label:'Camino de los árboles',icon:'💌',line:'Kayn se detiene. «A veces me cuesta decir las cosas bonitas sin hacer chistes. ¿Puedo contarte algo con calma?».',opts:[['💬 Escucharlo con calma','Akali escucha. Kayn: «Me hace feliz que confíes en mí». Ella le dice que también disfruta estos momentos.'],['🌿 Caminar mientras hablan','Akali propone seguir caminando. Kayn encuentra las palabras poco a poco, sin tener que apresurarse.']]},
         {x:1100,y:1040,label:'Bancos de la plaza',icon:'⭐',line:'Akali señala una lucecita: «Parece una estrella perdida». Kayn: «¿Inventamos una historia o simplemente nos sentamos?».',opts:[['⭐ Inventar una historia','La estrella se convierte en la protagonista de una aventura imaginaria y Kayn pone las voces en silencio con gestos.'],['🌙 Sentarse un momento','Disfrutan la pausa. Kayn: «Me alegra no tener que llenar cada silencio».']]}]},
 ezreal:{inv:'Ezreal: «¡Kai’Saaaa! Encontré una cafetería junto a la plaza. ¿Exploramos el menú juntos?». Kai’Sa le recuerda llevar el mapa al derecho.',
  meals:['Ezreal cuenta una aventura mientras sopla el ramen. Kai’Sa lo escucha divertida: «¡A ver si esta vez no confundes el este con el oeste!».',
         'Ezreal: «Mochis de expedición: ¡tesoro encontrado!». Kai’Sa le señala el segundo y él lo guarda para ella.',
         'Kai’Sa elige té y Ezreal dibuja un mapa en una servilleta. «Aquí estamos nosotros». Ella dibuja una estrellita al lado.'],
  stops:[{x:1120,y:475,label:'Mirador del observatorio',icon:'🔭',line:'Ezreal encuentra una vieja brújula de decoración. «¡El instrumento perfecto! ¿La usamos para inventar un rumbo o miramos las estrellas?».',opts:[['🧭 Inventar un rumbo','Kai’Sa dibuja la ruta en el aire. Ezreal sigue sus indicaciones sin darle la vuelta al mapa.'],['🔭 Mirar las estrellas','Los dos encuentran una figura en las luces del observatorio y le ponen nombre.']]},
         {x:940,y:650,label:'Camino del mirador',icon:'🪶',line:'Una pluma azul cae en el camino. Ezreal la llama un tesoro; Kai’Sa piensa que es un bonito detalle. ¿Qué hacen?',opts:[['🪶 Dibujarla','Kai’Sa dibuja la pluma y Ezreal anota dónde la encontraron.'],['🌬️ Dejarla en el camino','La dejan para que el viento la lleve. Ezreal dice que no todos los tesoros caben en una mochila.']]},
         {x:1050,y:1040,label:'Paseo de la fuente',icon:'✨',line:'Ezreal: «La mejor aventura de hoy fue caminar contigo. ¿Qué hacemos para recordarla?».',opts:[['🗺️ Crear un mapa del paseo','Ezreal y Kai’Sa marcan los lugares del viaje. Dibujan una estrella al llegar a la plaza.'],['📸 Una foto junto al agua','Se colocan cerca de la fuente y sonríen al guardar el recuerdo.']]}]},
 yone:{inv:'Yone mira su agenda. «Evelynn, reservé un rato para descansar. ¿Te gustaría ir a la cafetería conmigo?». Evelynn sonríe: «Sin alarmas, por favor».',
  meals:['Yone mira el ramen: «Pausa oficial». Evelynn ríe cuando ve que no puso temporizador. «¡Eso es progreso!».',
         'Evelynn elige los mochis. Yone coloca los platos sobre la mesa y dice: «A veces lo sencillo es lo mejor». Ella asiente.',
         'Yone y Evelynn toman té y charlan mientras miran las luces de la plaza. Yone guarda el reloj en un bolsillo y sonríe.'],
  stops:[{x:1650,y:1200,label:'Terraza florida',icon:'🎭',line:'Yone ve un papelito olvidado con una nota de ensayo. Evelynn: «Hoy no trabajamos. ¿Lo convertimos en un avioncito o lo guardamos?».',opts:[['✈️ Hacer un avioncito','Los dos doblan el papel y celebran su corto vuelo. Yone no mide la distancia.'],['📒 Guardarlo para mañana','Yone lo guarda sin revisar la agenda. Evelynn celebra la pausa.']]},
         {x:1390,y:1110,label:'Sendero de faroles',icon:'🏮',line:'Evelynn se detiene a observar los faroles. Yone pregunta qué le gusta del lugar. ¿Le cuenta una historia o le pide su opinión?',opts:[['🏮 Contarle una historia','Evelynn recuerda las luces de un concierto. Yone la escucha con atención, sin interrumpir.'],['💬 Preguntar a Yone','Él cuenta que este sendero le ayuda a descansar. Evelynn dice que es un rincón precioso.']]},
         {x:1170,y:1060,label:'Estrellas de la plaza',icon:'⭐',line:'Yone cierra la agenda: «Gracias por recordarme que descansar también importa». Evelynn le propone elegir un recuerdo.',opts:[['✨ Elegir un destello','Se quedan contemplando la luz del farol más cercano, tranquilos.'],['📷 Guardar una foto','Evelynn posa con una sonrisa; Yone decide que hoy no habrá horarios para las fotos.']]}]}
};
function readState(){
 let r={};try{r=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 const out={};for(const f of FRIENDS){const d=r[f.id];if(!d||!['cafe','walk'].includes(d.kind)||!['cita','amistad'].includes(d.mode))continue;
 const step=d.kind==='walk'&&Number.isInteger(d.step)?clamp(d.step,0,2):0;
 const picks=Array.isArray(d.picks)?d.picks.slice(0,step).map(n=>n===1?1:0):[];
 if(picks.length!==step)continue;out[f.id]={kind:d.kind,mode:d.mode,step,picks};}
 return out;
}
const state=readState();
function remember(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function record(r){try{
 let old=JSON.parse(localStorage.getItem(ALBUM)||'[]');if(!Array.isArray(old))old=[];
 if(!old.some(x=>x?.id===r.id)){old.push({...r,when:Date.now()});localStorage.setItem(ALBUM,JSON.stringify(old.slice(-100)))}
 }catch{}}
const current=()=>FRIENDS.find(f=>f.pair===idol);
let seenArrival='',showHint=false;
const h=document.createElement('div');h.id='date-travel-hud';h.hidden=true;h.style.cssText='border-top:1px solid #d4bce3;padding-top:6px;margin-top:6px';
h.innerHTML='<div id="date-travel-summary"></div><button id="date-travel-action" type="button" style="width:100%;margin-top:4px;min-height:38px;padding:5px;font-size:11px;pointer-events:auto;box-shadow:none;border-radius:9px">🔎 Pista de cita</button><div id="date-travel-clue" hidden style="font-size:11px;color:#654583;margin-top:4px"></div>';
$('quest-hud').append(h);
const pos=(f,d)=>d.kind==='cafe'?CAFE:STORIES[f.id].stops[d.step];
function btn(text,fn,id){const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.next=id;b.onclick=fn;return b}
function scene(f,title,line,choices,art=f.image){
 stopRain();extraBlush(false);clearMove();opened=f;dialogNode='date-travel';$('encounter-dialog').hidden=false;
 $('encounter-title').textContent=title;$('encounter-speaker').textContent=IDOLS[f.pair].name+' y '+f.name;$('encounter-line').textContent=line;
 const im=$('encounter-image');im.src=art;im.alt=title;im.classList.remove('sprite-mode');
 const box=$('encounter-choices');box.replaceChildren();for(const [title,fn,id] of choices)box.append(btn(title,fn,id));
 $('encounter-dialog').querySelector('.box').scrollTop=0;
}
function invite(f,kind){
 if(state[f.id]){routeMenu(f,kind);return}
 const isCafe=kind==='cafe';
 scene(f,isCafe?'🍜 ¿Vamos a la cafetería?':'🌸 ¿Damos un paseo?',isCafe?STORIES[f.id].inv:f.name+': «¿Te gustaría caminar por unos rincones especiales conmigo? Hay tres sorpresas por descubrir».',[
 ['💗 Sí, como cita',()=>start(f,kind,'cita'),'date-travel-cita'],['🤝 Mejor como amigos',()=>start(f,kind,'amistad'),'date-travel-amigos'],['Quizá otro día',closeEncounter,'date-travel-close']]);
}
function start(f,kind,mode){
 if(f.pair!==idol||state[f.id])return;
 state[f.id]={kind,mode,step:0,picks:[]};remember();seenArrival='';showHint=false;
 const p=pos(f,state[f.id]);
 scene(f,mode==='cita'?'💗 Un plan para los dos':'🤝 Una salida de amigos',f.name+': «¡Claro! '+(mode==='cita'?'Me gustaría tener una cita contigo.':'Me encanta pasar tiempo contigo como amigos.')+' Nos encontramos en '+p.label+'». '+(kind==='cafe'?'La cafetería está al suroeste de la plaza.':'Primer destino: '+p.label+'.'),[
 ['🚶 Ir caminando',closeEncounter,'date-travel-go'],['Dejarlo para otro momento',closeEncounter,'date-travel-later']]);
}
function routeMenu(f,kind){
 const d=state[f.id],p=pos(f,d);
 scene(f,d.kind==='cafe'?'🍜 Tu salida a la cafetería':'🌸 Tu paseo · '+d.step+'/3','Ya hay un plan guardado. Sigue hasta '+p.label+'. Si quieres empezar otro, puedes cancelar este plan sin perder recuerdos. ',[
 ['🚶 Continuar salida',closeEncounter,'date-travel-go'],['Cancelar este plan',()=>scene(f,'¿Cancelar salida?','Tu álbum y las demás misiones no cambiarán.',[['Sí, cancelar',()=>{delete state[f.id];remember();seenArrival='';showHint=false;invite(f,kind)},'date-travel-cancel-confirm'],['No, seguir',closeEncounter,'date-travel-go']]),'date-travel-cancel'],['Volver al mundo',closeEncounter,'date-travel-close']]);
}
function finish(f,d,id,title,detail){
 record({id,pair:f.id,kind:d.kind,title,detail,image:f.image});
 delete state[f.id];remember();showHint=false;seenArrival='';
 toast('📸 Recuerdo guardado');
 scene(f,'📸 '+title,detail+' Recuerdo añadido al álbum.',[['Volver al mundo',closeEncounter,'date-travel-finish'],['Repetir otra salida',()=>invite(f,d.kind),'date-travel-repeat']]);
}
function arrive(f,d){
 if(d.kind==='cafe'){
  scene(f,'🍜 Menú de la cafetería',f.name+': «¡Llegaste! ¿Qué te apetece comer? Elige tu plato favorito». Todo es parte del juego, sin gastar monedas.',FOOD.map((m,i)=>[m.name+' · '+m.detail,()=>{
   const detail=STORIES[f.id].meals[i],title=(d.mode==='cita'?'Cita':'Salida de amigos')+' en la cafetería · '+m.name;
   scene(f,m.name,detail,[['📸 Guardar este recuerdo',()=>finish(f,d,'cafe-'+f.id+'-'+m.id+'-'+d.mode,title,detail),'date-travel-save'],['Elegir otro plato',()=>arrive(f,d),'date-travel-menu']]);
  },'date-food-'+m.id]));
 }else{
  const p=pos(f,d);
  scene(f,p.icon+' Sorpresa '+(d.step+1)+'/3 · '+p.label,p.line,p.opts.map(([label,reply],i)=>[label,()=>{
   scene(f,'✨ Un momento especial',reply,[['Continuar el paseo',()=>{
    if(d.step===2){const choices=[...d.picks,i];const detail=STORIES[f.id].stops.map((p,j)=>p.opts[choices[j]][1]).join(' ');finish(f,d,'walk-'+f.id+'-'+d.mode+'-'+choices.join(''),(d.mode==='cita'?'Paseo de cita':'Paseo de amigos')+' · '+f.name,detail);return}
    d.picks.push(i);d.step++;remember();seenArrival='';showHint=false;closeEncounter();toast('🌸 Próxima sorpresa: '+pos(f,d).label);
   },'date-walk-next'],['Volver a elegir',()=>arrive(f,d),'date-walk-back']]);
  },'date-walk-choice-'+i]));
 }
}
const oldHUD=updateQuestHUD;
updateQuestHUD=function(id){
 oldHUD(id);const f=current(),d=f&&state[f.id];
 h.hidden=!d;if(!d)return;
 $('quest-hud').hidden=false;
 const p=pos(f,d),close=distance(player,p)<66;
 $('date-travel-summary').textContent=(d.kind==='cafe'?'🍜 Cafetería':'🌸 Paseo '+(d.step+1)+'/3')+' · '+f.name;
 $('date-travel-action').textContent=close?(d.kind==='cafe'?'🍜 Entrar':'✨ Descubrir'):(showHint?'🙈 Ocultar pista':'🔎 Pista de salida');
 $('date-travel-action').setAttribute('aria-pressed',String(!close&&showHint));
 $('date-travel-clue').hidden=close||!showHint;
 if(!close&&showHint)$('date-travel-clue').textContent=p.label+' · '+directionHint(p.x,p.y);
};
$('date-travel-action').onclick=()=>{const f=current(),d=f&&state[f.id];if(!d||modalOpen())return;const p=pos(f,d);if(distance(player,p)<66){seenArrival=f.id+':'+d.kind+':'+d.step;arrive(f,d)}else{showHint=!showHint;updateHUD()}};
const oldAdd=addRainButton;
addRainButton=function(f){oldAdd(f);if(f.pair!==idol)return;
 $('encounter-choices').append(btn('🍜 Ir a la cafetería',()=>invite(f,'cafe'),'date-cafe'),btn('🌸 Paseo de sorpresas',()=>invite(f,'walk'),'date-walk'));
};
const oldDraw=draw;
draw=function(){oldDraw();const f=current(),d=f&&state[f.id];if(!d)return;const p=pos(f,d);mark3D('date',p.x,p.y,p.icon,'Destino');if(!screenNear(p.x,p.y))return;
 ctx.save();ctx.setTransform(scale,0,0,scale,0,0);ctx.translate(viewW/2,viewH/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
 ctx.fillStyle='#fff0f9';ctx.shadowColor='#db99dc';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(p.x,p.y-30,24,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle='#9654a9';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.fillText(p.icon,p.x,p.y-21);ctx.restore();
};
const oldCheck=checkQuest;
checkQuest=function(){oldCheck();const f=current(),d=f&&state[f.id];if(!d||modalOpen()||activeBeat)return;const p=pos(f,d),key=f.id+':'+d.kind+':'+d.step;
 if(distance(player,p)>76){if(seenArrival===key)seenArrival='';return}
 if(distance(player,p)<56&&seenArrival!==key&&!target&&!keys.size){seenArrival=key;clearMove();arrive(f,d)}
};
const oldSet=setIdol;
setIdol=function(id){oldSet(id);seenArrival='';showHint=false;updateHUD()};
updateHUD();
})();
/* UAR: detalles simbólicos y álbum de recuerdos. Concat after world module. */
(() => {
  'use strict';
  const KEY='kda-uar-date-album-v1', GIFT='gift';
  const fs=Object.fromEntries(FRIENDS.map(f=>[f.id,f]));
  const ids=Object.keys(fs);
  const labels={sett:'Ahri y Sett',kayn:'Akali y Kayn',ezreal:'Kai’Sa y Ezreal',yone:'Evelynn y Yone'};
  const pairIcons={sett:'🦊',kayn:'🍓',ezreal:'💎',yone:'🎭'};
  const giftOptions={
    sett:[
      {id:'estrella',name:'⭐ Estrella de papel',note:'Plegada a mano para su próximo ensayo.',title:'Una estrella para Sett',line:'Sett abre las manos: «¡La hiciste tú! Va directo a mi mesa de ensayo». Ahri sonríe: «No hace falta que me regales nada». Sett: «¡Gracias, zorrita!».',art:'uar/world/sett-surprised.webp'},
      {id:'galleta',name:'🍪 Galletas de estrellas',note:'Dos galletas para compartir si le apetece.',title:'La galleta desaparecida',line:'Sett mira las galletas. «Me guardo una para después…». Un segundo más tarde: «¿Ya me la comí?». Ahri se ríe y él le ofrece la otra. «¡Un momento! Esta es tuya».',art:'uar/world/sett-laugh.webp'},
      {id:'flor',name:'🌼 Flor de recuerdo',note:'Una flor de papel del jardín.',title:'Una flor del jardín',line:'Sett sostiene la flor con cuidado. «Nunca me habían hecho una así. Es preciosa». Ahri señala sus pétalos dorados. «Me acordé de ti». Sett: «La voy a cuidar».',art:'uar/world/sett-laugh.webp'}
    ],
    kayn:[
      {id:'ramen',name:'🍜 Ramen de papel',note:'Un mini ramen hecho con papel para su escritorio.',title:'El mini ramen de Akali',line:'Kayn contempla el ramen diminuto. «¿P-pero… para mí?». Se sonroja. «¡No estoy rojo! Es el calor del ramen». Akali: «Kayn, es de papel». Kayn se queda sin palabras y los dos se ríen.',art:'uar/world/kayn-blush.webp'},
      {id:'pulsera',name:'🎀 Pulsera de colores',note:'Un detalle tejido con los colores de los dos.',title:'La pulsera que lo dejó callado',line:'Kayn mira la pulsera y luego mira hacia otro lado. «Me gusta mucho, Akali. Gracias». Akali: «Te queda genial». Kayn se pone todavía más rojo. «¡Faaaah!».',art:'uar/world/kayn-blush.webp'},
      {id:'cancion',name:'🎵 Nota de ánimo',note:'Un dibujo con una nota musical y un mensaje de buena suerte.',title:'Una nota antes del ensayo',line:'Kayn lee el dibujo. «¡Eh! ¿Ese soy yo haciendo una pose de estrella?». Akali: «Sí, para que te acuerdes de divertirte». Kayn: «¡Me encanta!». Practica una pose exagerada hasta que Akali se ríe.',art:'uar/world/kayn-dash1.webp'}
    ],
    ezreal:[
      {id:'mapa',name:'🗺️ Mapa de aventuras',note:'Mapa imaginario dibujado para explorar juntos.',title:'El mapa al revés',line:'Ezreal abre el mapa: «¡KAI’SAAAA! ¡Nuestra próxima aventura!». Kai’Sa gira el mapa. «Ezreal, lo tienes al revés». Él se ríe: «¡Claro! Estaba comprobando tu atención».',art:'uar/world/ezreal-cheer.webp'},
      {id:'estrella',name:'🌟 Estrella azul de papel',note:'Una estrella hecha con sus colores favoritos.',title:'La estrella azul',line:'Ezreal se queda mirando la estrella. «¡Me acordaré del observatorio!». Kai’Sa: «Te la hice porque te gustan las aventuras». Él la levanta feliz. «¡La llevo en mi mochila!».',art:'uar/world/ezreal-jump.webp'},
      {id:'dibujo',name:'🎨 Dibujo divertido',note:'Un pequeño dibujo de una aventura que compartieron.',title:'El gran explorador del dibujo',line:'Ezreal: «¡Ese peinado es perfecto!». Kai’Sa: «También dibujé la brújula que olvidaste». Los dos se ríen. Ezreal promete guardarlo junto a todos sus mapas.',art:'uar/world/ezreal-cheer.webp'}
    ],
    yone:[
      {id:'pagina',name:'📖 Marcapáginas violeta',note:'Un marcapáginas para su agenda, sin añadir tareas.',title:'Una página libre',line:'Yone toma el marcapáginas con una sonrisa tranquila. «Pondré una página libre para descansar». Evelynn: «¡Por fin! Una actividad sin horario». Yone responde: «La mejor idea del día».',art:'uar/world/yone-reaction.webp'},
      {id:'flor',name:'🌹 Rosa de papel',note:'Una rosa de papel con un lazo dorado.',title:'La rosa sin horario',line:'Yone mira la rosa, sorprendido. «No tenía anotado un regalo hoy». Evelynn se ríe. «Precisamente». Yone: «Gracias. Me alegra». La coloca junto a su agenda.',art:'uar/world/yone-reaction.webp'},
      {id:'te',name:'🫖 Tarjeta de una pausa',note:'Una invitación para descansar con una bebida imaginaria.',title:'Cinco minutos sin reloj',line:'Yone lee la tarjeta: «Pausa: no hacer nada». Evelynn: «¡Es mi tarea favorita!». Él guarda la agenda y sonríe. «Acepto la pausa». Se quedan conversando con calma.',art:'uar/yone-avatar.webp'}
    ]
  };
  const imagePaths=new Set(ids.flatMap(id=>[fs[id].image,fs[id].asset,...giftOptions[id].map(g=>g.art)]));
  const validKind=new Set(['cafe','walk','gift']);
  function readRaw(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
  function readMemories(){
    const records=readRaw(KEY,[]);if(!Array.isArray(records))return [];
    const seen=new Set();
    return records.filter(r=>r&&typeof r.id==='string'&&r.id.length<220&&ids.includes(r.pair)&&validKind.has(r.kind)&&typeof r.title==='string'&&typeof r.detail==='string'&&!seen.has(r.id)&&seen.add(r.id)).slice(-100)
  }
  function addMemory(record){
    const records=readMemories();if(records.some(r=>r.id===record.id))return true;
    records.push(record);
    try{localStorage.setItem(KEY,JSON.stringify(records.slice(-100)));return true}catch{return false}
  }
  // Saved legacy outcomes are authoritative. The fireworks key does not distinguish
  // accepted confessions with an embrace from accepted confessions without one.
  // Use neutral pair artwork and do not claim the player chose an embrace.
  function allMemories(){
    const records=readMemories().slice().reverse(), present=new Set(records.map(r=>r.id)),
      fireworks=readRaw('kda-uar-fireworks-v1',{}), festival=readRaw('kda-uar-festival-games-v1',{}),
      push=r=>{if(!present.has(r.id)){records.push(r);present.add(r.id)}};
    for(const id of ids){
      const f=fs[id],story=FIREWORKS_STORIES[id];
      if(Array.isArray(fireworks?.[id])&&fireworks[id].includes(0))
        push({id:'legacy-fireworks-'+id,pair:id,kind:'fireworks',title:story.title,detail:story.choices[0][1]+' '+story.reward,image:f.image});
      const outcomes=festival?.dates?.[id];
      if(Array.isArray(outcomes))for(const v of ['cita','amistad'])if(outcomes.includes(v))
        push({id:'legacy-festival-'+id+'-'+v,pair:id,kind:'festival',title:v==='cita'?'Cita en el festival':'Paseo de amigos en el festival',detail:labels[id]+' '+(v==='cita'?'eligieron compartir una cita en el Festival de chispas.':'eligieron disfrutar de un paseo amistoso entre las luces.')+' Este recuerdo es parte de su aventura guardada.',image:f.image});
    }
    // Derive cards only from earned endings, without rewriting save data or
    // assuming an optional hug was chosen. Replays never update quest progress.
    for(const ending of reconnect.endings){
      push({id:'legacy-reconnect-'+ending,pair:'kayn',kind:'reconnect',ending,
        title:ending==='novios'?'Volver a conectar · Novios de nuevo':'Volver a conectar · Un paso a la vez',
        detail:'Recuerdo de una conversación importante entre Akali y Kayn. Puedes volver a ver la discusión y este final sin cambiar tu partida.',image:fs.kayn.image});
    }
    return records
  }
  const kindLabels={reconnect:'💌 Historia',cafe:'🍜 Cafetería',walk:'🌸 Paseo',gift:'🎁 Regalo',fireworks:'🎆 Fuegos',festival:'🎡 Festival'};
  const node=document.createElement('div');node.id='uar-date-album-dialog';node.className='overlay';node.hidden=true;
  node.innerHTML='<div class="box da-box" role="dialog" aria-modal="true" aria-labelledby="da-title"><div class="eyebrow">UAR · Recuerdos de fantasía</div><h2 id="da-title"></h2><div id="da-content"></div><button type="button" class="close" id="da-close">Volver al mundo</button></div>';
  document.body.append(node);
  const css=document.createElement('style');css.textContent=`
#uar-date-album-dialog .da-box{max-width:440px;max-height:91vh;max-height:91dvh;padding:14px;background:linear-gradient(165deg,#fff9f1,#fcf1ff);color:#463755}
#uar-date-album-dialog [data-da-card]{display:flex;flex-direction:column;gap:7px;align-items:flex-start;min-width:0;padding:6px;text-align:left;background:#fffafd;border-radius:12px;border:1px solid #d5bdde;color:#583c6d;box-shadow:0 3px 10px #51356d16;font-size:12px}
#uar-date-album-dialog [data-da-card] img{width:100%;height:102px;object-fit:cover;border-radius:8px;background:#ead5ec}
#uar-date-album-dialog [data-da-card] img.portrait{object-fit:contain;object-position:center}
#uar-date-album-dialog .da-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:12px}
#uar-date-album-dialog .da-card-type{font-size:11px;color:#88669b}#uar-date-album-dialog .da-card-title{font-size:13px;font-weight:850;line-height:1.25;overflow-wrap:anywhere}
#uar-date-album-dialog .da-filter{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 11px}
#uar-date-album-dialog .da-filter button{font-size:11px;border-radius:999px;padding:6px 9px;min-height:44px;background:#fffafd;box-shadow:none}
#uar-date-album-dialog .da-filter button[aria-pressed=true]{background:#e8c9f5;border-color:#ac81c2;color:#553568}
#uar-date-album-dialog .da-banner{border-radius:13px;background:linear-gradient(135deg,#f6d9ec,#e9d7fd);padding:12px;color:#634679;font-size:13px;font-weight:750;line-height:1.4}
#uar-date-album-dialog .da-scene{width:100%;height:clamp(150px,32vh,245px);object-fit:cover;object-position:center 25%;border-radius:13px;display:block;background:linear-gradient(135deg,#f0d6eb,#c6b1e7);border:1px solid #d0b1e0}
#uar-date-album-dialog .da-scene.portrait{object-fit:contain;object-position:center top}
#uar-date-album-dialog .da-line{font-size:15px;line-height:1.45;padding:10px 12px;border-radius:12px;background:#f3e2f8;white-space:pre-line}
#uar-date-album-dialog .da-gift-list{display:grid;gap:8px;margin-top:10px}
#uar-date-album-dialog .da-gift-list button{padding:10px 12px;display:block;text-align:left;width:100%;font-size:14px;border-radius:12px;background:#fff8ed;border-color:#dec4bd}
#uar-date-album-dialog .da-gift-list small{display:block;margin-top:4px;font-size:11px;color:#846778;font-weight:600;line-height:1.35}
#uar-date-album-dialog .da-actions{display:grid;gap:7px;margin-top:10px}
#uar-date-album-dialog .da-actions button{text-align:left;font-size:13px;background:#ead5f5;border-radius:12px}
#uar-date-album-dialog .da-empty{padding:24px 12px;text-align:center;border:1px dashed #c9aad9;border-radius:12px;background:#fff8ed;margin-top:12px;line-height:1.45;color:#76568d}
#uar-date-album-dialog .da-reaction{position:relative}
#uar-date-album-dialog .da-sparkles{position:absolute;right:12px;top:12px;padding:7px 11px;border-radius:999px;background:#fff7e5dd;font-weight:850;font-size:16px;color:#91649b;animation:da-pop .5s ease-out}
@keyframes da-pop{from{opacity:0;transform:scale(.65) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@media(prefers-reduced-motion:reduce){#uar-date-album-dialog .da-sparkles{animation:none}}
@media(max-height:540px){#uar-date-album-dialog .da-box{max-height:95vh;max-height:95dvh}#uar-date-album-dialog .da-scene{height:135px}}
#date-album-shortcut{padding:7px 10px;min-height:39px;font-size:12px;background:#ffe9f5;border-color:#d8badd}
`;document.head.append(css);
  const content=node.querySelector('#da-content'),heading=node.querySelector('#da-title');
  function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
  function btn(txt,fn,data){
    const e=el('button','',txt);e.type='button';e.onclick=fn;
    if(data)e.dataset.daAction=data;return e
  }
  function img(path,pair,portrait=false){const i=el('img',portrait?'da-scene portrait':'da-scene');i.alt=labels[pair];i.src=imagePaths.has(path)?path:fs[pair].image;i.onerror=()=>{i.onerror=null;i.src=fs[pair].image};return i}
  function stage(title){heading.textContent=title;content.replaceChildren();node.querySelector('.da-box').scrollTop=0}
  function close(){node.hidden=true;clearMove();updateHUD()}
  function open(){clearMove();node.hidden=false}
  node.querySelector('#da-close').onclick=close;
  const oldModal=modalOpen;
  modalOpen=function(){return !node.hidden||oldModal.apply(this,arguments)};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!node.hidden)close()});
  const shortcut=btn('📸 Álbum',()=>{if(modalOpen()||activeBeat)return;open();showAlbum('all')},'album-open');shortcut.id='date-album-shortcut';
  document.querySelector('.top-actions').append(shortcut);
  function showAlbum(filter='all'){
    const records=allMemories(),list=filter==='all'?records:records.filter(r=>r.pair===filter);
    stage('📸 Álbum de recuerdos');
    const banner=el('div','da-banner',records.length+' recuerdos guardados · Solo aparecen los momentos que ya encontraste.');
    content.append(banner);
    const filters=el('div','da-filter');filters.setAttribute('aria-label','Filtrar recuerdos por pareja');
    for(const id of ['all',...ids]){const button=btn(id==='all'?'Todos':pairIcons[id]+' '+labels[id],()=>showAlbum(id),'filter-'+id);button.setAttribute('aria-pressed',String(filter===id));filters.append(button)}
    content.append(filters,el('div','da-card-type',list.length+' en esta colección'));
    if(!list.length){content.append(el('div','da-empty','Este álbum todavía está vacío. Busca encuentros, paseos, regalos o una cita para coleccionar su recuerdo.'));return}
    const grid=el('div','da-grid');
    for(const r of list){const card=btn('',()=>detail(r,filter),'memory-'+r.id);card.dataset.daCard=r.id;const cover=img(r.image,r.pair,r.kind===GIFT);cover.loading='lazy';card.append(cover,el('span','da-card-type',kindLabels[r.kind]+' · '+labels[r.pair]),el('span','da-card-title',r.title));grid.append(card)}
    content.append(grid)
  }
  function detail(r,filter){
    stage(r.title);content.append(img(r.image,r.pair,r.kind===GIFT),el('div','speaker',kindLabels[r.kind]+' · '+labels[r.pair]),el('p','da-line',r.detail));
    const actions=el('div','da-actions');
    if(r.kind==='reconnect'&&reconnect.endings.includes(r.ending)){
      actions.append(btn('🎬 Repetir escena',()=>{close();replayReconnectEnding(r.ending)},'reconnect-replay'));
    }
    actions.append(btn('📸 Regresar al álbum',()=>showAlbum(filter),'album-back'));content.append(actions)
  }
  function showGifts(f){
    stage('🎁 Elegir un detalle');content.append(img(f.image,f.id),el('p','da-line','Elige un detalle hecho a mano para '+f.name+'. Es gratis, y no tiene que regalar nada a cambio. También puedes pasar sin elegir.'));
    const list=el('div','da-gift-list');
    for(const g of giftOptions[f.id]){
      const b=btn(g.name,()=>offerGift(f,g),'gift-'+g.id);
      b.append(el('small','',g.note));list.append(b)
    }
    content.append(list)
  }
  function offerGift(f,g){
    stage('🎁 '+g.name);content.append(img(f.image,f.id),el('p','da-line',IDOLS[f.pair].name+': «Hice un pequeño detalle para ti, '+f.name+'. ¿Te gustaría recibirlo?»'));
    const a=el('div','da-actions');a.append(btn('Entregar el regalo',()=>reactGift(f,g),'gift-confirm'),btn('Elegir otro',()=>showGifts(f),'gift-back'),btn('Dejarlo para otra ocasión',close,'gift-cancel'));content.append(a)
  }
  function reactGift(f,g){
    const record={id:'gift-'+f.id+'-'+g.id,pair:f.id,kind:GIFT,title:g.title,detail:g.line,image:g.art,when:Date.now()},ok=addMemory(record);
    stage('✨ '+g.title);const scene=el('div','da-reaction');scene.append(img(g.art,f.id,true),el('span','da-sparkles',f.id==='kayn'?'😳 ✨':'🎁 ✨'));content.append(scene,el('div','speaker',labels[f.id]),el('p','da-line',g.line));
    content.append(el('div','da-banner',ok?'📸 Recuerdo guardado en el álbum.':'Puedes ver el recuerdo ahora; no se pudo guardar en el dispositivo.'));
    const a=el('div','da-actions');a.append(btn('📸 Ver álbum',()=>showAlbum(f.id),'gift-album'),btn('Elegir otro regalo',()=>showGifts(f),'gift-back'));content.append(a)
  }
  const priorAdd=addRainButton;
  addRainButton=function(f){
    priorAdd.apply(this,arguments);if(!f||f.pair!==idol||!giftOptions[f.id])return;
    const gift=btn('🎁 Elegir un regalo',()=>{closeEncounter();open();showGifts(f)});gift.dataset.next='date-gifts';
    const album=btn('📸 Álbum de recuerdos',()=>{closeEncounter();open();showAlbum(f.id)});album.dataset.next='date-album';
    $('encounter-choices').append(gift,album)
  };
})();

// Optional 3D perspective on the existing UAR world. Rendering is separate
// from movement, conversations and all save keys. Only scenery is modeled;
// idols retain their approved illustrated walking/blink/wave frames.
function installReliefWorld(){
 const toggle=document.createElement('button');toggle.id='relief-toggle';toggle.type='button';toggle.textContent='🏔️ Mundo 3D';toggle.setAttribute('aria-pressed','false');document.querySelector('.top-actions').append(toggle);
 const controls=document.createElement('div');controls.id='relief-controls';controls.hidden=true;controls.innerHTML='<button type="button" data-relief="left" aria-label="Girar cámara a la izquierda">↶</button><button type="button" data-relief="reset" aria-label="Cámara inicial">0°</button><button type="button" data-relief="right" aria-label="Girar cámara a la derecha">↷</button><button type="button" data-relief="tilt" aria-label="Cambiar inclinación">⛰</button><button type="button" data-relief="zoom" aria-label="Acercar o alejar">🔍</button>';document.body.append(controls);
 const css=document.createElement('style');css.textContent='#relief-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}#relief-canvas[hidden],#relief-controls[hidden]{display:none!important}#relief-controls{position:absolute;right:10px;top:140px;display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:245px}#relief-controls button{min-height:42px;min-width:41px;padding:5px 8px;background:#fff3ddea;font-size:16px}#relief-toggle[aria-pressed=true]{background:#d8edcf;border-color:#a2c594}@media(max-height:540px){#relief-controls{top:106px;max-width:245px}}@media(max-width:600px) and (orientation:portrait){#relief-controls{top:179px;max-width:215px}}';document.head.append(css);
 let active=false,loading=false,api=null,yaw=0,pitch=.43,dist=4.5,drag=null;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function off(){active=false;drag=null;toggle.textContent='🏔️ Mundo 3D';toggle.setAttribute('aria-pressed','false');controls.hidden=true;if(api)api.canvas.hidden=true;canvas.style.visibility='';clearMove();body.dataset.reliefMode='2d';try{localStorage.setItem('kda-uar-relief-view','2d')}catch{}}
 function on(){active=true;api.canvas.hidden=false;canvas.style.visibility='hidden';controls.hidden=false;toggle.textContent='🗺️ Vista 2D';toggle.setAttribute('aria-pressed','true');body.dataset.reliefMode='3d';clearMove();try{localStorage.setItem('kda-uar-relief-view','3d')}catch{}api.resize();toast('🏔️ Arrastra para girar · toca el suelo o usa las flechas')}
 async function enable(){
  if(active){off();return}if(loading||modalOpen())return;
  if(api){on();return}loading=true;toggle.disabled=true;toggle.textContent='🏔️ Cargando…';
  try{const [T,{createAnimeVolume}]=await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'),import('./anime-volume.js')]);api=build(T,createAnimeVolume);on()}
  catch(e){console.warn('Relieve UAR no disponible',e);off();toast('No se pudo abrir 3D. Tu mundo 2D sigue disponible.')}
  finally{loading=false;toggle.disabled=false;if(!active)toggle.textContent='🏔️ Reintentar 3D'}
 }
 toggle.onclick=enable;
 controls.addEventListener('click',e=>{const k=e.target.closest('[data-relief]')?.dataset.relief;if(!active||!k)return;if(k==='left')yaw-=Math.PI/4;else if(k==='right')yaw+=Math.PI/4;else if(k==='reset'){yaw=0;pitch=.43;dist=4.5}else if(k==='tilt')pitch=pitch>.85?.4:pitch+.27;else if(k==='zoom')dist=dist>7?4.5:dist+1.65;target=null;clearMove()});
 // Replace only keyboard/D-pad direction in 3D. Tap targets remain world XY.
 reliefDirection=(dx,dy)=>active?{dx:dx*Math.cos(yaw)+dy*Math.sin(yaw),dy:-dx*Math.sin(yaw)+dy*Math.cos(yaw)}:{dx,dy};
 function build(T,volume){
  const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.outputColorSpace=T.SRGBColorSpace;r.setClearColor('#bfdbe8');r.domElement.id='relief-canvas';r.domElement.hidden=true;r.domElement.setAttribute('aria-label','Vista 3D del mundo UAR; arrastra para girar la cámara');canvas.after(r.domElement);
  const scene=new T.Scene();scene.background=new T.Color('#b9dceb');scene.fog=new T.FogExp2('#c6dce6',.037);
  const camera=new T.PerspectiveCamera(54,1,.06,75),ray=new T.Raycaster(),pointer=new T.Vector2(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const hemi=new T.HemisphereLight('#fff5df','#a3ba9b',1.35);scene.add(hemi);const sun=new T.DirectionalLight('#fff4db',1.55);sun.position.set(-8,16,10);scene.add(sun);
  const s=.01,H=(x,z)=>reliefHeight(x*100,z*100)*s;
  // Real terrain triangulation with gently walkable slopes, not an image plane.
  const geom=new T.PlaneGeometry(WIDTH*s,HEIGHT*s,126,88);geom.rotateX(-Math.PI/2);geom.translate(WIDTH*s/2,0,HEIGHT*s/2);const p=geom.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i)));geom.computeVertexNormals();
  const groundMap=new T.CanvasTexture(terrain);groundMap.colorSpace=T.SRGBColorSpace;groundMap.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
  const land=new T.Mesh(geom,new T.MeshLambertMaterial({map:groundMap,color:'#f6fff0'}));scene.add(land);
  // Distant silhouettes outside the explorable area are actual geometry.
  const rand=seeded(70819);
  function mountain(x,z,w,h,d){const g=new T.SphereGeometry(1,20,12);const q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setY(i,Math.max(-.12,y)*(.86+rand()*.20));}g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:['#91b3a4','#8ea9a0','#a4b8ab'][Math.floor(rand()*3)]}));m.position.set(x,-.7,z);m.scale.set(w,h,d);scene.add(m)}
  for(let i=0;i<22;i++){const a=i/22*6.28,x=10.5+Math.cos(a)*(26+rand()*4),z=7.3+Math.sin(a)*(22+rand()*4);mountain(x,z,5.5+rand()*5,4+rand()*5,4.8+rand()*4)}
  const surround=new T.Mesh(new T.PlaneGeometry(115,115),new T.MeshLambertMaterial({color:'#adca9d'}));surround.rotation.x=-Math.PI/2;surround.position.set(10.5,-.2,7.3);scene.add(surround);
  // Original painted scenery, with the same volumetric constructions already
  // used by the main game. Foliage now also has three-dimensional pine groves.
  const textures=new Map(),loader=new T.TextureLoader();
  function textureFor(path){if(!textures.has(path)){const t=loader.load(path,()=>{},undefined,()=>{});t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;textures.set(path,t)}return textures.get(path)}
  const objects=[];
  // Foliage is a real three-dimensional crown, not the generic back of a
  // flat tree card. Painted dots, irregular leaf lobes and branching trunks
  // preserve the pink blossom / broadleaf palettes of the original art.
  const bark=new T.MeshLambertMaterial({color:'#866045'}),branchGeo=new T.CylinderGeometry(.85,1,1,9);
  const crowns=new Map(),lobeGeo=new T.SphereGeometry(1,16,12);
  const lp=lobeGeo.attributes.position,lc=[];
  for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),a=Math.atan2(z,x),r=1+.10*Math.sin(5*a+4*y)*Math.cos(5*y)+.045*Math.cos(13*a-5*y);lp.setXYZ(i,x*r,y*r,z*r);const c=.76+.20*(y+1)/2+.035*Math.sin(23*x+17*z);lc.push(c,c,c)}
  lobeGeo.setAttribute('color',new T.Float32BufferAttribute(lc,3));lobeGeo.computeVertexNormals();
  function crownMaterial(pink){const key=pink?'pink':'green';if(crowns.has(key))return crowns.get(key);const c=document.createElement('canvas');c.width=c.height=256;const ct=c.getContext('2d'),rng=seeded(pink?1201:1202),colors=pink?['#de92ae','#f5b7d2','#f8cedf','#fff0f4','#e5a0c7']:['#719857','#96ba73','#b9d589','#e4e9ae','#86ac66'];ct.fillStyle=colors[1];ct.fillRect(0,0,256,256);for(let i=0;i<2400;i++){ct.fillStyle=colors[i%5];let x=rng()*256,y=rng()*256,w=1+rng()*3.5;ct.beginPath();ct.ellipse(x,y,w,w*.7,rng()*6.28,0,6.28);ct.fill()}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.MeshLambertMaterial({map:tex,vertexColors:true});crowns.set(key,m);return m}
  function sculptTree(w,h,pink){const group=new T.Group(),rng=seeded(Math.floor(w*1000)+Math.floor(h*1000)),mat=crownMaterial(pink);
   const limb=(x1,y1,z1,x2,y2,z2,r)=>{const a=V(x1,y1,z1),b=V(x2,y2,z2),delta=b.clone().sub(a),m=new T.Mesh(branchGeo,bark);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),delta.clone().normalize());m.scale.set(r,delta.length(),r);group.add(m)};
   limb(0,0,0,-w*.035,h*.46,w*.025,w*.047);limb(-w*.035,h*.38,w*.025,w*.05,h*.77,0,w*.035);
   for(let i=0;i<6;i++){const a=i*2.399,rr=w*(.17+rng()*.11);limb(0,h*.3,0,Math.cos(a)*rr,h*(.63+rng()*.13),Math.sin(a)*rr,w*(.022+rng()*.013))}
   const leaves=new T.InstancedMesh(lobeGeo,mat,43);for(let i=0;i<43;i++){const a=i*2.399,ring=i===0?0:(.13+rng()*.24),o=new T.Object3D();o.position.set(Math.cos(a)*w*ring,h*(.66+.23*(1-ring/.38)+rng()*.12),Math.sin(a)*w*ring*.78);o.rotation.set(rng()*.4,a,rng()*.22);o.scale.set(w*(.088+rng()*.055),h*(.075+rng()*.07),w*(.095+rng()*.045));o.updateMatrix();leaves.setMatrixAt(i,o.matrix)}group.add(leaves);return group
  }
  for(const prop of scenery){const path='scenery/'+prop.asset+'.webp',im=image(path);const aspect=()=>im.naturalWidth&&im.naturalHeight?im.naturalWidth/im.naturalHeight:1.1;
   const add=()=>{if(!loaded(im))return;const h=prop.h*s,w=h*aspect(),isTree=prop.asset.includes('tree'),group=isTree?sculptTree(w,h,prop.asset==='tree'):volume(T,{name:prop.asset,width:w,height:h,texture:textureFor(path)});if(!group)return;
    group.position.set(prop.x*s,H(prop.x*s,prop.y*s),prop.y*s-(group.userData.frontZ||0));scene.add(group);objects.push({group,x:prop.x*s,z:prop.y*s,radius:w*.52,tree:prop.asset.includes('tree')})};
   if(loaded(im))add();else im.addEventListener('load',add,{once:true})
  }
  const pineMaterial=[new T.MeshLambertMaterial({color:'#477c66'}),new T.MeshLambertMaterial({color:'#699a6d'}),new T.MeshLambertMaterial({color:'#8db67a'})],trunkMat=new T.MeshLambertMaterial({color:'#805c43'}),coneGeo=new T.ConeGeometry(1,1,9,1),cylinderGeo=new T.CylinderGeometry(.13,.20,1,8);
  const pinePositions=[];
  // Concentrate extra vegetation along the ridges, away from paths and objectives.
  for(let i=0;i<260;i++){const x=92+rand()*(WIDTH-184),z=85+rand()*(HEIGHT-170),k=terrainKind(x,z);if((k!=='forest'&&k!=='meadow'&&k!=='amber')||waterAt(x,z)||lagoons.some(l=>lakeDistance(l,x,z)<1.23)||scenery.some(p=>Math.hypot(p.x-x,p.y-z)<94)||pinePositions.some(p=>Math.hypot(p.x-x,p.z-z)<66))continue;pinePositions.push({x,z,h:1.35+rand()*1.35})}
  function pine(x,z,h,i){const group=new T.Group();group.position.set(x*s,H(x*s,z*s),z*s);const trunk=new T.Mesh(cylinderGeo,trunkMat);trunk.position.y=h*.25;trunk.scale.set(.5,h*.5,.5);group.add(trunk);for(let j=0;j<4;j++){const m=new T.Mesh(coneGeo,pineMaterial[(j+i)%3]);m.position.y=h*(.38+j*.18);const w=h*(.29-j*.045);m.scale.set(w,h*(.50-j*.045),w);m.rotation.y=i*.73+j*.4;group.add(m)}scene.add(group);objects.push({group,x:x*s,z:z*s,radius:h*.38,tree:true})}
  pinePositions.forEach((q,i)=>pine(q.x,q.z,q.h,i));
  // Low grassy tufts use instancing; no new collision obstacles for old quests.
  const tuftGeo=new T.ConeGeometry(.022,.12,3),tuftMat=new T.MeshLambertMaterial({color:'#6f9d63',side:T.DoubleSide}),tuft=new T.InstancedMesh(tuftGeo,tuftMat,450);let n=0;
  for(let i=0;i<1100&&n<450;i++){const x=rand()*WIDTH,z=rand()*HEIGHT,k=terrainKind(x,z);if(!['meadow','forest','garden','amber'].includes(k)||waterAt(x,z)||scenery.some(v=>Math.hypot(v.x-x,v.y-z)<75))continue;const o=new T.Object3D();o.position.set(x*s,H(x*s,z*s)+.045,z*s);o.rotation.z=(rand()-.5)*.7;o.scale.set(1+rand()*.9,.5+rand()*.75,1);o.updateMatrix();tuft.setMatrixAt(n++,o.matrix)}tuft.count=n;scene.add(tuft);
  const waterMat=new T.MeshPhongMaterial({color:'#8cd8d9',transparent:true,opacity:.46,shininess:95,specular:'#dfffff',side:T.DoubleSide,depthWrite:false});
  const waterMeshes=[],lineMat=new T.LineBasicMaterial({color:'#e6fff4',transparent:true,opacity:.6});
  function lakeMesh(l){const verts=[l.x*s,H(l.x*s,l.y*s)+.025,l.y*s],indices=[];for(let i=0;i<=80;i++){let a=i*6.28/80,k=(1+.055*Math.sin(a*3+.8)+.035*Math.cos(a*5))*.91,x=(l.x+Math.cos(a)*l.rx*k)*s,z=(l.y+Math.sin(a)*l.ry*k)*s;verts.push(x,H(x,z)+.025,z);if(i>0)indices.push(0,i,i+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();const mesh=new T.Mesh(g,waterMat);scene.add(mesh);waterMeshes.push(mesh)}
  lagoons.forEach(lakeMesh);
  // Flowing river water is a continuous triangulated ribbon, not a background decal.
  for(const river of rivers){const v=[],indices=[];for(let i=0;i<river.nodes.length;i++){const q=river.nodes[i],a=river.nodes[Math.max(0,i-1)],b=river.nodes[Math.min(river.nodes.length-1,i+1)],angle=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;for(const sign of [-1,1]){let x=(q.x+Math.cos(angle)*river.width*.44*sign)*s,z=(q.y+Math.sin(angle)*river.width*.44*sign)*s;v.push(x,H(x,z)+.03,z)}if(i>0){const j=i*2;indices.push(j-2,j-1,j,j-1,j+1,j)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices);g.computeVertexNormals();scene.add(new T.Mesh(g,waterMat))}
  const glints=[];for(const l of lagoons)for(let i=0;i<8;i++){let a=rand()*6.28,d=rand()*.68,x=(l.x+Math.cos(a)*l.rx*d)*s,z=(l.y+Math.sin(a)*l.ry*d)*s;const g=new T.BufferGeometry().setFromPoints([V(-.12,0,0),V(.08,0,.02),V(.21,0,0)]),m=new T.Line(g,lineMat);m.position.set(x,H(x,z)+.052,z);scene.add(m);glints.push({m,x,z,phase:rand()*6.28})}
  for(const river of rivers)for(let i=2;i<river.nodes.length;i+=5){const q=river.nodes[i],g=new T.BufferGeometry().setFromPoints([V(-.05,0,0),V(.09,0,.02),V(.16,0,0)]),m=new T.Line(g,lineMat);m.position.set(q.x*s,H(q.x*s,q.y*s)+.05,q.y*s);scene.add(m);glints.push({m,x:q.x*s,z:q.y*s,phase:rand()*6.28})}
  // Approved 2D character cels remain the same; face the camera, animate with
  // the existing walk/idle/blink/wave poses. No substitute generic human mesh.
  function sprite(){const c=document.createElement('canvas');c.width=384;c.height=512;const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.04,depthWrite:false}));sprite.center.set(.5,0);scene.add(sprite);return {sprite,c,ctx:c.getContext('2d'),tex,key:''}}
  function cel(o,im,frame,dir,key,height){if(!loaded(im))return;if(o.key===key)return;o.key=key;
   const sw=frame===null?im.naturalWidth:im.naturalWidth/4,sh=frame===null?im.naturalHeight:im.naturalHeight/4;const c=o.c,ct=o.ctx;ct.clearRect(0,0,c.width,c.height);ct.save();if(dir<0){ct.translate(c.width,0);ct.scale(-1,1)}ct.drawImage(im,0,frame===null?0:frame*sh,sw,sh,0,0,c.width,c.height);ct.restore();o.tex.needsUpdate=true;o.sprite.scale.set(height*sw/sh,height,1)}
  const hero=sprite(),actors=new Map(FRIENDS.map(f=>[f.id,sprite()]));
  function label(text,tint='#563b6f'){const c=document.createElement('canvas');c.width=512;c.height=104;const c2=c.getContext('2d');c2.fillStyle='#fff9ed';roundedRect(c2,6,6,500,92,25);c2.fill();c2.strokeStyle='#cdb5df';c2.lineWidth=5;c2.stroke();c2.fillStyle=tint;c2.textAlign='center';c2.font='bold 42px system-ui';c2.fillText(text,256,67,480);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));o.scale.set(Math.min(2.2,.12*text.length+.38),.34,1);scene.add(o);return o}
  const nameLabels=new Map(FRIENDS.map(f=>[f.id,label(f.name)]));
  const markerSprites=new Map();
  function marker(o){const key=o.key+':'+o.icon+':'+o.title;let sp=markerSprites.get(key);if(!sp){sp=label(o.icon+' '+o.title);markerSprites.set(key,sp)}sp.visible=true;sp.position.set(o.x*s,H(o.x*s,o.y*s)+.58,o.y*s)}
  // Signposts are volumetric posts + label sprites.
  const signObjects=[];for(const sign of signs){const q=label(sign.label),x=sign.x*s,z=sign.y*s;q.scale.multiplyScalar(.72);q.position.set(x,H(x,z)+.65,z);const pole=new T.Mesh(cylinderGeo,trunkMat);pole.position.set(x,H(x,z)+.25,z);pole.scale.set(.22,.5,.22);scene.add(pole);signObjects.push({label:q,pole,x,z})}
  const ring=new T.Mesh(new T.RingGeometry(.205,.24,32),new T.MeshBasicMaterial({color:'#d9a5ff',side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);
  function resize(){const w=innerWidth,h=innerHeight;r.setSize(w,h,false);camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix()}
  addEventListener('resize',resize);resize();
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();off();api=null;toast('La vista 3D se pausó. Puedes seguir explorando en 2D.');r.domElement.remove()});
  r.domElement.addEventListener('pointerdown',e=>{if(!active||modalOpen())return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,y:e.clientY,prevX:e.clientX,prevY:e.clientY,moved:false};r.domElement.setPointerCapture(e.pointerId);clearMove()});
  r.domElement.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||modalOpen())return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)drag.moved=true;if(drag.moved){yaw-=(e.clientX-drag.prevX)*.009;pitch=clamp(pitch+(e.clientY-drag.prevY)*.005,.26,1.24)}drag.prevX=e.clientX;drag.prevY=e.clientY});
  r.domElement.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const was=drag;drag=null;if(was.moved||modalOpen())return;const rect=r.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObject(land)[0];if(hit){target={x:clamp(hit.point.x*100,80,WIDTH-80),y:clamp(hit.point.z*100,80,HEIGHT-80)};keys.clear()}});
  r.domElement.addEventListener('pointercancel',()=>{drag=null});r.domElement.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();dist=clamp(dist+e.deltaY*.003,3.8,10.5)},{passive:false});
  let lastFrame=0;
  function paint(){
   if(!active)return;const now=performance.now();if(now-lastFrame<28)return;lastFrame=now;
   const x=player.x*s,z=player.y*s,y=H(x,z);const idle=image(pathFor(idol)),a=image('animations/'+IDOLS[idol].asset+'.webp'),frame={'step-left':0,'step-right':1,blink:2,wave:3}[pose]??null,animated=frame!==null&&loaded(a);
   cel(hero,animated?a:idle,animated?frame:null,player.dir,idol+':'+pose+':'+player.dir+':'+animated,1.54);hero.sprite.position.set(x,y+.035,z);ring.position.set(x,y+.04,z);
   for(const f of FRIENDS){const o=actors.get(f.id),im=(f.id==='kayn'&&idol==='akali'&&distance(player,f)<160)?image(blushPath):image(f.asset);cel(o,im,null,1,f.id+im.src,1.54);const fx=f.x*s,fz=f.y*s,fy=H(fx,fz);o.sprite.position.set(fx,fy+.025,fz);nameLabels.get(f.id).position.set(fx,fy+1.75,fz)}
   for(const sp of markerSprites.values())sp.visible=false;for(const markerData of spatialMarkers)marker(markerData);
   const horiz=Math.cos(pitch)*dist,cx=x+Math.sin(yaw)*horiz,cz=z+Math.cos(yaw)*horiz;let cy=y+Math.sin(pitch)*dist+.65;
   // Raise the orbit on steep slopes to keep the line of sight above real land.
   for(let i=1;i<=8;i++){const t=i/8,ground=H(x+(cx-x)*t,z+(cz-z)*t)+.27;cy=Math.max(cy,y+.99+(ground-y-.99)/t)}
   camera.position.set(cx,cy,cz);camera.lookAt(x,y+.99,z);
   // Avoid hiding the player behind a nearby canopy when the orbit faces a tree.
   for(const sign of signObjects){const d=Math.hypot(sign.x-x,sign.z-z);sign.label.visible=d>1.25;sign.pole.visible=d>1.25}
   for(const item of objects){const dx=item.x-x,dz=item.z-z,front=dx*Math.sin(yaw)+dz*Math.cos(yaw),side=Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw));const occludes=front>.06&&front<horiz+(item.radius||.5)*.55&&side<(item.radius||.5)+.28;item.group.visible=!occludes}
   if(!reduce)for(const g of glints){g.m.position.x=g.x+Math.sin(elapsed*.9+g.phase)*.075;g.m.position.z=g.z+Math.cos(elapsed*.5+g.phase)*.025}
   body.dataset.reliefYaw=yaw.toFixed(2);body.dataset.reliefHeight=y.toFixed(2);body.dataset.reliefPitch=pitch.toFixed(2);body.dataset.reliefMarkers=String(spatialMarkers.length);body.dataset.reliefPines=String(pinePositions.length);r.render(scene,camera)
  }
  return {canvas:r.domElement,paint,resize}
 }
 const prevDraw=draw;draw=function(){prevDraw();if(active&&api)try{api.paint()}catch(e){console.warn(e);off();toast('Volviendo a la vista 2D.')}};
 let remembered=false;try{remembered=localStorage.getItem('kda-uar-relief-view')==='3d'}catch{}if(new URLSearchParams(location.search).get('relieve')==='1'||remembered)enable();
}
installReliefWorld();
