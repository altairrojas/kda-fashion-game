// A tiny, independent garden. Game-time growth; no network, purchases or real-time waits.
export function createCucumberGarden({T,group,x,z,sceneryFacing,show,dialog,closeDialog,notify}){
 const key='kda-cucumber-garden-v1',duration=14;let stored={};
 try{stored=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const state={planted:stored.planted===true,watered:stored.planted===true&&stored.watered===true,age:Number.isFinite(stored.age)?Math.max(0,Math.min(duration,stored.age)):0,count:Number.isSafeInteger(stored.count)?Math.max(0,Math.min(999999,stored.count)):0,dishes:{}};
 for(const id of ['salad','rolls','ramen'])state.dishes[id]=Number.isSafeInteger(stored.dishes?.[id])?Math.max(0,Math.min(999999,stored.dishes[id])):0;
 if(!state.planted||!state.watered)state.age=0;
 function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
 function stage(){return !state.planted?0:state.age>=duration?4:state.age>=8?3:state.age>=3.5?2:1}
 // Original 2D, illustrated raised bed sprites; independent growth cels (not color swaps).
 function draw(s){
  const c=document.createElement('canvas');c.width=640;c.height=600;const q=c.getContext('2d');q.lineJoin='round';q.lineCap='round';
  function path(fill,stroke,width,f){q.beginPath();f(q);if(fill){q.fillStyle=fill;q.fill()}if(stroke){q.strokeStyle=stroke;q.lineWidth=width;q.stroke()}}
  const poly=(p,f,st,w=4)=>path(f,st,w,q=>{q.moveTo(...p[0]);p.slice(1).forEach(pt=>q.lineTo(...pt));q.closePath()});
  const line=(p,st,w=4)=>path(null,st,w,q=>{q.moveTo(...p[0]);p.slice(1).forEach(pt=>q.lineTo(...pt))});
  function ellipse(x,y,rx,ry,f,st,w=3,rot=0){path(f,st,w,q=>q.ellipse(x,y,rx,ry,rot,0,Math.PI*2))}
  // Pastel painted shadow, wooden bed and earthy soil, in the same 3/4 view as scenery.
  ellipse(320,533,261,30,'#64574a36');poly([[70,402],[565,402],[542,509],[98,509]],'#c29262','#825d45',5);
  poly([[70,402],[145,330],[495,330],[565,402],[521,459],[119,459]],'#e5c49a','#9d7959',5);
  poly([[109,404],[165,353],[474,353],[526,403],[501,440],[138,440]],'#735340','#95664a',5);
  poly([[122,405],[171,361],[469,361],[512,403],[490,431],[149,431]],'#986c4b','#6c4c35',3);
  for(let i=0;i<22;i++){const u=160+(i*53)%330,v=368+(i*17)%48;line([[u,v],[u+8,v-2],[u+16,v]],i%2?'#ae8056':'#77543c',3)}
  for(let j=0;j<4;j++){const y=469+j*12;line([[101,y],[538,y-2]],j%2?'#e4b984':'#ac8059',2)}
  for(const xx of [126,515]){ellipse(xx,481,4,4,'#a88259','#75553e',2)}
  // Curved climbing trellis: pale weathered wood with joints.
  const uprights=[155,320,485];for(const xx of uprights){line([[xx,386],[xx,112]],'#805f43',14);line([[xx-2,382],[xx-2,112]],'#d2ad78',9);ellipse(xx,111,10,7,'#e3bd85','#937047',3)}
  for(const yy of [145,205,265,325]){line([[150,yy],[491,yy]],'#a37d52',8);line([[150,yy-2],[491,yy-2]],'#e0c18e',4);for(const xx of uprights){line([[xx-6,yy-6],[xx+5,yy+5]],'#9d815b',3)}}
  // Cucumber seeds are small, ivory teardrops.
  const seed=(xx,yy)=>path('#f5dba2','#9c7850',2,q=>{q.moveTo(xx-8,yy+5);q.quadraticCurveTo(xx-13,yy-5,xx+10,yy-8);q.quadraticCurveTo(xx+9,yy+6,xx-8,yy+5);q.closePath()});
  const leaf=(xx,yy,sz,flip=1)=>{q.save();q.translate(xx,yy);q.scale(sz*flip,sz);path('#77b76b','#376c41',3,q=>{q.moveTo(0,0);q.bezierCurveTo(-8,-24,-36,-26,-62,-14);q.bezierCurveTo(-58,9,-23,27,0,0);q.closePath()});line([[0,0],[-56,-11]],'#cbe49a',2);line([[-20,-3],[-34,-14]],'#cbe49a',1.8);q.restore()};
  const star=(xx,yy,sz)=>{q.save();q.translate(xx,yy);q.scale(sz,sz);path('#f5d774','#b59545',2,q=>{for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?6:13;if(i)q.lineTo(Math.cos(a)*r,Math.sin(a)*r);else q.moveTo(Math.cos(a)*r,Math.sin(a)*r)}q.closePath()});ellipse(0,0,4,4,'#edaa61');q.restore()};
  const fruit=(xx,yy,rot)=>{q.save();q.translate(xx,yy);q.rotate(rot);const grad=q.createLinearGradient(-17,0,18,0);grad.addColorStop(0,'#235f37');grad.addColorStop(.45,'#72b75b');grad.addColorStop(.72,'#4a994a');grad.addColorStop(1,'#24613b');path(grad,'#285c36',3,q=>{q.moveTo(-12,0);q.bezierCurveTo(-25,14,-23,65,-9,91);q.bezierCurveTo(-3,102,12,99,16,88);q.bezierCurveTo(27,59,21,14,10,1);q.closePath()});line([[-8,12],[-11,48],[-4,75]],'#b2d77a',3);for(let j=0;j<7;j++)ellipse(j%2?9:-11,14+j*11,1.8,2.2,'#d0e39a');line([[0,0],[5,-12]],'#427544',5);q.restore()};
  if(s===1){for(const xx of [207,320,432]){ellipse(xx,404,29,11,'#805638','#b08459',3);seed(xx-5,402);seed(xx+9,407)}}
  if(s===2){for(const xx of [207,320,432]){line([[xx,406],[xx-3,367],[xx+2,332]],'#4e8b4d',6);leaf(xx-3,354,.76);leaf(xx+1,344,.66,-1);leaf(xx,332,.42)}}
  if(s>=3){for(const [i,xx] of uprights.entries()){const bend=i%2?1:-1;path(null,'#3d7844',8,q=>{q.moveTo(xx,403);q.bezierCurveTo(xx+42*bend,335,xx-24*bend,286,xx+25*bend,230);q.bezierCurveTo(xx+60*bend,178,xx-17*bend,155,xx+8*bend,125)});for(const [yy,sx] of [[365,.85],[302,1],[243,.88],[185,.72],[143,.55]]){leaf(xx+7*bend,yy,sx);leaf(xx+17*bend,yy-11,sx*.87,-1)}star(xx+29*bend,218,.8);star(xx-36*bend,281,.7);if(s===4){fruit(xx+24*bend,229,bend*.13)}}}
  // Label in-world: clear lettering even on a small touch screen.
  path('#fff0d0','#b88b61',4,q=>q.roundRect(226,477,188,47,13));q.textAlign='center';q.textBaseline='middle';q.font='bold 26px system-ui';q.fillStyle='#45603b';q.fillText('HUERTO',320,500);
  return c;
 }
 const arts=Array.from({length:5},(_,i)=>draw(i));const urls=arts.map(c=>c.toDataURL('image/png'));
 const textures=arts.map(c=>{let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex});
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.5,0),new T.MeshBasicMaterial({map:textures[stage()],transparent:true,alphaTest:.025,depthWrite:true,toneMapped:false,side:T.DoubleSide}));
 mesh.position.set(x,.025,z);mesh.scale.set(3.9,3.65,1);group.add(mesh);sceneryFacing.push(mesh);
 const title=['Tierra preparada','Semillas sembradas','¡Ya hay brotes!','Enredaderas en crecimiento','¡Pepinos maduros!'];
 function instruction(){let i=stage();return i===0?'Siembra gratis tus semillas de pepino.':!state.watered?'Riega la tierra para que empiece a crecer.':i===4?'¡Están listos! Recoge tres pepinos y vuelve a sembrar.':'Tu planta está creciendo. Puedes esperar aquí o seguir explorando; no necesita más agua por ahora.'}
 function label(){return stage()===0?'🌱 Sembrar semillas':!state.watered?'💧 Regar la tierra':stage()===4?'🥒 Recoger 3 pepinos':'🌿 Creciendo…'}
 function action(){if(stage()===0){state.planted=true;state.watered=false;state.age=0;notify('🌱 ¡Semillas sembradas!')}else if(!state.watered){state.watered=true;notify('💧 ¡Huerto regado!')}else if(stage()===4){state.count=Math.min(999999,state.count+3);state.planted=false;state.watered=false;state.age=0;notify('🥒 ¡Recogiste 3 pepinos!')}else return;save();refresh(true)}
 function refresh(force=false){const i=stage();if(mesh.material.map!==textures[i]){mesh.material.map=textures[i];mesh.material.needsUpdate=true}const panel=dialog.querySelector('#cucumber-panel');if(!panel||dialog.style.display!=='block')return;const img=panel.querySelector('img');if(img.dataset.stage!==String(i)){img.src=urls[i];img.dataset.stage=String(i)}panel.querySelector('#cucumber-stage').textContent=title[i];panel.querySelector('#cucumber-instructions').textContent=instruction();panel.querySelector('#cucumber-count').textContent='🥒 Despensa: '+state.count+' pepinos';const button=panel.querySelector('#cucumber-action');button.textContent=label();button.disabled=state.planted&&state.watered&&i<4;const meter=panel.querySelector('progress');meter.hidden=!state.planted||!state.watered;meter.value=state.age;panel.querySelector('#cucumber-growth').textContent=state.planted&&state.watered&&i<4?'Faltan '+Math.ceil(duration-state.age)+' segundos de juego':i===4?'¡Listos para la cosecha!':''}
 function open(){show('<div id="cucumber-panel"><h2>🥒 Huerto de pepinos</h2><img alt="Etapa ilustrada de crecimiento del pepino" style="display:block;width:min(100%,220px);height:195px;object-fit:contain;margin:auto"><h3 id="cucumber-stage"></h3><p id="cucumber-instructions"></p><progress max="14" value="0" style="width:94%;accent-color:#609c58" hidden></progress><small id="cucumber-growth" style="display:block"></small><p id="cucumber-count" style="font-weight:700"></p><button id="cucumber-action" class="story-cta"></button><button id="cucumber-close">Seguir explorando</button></div>');dialog.querySelector('#cucumber-action').onclick=action;dialog.querySelector('#cucumber-close').onclick=closeDialog;refresh(true)}
 let sinceSave=0,lastStage=stage();function update(dt){if(state.planted&&state.watered&&state.age<duration){state.age=Math.min(duration,state.age+Math.max(0,Math.min(.1,dt)));sinceSave+=dt;if(stage()!==lastStage||sinceSave>=1){save();sinceSave=0}if(stage()===4&&lastStage!==4)save()}lastStage=stage();refresh()}
 addEventListener('pagehide',save);
 return {point:{x,z},sprite:mesh,growthStage:stage,update,open,actionLabel:()=>stage()===4?'🥒 Cosechar pepinos':'🥒 Huerto de pepinos',count:()=>state.count,dishes:()=>({...state.dishes}),cook:id=>{const cost={salad:1,rolls:2,ramen:3}[id];if(!cost||state.count<cost||state.dishes[id]>=999999)return false;state.count-=cost;state.dishes[id]++;save();return true}};
}
