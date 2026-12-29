// Nine continuously bending 3D tails for Ahri. Uses one animated mesh, not
// pose-image swaps; character body art is a separate unchanged-RGB masked cel.
const textureCache=new WeakMap();
function pearlMap(T){
 if(textureCache.has(T))return textureCache.get(T);
 const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d');
 let g=ctx.createLinearGradient(0,0,128,0);g.addColorStop(0,'#e6d7f5');g.addColorStop(.19,'#fff6ff');g.addColorStop(.47,'#dacbf0');g.addColorStop(.72,'#f7edf9');g.addColorStop(1,'#e6d7f5');ctx.fillStyle=g;ctx.fillRect(0,0,128,256);
 let seed=813;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<126;i++){let x=rand()*128,y=rand()*256;ctx.strokeStyle=i%3===0?'#ffffff90':'#b19ad642';ctx.lineWidth=.5+rand()*1.2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+rand()*10,y+13,x+rand()*15-7,y+13+rand()*62);ctx.stroke()}
 for(let i=0;i<16;i++){let x=rand()*128,y=rand()*256;ctx.fillStyle=i%2?'#ffffff55':'#b5a0dc25';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+14,y+28);ctx.lineTo(x+3,y+71);ctx.closePath();ctx.fill()}
 for(let i=0;i<28;i++){let x=rand()*128,y=rand()*256;ctx.fillStyle='#fffcff77';ctx.beginPath();ctx.arc(x,y,.2+rand()*1.1,0,6.28);ctx.fill()}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textureCache.set(T,tex);return tex;
}
export function createAnimeTailRig(T,{height=2.8,width=height*.96}={}){
 const group=new T.Group(),steps=28,radial=10,stride=radial+1;
 // x/y targets are relative to the illustrated body plane; depth is actual.
 const form=[[-.018,.79,0,.80],[-.215,.90,-.09,.98],[.215,.90,.09,.98],
 [-.375,.72,-.18,1],[.375,.72,.18,1],[-.445,.49,-.12,.96],[.445,.49,.12,.96],
 [-.29,.265,-.08,.90],[.29,.265,.08,.90]];
 const count=form.length*(steps+1)*stride,pos=new Float32Array(count*3),color=new Float32Array(count*3),uv=new Float32Array(count*2),indices=[];
 const low=new T.Color('#c1ade4'),mid=new T.Color('#e2d4f1'),high=new T.Color('#fff8ff');
 for(let i=0;i<form.length;i++)for(let k=0;k<=steps;k++)for(let r=0;r<=radial;r++){
   const t=k/steps,v=i*(steps+1)*stride+k*stride+r,j=v*3;
   const c=(t<.48?low.clone().lerp(mid,t/.48):mid.clone().lerp(high,(t-.48)/.52));
   c.multiplyScalar(.95+.05*Math.cos(r/radial*Math.PI*4));
   color[j]=c.r;color[j+1]=c.g;color[j+2]=c.b;uv[v*2]=r/radial;uv[v*2+1]=t;
   if(k<steps&&r<radial){let a=v,b=a+stride;indices.push(a,b,a+1,a+1,b,b+1)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(indices);
 const mat=new T.MeshStandardMaterial({map:pearlMap(T),vertexColors:true,roughness:.62,metalness:0,emissive:0xa58ac7,emissiveIntensity:.39,transparent:true,opacity:.90,depthWrite:true,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float pearlescent=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),2.4);
   outgoingLight=mix(outgoingLight,vec3(.88,.77,1.0),pearlescent*.38);
   diffuseColor.a*=1.0-pearlescent*.29;
   #include <opaque_fragment>`);
 };
 mat.customProgramCacheKey=()=>'ahri-pearlescent-v1';
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=1;group.add(mesh);
 const P=new T.Vector3(),D=new T.Vector3(),side=new T.Vector3(),Z=new T.Vector3(0,0,1),
 root=new T.Vector3(),end=new T.Vector3(),mid1=new T.Vector3(),mid2=new T.Vector3();
 let last=-1e3;
 function update(time=0,moving=false){
   // One smooth shape update per rendered frame. No simulation jumps or pose
   // changes: every joint is evaluated continuously from time.
   if(time===last)return;last=time;
   const amp=moving?1.36:1;
   for(let i=0;i<form.length;i++){
    const [x,y,curve,size]=form[i],phase=i*.64, sway=Math.sin(time*1.55+phase)*amp, flutter=Math.sin(time*1.13+phase);
    root.set(x*.07*width,height*.42,-height*(.025+.012*(i%3)));
    end.set(x*width+sway*width*.040,y*height+flutter*height*.016,-height*(.06+.065*Math.abs(x))+.024*height*Math.sin(time*1.32+phase));
    mid1.set((x*.46+curve*.14)*width,height*(.42+(y-.42)*.24),-height*.145);
    mid2.set((x*1.17+curve*.22)*width,height*(.42+(y-.42)*.65)+sway*height*.013,-height*.10);
    const path=new T.CubicBezierCurve3(root,mid1,mid2,end);
    const attr=geo.attributes.position;
    for(let k=0;k<=steps;k++){
      const u=k/steps;path.getPoint(u,P);path.getTangent(u,D);side.crossVectors(Z,D).normalize();
      const r=height*(.001+.085*Math.pow(Math.sin(Math.PI*u),.86))*(1-u*.41)*size;
      for(let j=0;j<=radial;j++){
        const a=j/radial*Math.PI*2,co=Math.cos(a)*r,si=Math.sin(a)*r*.22;
        attr.setXYZ(i*(steps+1)*stride+k*stride+j,P.x+side.x*co,P.y+side.y*co,P.z+si);
      }
    }
   }
   geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
 }
 group.userData.update=update;group.userData.tailCount=9;group.userData.setAspect=aspect=>{width=height*aspect};update(0);
 return group;
}
