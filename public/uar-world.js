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
 {asset:'valley-tree',x:210,y:280,h:225},{asset:'valley-tree',x:1900,y:320,h:225},{asset:'valley-tree',x:235,y:1210,h:240},{asset:'valley-tree',x:1880,y:1240,h:240}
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
 $('world-help').textContent=!artReady?(failedImages.has(pathFor(idol))||failedImages.has('animations/'+IDOLS[idol].asset+'.webp')?'No cargó el dibujo. Puedes caminar.':'Cargando dibujos… Puedes caminar.'):near?'¡Estás cerca!':'Flechas o toca el camino.';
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
function replayReconnectScenes(){reconnectDisagreement(()=>{if(reconnect.endings.includes('novios'))reconnectReunion(closeEncounter);else reconnectTime(closeEncounter)})}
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
function ground(){
 const g=t.createLinearGradient(0,0,2100,1460);g.addColorStop(0,'#a5c7b5');g.addColorStop(.48,'#c9d6b7');g.addColorStop(1,'#bcbfd9');t.fillStyle=g;t.fillRect(0,0,WIDTH,HEIGHT);
 // Four landscaped zones blended into a continuous walkable town.
 for(const [x,y,r,inner,outer] of [[535,720,450,'#cbdcaf','#c6d6b000'],[1580,720,435,'#b8c7db','#b8c7db00'],[1050,310,380,'#b8d9d6','#b8d9d600'],[1050,1020,510,'#e1d5c7','#e1d5c700'],[1540,1260,330,'#d9c7d0','#d9c7d000']]){
  const g=t.createRadialGradient(x,y,70,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);t.fillStyle=g;t.fillRect(x-r,y-r,2*r,2*r);
 }
 t.lineCap='round';t.lineJoin='round';
 const path=(width,color,route)=>{t.lineWidth=width;t.strokeStyle=color;t.beginPath();route(t);t.stroke()};
 const routes=[
  c=>{c.moveTo(1050,1320);c.bezierCurveTo(1065,1065,1030,900,1050,610);c.lineTo(1050,410)},
  c=>{c.moveTo(1050,1010);c.bezierCurveTo(820,1010,650,930,535,735);c.lineTo(535,600)},
  c=>{c.moveTo(1050,1010);c.bezierCurveTo(1310,1010,1460,930,1580,745);c.lineTo(1580,600)},
  c=>{c.moveTo(1050,1010);c.bezierCurveTo(1230,1080,1400,1100,1510,1280)}
 ];
 for(const route of routes){path(140,'#bdabbd',route);path(131,'#eee2d7',route);path(113,'#f8eddb',route)}
 for(const [x,y,rx,ry,col] of [[535,745,200,150,'#f3e5ca'],[1580,745,215,160,'#ded5f0'],[1050,410,220,151,'#dcebef'],[1050,990,260,200,'#f1e7d6'],[1510,1280,218,135,'#f0d7e1']]){
  t.fillStyle='#b8a4bd';t.beginPath();t.ellipse(x,y,rx+7,ry+7,0,0,Math.PI*2);t.fill();
  t.fillStyle=col;t.beginPath();t.ellipse(x,y,rx,ry,0,0,Math.PI*2);t.fill();
  t.strokeStyle='#ffffff73';t.lineWidth=2;t.beginPath();t.ellipse(x,y,rx-14,ry-14,0,0,Math.PI*2);t.stroke();
 }
 // Decorative small petals and grasses outside the main path, deterministic.
 let seed=21871;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
 for(let i=0;i<1150;i++){
  const x=rand()*WIDTH,y=rand()*HEIGHT;if((x>925&&x<1175)||(y>670&&y<850&&x>380&&x<1740))continue;
  const r=1+rand()*3; t.fillStyle=['#f2c9df','#f9e6a7','#cadfef','#e2c5ed','#789d82'][i%5];t.globalAlpha=.6+rand()*.3;
  if(i%4===0){for(let j=0;j<5;j++){t.beginPath();t.arc(x+Math.cos(j*1.257)*r,y+Math.sin(j*1.257)*r,r*.67,0,Math.PI*2);t.fill()}t.fillStyle='#fff4cc';t.beginPath();t.arc(x,y,r*.4,0,Math.PI*2);t.fill()}
  else {t.beginPath();t.ellipse(x,y,r,Math.max(1,r*.44),rand()*6.28,0,6.28);t.fill()}
 }
 t.globalAlpha=1;
 // Decorative natural boundary; ordinary props do not block the route.
 t.strokeStyle='#849ea4';t.lineWidth=20;roundedRect(t,20,20,WIDTH-40,HEIGHT-40,48);t.stroke();
 t.strokeStyle='#d6ded2';t.lineWidth=4;roundedRect(t,32,32,WIDTH-64,HEIGHT-64,38);t.stroke();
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
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,viewW,viewH);
 ctx.fillStyle='#c4d2cd';ctx.fillRect(0,0,viewW,viewH);
 ctx.save();ctx.translate(viewW/2,viewH/2);ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
 ctx.drawImage(terrain,0,0);
 const current=IDOLS[idol].friend;
 const f=FRIENDS.find(f=>f.id===current),q=saved.journeys[current];
 if(q.active&&!q.done)JOURNEYS[current].points.forEach(([x,y],i)=>{if(!q.found.includes(i)&&screenNear(x,y))drawQuest(f,i,x,y)});
 if(idol==='akali'&&reconnect.stage>=0&&reconnect.stage<3){const p=RECONNECT_POINTS[reconnect.stage];if(screenNear(p.x,p.y)){ctx.save();ctx.fillStyle='#fff4dc';ctx.shadowColor='#ff91c8';ctx.shadowBlur=16;ctx.beginPath();ctx.arc(p.x,p.y-21+Math.sin(elapsed*3)*3,23,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#9964a6';ctx.font='bold 27px system-ui';ctx.textAlign='center';ctx.fillText(p.label,p.x,p.y-12+Math.sin(elapsed*3)*3);ctx.restore()}}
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
  if(!dx&&!dy&&target){dx=target.x-player.x;dy=target.y-player.y;if(Math.hypot(dx,dy)<8){target=null;dx=dy=0}}
 }
 const speed=245,mag=Math.hypot(dx,dy);let moved=0;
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
