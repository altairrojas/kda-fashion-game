// Continuous, climbable natural terrain, independent of district/save coordinates.
export function createMainRelief(T, parent, districtBounds) {
 const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
 const pads=districtBounds.map(b=>({minX:b.minX-4,maxX:b.maxX+4,minZ:b.minZ-4,maxZ:b.maxZ+4}));
 const flatten=(x,z)=>{let d=Infinity;for(const b of pads)d=Math.min(d,Math.hypot(Math.max(b.minX-x,0,x-b.maxX),Math.max(b.minZ-z,0,z-b.maxZ)));return smooth(0,10,d)};
 const lakes=[[-25,-25,11,7],[27,27,12,8],[-14,52,13,8],[-75,-42,15,10],[68,38,16,10]];
 function shore(x,z) {
  let q=Infinity;
  for(const [cx,cz,rx,rz] of lakes){const u=(x-cx)/rx,v=(z-cz)/rz;q=Math.min(q,(Math.hypot(u,v)-1)*Math.min(rx,rz)+.45*Math.sin(x*.6+z*.3))}
  // A winding stream, with softly rounded ends, east of the populated districts.
  const riverX=51+6*Math.sin(z*.092)+2*Math.sin(z*.21);
  return Math.min(q,Math.hypot(Math.abs(x-riverX),Math.max(0,Math.abs(z)-63))-2.5);
 }
 function sample(x,z) {
  const f=flatten(x,z);
  const h=1.7+1.35*Math.sin(x*.071+z*.03)+1.05*Math.cos(z*.083-x*.03)+.65*Math.sin(x*.16-z*.11);
  const ridge=3.4*Math.exp(-((x-17)**2/195+(z+38)**2/410))+3.7*Math.exp(-((x+62)**2/500+(z-28)**2/330));
  const land=Math.max(.18,h+ridge)*f-.038;
  const d=shore(x,z),cut=(1-smooth(-1.2,3.1,d))*smooth(.65,.99,f);
  return {height:land*(1-cut)+(-.58+Math.min(.55,Math.max(0,d)*.21))*cut,shore:d,flat:f};
 }
 const height=(x,z)=>sample(x,z).height;
 const foot=(x,z)=>{const s=sample(x,z);return s.flat>.8&&s.shore<0?Math.max(s.height,.02):Math.max(0,s.height)};
 const wet=(x,z)=>{const s=sample(x,z);return s.flat>.8&&s.shore<0&&s.height<.025};
 // One reusable streaming grid. UVs are world-aligned, so moving never slides the ground texture.
 const N=96,span=144,geo=new T.PlaneGeometry(span,span,N,N);
 geo.rotateX(-Math.PI/2);
 const base=geo.attributes.position,uv=geo.attributes.uv;
 const colors=new Float32Array(base.count*3);geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const q=canvas.getContext('2d');q.fillStyle='#f1f4e7';q.fillRect(0,0,256,256);
 let seed=85791;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<2300;i++){const x=rand()*256,y=rand()*256;q.strokeStyle=i%3===0?'#d8e2cc':'#e9edde';q.lineWidth=.7+rand()*.7;q.beginPath();q.moveTo(x,y);q.lineTo(x-1.5,y-2-rand()*4);q.stroke()}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const ground=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,vertexColors:true,toneMapped:false}));parent.add(ground);
 const waterCanvas=document.createElement('canvas');waterCanvas.width=waterCanvas.height=256;
 const w=waterCanvas.getContext('2d');w.fillStyle='#73bfc6';w.fillRect(0,0,256,256);
 for(let i=0;i<75;i++){const x=rand()*256,y=rand()*256,l=8+rand()*31;w.strokeStyle=i%3?'#bce7dc99':'#4c9aa999';w.lineWidth=1.1;w.beginPath();w.moveTo(x,y);w.quadraticCurveTo(x+l*.5,y-2,x+l,y);w.stroke()}
 const watTex=new T.CanvasTexture(waterCanvas);watTex.colorSpace=T.SRGBColorSpace;watTex.wrapS=watTex.wrapT=T.RepeatWrapping;
 const waterGeo=new T.BufferGeometry(),water=new T.Mesh(waterGeo,new T.MeshBasicMaterial({map:watTex,toneMapped:false,side:T.DoubleSide}));parent.add(water);
 // Small individual 3D blades, not a billboard, on the close landscape.
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute([-.07,0,0,.07,0,0,.02,.40,.12, -.04,0,.06,.09,0,.06,.16,.31,.11,0,0,-.07,.12,0,-.07,-.05,.34,-.15],3));blade.computeVertexNormals();
 const grass=new T.InstancedMesh(blade,new T.MeshBasicMaterial({color:0x7eae57,side:T.DoubleSide,toneMapped:false}),350);grass.frustumCulled=false;parent.add(grass);
 const dummy=new T.Object3D(),col=new T.Color(),a=new T.Color('#8fb772'),b=new T.Color('#b4ca83'),rock=new T.Color('#c6ba98'),sand=new T.Color('#e6d4a8');
 let lastX=Infinity,lastZ=Infinity,lastGX=Infinity,lastGZ=Infinity;
 function update(x,z,t) {
  const cx=Math.floor(x/24)*24,cz=Math.floor(z/24)*24;
  if(cx!==lastX||cz!==lastZ){
   lastX=cx;lastZ=cz;ground.position.set(cx,0,cz);
   for(let i=0;i<base.count;i++){
    const wx=cx+base.getX(i),wz=cz+base.getZ(i),s=sample(wx,wz);
    base.setY(i,s.height);
    uv.setXY(i,wx/16,-wz/16);
    const band=.5+.5*Math.sin(wx*.13+wz*.067)*Math.cos(wz*.11);
    col.copy(a).lerp(b,band);
    col.lerp(rock,smooth(2.8,4.8,s.height)*(.35+.35*band));
    col.lerp(sand,(1-smooth(.2,3.1,Math.abs(s.shore)))*smooth(.65,.99,s.flat));
    const slope=(height(wx+.7,wz+.7)-s.height)*.22;
    col.multiplyScalar(Math.max(.72,Math.min(1.1,.98-slope)));
    colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;
   }
   base.needsUpdate=true;uv.needsUpdate=true;geo.attributes.color.needsUpdate=true;geo.computeBoundingSphere();
   const p=[],u=[],step=1.5;
   for(let ix=-48;ix<48;ix++)for(let iz=-48;iz<48;iz++){
    const wx=cx+ix*step,wz=cz+iz*step,s=sample(wx+.75,wz+.75);
    if(s.flat<.78||s.shore>2.4)continue;
    for(const [dx,dz] of [[0,0],[0,step],[step,0],[step,0],[0,step],[step,step]]){p.push(wx+dx,.015,wz+dz);u.push((wx+dx)/11,-(wz+dz)/11)}
   }
   const old=water.geometry;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));water.geometry=g;old.dispose();
  }
  const gx=Math.floor(x/2.1),gz=Math.floor(z/2.1);
  if(gx!==lastGX||gz!==lastGZ){
   lastGX=gx;lastGZ=gz;let n=0;
   for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++) {
    const h=Math.sin((gx+i)*127.1+(gz+j)*311.7)*43758.5453,f=h-Math.floor(h);
    const wx=(gx+i)*2.1+f,wz=(gz+j)*2.1+(1-f),s=sample(wx,wz);
    if(n>=350||s.flat<.75||s.shore<1.2||f<.27)continue;
    dummy.position.set(wx,s.height,wz);dummy.rotation.y=f*6.28;dummy.scale.setScalar(.65+f*.8);dummy.updateMatrix();grass.setMatrixAt(n++,dummy.matrix);
   }
   grass.count=n;grass.instanceMatrix.needsUpdate=true;
  }
  watTex.offset.set(t*.015,Math.sin(t*.3)*.025);
 }
 return {update,height,foot,wet,shore,ground};
}
