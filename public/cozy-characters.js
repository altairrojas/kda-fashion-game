/* Original rounded miniature figures for the cozy 3D mode.
   Group floor is y=0; face points to +Z. No billboard textures. */
const caches=new WeakMap();
function toolkit(T){
 if(caches.has(T))return caches.get(T);
 const geos={
  sphere:new T.SphereGeometry(1,20,14),
  cube:new T.BoxGeometry(1,1,1),
  capsule:new T.CapsuleGeometry(.5,.5,5,16),
  cylinder:new T.CylinderGeometry(1,1,1,24,1),
 };
 const materials=new Map();
 function mat(color,rough=.69,metal=0){
  const key=color+':'+rough+':'+metal;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return materials.get(key)
 }
 function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 function mesh(p,g,c,x=0,y=0,z=0,shadow=false){const m=new T.Mesh(g,typeof c==='number'?mat(c):c);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=false;p.add(m);return m}
 function blob(p,c,x,y,z,rx,ry,rz,shadow=false){const m=mesh(p,geos.sphere,c,x,y,z,shadow);m.scale.set(rx,ry,rz);return m}
 function plushLimb(p,c,x,y,z,rx,ry,rz,shadow=false){const m=mesh(p,geos.capsule,c,x,y,z,shadow);m.scale.set(rx*2,ry*2/1.5,rz*2);return m}
 function block(p,c,x,y,z,w,h,d,shadow=false){const m=mesh(p,geos.cube,c,x,y,z,shadow);m.scale.set(w,h,d);return m}
 function band(p,c,x,y,z,rx,h,rz){const m=mesh(p,geos.cylinder,c,x,y,z);m.scale.set(rx,h,rz);return m}
 function link(p,c,a,b,rx,rz=rx,shadow=false){const s=new T.Vector3(...a),e=new T.Vector3(...b),d=e.clone().sub(s),mid=s.clone().add(e).multiplyScalar(.5);const m=blob(p,c,mid.x,mid.y,mid.z,rx,d.length()/2+rx*.7,rz,shadow);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 function line(p,c,points,r=.013){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));return mesh(p,new T.TubeGeometry(curve,Math.max(8,points.length*4),r,6,false),c)
 }
 function tapered(p,c,points,radii,depth=.86,shadow=false,tipColor=null){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));const n=20,radial=10,frames=curve.computeFrenetFrames(n,false),positions=[],indices=[],colors=[];
  const col0=tipColor===null?null:new T.Color(c),col1=tipColor===null?null:new T.Color(tipColor);
  for(let i=0;i<=n;i++){
   const u=i/n,at=u*(radii.length-1),j=Math.min(Math.floor(at),radii.length-2),w=at-j,r=radii[j]*(1-w)+radii[j+1]*w,pt=curve.getPointAt(u);
   for(let k=0;k<=radial;k++){
    const a=k/radial*Math.PI*2,v=pt.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r*depth);positions.push(v.x,v.y,v.z);if(col0){const mix=col0.clone().lerp(col1,Math.max(0,Math.min(1,(u-.57)/.37)));colors.push(mix.r,mix.g,mix.b)}
    if(i<n&&k<radial){const q=i*(radial+1)+k;indices.push(q,q+1,q+radial+1,q+1,q+radial+2,q+radial+1)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();if(col0){geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));c=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.77})}return mesh(p,geo,c,0,0,0,shadow)
 }
 const latheCache=new Map();
 function roundedShell(p,c,name,pointList,depth=1,shadow=true){
  if(!latheCache.has(name))latheCache.set(name,new T.LatheGeometry(pointList.map(a=>new T.Vector2(...a)),28));
  const m=mesh(p,latheCache.get(name),c,0,0,0,shadow);m.scale.z=depth;return m
 }
 function shape(p,c,points,x,y,z,thick=.012){
  const s=new T.Shape();points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
  return mesh(p,new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,steps:1}),c,x,y,z)
 }
 function star(p,c,x,y,z,r=.085){
  const points=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;points.push([Math.cos(a)*rr,Math.sin(a)*rr])}return shape(p,c,points,x,y,z,.008)
 }
 // Batch all static meshes under each rigid animation joint into one indexed vertex-color mesh.
 // This preserves independently rotating head, limbs, eyelids and tails, but cuts dozens of draw calls.
 const combinedMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.72});
 function merge(p){
  const parts=p.children.filter(o=>o.isMesh);if(parts.length<2)return;
  let vertexCount=0,indexCount=0;
  for(const m of parts){vertexCount+=m.geometry.attributes.position.count;indexCount+=m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count;}
  const pos=new Float32Array(vertexCount*3),norm=new Float32Array(vertexCount*3),cols=new Float32Array(vertexCount*3),ix=new (vertexCount>65535?Uint32Array:Uint16Array)(indexCount);
  const pv=new T.Vector3(),nv=new T.Vector3(),normalMat=new T.Matrix3();let vertexBase=0,indexBase=0;
  for(const m of parts){
   m.updateMatrix();normalMat.getNormalMatrix(m.matrix);
   const g=m.geometry,a=g.attributes.position,b=g.attributes.normal,c=g.attributes.color,n=a.count,baseColor=m.material.color;
   for(let i=0;i<n;i++){
    const j=(vertexBase+i)*3;
    pv.fromBufferAttribute(a,i).applyMatrix4(m.matrix);pos[j]=pv.x;pos[j+1]=pv.y;pos[j+2]=pv.z;
    nv.fromBufferAttribute(b,i).applyMatrix3(normalMat).normalize();norm[j]=nv.x;norm[j+1]=nv.y;norm[j+2]=nv.z;
    cols[j]=baseColor.r*(c?c.getX(i):1);cols[j+1]=baseColor.g*(c?c.getY(i):1);cols[j+2]=baseColor.b*(c?c.getZ(i):1);
   }
   const count=g.index?g.index.count:n;
   for(let i=0;i<count;i++)ix[indexBase+i]=vertexBase+(g.index?g.index.getX(i):i);
   vertexBase+=n;indexBase+=count;
  }
  const shadow=parts.some(m=>m.castShadow);p.remove(...parts);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.setIndex(new T.BufferAttribute(ix,1));geo.computeBoundingSphere();
  const m=mesh(p,geo,combinedMaterial,0,0,0,shadow);m.userData.cozyMerged=true;
 }
 const K={T,mat,group,mesh,blob,plushLimb,block,band,link,line,tapered,roundedShell,shape,star,merge};caches.set(T,K);return K;
}
const CHAR={
 evelynn:{skin:0xffd6bb,hair:0x96284e,shine:0xb94a63,iris:0xb47743,hairType:'wave',stage:0x7c2336,trim:0xad8254,pants:0x343140,theme:0x81a36a,gala:0x8b2245,pj:0xaf5268},
 akali:{skin:0xffd9c7,hair:0xf7b3d2,shine:0xffe2eb,iris:0xaf6070,hairType:'pony',stage:0xa93646,trim:0xcfd0d1,pants:0x333540,theme:0xe99549,gala:0xc67da7,pj:0xe3a0b5},
 ahri:{skin:0xffd5bc,hair:0x423255,shine:0x685075,iris:0x9a5362,hairType:'fox',stage:0x594675,trim:0xdeb97b,pants:0x373243,theme:0x9684cc,gala:0x8068b4,pj:0xb29bd9},
 kaisa:{skin:0xffd9c3,hair:0xece2e5,shine:0xfff4ec,iris:0xb46185,hairType:'long',stage:0x9a4662,trim:0xeed39e,pants:0xd9cfe3,theme:0x91c8e5,gala:0xe6d4ce,pj:0xa6c3e7},
 sett:{skin:0xdca584,hair:0xce5b43,shine:0xe58761,iris:0xb78247,hairType:'spike',stage:0x775186,trim:0xe9d5a3,pants:0x393c51,male:true,ears:true},
 senna:{skin:0x8a5848,hair:0xb8d6cb,shine:0xe6f3d9,iris:0xc5d95e,hairType:'braid',stage:0x5e797c,trim:0xdac59c,pants:0x343a3d},
 ekko:{skin:0x94674f,hair:0xf0e6cd,shine:0xfff9e6,iris:0x785137,hairType:'mohawk',stage:0xd5a65e,trim:0x6bd2cc,pants:0x546577,male:true},
 ezreal:{skin:0xffd6ac,hair:0xe8ac57,shine:0xf6d17b,iris:0x4f94a8,hairType:'spike',stage:0x69a8ca,trim:0xffdf91,pants:0x6b747b,male:true},
 qiyana:{skin:0xb98466,hair:0xe8e7d4,shine:0xfbf7e8,iris:0x60514f,hairType:'bob',stage:0x77a89a,trim:0xefd193,pants:0x586177},
 yasuo:{skin:0xd8a37b,hair:0x484154,shine:0x766b80,iris:0x594567,hairType:'high',stage:0x6b7399,trim:0xbcc7d9,pants:0x45485e,male:true},
 yone:{skin:0xe6ba99,hair:0xe8e1e5,shine:0xfff8f3,iris:0x9a5751,hairType:'high',stage:0x416a71,trim:0xdbc9a4,pants:0x3f4457,male:true},
 kayn:{skin:0xe9bca6,hair:0x493056,shine:0xa263b1,iris:0xa65d65,hairType:'high',stage:0x605583,trim:0xba8bbb,pants:0x414255,male:true},
 lina:{skin:0xffd1ac,hair:0xb8704d,shine:0xe5a277,iris:0x6b7454,hairType:'bob',stage:0x9dbc88,trim:0xe7ce96,pants:0x758ca2},
 mara:{skin:0xd4a180,hair:0x93694f,shine:0xc39672,iris:0x86734b,hairType:'bob',stage:0xd4aabb,trim:0xe9d8a3,pants:0x6c8193},
 nico:{skin:0xf4c4a0,hair:0x9d694d,shine:0xcb9c76,iris:0x617b72,hairType:'spike',stage:0x82b3c3,trim:0xe8c278,pants:0x768b8d,male:true},
 timo:{skin:0xe8bb94,hair:0x9a6a50,shine:0xcda47c,iris:0x77634a,hairType:'bob',stage:0xdcae7b,trim:0xece1b6,pants:0x757872,male:true},
};
function profile(id){
 const key=String(id??'').toLowerCase().replace(/[’']/g,'').replace(/[-_ ](?:npc|td|rival|village).*/, '');
 return [key,CHAR[key]||{skin:0xf0cba8,hair:0x8b6857,shine:0xc49b71,iris:0x6c866d,hairType:'bob',stage:0x9fb9ae,trim:0xf4daad,pants:0x7a879c}];
}
function face(K,head,p){
 const {blob,group,line}=K,eyes=[];
 blob(head,p.skin,0,0,0,.435,.452,.346,true);
 // The ears, cheeks and tiny raised glossy nose provide genuine 3D facial volume.
 for(const side of [-1,1]){
  blob(head,p.skin,side*.417,-.01,0,.082,.116,.071);
  blob(head,0xe4a68e,side*.431,-.005,.035,.036,.065,.035);
  blob(head,0xe49f95,side*.245,-.083,.263,.078,.034,.027);
  const eye=group(head,side*.167,.025,.312);
  eye.rotation.y=side*.15;
  blob(eye,0xfff9ed,0,0,.005,.082,.088,.037);
  blob(eye,p.iris,.004,-.001,.036,.060,.069,.023);
  blob(eye,0x2e2635,.004,-.001,.055,.039,.052,.013);
  blob(eye,0xffffff,-.014,.024,.067,.018,.020,.009);
  // One deliberately simple sculpted eyebrow, not a painted/anime decal.
  line(head,p.hair,[[side*.237,.154,.291],[side*.164,.175,.323],[side*.108,.153,.337]],.014);
  eyes.push(eye)
 }
 blob(head,p.skin,0,-.071,.338,.047,.057,.06);
 line(head,0xb66664,[[-.065,-.176,.319],[0,-.193,.336],[.065,-.176,.319]],.013);
 return eyes;
}
function makeHair(K,h,p,key){
 const {blob,band,tapered,link,line,shape,group}=K;
 // Sculpted hair cap is shifted backward, leaving the brows and face exposed.
 blob(h,p.hair,0,.085,-.153,.472,.462,.293,true);
 blob(h,p.hair,0,.308,.012,.402,.215,.299,true);
 const long=['wave','fox','long','braid'].includes(p.hairType);
 if(long){
  // Wide curled continuous forms instead of strands drawn onto a plane.
  for(const side of [-1,1]){
   const sway=p.hairType==='wave'?.08:.018;
   tapered(h,p.hair,[[side*.25,.3,-.16],[side*.41,.09,-.112],[side*.40,-.34,-.10],[side*(.35+sway),-.68,-.15],[side*.46,-.89,-.20]],[.18,.17,.15,.14,.025],.9,true);
   tapered(h,p.shine,[[side*.33,.24,-.006],[side*.425,.055,.05],[side*.384,-.30,.04],[side*.40,-.61,-.04]],[.099,.085,.075,.011],.68);
   tapered(h,p.hair,[[side*.17,.36,.052],[side*.31,.20,.19],[side*.38,-.06,.15],[side*.361,-.32,.087]],[.090,.088,.069,.007],.8);
  }
  blob(h,p.hair,0,-.39,-.24,.39,.61,.17,true)
 }else if(p.hairType==='pony'||p.hairType==='high'){
  const side=key==='akali'?-1:1;
  tapered(h,p.hair,[[side*.08,.37,-.21],[side*.36,.43,-.29],[side*.53,.22,-.31],[side*.58,-.09,-.23],[side*.48,-.39,-.13]],[.15,.23,.18,.125,.01],.87,true);
  tapered(h,p.shine,[[side*.14,.38,-.07],[side*.37,.4,-.1],[side*.49,.19,-.12],[side*.53,-.17,-.08]],[.085,.095,.07,.01],.75);
  band(h,p.stage,side*.17,.36,-.14,.09,.065,.09);
  for(const s of [-1,1])tapered(h,p.hair,[[s*.26,.22,.16],[s*.36,.05,.18],[s*.36,-.19,.12]],[.095,.075,.008],.8)
 }else if(p.hairType==='spike'||p.hairType==='mohawk'){
  const xs=p.hairType==='mohawk'?[-.10,.02,.12]:[-.30,-.16,0,.16,.29];
  xs.forEach((x,i)=>tapered(h,i===1?p.shine:p.hair,[[x,.20,.07],[x-.045,.41,.075],[x-.07,.53+(i%2)*.055,-.035]],[.13,.11,.012],.91));
  for(const s of [-1,1])blob(h,p.hair,s*.356,.14,-.055,.117,.23,.17,true);
 }else{
  for(const s of [-1,1])blob(h,p.hair,s*.327,-.08,-.064,.162,.341,.215,true);
 }
 // Soft asymmetric front fringe with deliberately broad sculpted locks.
 if(p.hairType!=='mohawk'){
  tapered(h,p.shine,[[-.29,.31,.15],[-.17,.39,.263],[.044,.33,.316],[.19,.19,.302]],[.11,.118,.092,.009],.75);
  tapered(h,p.hair,[[.25,.30,.13],[.14,.38,.216],[-.015,.33,.313],[-.197,.22,.314],[-.31,.08,.239]],[.091,.115,.092,.073,.009],.75)
 }
 if(key==='akali'){
  const hat=blob(h,0x38323d,0,.345,.053,.480,.216,.413,true);hat.rotation.z=.09;
  const brim=band(h,0x282632,0,.283,.045,.465,.101,.386);brim.rotation.z=.09;
  const charm=shape(h,0xf2d8e0,[[0,.058],[.035,0],[0,-.061],[-.035,0]],.23,.352,.417,.009);charm.rotation.y=.26
 }
 if(key==='kaisa'){
  for(let i=0;i<2;i++){const pin=link(h,0xe9c77a,[.31,.28,.254],[.38,.18-i*.055,.194],.022,.018);pin.rotation.z=.12}
 }
 if(key==='ahri'||p.ears){
  for(const s of [-1,1]){
   tapered(h,p.hair,[[s*.282,.29,-.05],[s*.355,.43,-.047],[s*.40,.61,-.07]],[.146,.11,.012],.67,true);
   tapered(h,key==='ahri'?0xe3a0ba:0xf4b092,[[s*.31,.355,.036],[s*.355,.448,.03],[s*.385,.565,-.018]],[.071,.058,.006],.35)
  }
 }
 if(key==='evelynn'){for(const s of [-1,1]){blob(h,0xf0c775,s*.427,-.097,.013,.034,.034,.036);blob(h,0xe6bb66,s*.445,-.18,.01,.026,.073,.024)}}
}
function tails(K,body){
 const g=K.group(body,0,.83,-.27);
 // 9 sculpted, individually curved fox tails. Alternating hues distinguish the fan.
 const colors=[0xc3a7e4,0xe3d1f0,0xbc9ddc,0xd7c0ef,0xe7d6f2,0xbd9cdd,0xdfc9f0,0xc7ace5,0xe1d0f1];
 for(let i=0;i<9;i++){
  const a=(i-4)*.315,dx=Math.sin(a),dy=Math.cos(a),endX=dx*1.10,endY=.38+dy*.99,back=-.62-Math.abs(dx)*.15;
  const pts=[[dx*.10,0,-.015],[dx*.48,.25+dy*.35,back*.70],[endX*.85,endY*.86,back],[endX,endY+.16,back-.05],[endX*1.04,endY+.29,back+.03]];
  K.tapered(g,colors[i],pts,[.055,.185,.194,.12,.008],.84,true,0xf0def5)
 }
 return g;
}
function apparel(K,rig,p,key,style){
 const {blob,plushLimb,band,link,line,group,shape,star,roundedShell}=K;
 const torso=rig.torso;
 const styleN=[0,1,2,3,4].includes(style)?style:3,known=!!CHAR[key]?.pj;
 const n=known?styleN:3;
 const pajamas=n===2,formal=n===1,theme=n===0,travel=n===4,skirt=formal&&key!=='kaisa'||theme&&['evelynn','ahri','kaisa'].includes(key);
 const dressColor=formal?p.gala||p.stage:theme?p.theme||p.stage:pajamas?p.pj||p.stage:travel?0x779bc4:p.stage;
 let bottoms=n===3?p.pants:pajamas?(key==='akali'?0xf2dfd3:dressColor):n===0?(key==='akali'?0xf5e2c8:dressColor):formal?0xf1dcd7:p.pants;
 const trim=pajamas?0xf9e3c9:p.trim;
 // softly rounded shell profiles, sleeves and complete silhouettes.
 const shell=pajamas?(key==='ahri'?'tunic':'soft'):n===0&&key==='akali'?'hoodie':formal?'bodice':'fitted';
 const profiles={
  fitted:[[0,1.07],[.265,1.08],[.31,1.16],[.28,1.33],[.31,1.51],[.354,1.65],[.29,1.76],[.145,1.80],[0,1.80]],
  soft:[[0,1.06],[.34,1.06],[.36,1.12],[.35,1.39],[.385,1.63],[.31,1.73],[.14,1.80],[0,1.80]],
  hoodie:[[0,1.04],[.39,1.04],[.41,1.12],[.38,1.34],[.4,1.63],[.35,1.73],[.12,1.79],[0,1.80]],
  tunic:[[0,.76],[.43,.76],[.43,.82],[.36,1.20],[.38,1.56],[.34,1.7],[.14,1.79],[0,1.80]],
  bodice:[[0,1.06],[.268,1.06],[.28,1.26],[.31,1.47],[.34,1.62],[.31,1.74],[.13,1.80],[0,1.80]]
 };
 roundedShell(torso,dressColor,shell,profiles[shell],.62);
 if(n===3){
  // Idol tailored stage jacket: dark inner shirt and contrasting lapels.
  const dark=0x302c3e,front=.215;
  shape(torso,dark,[[-.14,-.28],[.14,-.28],[.145,.25],[-.145,.25]],0,1.46,front,.015);
  for(const side of [-1,1]){
   const lapel=shape(torso,p.stage,[[0,.23],[side*.19,.18],[side*.17,-.04],[side*.085,-.18]],side*.008,1.48,front+.028,.012);
   line(torso,trim,[[side*.025,1.71,front+.049],[side*.19,1.66,front+.049],[side*.16,1.44,front+.051],[side*.086,1.38,front+.05]],.017)
  }
  band(torso,0x40333a,0,1.19,0,.325,.075,.207);
  blockBuckle(K,torso,trim,.0,1.19,.231);
  if(key==='akali'){
   // reflective chest panel and chunky utility jacket.
   shape(torso,0xd2cbd4,[[-.09,-.10],[.09,-.10],[.11,.10],[-.11,.10]],0,1.53,.247);
  }
 }else if(pajamas){
  if(key==='ahri'){
   for(const [x,y] of [[-.16,1.48],[.15,1.30],[-.19,1.03],[.12,.91]])star(torso,0xf2dca8,x,y,.24,.064);
   band(torso,trim,0,.79,0,.44,.025,.273);
   for(const s of [-1,1]){line(torso,trim,[[0,1.76,.227],[s*.11,1.69,.26],[s*.02,1.62,.25]],.018);blob(torso,trim,s*.064,1.57,.255,.035,.036,.028)}
  }else{
   line(torso,trim,[[0,1.72,.228],[0,1.17,.244],[0,1.10,.235]],.012);
   for(const y of [1.55,1.39,1.23])blob(torso,trim,0,y,.252,.018,.018,.012);
   if(key==='evelynn'){star(torso,trim,.19,1.49,.212,.057);star(torso,trim,-.17,1.25,.212,.044)}
   if(key==='akali'){blob(torso,0xf4d3ba,0,1.42,.252,.12,.058,.03);band(torso,0xd8ac78,0,1.44,.26,.10,.035,.055)}
   if(key==='kaisa'){for(const x of [-.16,.17]){blob(torso,0xf3f5ff,x,1.49,.229,.065,.025,.024);blob(torso,0xf3f5ff,x-.015,1.51,.23,.04,.04,.025)}}
  }
 }else if(theme&&key==='akali'){
  const hood=blob(torso,dressColor,0,1.67,-.21,.30,.24,.19,true);
  line(torso,0xf6e2c2,[[-.09,1.73,.24],[-.08,1.57,.252]],.012);line(torso,0xf6e2c2,[[.09,1.73,.24],[.08,1.55,.252]],.012);
  shape(torso,0xffe4c5,[[-.14,-.055],[.14,-.055],[.10,.055],[-.10,.055]],0,1.22,.24);
  const bowl=blob(torso,0xffdfaa,0,1.42,.248,.119,.061,.031);line(torso,0xa66c4b,[[-.103,1.45,.278],[0,1.43,.285],[.102,1.45,.278]],.011);
  for(const x of [-.04,.038])line(torso,0xf5c681,[[x-.05,1.46,.277],[x,1.48,.282],[x+.032,1.45,.28]],.009)
 }else if(formal||theme){
  band(torso,trim,0,1.19,0,.32,.067,.21);
  star(torso,trim,0,1.2,.24,.065);
  if(key==='ahri')for(const s of [-1,1])blob(torso,0xd3bfe9,s*.23,1.65,.025,.23,.145,.2);
  if(key==='kaisa'&&formal){for(const s of [-1,1]){const cape=blob(torso,0xaa5367,s*.34,1.00,-.10,.14,.69,.23,true);cape.rotation.z=s*.18}}
  if(key==='evelynn'&&theme){const bag=blob(torso,0x70995f,.27,1.09,.18,.135,.186,.105,true);line(torso,0xbca37a,[[-.22,1.65,.185],[0,1.39,.24],[.28,1.19,.25]],.023);blob(torso,0xf2dea7,.29,1.13,.28,.04,.04,.016)}
  if(formal){star(torso,0xffe3b6,.03,1.53,.229,.048);for(const s of [-1,1])line(torso,trim,[[0,1.50,.232],[s*.14,1.42,.218],[s*.22,1.27,.191]],.010)}
 }else if(travel){
  // Travel: short field jacket and rounded backpack.
  shape(torso,0xd7e6ed,[[-.13,-.16],[.13,-.16],[.13,.12],[-.13,.12]],0,1.41,.24);
  blob(torso,0x9e7558,0,1.4,-.265,.28,.29,.15,true);
  for(const s of [-1,1])line(torso,0xd7b580,[[s*.20,1.68,.17],[s*.19,1.4,.25],[s*.18,1.19,.17]],.028)
 }
 if(skirt){
  const hem=pajamas?.76:formal?(key==='akali'?.54:.18):.61;
  const radius=formal?(key==='akali'?.50:.62):.47;
  const name='skirt:'+hem+':'+radius;
  roundedShell(torso,dressColor,name,[[0,hem],[radius*.76,hem],[radius,hem+.05],[radius*.95,hem+.16],[.29,1.20],[.29,1.24],[0,1.24]],.77,true);
  // Rounded ribbon hem and six restrained decorative details.
  band(torso,trim,0,hem+.055,0,radius+.010,.025,(radius+.010)*.77);
  if(formal||theme){
   for(const [x,y] of [[-.13,hem+.18],[.16,hem+.28],[.05,hem+.12]])star(torso,trim,x,y,radius*.67,.04)
  }
 }
 for(let i=0;i<2;i++){
  const side=i?1:-1,ar=rig.arms[i],lg=rig.legs[i];
  const sleeve=(formal&&key==='kaisa')?p.skin:dressColor;
  const thick=pajamas||theme&&key==='akali'?.135:.10;
  plushLimb(ar.clothes,sleeve,0,-.143,0,thick,.218,thick*.9,true);
  plushLimb(ar.lowerClothes,sleeve,0,-.116,0,thick*.86,.173,thick*.82,true);
  band(ar.lowerClothes,trim,0,-.235,0,thick*.84,.041,thick*.78);
  blob(ar.lowerClothes,p.skin,0,-.292,.008,.087,.10,.073,true);
  blob(ar.lowerClothes,p.skin,side*.060,-.270,.036,.042,.052,.046);
  const trouser=skirt&&formal&&key==='akali'?p.skin:bottoms||p.pants;
  const legW=n===3&&key==='akali'||pajamas?.16:.132;
  plushLimb(lg.clothes,trouser,0,-.195,0,legW,.295,.141,true);
  plushLimb(lg.lowerClothes,trouser,0,-.193,.006,legW*.89,.259,.132,true);
  if(n===3||travel){
   band(lg.lowerClothes,p.stage,0,-.309,0,legW*.9,.19,.134);
  }
  const shoeColor=pajamas?(key==='ahri'||key==='akali'?0xf5ded4:0xf1e5dc):formal?trim:n===0?dressColor:0x494052;
  blob(lg.lowerClothes,shoeColor,0,-.408,.071,.153,.119,.223,true);
  const sole=blob(lg.lowerClothes,pajamas?0xe5c5b9:0x806b78,0,-.463,.077,.157,.044,.217);
  if(pajamas&&(key==='ahri'||key==='akali')){
   // Plush bunny or kitten slippers, distinct shoe geometry.
   for(const s of [-1,1]){
    const ear=blob(lg.lowerClothes,shoeColor,s*.061,-.292,.15,.042,key==='ahri'?.112:.069,.042);ear.rotation.z=s*-.16;
    blob(lg.lowerClothes,0xe3a2ac,s*.061,-.277,.18,.019,key==='ahri'?.071:.030,.021);
    blob(lg.lowerClothes,0x564258,s*.048,-.411,.267,.014,.018,.011)
   }
   blob(lg.lowerClothes,0xd28396,0,-.432,.279,.018,.014,.009)
  }else if(n===3&&key==='akali'||theme&&key==='akali'){
   for(const y of [-.27,-.32,-.37])line(lg.lowerClothes,0xe9d9ce,[[-.065,y,.13],[0,y-.014,.155],[.065,y,.13]],.009)
   blob(lg.clothes,0x9d9ea6,side*.111,-.17,.09,.058,.113,.055);
  }
 }
}
function blockBuckle(K,p,c,x,y,z){
 K.block(p,c,x,y,z,.115,.083,.03);K.block(p,0x56434c,x,y,z+.018,.061,.045,.011);
}
function makeRig(K,root,p,key){
 const {group,blob,band}=K,body=group(root),head=group(body,0,2.17,0);
 const eyes=face(K,head,p);makeHair(K,head,p,key);
 blob(body,p.skin,0,1.80,0,.137,.19,.122,true);
 const tail=key==='ahri'?tails(K,body):null;
 const torso=group(body),arms=[],legs=[];
 for(const side of [-1,1]){
  const pivot=group(body,side*.345,1.65,0),lower=group(pivot,0,-.292,0);
  const a={pivot,lower,clothes:group(pivot),lowerClothes:group(lower)};arms.push(a);
  const leg=group(body,side*.17,1.0,0),shin=group(leg,0,-.45,0);
  legs.push({pivot:leg,lower:shin,clothes:group(leg),lowerClothes:group(shin)});
 }
 return {body,head,eyes,tail,torso,arms,legs};
}
export function createCozyCharacter(T,id,style=3,height=2.8){
 const K=toolkit(T),[key,p]=profile(id),root=new T.Group();root.name='Cozy character '+key;root.scale.setScalar(height/2.8);
 const rig=makeRig(K,root,p,key);K.merge(rig.head);rig.eyes.forEach(K.merge);if(rig.tail)K.merge(rig.tail);
 let current=-1,lastTime=0,pose='idle';
 function clear(group){for(const child of group.children)if(child.userData.cozyMerged)child.geometry.dispose();group.clear()}
 function setStyle(n){
  n=Number(n);if(!Number.isInteger(n)||n<0||n>4)n=3;if(current===n)return;current=n;
  clear(rig.torso);for(const b of [...rig.arms,...rig.legs]){clear(b.clothes);clear(b.lowerClothes)}
  apparel(K,rig,p,key,n);K.merge(rig.torso);for(const a of [...rig.arms,...rig.legs]){K.merge(a.clothes);K.merge(a.lowerClothes)}root.userData.style=n;
 }
 function update(t=lastTime,nextPose=pose){
  t=Number.isFinite(t)?t:lastTime;lastTime=t;pose=nextPose||'idle';
  const walking=['walk','walking','step-left','step-right','run'].includes(pose);
  const phase=pose==='step-left'?1:pose==='step-right'?-1:Math.sin(t*(pose==='run'?12:8));
  const amplitude=walking?.60:0,beat=walking?Math.abs(Math.sin(t*8))*.045:.012*Math.sin(t*2.1);
  rig.body.position.y=beat;rig.head.rotation.x=walking?.055*phase:0;rig.head.rotation.z=pose==='wave'?-.07:Math.sin(t*1.8)*.012;
  rig.head.rotation.y=pose==='wave'?-.04:0;
  for(let i=0;i<2;i++){
   const side=i?1:-1,leg=rig.legs[i],arm=rig.arms[i];
   leg.pivot.rotation.set(phase*amplitude*side,0,0);leg.lower.rotation.x=walking?Math.max(0,-phase*side)*.22:0;
   arm.pivot.rotation.set(-phase*amplitude*.65*side,0,side*.11);arm.lower.rotation.set(.09,0,side*.055);
   if(pose==='wave'&&i===1){arm.pivot.rotation.set(-.05,0,1.93);arm.lower.rotation.set(0,0,.45+Math.sin(t*13)*.28)}
  }
  const blink=pose==='blink'||(pose==='idle'&&t%4.8>4.63);
  rig.eyes.forEach(e=>{e.scale.y=blink?.075:1});
  if(rig.tail){rig.tail.rotation.y=.055*Math.sin(t*1.9);rig.tail.rotation.x=walking?.09*Math.sin(t*5):.015*Math.sin(t*2)}
  root.userData.pose=pose;
 }
 root.userData.setStyle=setStyle;root.userData.setPose=p=>update(lastTime,p);root.userData.update=update;
 setStyle(style);update(0,'idle');return root;
}
export function createCozyFox(T,height=1){
 const K=toolkit(T),{blob,group,tapered,line}=K,root=new T.Group(),body=group(root);
 root.name='Nubi miniature fox';root.scale.setScalar(height/1.0);
 const red=0xdf8849,cream=0xffe2b3,deep=0x8d5141,black=0x402d35;
 blob(body,red,0,.35,-.13,.25,.238,.355,true);
 blob(body,cream,0,.36,.09,.21,.22,.185,true);
 const head=group(body,0,.68,.20);
 blob(head,red,0,0,0,.288,.257,.245,true);
 for(const s of [-1,1]){
  tapered(head,red,[[s*.16,.13,-.02],[s*.21,.25,-.025],[s*.24,.40,-.04]],[.112,.089,.008],.69,true);
  tapered(head,cream,[[s*.18,.19,.033],[s*.21,.27,.034],[s*.23,.36,-.01]],[.061,.047,.006],.45);
  blob(head,cream,s*.128,-.066,.16,.139,.105,.096);
 }
 blob(head,cream,0,-.090,.207,.152,.080,.118,true);
 blob(head,black,0,-.045,.315,.053,.037,.033);
 const eyes=[];
 for(const s of [-1,1]){const e=group(head,s*.116,.033,.208);blob(e,black,0,0,.005,.039,.05,.026);blob(e,0xfff6e9,-.012,.017,.029,.013,.017,.009);eyes.push(e)}
 line(head,deep,[[-.055,-.119,.276],[0,-.134,.298],[.055,-.119,.276]],.01);
 const tail=group(body,0,.36,-.43);
 tapered(tail,red,[[0,0,0],[.13,.12,-.14],[.24,.28,-.36],[.24,.43,-.43]],[.087,.161,.187,.008],.86,true,cream);
 const legs=[];
 for(const z of [-.27,.12])for(const s of [-1,1]){
  const g=group(body,s*.148,.27,z);blob(g,red,0,-.095,0,.074,.15,.075,true);blob(g,deep,0,-.213,.038,.079,.071,.112,true);legs.push(g)
 }
 K.merge(body);K.merge(head);eyes.forEach(K.merge);K.merge(tail);legs.forEach(K.merge);
 let lastTime=0,pose='idle';
 function update(t=lastTime,next=pose){
  lastTime=Number.isFinite(t)?t:lastTime;pose=next||'idle';
  const walk=['walk','walking','step-left','step-right','run'].includes(pose),p=pose==='step-right'?-1:pose==='step-left'?1:Math.sin(t*9);
  body.position.y=walk?Math.abs(Math.sin(t*9))*.035:0;tail.rotation.y=Math.sin(t*4)*.24;tail.rotation.z=.08*Math.sin(t*3);
  legs.forEach((g,i)=>{g.rotation.x=walk?p*((i===0||i===3)?1:-1)*.5:0;g.rotation.z=0});
  head.rotation.z=pose==='paw'?-.14:pose==='smile'?.10:Math.sin(t*2)*.035;
  if(pose==='paw'||pose==='wave'){legs[3].rotation.x=-1.05;legs[3].rotation.z=.25}
  eyes.forEach(e=>e.scale.y=pose==='smile'||pose==='blink'?.09:1);root.userData.pose=pose
 }
 root.userData.update=update;root.userData.setPose=p=>update(lastTime,p);root.userData.setStyle=()=>{};update(0,'idle');return root;
}
