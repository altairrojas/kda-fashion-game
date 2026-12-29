// Original 3D anime-styled Ahri prototype. No borrowed meshes, sprites, or textures.
// The articulated figure stands on y=0, faces +Z and is 2.8 world units tall.
export function createAnimeAhri(T,height=2.8){
 const root=new T.Group();root.name='Ahri • original anime 3D preview';root.scale.setScalar(height/2.8);
 const g=new T.Group();root.add(g);
 const ramp=new T.DataTexture(new Uint8Array([72,88,106,126,146,165,186,208,230,255]),10,1,T.RedFormat);
 ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.generateMipmaps=false;ramp.needsUpdate=true;
 const mat=(c,opts={})=>new T.MeshToonMaterial({color:c,gradientMap:ramp,...opts});
 const softRamp=new T.DataTexture(Uint8Array.from({length:32},(_,i)=>Math.round(105+i/31*140)),32,1,T.RedFormat);softRamp.minFilter=softRamp.magFilter=T.LinearFilter;softRamp.generateMipmaps=false;softRamp.needsUpdate=true;
 const C={skin:0xffd6c8,skinShadow:0xe8a9a2,ink:0x292139,hair:0x2f2243,hairLight:0x544067,hairDark:0x201831,cloth:0x282635,coat:0x443153,coatLight:0x62458a,gold:0xd5a65c,goldLight:0xffdf9c,boot:0x30263e,tail:0xbca8df,tailLight:0xf4e9ff,iris:0xac4569,lash:0x392337};
 const M={skin:mat(C.skin,{gradientMap:softRamp}),hair:mat(C.hair),coat:mat(C.coat),cloth:mat(C.cloth),gold:mat(C.gold),boot:mat(C.boot),tail:mat(0xffffff,{vertexColors:true}),flat:mat(0xffffff,{vertexColors:true}),face:mat(0xffffff,{side:T.DoubleSide})};
 const sphere=new T.SphereGeometry(1,28,20);
 function mesh(parent,geo,material,shadow=true){
  const m=new T.Mesh(geo,typeof material==='number'?mat(material):material);m.castShadow=shadow;m.receiveShadow=false;parent.add(m);return m;
 }
 function group(parent,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 function ell(parent,material,x,y,z,rx,ry,rz,shadow=true){
  const m=mesh(parent,sphere,material,shadow);m.position.set(x,y,z);m.scale.set(rx,ry,rz);return m;
 }
 function curve(parent,points,radius,material,shadow=false){
  const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return mesh(parent,new T.TubeGeometry(c,Math.max(16,points.length*5),radius,8,false),material,shadow)
 }
 function ring(parent,x,y,z,rx,rz,material,thickness=.007){
  const m=mesh(parent,new T.TorusGeometry(1,thickness/rx,8,40),material,false);m.position.set(x,y,z);m.rotation.x=Math.PI/2;m.scale.set(rx,rz,rx);return m
 }
 // Monotone interpolation retains a tailored profile while giving gently curved edges.
 function interp(P,x){
  const n=P.length;if(x<=P[0][0])return P[0].slice(1);if(x>=P[n-1][0])return P[n-1].slice(1);
  let i=0;while(i<n-2&&x>P[i+1][0])i++;
  const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,t2=t*t,t3=t2*t;
  function slope(k,j){
   if(k===0)return (P[1][j]-P[0][j])/(P[1][0]-P[0][0]);
   if(k===n-1)return (P[k][j]-P[k-1][j])/(P[k][0]-P[k-1][0]);
   const h0=P[k][0]-P[k-1][0],h1=P[k+1][0]-P[k][0],a=(P[k][j]-P[k-1][j])/h0,b=(P[k+1][j]-P[k][j])/h1;
   if(a*b<=0)return 0;const w1=2*h1+h0,w2=h1+2*h0;return (w1+w2)/(w1/a+w2/b);
  }
  return P[i].slice(1).map((v,j)=>(2*t3-3*t2+1)*v+(t3-2*t2+t)*h*slope(i,j+1)+(-2*t3+3*t2)*P[i+1][j+1]+(t3-t2)*h*slope(i+1,j+1))
 }
 const sgn=x=>x<0?-1:1;
 function sf(x,p){return sgn(x)*Math.pow(Math.abs(x),p)}
 const torsoP=[[1.28,.137,.105,-.018],[1.34,.205,.140,-.01],[1.44,.220,.152,-.007],[1.55,.184,.127,0],[1.65,.154,.113,0],[1.76,.182,.136,0],[1.88,.212,.149,.002],[2.00,.225,.145,.000],[2.11,.235,.121,-.006],[2.18,.21,.109,-.005],[2.22,.118,.095,-.004],[2.25,.080,.076,-.005],[2.265,.01,.014,-.005]];
 const headP=[[0,.015,.057,.019],[.022,.047,.079,.018],[.062,.093,.103,.010],[.108,.122,.116,0],[.158,.142,.127,0],[.212,.153,.135,-.003],[.27,.154,.133,-.006],[.325,.143,.126,-.010],[.378,.116,.110,-.012],[.418,.073,.075,-.016],[.438,.006,.008,-.017]];
 function surfaceDepth(P,y,x,expo=.88,nose=false){
  const [w,d,z]=interp(P,y),u=Math.min(.999,Math.abs(x)/Math.max(w,.0001));
  let f=z+d*Math.pow(Math.max(0,1-Math.pow(u,2/expo)),expo/2);
  if(nose)f+=.019*Math.exp(-Math.pow(x/.027,2)-Math.pow((y-.174)/.033,2))+.008*Math.exp(-Math.pow(x/.021,2)-Math.pow((y-.224)/.060,2));
  return f;
 }
 function sculpt(parent,P,material,expo=.9,nose=false,hs=56,ys=48){
  const pos=[],indices=[],skinColors=[];const baseSkin=new T.Color(C.skin),roseSkin=new T.Color(0xe89899);
  for(let j=0;j<=ys;j++){
   const y=P[0][0]+(P[P.length-1][0]-P[0][0])*j/ys,[rx,rz,zc]=interp(P,y);
   for(let i=0;i<=hs;i++){
    const a=2*Math.PI*i/hs,x=rx*sf(Math.cos(a),expo);let z=zc+rz*sf(Math.sin(a),expo);
    if(nose&&Math.sin(a)>0)z+=.019*Math.exp(-Math.pow(x/.027,2)-Math.pow((y-.174)/.033,2))+.008*Math.exp(-Math.pow(x/.021,2)-Math.pow((y-.224)/.060,2));
    pos.push(x,y,z);
    if(nose){const frontal=Math.max(0,Math.sin(a)),cheek=Math.exp(-Math.pow((Math.abs(x)-.097)/.040,2)-Math.pow((y-.184)/.044,2))*.12*frontal,chin=Math.exp(-Math.pow(y/.058,2))*.07;const color=baseSkin.clone().lerp(roseSkin,cheek+chin);skinColors.push(color.r,color.g,color.b)}
    if(j<ys&&i<hs){const k=j*(hs+1)+i;indices.push(k,k+hs+1,k+1,k+1,k+hs+1,k+hs+2)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();if(nose){geo.setAttribute('color',new T.Float32BufferAttribute(skinColors,3));material=mat(0xffffff,{gradientMap:softRamp,vertexColors:true})}return mesh(parent,geo,material);
 }
 // Sculpted tapered elliptical sweep; cross-axis is aligned across each lock or tail.
 function ribbon(parent,pts,widths,depths,base,highlight,opts={}){
  const n=opts.steps||30,rs=opts.radial||12,curve3=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pos=[],col=[],ix=[];
  const a0=new T.Color(base),a1=new T.Color(highlight),front=new T.Vector3(0,0,1);
  const sample=(a,t)=>{const q=t*(a.length-1),i=Math.min(a.length-2,Math.floor(q)),f=q-i;return a[i]*(1-f)+a[i+1]*f};
  for(let i=0;i<=n;i++){
   const u=i/n,pt=curve3.getPointAt(u),dir=curve3.getTangentAt(u).normalize(),right=new T.Vector3().crossVectors(front,dir).normalize();
   if(right.lengthSq()<.5)right.set(1,0,0);
   const normal=new T.Vector3().crossVectors(dir,right).normalize();
   for(let j=0;j<=rs;j++){
    const angle=j/rs*Math.PI*2,ca=Math.cos(angle),sa=Math.sin(angle),v=pt.clone().addScaledVector(right,ca*sample(widths,u)).addScaledVector(normal,sa*sample(depths,u));
    pos.push(v.x,v.y,v.z);
    const amount=opts.tail?Math.min(1,.12+u*.72+Math.max(0,sa)*.14):Math.max(0,sa)*(.23+.30*Math.exp(-Math.pow((u-.32)/.24,2)))+u*.09;
    const c=a0.clone().lerp(a1,amount);col.push(c.r,c.g,c.b);
    if(i<n&&j<rs){const k=i*(rs+1)+j;ix.push(k,k+1,k+rs+1,k+1,k+rs+2,k+rs+1)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix);geo.computeVertexNormals();
  return mesh(parent,geo,M.flat,opts.shadow!==false)
 }
 // Densely triangulated curved patch that lies on the sculpted face, rather than a billboard.
 function patch(parent,cx,cy,outline,depth,material,surface=faceZ,rings=5){
  const n=outline.length,pos=[],ix=[];
  for(let j=0;j<=rings;j++){
   const u=j/rings;
   for(let i=0;i<n;i++){
    const [x,y]=outline[i],px=cx+x*u,py=cy+y*u;pos.push(px-cx,py-cy,surface(px,py)+depth);
    if(j<rings){const k=j*n+i,next=j*n+(i+1)%n;ix.push(k,next,k+n,next,next+n,k+n)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();
  const m=mesh(parent,geo,typeof material==='number'?mat(material,{side:T.DoubleSide}):material,false);m.position.set(cx,cy,0);return m;
 }
 function ovalPoints(rx,ry,n=40){return Array.from({length:n},(_,i)=>[Math.cos(i/n*Math.PI*2)*rx,Math.sin(i/n*Math.PI*2)*ry])}
 function lineProjected(parent,pts,r,material,front,offset){return curve(parent,pts.map(([x,y])=>[x,y,front(x,y)+offset]),r,material)}
 function faceZ(x,y){return surfaceDepth(headP,y,x,.86,true)}
 // Face is realistic anime proportion: 0.438 high, to a 2.8-unit adult human hero.
 const head=group(g,0,2.275,0);sculpt(head,headP,M.skin,.86,true,64,58);
 const neckP=[[2.15,.074,.067,-.007],[2.19,.072,.065,-.007],[2.23,.069,.063,-.009],[2.285,.065,.061,-.011],[2.31,.012,.015,-.012]];
 sculpt(g,neckP,M.skin,.9,false,28,18);
 for(const side of [-1,1]){
  const ear=ell(head,M.skin,side*.145,.184,-.014,.032,.047,.025);ear.rotation.z=side*-.11;
  ell(head,mat(0xe4a9a4),side*.160,.184,-.001,.017,.031,.010,false)
 }
 // Eyes with detailed multi-layer irises, a sharp outer lash, delicate shaped upper lid.
 const eyes=[];
 for(const s of [-1,1]){
  const cx=s*.071,cy=.247,eye=group(head,cx,cy,0);
  const almond=[];
  for(let i=0;i<52;i++){
   const a=i/52*2*Math.PI,x=.057*Math.cos(a),y=(Math.sin(a)>=0?.034:.026)*Math.pow(Math.abs(Math.sin(a)),1.32)*sgn(Math.sin(a))+.007*(x/.057)*s;
   almond.push([x,y])
  }
  const localSurface=(x,y)=>faceZ(cx+x,cy+y);
  // Each detail conforms to the curved head and is rigidly mounted to blink group.
  patch(eye,0,0,almond,.0035,0xfff5ed,localSurface,5);
  patch(eye,-s*.004,.003,ovalPoints(.0273,.0236,38),.0074,0x583047,localSurface,6);
  const iris=patch(eye,-s*.004,.003,ovalPoints(.0245,.021,52),.0086,mat(0xffffff,{gradientMap:softRamp,vertexColors:true,side:T.DoubleSide}),localSurface,10);
  const ip=iris.geometry.attributes.position,colors=[],cDark=new T.Color(0x763255),cWarm=new T.Color(0xed8eaa);
  for(let k=0;k<ip.count;k++){const x=ip.getX(k)/.0245,y=ip.getY(k)/.021,r=Math.hypot(x,y),a=Math.atan2(y,x),ray=.07*Math.sin(a*17)+.055*Math.sin(a*29);
   const brightness=Math.max(0,Math.min(1,.31+.43*(1-y)*.5+.42*Math.sin(Math.PI*Math.min(1,r)) +ray-.24*Math.max(0,r-.8)*5));const c=cDark.clone().lerp(cWarm,brightness);colors.push(c.r,c.g,c.b)}
  iris.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  patch(eye,-s*.003,.004,ovalPoints(.0128,.0156,32),.0105,0x34213d,localSurface,5);
  patch(eye,-.011-s*.004,.011,ovalPoints(.0065,.008,28),.0116,0xfff8ee,localSurface);
  patch(eye,.008-s*.004,-.009,ovalPoints(.004,.0043,22),.0116,0xffc5db,localSurface);
  // Dark sculpted lid and dark taper at the outer angle (pointed fox-eye makeup).
  const upper=almond.slice(0,27).map(([x,y])=>[x,y]);
  lineProjected(eye,upper,.0027,C.lash,localSurface,.009);
  const outer=s*.057;
  lineProjected(eye,[[outer-s*.010,.013],[outer,s*.007*s],[outer+s*.012,.013],[outer+s*.018,.020]],.0027,C.lash,localSurface,.008);
  const lower=almond.slice(27).filter(([x])=>Math.abs(x)<.049);
  lineProjected(eye,lower,.0014,0xae777e,localSurface,.007);
  const shut=group(head);
  lineProjected(shut,[[cx-s*.051,cy+.000],[cx-s*.028,cy-.010],[cx,cy-.012],[cx+s*.030,cy-.004],[cx+s*.051,cy+.009]],.003,C.lash,faceZ,.006);
  lineProjected(shut,[[cx+s*.044,cy+.006],[cx+s*.061,cy+.017]],.0024,C.lash,faceZ,.006);
  shut.visible=false;eyes.push({open:eye,closed:shut});
  lineProjected(head,[[cx-s*.046,.303],[cx-s*.017,.316],[cx+s*.013,.317],[cx+s*.045,.307]],.0038,C.hairDark,faceZ,.0055)
 }
 // Small sculpted nose and natural expression; all elements are true 3D patches.
 for(const s of [-1,1])patch(head,s*.011,.163,ovalPoints(.005,.0025,20),.0013,0xbc8b8e);
 patch(head,0,.108,[[-.038,.003],[-.018,.007],[0,.004],[.017,.007],[.038,.003],[.024,-.007],[0,-.012],[-.024,-.007]],.002,0xd99a9b);
 lineProjected(head,[[-.037,.11],[-.018,.107],[0,.106],[.018,.107],[.037,.112]],.0019,0x9f606a,faceZ,.004);
 patch(head,0,.102,ovalPoints(.016,.0021,22),.0041,0xf1beb5);
 // Tiny eyeliner/makeup accents on cheekbones.
 for(const s of [-1,1]){lineProjected(head,[[s*.096,.194],[s*.119,.201]],.0018,0xdc9b9e,faceZ,.003)}
 // Full long hair, sculpted layered locks with controlled surface gradients, no flat art.
 const hair=group(head);
 ell(hair,M.hair,0,.261,-.062,.166,.21,.142);
 ell(hair,mat(C.hairDark),0,.128,-.098,.146,.199,.104);
 for(let i=0;i<7;i++){
  const s=(i-3)/3,x=s*.126,tip=s*.255,shift=Math.abs(s);
  ribbon(hair,[[x,.405,-.061],[x*1.24,.23,-.135],[x*1.7,-.025,-.193],[tip*.85,-.29,-.195],[tip*1.10,-.50,-.225],[tip*1.22,-.69-shift*.12,-.226]], [.021,.056,.069,.063,.046,.0005],[.016,.039,.039,.035,.026,.0005],C.hairDark,C.hairLight)
 }
 for(const s of [-1,1]){
  ribbon(hair,[[s*.104,.387,-.024],[s*.157,.27,-.026],[s*.17,.07,-.055],[s*.236,-.17,-.092],[s*.204,-.34,-.053],[s*.281,-.52,-.090],[s*.245,-.654,-.052]], [.038,.054,.052,.055,.046,.034,.0007],[.023,.037,.031,.029,.026,.022,.0006],C.hair,C.hairLight);
  ribbon(hair,[[s*.126,.349,.045],[s*.165,.232,.04],[s*.163,.08,.028],[s*.204,-.120,.012],[s*.231,-.27,.042],[s*.197,-.43,-.02],[s*.238,-.514,-.044]], [.028,.049,.041,.043,.039,.022,.0008],[.015,.026,.023,.021,.018,.015,.0005],0x38264f,C.hairLight);
  ribbon(hair,[[s*.145,.25,-.016],[s*.180,.13,-.03],[s*.214,-.047,-.048],[s*.246,-.16,-.068],[s*.248,-.28,-.02]], [.019,.029,.03,.021,.0006],[.013,.021,.018,.014,.001],C.hair,C.hairLight)
 }
 // Asymmetric pointed fringe. It flows across forehead, leaving eyelids and brows clear.
 ribbon(hair,[[-.015,.423,.045],[-.083,.407,.112],[-.111,.359,.147],[-.142,.313,.117],[-.158,.251,.066]], [.038,.048,.045,.032,.0006],[.031,.031,.023,.015,.0005],C.hair,C.hairLight);
 ribbon(hair,[[.012,.419,.055],[.067,.405,.110],[.112,.366,.138],[.136,.33,.109],[.150,.279,.063]], [.036,.043,.042,.032,.0008],[.025,.028,.025,.016,.0005],C.hair,C.hairLight);
 ribbon(hair,[[.006,.427,.007],[-.045,.428,.071],[-.073,.391,.144],[-.078,.359,.156],[-.050,.343,.152]], [.014,.022,.020,.014,.0008],[.014,.013,.010,.007,.0005],0x403052,0x75547f);
 // Cover temples with slender swept locks, adding restrained strand highlights.
 for(const s of [-1,1]){
  ribbon(hair,[[s*.09,.422,.015],[s*.135,.376,.068],[s*.157,.309,.084],[s*.165,.23,.044],[s*.148,.135,.012]], [.022,.038,.032,.024,.001],[.020,.021,.016,.012,.0007],C.hair,C.hairLight,{steps:26});
  ribbon(hair,[[s*.042,.421,.075],[s*.093,.409,.127],[s*.121,.368,.151],[s*.143,.319,.113]], [.004,.007,.005,.0005],[.004,.006,.004,.0004],0x4a365e,0x795b8e,{steps:26,shadow:false});
 }
 // Natural fox ears taper to a softly cut tip (actual 3D fur forms).
 for(const s of [-1,1]){
  ribbon(hair,[[s*.10,.359,-.038],[s*.134,.446,-.028],[s*.174,.519,-.045]], [.063,.047,.001],[.037,.029,.001],C.hairDark,0x6c4b82,{steps:22});
  ribbon(hair,[[s*.119,.388,-.002],[s*.142,.445,.002],[s*.171,.507,-.027]],[.035,.025,.0004],[.007,.005,.0003],0xae6f91,0xf1b8c1,{steps:18,shadow:false});
  // Small golden earrings and styling accents.
  ell(head,mat(C.goldLight),s*.153,.134,-.006,.011,.013,.011,false);
  const ornament=group(head,s*.169,.108,-.005);const gem=mesh(ornament,new T.OctahedronGeometry(.014),mat(0xdec1fa),false);gem.scale.set(.75,1.25,.67);
 }
 // Fitted dark stage outfit with high collar, purple tailored panels and clean gold detailing.
 sculpt(g,torsoP,M.cloth,.9,false,52,56);
 const torsoFront=(x,y)=>surfaceDepth(torsoP,y,x,.9,false);
 const torsoSurface=group(g);
 function fabricPolygon(pts,color,offset=.004){
  const outline=pts.map(([x,y])=>new T.Vector2(x,y)),geo=new T.ShapeGeometry(new T.Shape(outline));const a=geo.attributes.position;
  for(let i=0;i<a.count;i++)a.setZ(i,torsoFront(a.getX(i),a.getY(i))+offset);
  geo.computeVertexNormals();return mesh(torsoSurface,geo,mat(color,{side:T.DoubleSide}),false)
 }
 // Subdivided coat panels follow the torso: triangulate into curved narrow strips.
 function panel(rows,color,side=1,offset=.0045){
  const p=[],idx=[],N=12,K=20;
  for(let j=0;j<=K;j++){
   const f=j/K,y=rows[0][0]+(rows[rows.length-1][0]-rows[0][0])*f,[left,right]=interp(rows,y);
   for(let i=0;i<=N;i++){
    const x=(left+(right-left)*i/N)*side;p.push(x,y,torsoFront(x,y)+offset);
    if(j<K&&i<N){const k=j*(N+1)+i;idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(torsoSurface,geo,mat(color,{side:T.DoubleSide}),false)
 }
 for(const s of [-1,1]){
  const rows=[[1.34,.080,.171],[1.48,.022,.203],[1.64,.039,.142],[1.76,.071,.171],[1.91,.084,.201],[2.05,.042,.215],[2.16,.010,.181],[2.20,.038,.103]];
  panel(rows,C.coat,s,.0055);
  const lp=[[1.79,.074,.111],[1.9,.093,.140],[2.01,.022,.193],[2.11,.038,.120],[2.18,.046,.105]];
  panel(lp,C.coatLight,s,.009);
  lineProjected(torsoSurface,[[s*.047,2.18],[s*.117,2.101],[s*.192,2.010],[s*.095,1.900],[s*.074,1.79]],.0055,C.gold,torsoFront,.012);
  lineProjected(torsoSurface,[[s*.081,1.34],[s*.022,1.48],[s*.039,1.64],[s*.071,1.76]],.004,C.gold,torsoFront,.011);
 }
 const collarP=[[2.175,.086,.079,-.007],[2.20,.099,.087,-.007],[2.245,.096,.078,-.010],[2.257,.07,.065,-.011]];
 sculpt(g,collarP,M.coat,.9,false,28,14);
 ring(g,0,2.25,-.008,.095,.078,M.gold,.0025);
 // Pendant and waist belt.
 const pendant=group(g,0,2.13,.121);
 let jewel=mesh(pendant,new T.OctahedronGeometry(.028),mat(0xd2a4ef),false);jewel.scale.set(.65,1.12,.54);
 curve(g,[[-.043,2.21,.09],[0,2.15,.13],[.043,2.21,.09]],.004,C.gold);
 const beltP=[[1.603,.161,.121,0],[1.609,.166,.125,0],[1.67,.162,.122,0],[1.676,.157,.117,0]];sculpt(g,beltP,mat(0x302334),.9,false,32,10);
 const buckle=mesh(g,new T.BoxGeometry(.091,.066,.020),M.gold,false);buckle.position.set(0,1.639,.137);
 const buckleCenter=mesh(g,new T.BoxGeometry(.058,.043,.023),M.coat,false);buckleCenter.position.set(0,1.639,.148);
 const slash=mesh(g,new T.BoxGeometry(.008,.042,.026),M.gold,false);slash.position.set(0,1.639,.157);slash.rotation.z=.65;
 // Split coat tails drape past thighs. Curved cloth folds, not rigid boxes.
 const coats=group(g,0,1.62,0);
 function coatTail(side){
  const rows=[
   [0,.060,.150,.078,-.06],[-.17,.067,.18,.10,-.11],[-.38,.105,.235,.06,-.145],[-.64,.16,.260,.015,-.18],[-.80,.24,.251,-.05,-.22]
  ];
  const p=[],c=[],ix=[],nr=26,nc=16,c1=new T.Color(C.coat),c2=new T.Color(C.coatLight);
  for(let j=0;j<=nr;j++){
   const u=j/nr,y=-.8*u,[xl,xr,zfront,zback]=interp([...rows].reverse(),y);
   for(let i=0;i<=nc;i++){
    const v=i/nc,x=side*(xl+(xr-xl)*v),z=zfront*(1-v)+zback*v+.025*Math.sin(v*Math.PI*2)*Math.sin(u*Math.PI);
    p.push(x,y,z);const cc=c1.clone().lerp(c2,v*.36+.22*Math.sin(v*Math.PI));c.push(cc.r,cc.g,cc.b);
    if(j<nr&&i<nc){const k=j*(nc+1)+i;ix.push(k,k+1,k+nc+1,k+1,k+nc+2,k+nc+1)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(coats,geo,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}));
  curve(coats,rows.map(([y,x])=>[side*x,y,interp([...rows].reverse(),y)[2]+.005]),.004,C.gold,false);
 }
 coatTail(-1);coatTail(1);
 // Smooth continuous skinned limbs; each bends at its knee / elbow with two actual bones.
 function limb(parent,x,y,z,len,split,profiles,base,stripeColor=null){
  const holder=group(parent,x,y,z),pos=[],col=[],indices=[],si=[],sw=[],rad=24,n=44,c0=new T.Color(base),c1=new T.Color(stripeColor||base);
  for(let j=0;j<=n;j++){
   const d=len*j/n,[rx,rz,zc]=interp(profiles,d),mix=Math.max(0,Math.min(1,(d-split+.085)/.17));
   for(let k=0;k<=rad;k++){
    const a=k/rad*Math.PI*2,px=Math.cos(a)*rx,pz=Math.sin(a)*rz+zc;
    pos.push(px,-d,pz);const stripe=stripeColor&&Math.abs(Math.abs(Math.cos(a))-1)<.011&&j>2&&j<n-2;
    const c=c0.clone().lerp(c1,stripe?1:0);col.push(c.r,c.g,c.b);si.push(0,1,0,0);sw.push(1-mix,mix,0,0);
    if(j<n&&k<rad){const l=j*(rad+1)+k;indices.push(l,l+1,l+rad+1,l+1,l+rad+2,l+rad+1)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));geo.setIndex(indices);geo.computeVertexNormals();
  const skinMesh=new T.SkinnedMesh(geo,M.flat);skinMesh.castShadow=true;skinMesh.frustumCulled=false;holder.add(skinMesh);
  const bone=new T.Bone(),joint=new T.Bone();bone.add(joint);joint.position.y=-split;skinMesh.add(bone);skinMesh.bind(new T.Skeleton([bone,joint]));
  return {holder,bone,joint,tip:group(joint,0,-(len-split),0)};
 }
 const arms=[],legs=[];
 for(const s of [-1,1]){
  const armP=[[0,.036,.046,0],[.035,.093,.082,0],[.10,.085,.078,0],[.21,.066,.068,0],[.35,.054,.055,0],[.40,.056,.053,.003],[.49,.065,.061,.002],[.59,.052,.050,0],[.72,.043,.040,0],[.78,.038,.037,0]];
  const a=limb(g,s*.211,2.132,-.006,.78,.39,armP,C.coat,C.gold);
  // cuff follows forearm bone; hand is slender with subtly articulated glove seam.
  ring(a.tip,0,.018,0,.046,.042,M.gold,.005);
  ell(a.tip,M.skin,0,-.052,.005,.044,.070,.032);
  ell(a.tip,M.skin,s*.036,-.067,.020,.018,.041,.019);
  for(let i=0;i<3;i++)curve(a.tip,[[(-.025+i*.016),-.084,.033],[(-.025+i*.016),-.107,.028]],.0014,0xd6a1a0);
  arms.push(a);
  const legP=[[0,.080,.091,-.006],[.05,.109,.118,-.008],[.16,.108,.116,0],[.29,.091,.096,0],[.49,.071,.080,-.001],[.61,.067,.067,0],[.69,.070,.066,0],[.81,.073,.072,0],[.95,.061,.065,0],[1.12,.047,.050,0],[1.22,.044,.044,0]];
  const l=limb(g,s*.112,1.38,-.004,1.22,.62,legP,0x343040,0x99734e);
  sculpt(l.tip,[[-.04,.05,.065,.006],[0,.058,.067,.008],[.10,.066,.06,.001],[.16,.068,.065,0]],M.boot,.88,false,24,14);
  function bootFoot(parent,sole=false){
   const rows=[[-.073,.022,-.082,.032],[-.047,.061,-.084,.062],[.01,.068,-.089,.069],[.069,.064,-.098,.053],[.13,.057,-.109,.038],[.171,.035,-.118,.028],[.182,.002,-.129,.007]];
   const p=[],idx=[],N=28,K=28;
   for(let j=0;j<=K;j++){
    const z=rows[0][0]+(rows[rows.length-1][0]-rows[0][0])*j/K,[w,cy,ry]=interp(rows,z);
    for(let i=0;i<=N;i++){
     const a=i/N*Math.PI*2,x=w*Math.cos(a),y=sole?-.143+Math.sin(a)*.012:Math.max(-.148,cy+ry*Math.sin(a));p.push(x,y,z);
     if(j<K&&i<N){const k=j*(N+1)+i;idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
    }
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(parent,geo,sole?mat(0x252333):M.boot,!sole)
  }
  bootFoot(l.tip);bootFoot(l.tip,true);
  ring(l.tip,0,.135,.001,.069,.066,M.gold,.0035);
  curve(l.tip,[[s*.041,.108,.04],[s*.037,.006,.069],[0,-.069,.16]],.003,C.gold,false);
  legs.push(l);
 }
 // Nine individually sculpted crystal/fur tails with pale tips and layered lavender tones.
 const tails=group(g,0,1.35,-.13);
 const tailRig=[];
 for(let i=0;i<9;i++){
  const a=(i-4)*.30,s=Math.sin(a),c=Math.cos(a),rootTail=group(tails,s*.065,0,-.025-Math.abs(s)*.08),color=i%2?0xc6a9df:0xa589d2;
  const pts=[[0,0,0],[s*.34,.08+c*.27,-.34],[s*.85,.24+c*.67,-.56-Math.abs(s)*.13],[s*1.10,.47+c*.86,-.55-Math.abs(s)*.10],[s*1.15,.56+c*.99,-.44-Math.abs(s)*.10]];
  ribbon(rootTail,pts,[.035,.114,.166,.095,.0008],[.032,.100,.132,.068,.0006],color,0xe3d3f4,{tail:true,steps:36,radial:16});
  tailRig.push({obj:rootTail,phase:i*.42});
 }
 let last=0,pose='idle';
 function update(t=last,nextPose=pose){
  if(!Number.isFinite(t))t=last;last=t;pose=nextPose||'idle';
  const walk=['walk','walking','step-left','step-right','run'].includes(pose),phase=pose==='step-left'?1:pose==='step-right'?-1:Math.sin(t*(pose==='run'?12:7.8));
  const amplitude=walk?.48:0;
  g.position.y=walk?Math.abs(Math.sin(t*7.8))*.035:.004*Math.sin(t*2);
  g.rotation.z=walk?Math.sin(t*7.8)*.015:0;
  head.rotation.set(walk?-.022:.012*Math.sin(t*1.9),pose==='wave'?-.08:.025*Math.sin(t*.85),pose==='wave'?-.04:.018*Math.sin(t*1.4));
  hair.rotation.z=walk?.016*Math.sin(t*7.8):.008*Math.sin(t*2);
  for(let i=0;i<2;i++){
   const s=i?1:-1,a=arms[i],l=legs[i];
   l.bone.rotation.set(phase*amplitude*s,0,0);l.joint.rotation.set(walk?Math.max(0,-phase*s)*.39:0,0,0);
   a.bone.rotation.set(-phase*amplitude*.75*s,0,s*.105);a.joint.rotation.set(-.09,0,s*.035);
   if(pose==='wave'&&i===1){a.bone.rotation.set(-.25,0,1.45);a.joint.rotation.set(-.10,.10,.99+Math.sin(t*10)*.22)}
  }
  const blink=pose==='blink'||(pose==='idle'&&t%5.2>5.05);
  for(const eye of eyes){eye.open.visible=!blink;eye.closed.visible=blink}
  coats.rotation.x=walk?.052*Math.sin(t*7.8):.008*Math.sin(t*2.2);
  for(const {obj,phase:p} of tailRig){obj.rotation.z=Math.sin(t*1.65+p)*.045;obj.rotation.y=Math.sin(t*1.42+p)*.06}
  root.userData.pose=pose;
 }
 root.userData.update=update;root.userData.setPose=p=>update(last,p);
 update(0,'idle');return root;
}
