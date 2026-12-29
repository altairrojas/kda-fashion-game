// Independent 3D scenery: preserve the approved illustrated facade and construct
// real roof, wall, furniture and natural-object volume behind it. No billboard rotation.
const libraries = new WeakMap();
const palettes = {
  pepino:['#d3bb98','#6a907e','#bb9a61','#a6ccc3','#816850'],
  ramen:['#dec09c','#a95d48','#c69a65','#f4c3a1','#965a48'],
  'ramen-cafe':['#dfc09c','#a94b3d','#c99c60','#f5c8a2','#935a40'],
  'gala-palace':['#e7cbc8','#ac9acb','#cea96c','#cdb7df','#a48b93'],
  'secret-castle':['#ddd0d7','#a98dbf','#c4ab72','#bdb3da','#a99aa8'],
  'secret-fortress':['#b8b4a4','#8a9d86','#b0a37f','#9acbdb','#777e73'],
  'secret-cottage':['#d8ba91','#45838b','#bf9463','#edcfad','#947453'],
  studio:['#bdbad6','#557ea4','#c4a080','#ba9feb','#806c98'],
  train:['#dfc8ad','#8a78ac','#cba663','#e5c7e3','#947c75'],
  'secret-stall':['#b18b60','#80a7bc','#bda06e','#ead0a2','#8c7051'],
  'star-garden':['#ded1cf','#929cbf','#c4a05f','#9bb8d7','#9e8a91'],
  'valley-shrine':['#c6b6d7','#7f9e90','#bda160','#b7aeea','#9689ac'],
  fountain:['#e4c9b8','#81c6d9','#c19b68','#b0e0ed','#9d8d9a'],
  'village-bed':['#b48b61','#aa91c7','#d7b56d','#ecdceb','#85613e'],
  'village-chair':['#e0c6a4','#ddc8c1','#c5a36a','#dac7ea','#a38563'],
  'village-table':['#b28b64','#b3a1cd','#d6bb7c','#e4d6db','#7b5b43'],
  'village-counter':['#bd936c','#9d81bd','#d7be7d','#e0ccd9','#805b41'],
  'village-shelf':['#ba956c','#9f85b5','#ccaf72','#d9c6d7','#7c5c40'],
  'village-chest':['#b48c63','#8fafad','#d3b36d','#aac2b9','#795b43'],
  tree:['#98705b','#cd9db5','#a78869','#f2cbd8','#936b85'],
  'valley-tree':['#917255','#8eac5c','#ad9463','#b6c879','#586c43'],
  'valley-rock':['#a4a49c','#9bb265','#bdbb9e','#c0ce82','#777d73']
};
const cache = T => {
  let c=libraries.get(T); if(!c){c={materials:new Map(),geos:new Map(),textures:new Map()};libraries.set(T,c)} return c;
};
function hash(v){let h=2166136261;for(const c of v)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function rgba(hex,a){return 'rgba('+parseInt(hex.slice(1,3),16)+','+parseInt(hex.slice(3,5),16)+','+parseInt(hex.slice(5,7),16)+','+a+')'}
function texture(T,name,kind,p){
  const c=cache(T),key=name+':'+kind;if(c.textures.has(key))return c.textures.get(key);
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext('2d'),random=rng(hash(key)), [base,roof,gold,glass,dark]=p;
  let color=kind==='roof'||kind==='cloth'||kind==='leaf'?roof:kind==='wood'?base:kind==='water'?glass:base;
  let grad=ctx.createLinearGradient(0,0,256,256);grad.addColorStop(0,color);grad.addColorStop(.72,color);grad.addColorStop(1,dark);
  ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
  function line(x,y,x2,y2,col,w=1){ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
  function arch(x,y,w,h,col){ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+w*.5);ctx.quadraticCurveTo(x+w*.5,y-w*.22,x+w,y+w*.5);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fillStyle=col;ctx.fill()}
  if(kind==='wall'||kind==='rear'){
    for(let y=0;y<256;y+=25){line(0,y,256,y,rgba(dark,.32));for(let x=(y%50?0:23);x<256;x+=47)line(x,y,x,y+25,rgba(dark,.21))}
    rect(0,0,256,12,gold);rect(0,244,256,12,dark);
    for(let x of [17,235]){rect(x,0,7,256,gold);line(x+2,0,x+2,256,'#fff0cf99')}
    for(let y of [33,143]){
      for(let x of [37,148]){
        arch(x-5,y-6,76,86,dark);arch(x-2,y-3,70,80,gold);arch(x+3,y+3,60,70,glass);
        rect(x+31,y+16,3,56,gold);rect(x+3,y+43,60,3,gold);line(x+9,y+24,x+25,y+12,'#ffffff66',3);
        rect(x-3,y+70,73,5,dark);rect(x-5,y+67,76,4,gold);
      }
    }
    if(kind==='rear'){rect(90,177,76,68,dark);arch(95,156,66,88,gold);arch(100,161,56,82,base);line(129,190,129,244,dark,2);rect(137,219,5,5,gold)}
    for(let x=0;x<256;x+=28){rect(x,124,19,5,gold);rect(x+5,128,9,3,dark)}
    rect(0,119,256,4,gold);
  }else if(kind==='roof'){
    for(let y=0;y<256;y+=20){for(let x=(y%40?0:-17);x<256;x+=34){ctx.beginPath();ctx.strokeStyle=rgba(dark,.42);ctx.lineWidth=1.4;ctx.moveTo(x,y);ctx.quadraticCurveTo(x+17,y+18,x+34,y);ctx.stroke();line(x+2,y+4,x+16,y+9,rgba('#ffffff',.24))}}
  }else if(kind==='wood'){
    for(let x=0;x<256;x+=32){line(x,0,x,256,rgba(dark,.5),2);line(x+2,0,x+2,256,rgba('#ffffff',.35),1)}
    for(let i=0;i<75;i++){let x=random()*256,y=random()*256;ctx.beginPath();ctx.strokeStyle=rgba(dark,.15);ctx.moveTo(x,y);ctx.bezierCurveTo(x+8,y+22,x-4,y+44,x+2,y+66);ctx.stroke()}
  }else if(kind==='cloth'){
    for(let x=0;x<256;x+=46){rect(x,0,12,256,rgba(gold,.28));line(x+14,0,x+14,256,rgba('#ffffff',.3))}
    for(let y=16;y<256;y+=48)for(let x=24;x<256;x+=46){ctx.fillStyle=rgba(gold,.48);ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+5,y);ctx.lineTo(x,y+5);ctx.lineTo(x-5,y);ctx.closePath();ctx.fill()}
  }else if(kind==='leaf'){
    for(let i=0;i<3000;i++){const x=random()*256,y=random()*256,r=random()*5+1;ctx.fillStyle=rgba([roof,glass,dark,'#fff5d2'][Math.floor(random()*4)],.22+random()*.28);ctx.beginPath();ctx.ellipse(x,y,r,r*.62,random()*Math.PI,0,Math.PI*2);ctx.fill()}
  }else if(kind==='water'){
    for(let i=0;i<95;i++){let x=random()*256,y=random()*256;line(x,y,x+12+random()*30,y,rgba('#ffffff',.18+random()*.24),1.5)}
  }
  for(let i=0;i<500;i++){let x=random()*256,y=random()*256;rect(x,y,1+random()*2,1+random()*2,rgba(random()<.5?'#ffffff':dark,.05+random()*.12))}
  let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;c.textures.set(key,tex);return tex;
}
function mat(T,name,p,kind,index=0){
  const c=cache(T),key=name+':'+kind+':'+index;if(c.materials.has(key))return c.materials.get(key);
  const map=kind==='solid'?null:texture(T,name,kind,p);
  // Low lighting contrast preserves the painted surface palette from every angle.
  const m=new T.MeshStandardMaterial({color:map?0xffffff:p[index],map,roughness:.88,metalness:0,side:T.FrontSide});
  c.materials.set(key,m);return m;
}
function geom(T,type){const c=cache(T);if(c.geos.has(type))return c.geos.get(type);let g;
  if(type==='box')g=new T.BoxGeometry(1,1,1);else if(type==='sphere')g=new T.SphereGeometry(1,16,12);else if(type==='cylinder')g=new T.CylinderGeometry(1,1,1,24);else if(type==='cone')g=new T.ConeGeometry(1,1,20);else if(type==='ring')g=new T.TorusGeometry(1,.12,8,32);else if(type==='roof'){g=new T.BufferGeometry();let P=[-.5,0,.5,.5,0,.5,0,1,.5,-.5,0,-.5,.5,0,-.5,0,1,-.5],idx=[0,1,2,4,3,5,0,2,5,0,5,3,2,1,4,2,4,5,1,0,3,1,3,4];g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(idx);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1,1,0,0,0,.5,1],2))}
  c.geos.set(type,g);return g;
}
function add(T,g,type,m,s,x,y,z,rotation){let o=new T.Mesh(geom(T,type),m);o.scale.set(...s);o.position.set(x,y,z);if(rotation)o.rotation.set(...rotation);o.receiveShadow=true;g.add(o);return o}
function volumeFront(T,g,texture,width,height,z){
  if(!texture)return;const c=cache(T);let geo=c.geos.get('facade');if(!geo){geo=new T.PlaneGeometry(1,1);c.geos.set('facade',geo)}
  let mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.035,depthWrite:true,toneMapped:false,side:T.FrontSide}));
  mesh.scale.set(width,height,1);mesh.position.set(0,height/2,z);g.add(mesh);return mesh;
}
// Merge rigid meshes with the same material. Cached merged geometry is reused
// for identical dimensions (particularly the repeated wild-tree placements).
function batchRigid(T,group,facade,key){
  const buckets=new Map(),c=cache(T);
  for(const child of [...group.children]){
    if(child===facade||Array.isArray(child.material))continue;
    const arr=buckets.get(child.material)||[];arr.push(child);buckets.set(child.material,arr);
  }
  for(const [material,meshes] of buckets){
    if(meshes.length<2)continue;
    const id='merged:'+key+':'+material.id;
    let combined=c.geos.get(id);
    if(!combined){
      const p=[],n=[],u=[];
      for(const mesh of meshes){
        mesh.updateMatrix();
        const geom=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
        geom.applyMatrix4(mesh.matrix);
        p.push(...geom.getAttribute('position').array);
        n.push(...geom.getAttribute('normal').array);
        const uv=geom.getAttribute('uv');if(uv)u.push(...uv.array);else for(let i=0;i<geom.getAttribute('position').count;i++)u.push(0,0);
        geom.dispose();
      }
      combined=new T.BufferGeometry();
      combined.setAttribute('position',new T.Float32BufferAttribute(p,3));
      combined.setAttribute('normal',new T.Float32BufferAttribute(n,3));
      combined.setAttribute('uv',new T.Float32BufferAttribute(u,2));
      combined.computeBoundingSphere();c.geos.set(id,combined);
    }
    for(const mesh of meshes)group.remove(mesh);
    const merged=new T.Mesh(combined,material);merged.receiveShadow=true;group.add(merged);
  }
}
export function createAnimeVolume(T,{name,width,height,texture:art,depth:specifiedDepth}={}){
  name=String(name||'').replace(/\.webp$/,'').split('/').pop();const p=palettes[name];if(!p||!art||!(width>0&&height>0))return null;
  const [base,roof,gold,glass,dark]=p, g=new T.Group(), W=width,H=height;
  let depth=specifiedDepth??(name.startsWith('village-')?Math.min(1.25,W*.55):name.includes('tree')?W*.5:name==='fountain'?W*.50:name==='valley-rock'?W*.45:name==='train'?W*.42:name==='star-garden'||name==='valley-shrine'?W*.55:W*.52);
  const front=depth/2, end=front-W*.035;
  // Face artwork is at exactly frontZ; the actual model occupies the space behind.
  const facade=volumeFront(T,g,art,W,H,front);
  const solid=i=>mat(T,name,p,'solid',i), painted=k=>mat(T,name,p,k);
  const B=(m,w,h,d,x,y,z)=>add(T,g,'box',m,[w,h,d],x,y,z);
  const S=(m,w,h,d,x,y,z)=>add(T,g,'sphere',m,[w,h,d],x,y,z);
  const C=(m,r,h,zr,x,y,z)=>add(T,g,'cylinder',m,[r,h,zr],x,y,z);
  const cone=(m,r,h,d,x,y,z)=>add(T,g,'cone',m,[r,h,d],x,y,z);
  let fw=W*.69,fd=depth*.78;
  if(name.includes('tree')){
    let trunk=painted('wood'),leaves=painted('leaf');
    S(trunk,W*.065,H*.32,depth*.13,0,H*.28,0);
    for(let i of [-1,1])add(T,g,'cylinder',trunk,[W*.034,H*.34,depth*.038],i*W*.10,H*.42,0,[0,0,-i*.46]);
    let random=rng(hash(name));for(let i=0;i<17;i++){
      const a=i*2.399,rad=i===0?0:.32*(.35+random()*.5), x=Math.cos(a)*W*rad,z=Math.sin(a)*depth*.29;
      S(leaves,W*(.12+random()*.035),H*(.13+random()*.035),depth*(.23+random()*.055),x,H*(.60+.11*Math.cos(a*.43)),z);
    }
    fw=W*.15;fd=depth*.27;
  } else if(name==='valley-rock'){
    const rock=solid(0),moss=painted('leaf');for(let i=0;i<5;i++){let x=(i-2)*W*.145, y=H*(.24+.20*(1-Math.abs(i-2)/2)), z=(i%2-.5)*depth*.3;S(rock,W*.20,y,depth*.28,x,y*.72,z);S(moss,W*.19,y*.55,depth*.26,x,y*1.12,z)}
    fw=W*.69;fd=depth*.7;
  }else if(name==='fountain'){
    C(solid(4),W*.43,H*.13,depth*.46,0,H*.07,0);C(solid(0),W*.44,H*.14,depth*.47,0,H*.155,0);C(painted('water'),W*.40,H*.018,depth*.43,0,H*.24,0);
    add(T,g,'ring',solid(2),[W*.38,depth*.42,H*.11],0,H*.25,0,[Math.PI/2,0,0]);
    C(solid(0),W*.075,H*.56,W*.075,0,H*.44,0);C(solid(2),W*.18,H*.08,depth*.21,0,H*.56,0);C(painted('water'),W*.16,H*.012,depth*.19,0,H*.61,0);
    C(solid(0),W*.045,H*.27,W*.045,0,H*.72,0);C(solid(2),W*.10,H*.06,depth*.15,0,H*.82,0);S(solid(3),W*.024,H*.05,W*.024,0,H*.91,0);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, r0=W*.055, r1=W*.30;
      const points=[new T.Vector3(Math.cos(a)*r0,H*.79,Math.sin(a)*r0),new T.Vector3(Math.cos(a)*W*.15,H*.84,Math.sin(a)*depth*.23),new T.Vector3(Math.cos(a)*r1,H*.25,Math.sin(a)*depth*.35)];
      const stream=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(...points),12,W*.008,5,false),solid(3));g.add(stream);
    }
    fw=W*.85;fd=depth*.9;
  }else if(name==='star-garden'||name==='valley-shrine'){
    let nr=8;for(let i=0;i<nr;i++){let a=(i/nr)*Math.PI*2;C(solid(2),W*.025,H*.61,W*.025,Math.cos(a)*W*.26,H*.36,Math.sin(a)*depth*.32);C(solid(0),W*.044,H*.055,W*.044,Math.cos(a)*W*.26,H*.06,Math.sin(a)*depth*.32)}
    C(solid(0),W*.34,H*.09,depth*.44,0,H*.05,0);
    S(solid(1),W*.29,H*.16,depth*.35,0,H*.70,0);cone(painted('roof'),W*.07,H*.21,depth*.08,0,H*.87,0);
    if(name==='valley-shrine')S(solid(3),W*.10,H*.25,depth*.1,0,H*.39,0);
    fw=W*.57;fd=depth*.75;
  }else if(name==='train'){
    const body=[painted('wall'),painted('wall'),solid(1),solid(4),solid(0),painted('rear')];
    B(body,W*.78,H*.40,depth*.73,0,H*.33,0);B(painted('roof'),W*.83,H*.11,depth*.87,0,H*.56,0);
    C(solid(2),W*.07,H*.11,depth*.12,-W*.35,H*.37,0);
    for(let x of [-.31,-.1,.12,.32])for(let z of [-.36,.36]){add(T,g,'cylinder',solid(4),[W*.08,depth*.12,W*.08],x*W,H*.10,z*depth,[Math.PI/2,0,0]);}
    for(let x of [-.35,.34])C(solid(2),W*.025,H*.48,W*.025,x*W,H*.66,-depth*.31);
    S(painted('roof'),W*.43,H*.065,depth*.49,0,H*.80,-depth*.05);fw=W*.84;fd=depth*.83;
  }else if(name.startsWith('village-')){
    const wood=painted('wood'),cloth=painted('cloth'),trim=solid(2);
    if(name==='village-bed'){
      B(wood,W*.60,H*.17,depth*.82,0,H*.20,0);B(solid(3),W*.56,H*.14,depth*.79,0,H*.35,0);
      B(cloth,W*.56,H*.11,depth*.57,0,H*.45,depth*.04);B(wood,W*.61,H*.41,depth*.12,0,H*.52,-depth*.37);
      S(solid(3),W*.24,H*.08,depth*.16,0,H*.53,-depth*.24);
      for(let x of [-.28,.28])for(let z of [-.37,.37])C(trim,W*.035,H*.37,W*.035,x*W,H*.19,z*depth);
    }else if(name==='village-chair'){
      S(solid(0),W*.32,H*.32,depth*.31,0,H*.52,-depth*.12);S(cloth,W*.29,H*.12,depth*.29,0,H*.32,.02);
      for(let x of [-.31,.31])S(solid(0),W*.11,H*.17,depth*.35,x*W,H*.36,0);
      B(solid(4),W*.60,H*.1,depth*.72,0,H*.15,0);for(let x of [-.25,.25])for(let z of [-.27,.27])C(trim,W*.032,H*.14,W*.032,x*W,H*.07,z*depth);
    }else if(name==='village-table'){
      S(wood,W*.31,H*.06,depth*.36,W*.12,H*.47,0);C(trim,W*.055,H*.47,depth*.07,W*.12,H*.235,0);
      S(cloth,W*.19,H*.027,depth*.28,W*.12,H*.54,0);
      B(wood,W*.25,H*.08,depth*.34,-W*.30,H*.33,0);B(wood,W*.23,H*.36,depth*.08,-W*.30,H*.53,-depth*.16);
      for(let x of [-.4,-.2])for(let z of [-.12,.12])C(trim,W*.025,H*.32,W*.025,x*W,H*.16,z*depth);
    }else if(name==='village-chest'){
      B(wood,W*.77,H*.46,depth*.81,0,H*.28,0);S(wood,W*.39,H*.23,depth*.40,0,H*.58,0);B(trim,W*.78,H*.035,depth*.83,0,H*.51,0);B(trim,W*.78,H*.045,depth*.83,0,H*.10,0);
    }else{
      B(wood,W*.76,H*.79,depth*.64,0,H*.47,-depth*.06);
      for(let y of [.17,.43,.68])B(trim,W*.80,H*.037,depth*.76,0,H*y,0);
      if(name==='village-counter')B(wood,W*.80,H*.19,depth*.9,0,H*.19,0);
    }
    fw=W*.67;fd=depth*.75;
  }else{
    // Arched sides and rear windows, masonry infill, actual tiled gable/dome/roof.
    const cottage=name==='secret-cottage',castle=name.includes('castle')||name.includes('fortress'),stall=name==='secret-stall',studio=name==='studio',palace=name==='gala-palace';
    let w=W*(cottage?.68:stall?.67:.80), wallH=H*(cottage?.48:castle?.58:stall?.50:studio?.64:palace?.67:.67), roofH=H*(cottage?.26:castle?.15:stall?.18:studio?.12:palace?.16:.12);
    let bodyDepth=depth*.90, z=depth*.025, side=painted('wall'),rear=painted('rear'),roofMat=painted('roof');
    B([side,side,solid(0),solid(4),solid(0),rear],w,wallH,bodyDepth,0,wallH/2,z);
    B(solid(4),w*1.035,H*.045,bodyDepth*1.06,0,H*.03,z);
    B(solid(2),w*1.05,H*.025,bodyDepth*1.06,0,wallH*.94,z);
    if(cottage||stall||studio||name.includes('ramen')||name==='pepino'){
      add(T,g,'roof',roofMat,[w*1.11,roofH,bodyDepth*1.14],0,wallH,z);
      B(solid(2),w*1.13,H*.025,bodyDepth*1.17,0,wallH,z);
    }else{
      B(roofMat,w*.93,roofH*.62,bodyDepth*.94,0,wallH+roofH*.31,z);
      if(palace)S(roofMat,w*.26,roofH*.82,bodyDepth*.42,0,wallH+roofH*.42,z);
    }
    if(castle){
      for(let x of [-.36,.36]){
        C(side,W*.105,H*.73,depth*.16,W*x,H*.365,z);C(solid(2),W*.12,H*.07,depth*.18,W*x,H*.75,z);
        if(name==='secret-castle')cone(roofMat,W*.12,H*.19,depth*.19,W*x,H*.87,z);
        else for(let j=0;j<6;j++){let a=j*Math.PI/3;B(solid(0),W*.035,H*.07,depth*.038,W*x+Math.cos(a)*W*.094,H*.82,z+Math.sin(a)*depth*.145)}
      }
    }
    if(cottage){B(side,W*.085,H*.18,depth*.13,W*.245,wallH+roofH*.74,-depth*.10);B(solid(2),W*.10,H*.026,depth*.16,W*.245,wallH+roofH*.84,-depth*.10)}
    // Keep body tucked behind silhouette and preserve front illustration untouched.
    fw=w*.88;fd=bodyDepth*.90;
  }
  batchRigid(T,g,facade,[name,W,H,depth].join(':'));
  g.userData.frontZ=front;
  // Angle-dependent facade visibility prevents a paper edge at the side.
  // Called by the world after camera movement; no camera-facing billboarding.
  const local=new T.Vector3();
  g.userData.updateView=(camera)=>{
    if(!camera)return;
    camera.getWorldPosition(local);g.worldToLocal(local);
    const faceAngle=Math.atan2(Math.abs(local.x),local.z);
    const mix=1-T.MathUtils.smoothstep(faceAngle,.35,1.22);
    facade.visible=mix>.023;facade.material.opacity=mix;facade.material.depthWrite=mix>.93;
    const showMass=faceAngle>.24;
    for(const child of g.children)if(child!==facade)child.visible=showMass;
  };

  g.userData.footprint={width:fw,depth:fd};g.userData.depth=depth;
  return g;
}
