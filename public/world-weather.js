// Independent, lightweight world clock and weather renderer.
// No Three.js dependency: its transparent effect is behind the game's HUD.
const SAVE_KEY='kda-world-weather-v1';
const WEATHER_MODE=['auto','despejado','nublado','lluvia'];
const PHASES={amanecer:'Amanecer',día:'Día',atardecer:'Atardecer',noche:'Noche'};
const WEATHER_ICON={despejado:'☀️',nublado:'☁️',lluvia:'🌧️'};
const PHASE_ICON={amanecer:'🌅',día:'☀️',atardecer:'🌇',noche:'🌙'};
const mod=(x,n)=>((x%n)+n)%n;
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const phaseFor=hour=>hour<5?'noche':hour<8?'amanecer':hour<17?'día':hour<20?'atardecer':'noche';
const pad=n=>String(n).padStart(2,'0');
const hourText=hour=>{const minutes=Math.floor(mod(hour,24)*60);return pad(Math.floor(minutes/60))+':'+pad(minutes%60)};

// A predictable, varied four-day weather pattern. Every game day has a
// stretch of rain, clouds either side, and a good clear stretch.
function weatherFor(day,hour){
 const rainStart=[14,9.5,16,11][mod(day-1,4)],duration=[3.5,3,3,4][mod(day-1,4)];
 if(hour>=rainStart&&hour<rainStart+duration)return 'lluvia';
 if(hour>=rainStart-1.5&&hour<rainStart+duration+1.5)return 'nublado';
 return 'despejado';
}

// RGBA stops are intentionally gentle so detailed art remains readable at night.
const TINT_STOPS=[
 [0,[32,33,89,.38],[45,36,89,.24]],
 [4.5,[32,33,89,.38],[45,36,89,.24]],
 [6.5,[239,144,158,.31],[129,113,202,.13]],
 [8.5,[255,224,174,.07],[255,213,147,.025]],
 [12.5,[255,233,184,.035],[239,227,172,.015]],
 [15.8,[255,220,174,.08],[255,218,175,.03]],
 [18,[248,142,127,.30],[181,120,184,.14]],
 [19.5,[140,116,195,.29],[81,57,141,.22]],
 [21.5,[32,33,89,.38],[45,36,89,.24]],
 [24,[32,33,89,.38],[45,36,89,.24]]
];
function tintAt(hour){
 for(let i=1;i<TINT_STOPS.length;i++)if(hour<=TINT_STOPS[i][0]){
  const a=TINT_STOPS[i-1],b=TINT_STOPS[i],t=clamp((hour-a[0])/(b[0]-a[0]),0,1),f=t*t*(3-2*t);
  return [a[1].map((v,j)=>v+(b[1][j]-v)*f),a[2].map((v,j)=>v+(b[2][j]-v)*f)];
 }
 return [TINT_STOPS[0][1].slice(),TINT_STOPS[0][2].slice()];
}
const rgba=c=>'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+c[3].toFixed(3)+')';

function loadSave(key){
 if(!key)return {};
 try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}
}
function element(tag,className,attributes={}){
 const n=document.createElement(tag);if(className)n.className=className;
 for(const [k,v] of Object.entries(attributes))n.setAttribute(k,String(v));return n;
}
const STYLE=`
.world-weather-layer{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;isolation:isolate}
.world-weather-layer[hidden]{display:none!important}
.world-weather-tint,.world-weather-cloud,.world-weather-rain{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.world-weather-tint{will-change:background}
.world-weather-cloud{background:linear-gradient(180deg,rgba(92,119,159,.24),rgba(102,137,174,.10));opacity:0}
.world-weather-rain{display:block}
#world-weather-clock{font-family:system-ui,sans-serif;font-size:11px;line-height:1.2;min-width:62px;padding:7px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#493654;background:#fff4e9f2;border:1px solid #cbb7db;border-radius:15px;box-shadow:0 4px 16px #65477525;pointer-events:auto;touch-action:manipulation;flex:0 1 98px;align-self:flex-start;cursor:pointer;white-space:normal}
#world-weather-clock:focus-visible,.world-weather-pop button:focus-visible{outline:3px solid #7950ac;outline-offset:2px}
#world-weather-clock .ww-clock-time{font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:800}
#world-weather-clock .ww-clock-label{font-size:10px;color:#765782;text-align:center;text-transform:capitalize}
/* Keep the existing top HUD at its original height with the new middle clock. */
#hud.world-weather-hud{align-items:flex-start;gap:6px}
#hud.world-weather-hud>.panel{min-width:0;padding:9px 8px;line-height:1.25;white-space:nowrap;overflow:hidden}
#hud.world-weather-hud>.panel b{font-size:13px}
#hud.world-weather-hud>#switch{padding:9px 8px;font-size:12px;line-height:1.2;min-height:44px}
@media(max-width:420px){#hud.world-weather-hud>.panel{font-size:12px;padding:8px 7px}#hud.world-weather-hud>.panel b{font-size:12px}#hud.world-weather-hud>#switch{padding:8px 7px}}
@media(max-width:360px){#hud.world-weather-hud>.panel b{font-size:11px}#hud.world-weather-hud>.panel{padding:8px 5px}#hud.world-weather-hud>#switch{font-size:11px;padding:8px 5px}}
#world-weather-clock.ww-fixed{position:fixed;z-index:2;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:87px}
#world-weather-clock.ww-fixed:active{transform:translateX(-50%)}
.world-weather-pop{position:fixed;z-index:4;width:min(262px,calc(100vw - 20px));max-height:min(455px,calc(100vh - 32px));overflow:auto;padding:13px;background:#fff8f4fa;border:1px solid #c9b0dc;border-radius:18px;box-shadow:0 13px 50px #49365455;color:#493654;font:13px system-ui,sans-serif;pointer-events:auto}
.world-weather-pop[hidden]{display:none!important}
.world-weather-pop h3{font-size:16px;margin:0 0 5px}
.world-weather-pop p{margin:4px 0 10px;line-height:1.4;color:#785e81}
.world-weather-pop h4{font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin:12px 0 5px;color:#765782}
.world-weather-group{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.world-weather-pop button{display:block;font-family:inherit;font-size:12px;font-weight:700;color:#493654;border:1px solid #d8c4e2;border-radius:10px;background:#efe4f7;box-shadow:none;min-height:38px;padding:6px 8px;white-space:normal;line-height:1.25;touch-action:manipulation}
.world-weather-pop button[aria-pressed=true]{background:#dac6ee;border-color:#9471bd;outline:2px solid #ac8ad1;outline-offset:-2px}
.world-weather-pop .ww-close{background:#f6e9dc;width:100%;margin-top:11px}
@media(max-width:360px){#world-weather-clock{padding:7px 4px;min-width:56px;flex-basis:65px}#world-weather-clock .ww-clock-time{font-size:12px}#world-weather-clock .ww-clock-label{font-size:9px}}
`;

/**
 * @param {Object} options
 * @param {()=>boolean} options.getIndoor returns true while camera is in a room.
 * @param {()=>string} [options.getArea] current area ID (metadata only).
 * @param {HTMLElement} [options.hudParent] existing HUD; inserts the clock before the last control.
 * @param {number} [options.daySeconds=240] real-play seconds per in-game day.
 * @param {number} [options.startHour=8] initial virtual hour for a new save.
 * @param {string|null} [options.storageKey] set null for isolated tests.
 * @returns {{state:object,update:function,advanceHours:function,restUntilMorning:function,setTime:function,setWeather:function,save:function,destroy:function}}
 */
export function createWorldWeather({
 getArea=()=>'',getIndoor=()=>false,hudParent=null,daySeconds=240,startHour=8,storageKey=SAVE_KEY
}={}){
 const previous=loadSave(storageKey);
 const initialHour=Number.isFinite(previous.hour)?mod(previous.hour,24):mod(Number.isFinite(startHour)?startHour:8,24);
 const initialDay=Number.isInteger(previous.day)&&previous.day>=1&&previous.day<1000000000?previous.day:1;
 const state={hour:initialHour,day:initialDay,phase:phaseFor(initialHour),weather:weatherFor(initialDay,initialHour),mode:WEATHER_MODE.includes(previous.mode)?previous.mode:'auto',indoor:false,area:''};
 daySeconds=Number.isFinite(daySeconds)&&daySeconds>0?daySeconds:240;
 let dead=false,saveElapsed=0,visualElapsed=0,rainElapsed=0,lastLabel='',panelOpen=false;
 let rainOpacity=0,cloudOpacity=0,tint=tintAt(state.hour),drops=[],width=1,height=1,rainDrawn=false;
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;

 const styleNode=element('style','world-weather-css');styleNode.textContent=STYLE;document.head.append(styleNode);
 const layer=element('div','world-weather-layer',{'aria-hidden':'true'});
 const tintLayer=element('div','world-weather-tint'),cloudLayer=element('div','world-weather-cloud');
 const rainCanvas=element('canvas','world-weather-rain',{'aria-hidden':'true'});
 layer.append(tintLayer,cloudLayer,rainCanvas);
 // The game's renderer is the first body canvas. Insert the effect just
 // before its existing HUD, so positioned UI elements paint above it.
 const existingHud=document.getElementById('hud');
 if(existingHud&&existingHud.parentNode===document.body)document.body.insertBefore(layer,existingHud);
 else if(hudParent&&hudParent.parentNode===document.body)document.body.insertBefore(layer,hudParent);
 else if(document.body.firstElementChild?.tagName==='CANVAS')document.body.insertBefore(layer,document.body.firstElementChild.nextSibling);
 else document.body.append(layer);

 const clock=element('button','world-weather-clock',{id:'world-weather-clock',type:'button','aria-expanded':'false','aria-controls':'world-weather-pop','aria-label':'Clima y hora'});
 const clockTime=element('span','ww-clock-time'),clockLabel=element('span','ww-clock-label');
 clock.append(clockTime,clockLabel);
 const addedHudClass=Boolean(hudParent&&!hudParent.classList.contains('world-weather-hud'));
 if(hudParent){
  if(addedHudClass)hudParent.classList.add('world-weather-hud');
  hudParent.insertBefore(clock,hudParent.lastElementChild||null);
 }else{
  clock.classList.add('ww-fixed');document.body.append(clock);
 }
 const pop=element('section','world-weather-pop',{id:'world-weather-pop','aria-label':'Clima y hora del mundo'});
 pop.hidden=true;
 const popTitle=element('h3');popTitle.textContent='🌦️ Clima y hora';
 const popInfo=element('p');
 const timeHeading=element('h4');timeHeading.textContent='Hora del mundo';
 const times=element('div','world-weather-group');
 const weatherHeading=element('h4');weatherHeading.textContent='Clima del mundo';
 const modes=element('div','world-weather-group');
 const close=element('button','ww-close',{type:'button'});close.textContent='Cerrar';
 const timeOptions=[[6,'🌅 Amanecer'],[11,'☀️ Día'],[18,'🌇 Atardecer'],[22,'🌙 Noche']];
 const weatherOptions=[['auto','🔄 Automático'],['despejado','☀️ Despejado'],['nublado','☁️ Nublado'],['lluvia','🌧️ Lluvia']];
 for(const [hour,label] of timeOptions){
  const b=element('button','',{'type':'button','data-world-hour':String(hour),'aria-pressed':'false'});b.textContent=label;b.addEventListener('click',()=>setTime(hour));times.append(b);
 }
 for(const [mode,label] of weatherOptions){
  const b=element('button','',{'type':'button','data-world-climate':mode,'aria-pressed':'false'});b.textContent=label;b.addEventListener('click',()=>setWeather(mode));modes.append(b);
 }
 const note=element('p');note.textContent='La hora sigue avanzando mientras juegas. El clima automático cambia durante el día.';
 pop.append(popTitle,popInfo,timeHeading,times,weatherHeading,modes,note,close);
 document.body.append(pop);

 function renderLabels(){
  const text=hourText(state.hour),icon=state.weather==='despejado'?PHASE_ICON[state.phase]:WEATHER_ICON[state.weather];
  const label=icon+' '+text+'|'+state.weather+'|'+state.phase+'|'+state.day+'|'+state.mode+'|'+state.indoor;
  if(label===lastLabel)return;lastLabel=label;
  clockTime.textContent=icon+' '+text;clockLabel.textContent='Clima · '+state.weather;
  clock.dataset.hour=text;clock.dataset.phase=state.phase;clock.dataset.weather=state.weather;clock.dataset.day=state.day;
  clock.setAttribute('aria-label','Clima y hora. Día '+state.day+', '+text+', '+state.weather+'. Abrir opciones.');
  popInfo.textContent='Día '+state.day+' · '+text+' · '+PHASES[state.phase]+' · '+(state.indoor?'Estás a cubierto.':state.weather+'.');
  for(const b of times.children)b.setAttribute('aria-pressed',String(state.phase===phaseFor(Number(b.dataset.worldHour))));
  for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.worldClimate===state.mode));
 }
 function fitPopover(){
  if(!panelOpen)return;
  const rect=clock.getBoundingClientRect(),wide=Math.min(262,window.innerWidth-20);
  pop.style.left=clamp(rect.left+rect.width/2-wide/2,10,window.innerWidth-wide-10)+'px';
  const available=window.innerHeight-rect.bottom-10;
  pop.style.top=clamp(rect.bottom+6,10,Math.max(10,window.innerHeight-200))+'px';
  pop.style.maxHeight=Math.max(150,Math.min(455,available-8))+'px';
 }
 function togglePopover(show=!panelOpen){
  if(dead)return;panelOpen=Boolean(show);pop.hidden=!panelOpen;clock.setAttribute('aria-expanded',String(panelOpen));
  if(panelOpen){renderLabels();fitPopover()}
 }
 function onOutside(e){if(panelOpen&&!pop.contains(e.target)&&!clock.contains(e.target))togglePopover(false)}
 function onEscape(e){if(panelOpen&&e.key==='Escape'){togglePopover(false);clock.focus()}}
 clock.addEventListener('click',()=>togglePopover());close.addEventListener('click',()=>{togglePopover(false);clock.focus()});
 document.addEventListener('pointerdown',onOutside,true);document.addEventListener('keydown',onEscape);

 const ctx=rainCanvas.getContext('2d',{alpha:true});
 function makeDrops(){
  const n=clamp(Math.round(width*height/14500),30,78);
  // Stable pseudorandom positions remain varied across sizes.
  let seed=(width*17+height*31)|0;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296};
  drops=Array.from({length:n},()=>({x:next()*width,y:next()*height,speed:230+next()*250,len:9+next()*14,drift:36+next()*43,near:next()>.43}));
 }
 function resize(){
  width=Math.max(1,Math.floor(window.innerWidth));height=Math.max(1,Math.floor(window.innerHeight));
  // On high-DPI mobile screens, effects don't need full native DPR.
  const scale=Math.min(1.15,window.devicePixelRatio||1);
  rainCanvas.width=Math.round(width*scale);rainCanvas.height=Math.round(height*scale);
  ctx?.setTransform(scale,0,0,scale,0,0);rainDrawn=false;makeDrops();fitPopover();
 }
 function drawRain(dt){
  if(!ctx)return;
  if(rainOpacity<.012){if(rainDrawn){ctx.clearRect(0,0,width,height);rainDrawn=false}return}
  ctx.clearRect(0,0,width,height);rainDrawn=true;
  const movement=reducedMotion?0:Math.min(.1,dt);
  for(const d of drops){
   d.x-=d.drift*movement;d.y+=d.speed*movement;
   if(d.y>height+30){d.y=-d.len;d.x=mod(d.x+91+width*.63,width)}
   if(d.x< -30)d.x=width+16;
  }
  ctx.lineCap='round';
  for(const near of [false,true]){
   ctx.beginPath();for(const d of drops)if(d.near===near){ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-d.len*.18,d.y+d.len)}
   ctx.lineWidth=near?1.15:.7;ctx.strokeStyle=near?'rgba(222,244,255,.66)':'rgba(192,221,248,.43)';ctx.stroke();
  }
 }
 window.addEventListener('resize',resize,{passive:true});resize();

 function save(){
  if(!storageKey)return;try{localStorage.setItem(storageKey,JSON.stringify({day:state.day,hour:state.hour,mode:state.mode}))}catch{}
 }
 function onHidden(){if(document.hidden)save()}
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',onHidden);
 function derive(){
  state.hour=mod(state.hour,24);state.phase=phaseFor(state.hour);
  state.weather=state.mode==='auto'?weatherFor(state.day,state.hour):state.mode;
  // Interior/area callbacks are evaluated at every update, not cached.
  state.indoor=Boolean(getIndoor());state.area=getArea()||'';
  if(layer.hidden!==state.indoor)layer.hidden=state.indoor;if(layer.dataset.weather!==state.weather)layer.dataset.weather=state.weather;if(layer.dataset.phase!==state.phase)layer.dataset.phase=state.phase;
  renderLabels();
 }
 function advance(hours,shouldSave=true){
  if(!Number.isFinite(hours)||hours<0)return;
  const total=state.hour+hours;state.day+=Math.floor(total/24);state.hour=mod(total,24);derive();if(shouldSave)save();
 }
 function advanceHours(hours){advance(hours,true);return state}
 function restUntilMorning(hour=7){
  hour=Number.isFinite(hour)?mod(hour,24):7;
  const delta=mod(hour-state.hour,24)||24;advance(delta,true);return state;
 }
 function setTime(hour){
  if(Number.isFinite(hour)){state.hour=mod(hour,24);derive();save()}return state;
 }
 function setWeather(mode){
  if(mode==='automático')mode='auto';
  if(WEATHER_MODE.includes(mode)){state.mode=mode;derive();save()}return state;
 }
 function update(dt=0){
  if(dead||!Number.isFinite(dt)||dt<0)return;
  advance(dt*24/daySeconds,false);saveElapsed+=dt;
  if(saveElapsed>=8){saveElapsed=0;save()}
  const visualDt=Math.min(.25,dt);visualElapsed+=visualDt;rainElapsed+=visualDt;
  if(state.indoor){
   // No rain or color cast while inside, but time and climate still progress.
   rainOpacity=0;cloudOpacity=0;rainCanvas.style.opacity='0';cloudLayer.style.opacity='0';return;
  }
  const target=tintAt(state.hour),ease=dt===0?1:1-Math.exp(-visualDt*2.1);
  for(let j=0;j<2;j++)for(let k=0;k<4;k++)tint[j][k]+=(target[j][k]-tint[j][k])*ease;
  rainOpacity+=((state.weather==='lluvia'?0.82:0)-rainOpacity)*ease;
  cloudOpacity+=((state.weather==='lluvia'?0.78:state.weather==='nublado'?0.53:0)-cloudOpacity)*ease;
  // Gradient refresh only around 15 fps. Canvas rainfall around 30 fps.
  if(visualElapsed>=1/15||dt===0){
   tintLayer.style.background='linear-gradient(180deg,'+rgba(tint[0])+','+rgba(tint[1])+')';
   cloudLayer.style.opacity=String(cloudOpacity.toFixed(3));rainCanvas.style.opacity=String(rainOpacity.toFixed(3));visualElapsed=0;
  }
  if(rainElapsed>=1/30||dt===0){drawRain(rainElapsed);rainElapsed=0}
 }
 function destroy(){
  if(dead)return;dead=true;save();window.removeEventListener('resize',resize);window.removeEventListener('pagehide',save);
  document.removeEventListener('visibilitychange',onHidden);document.removeEventListener('pointerdown',onOutside,true);document.removeEventListener('keydown',onEscape);
  layer.remove();clock.remove();pop.remove();styleNode.remove();if(addedHudClass)hudParent.classList.remove('world-weather-hud');
 }
 derive();update(0);
 return {state,update,advanceHours,restUntilMorning,setTime,setWeather,save,destroy};
}
