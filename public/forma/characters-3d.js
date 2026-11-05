import * as T from './vendor/three.module.js';
import {footPlacement} from './walk-math.js';
import {workstations,chairs,CHARACTER_SCALE,HIP_BACK,seatFloor,monitorAt} from './workstations.js';
const palettes=[
 {skin:0x8e5135,hair:0x211a18,shirt:0xc66e3c,pants:0x505a3f,shoe:0xf1e7d5,kind:'curls'},
 {skin:0xe9b187,hair:0x27221e,shirt:0x86977a,pants:0x3c3c36,shoe:0xf3eee4,kind:'short'},
 {skin:0xb97c50,hair:0x29201b,shirt:0x46799f,pants:0xb9a079,shoe:0x644b34,kind:'beard'},
 {skin:0xc28c60,hair:0x29211d,shirt:0xc39c43,pants:0x373b36,shoe:0xf1e9dc,kind:'bun'},
 {skin:0xf0c5a0,hair:0xb96b33,shirt:0xece7da,pants:0x66849a,shoe:0xf0ece1,kind:'bob'},
 {skin:0xd7ad90,hair:0xd1d1c7,shirt:0x35455a,pants:0xb5a183,shoe:0x6e523b,kind:'senior'},
 {skin:0xc58a63,hair:0x161214,shirt:0x2a2c30,pants:0x8c6f5c,shoe:0xf2ead8,kind:'bob',earring:0xf2d06b}
];
const mat=(color,extra={})=>new T.MeshLambertMaterial({color,flatShading:true,...extra});
const materials=new Map();function material(c){if(!materials.has(c))materials.set(c,mat(c));return materials.get(c)}
const sphere=new T.IcosahedronGeometry(1,1),curl=new T.IcosahedronGeometry(1,0),box=new T.BoxGeometry(1,1,1);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function mesh(parent,geo,color,pos,scale){const m=new T.Mesh(geo,typeof color==='number'?material(color):color);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function ball(parent,c,pos,scale,geo=sphere){return mesh(parent,geo,c,pos,scale)}
function cube(parent,c,pos,scale){return mesh(parent,box,c,pos,scale)}
function joint(parent,pos){const g=new T.Group();g.position.set(...pos);parent.add(g);return g}
function segment(parent,c,r1,r2){const m=new T.Mesh(new T.CylinderGeometry(r2,r1,1,6),material(c));m.castShadow=true;parent.add(m);return m}
const up=V(0,1,0);function fit(m,a,b){const d=b.clone().sub(a);m.position.copy(a).add(b).multiplyScalar(.5);m.scale.y=d.length();m.quaternion.setFromUnitVectors(up,d.normalize())}
function line(parent,c,points,width=.008){const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));return mesh(parent,new T.TubeGeometry(curve,8,width,4,false),c,[0,0,0],[1,1,1])}
function hair(head,p){
 if(p.kind==='curls'){
  ball(head,p.hair,[0,.19,-.035],[.35,.30,.30]);
  for(let row=0;row<3;row++)for(let n=0;n<12;n++){const a=n*Math.PI/6+row*.17;const y=.02+row*.15;if(Math.cos(a)>.4&&row===0)continue;ball(head,p.hair,[Math.sin(a)*(.31-row*.025),y,Math.cos(a)*(.27-row*.02)],[.12,.13,.12],curl)}
  for(const side of [-1,1])mesh(head,new T.TorusGeometry(.065,.012,4,12),0xc69c3d,[side*.35,-.13,.035],[1,1,1]);
 }else if(p.kind==='senior'){
  ball(head,p.hair,[0,.09,-.16],[.31,.29,.18]);
  for(const side of [-1,1])ball(head,p.hair,[side*.29,.04,-.03],[.08,.20,.20]);
  for(let i=0;i<3;i++)ball(head,p.hair,[-.14+i*.08,.34,-.08],[.08,.05,.09],curl);
 }else{
  // Rear volume is real geometry, so the face disappears naturally when turning away.
  ball(head,p.hair,[0,.16,-.07],[.35,.29,.29]);
  if(p.kind==='bob'){
   ball(head,p.hair,[0,-.04,-.16],[.37,.40,.19]);
   for(const side of [-1,1]){const lock=ball(head,p.hair,[side*.30,-.15,.025],[.10,.31,.18],curl);lock.rotation.z=side*.14}
  }
  if(p.kind==='bun')ball(head,p.hair,[0,.22,-.32],[.19,.19,.18],curl);
  for(let n=0;n<5;n++){const x=-.24+n*.105;const lock=ball(head,p.hair,[x,.25-Math.abs(n-2)*.012,.18],[.12,.18,.12],curl);lock.rotation.z=.25+n*.08}
 }
}

const mergedMaterial=mat(0xffffff,{vertexColors:true});
function mergeStatic(group,excluded=new Set()){
 const parts=group.children.filter(m=>m.isMesh&&!excluded.has(m));
 if(parts.length<2)return;
 const positions=[],normals=[],colors=[];
 for(const part of parts){part.updateMatrix();const geo=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();geo.applyMatrix4(part.matrix);const pos=geo.getAttribute('position'),normal=geo.getAttribute('normal'),c=part.material.color;
  for(let i=0;i<pos.count;i++){positions.push(pos.getX(i),pos.getY(i),pos.getZ(i));normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));colors.push(c.r,c.g,c.b)}
  group.remove(part);geo.dispose();
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));group.add(new T.Mesh(geometry,mergedMaterial));
}

function makeCharacter(index){const p=palettes[index],root=new T.Group(),body=joint(root,[0,1.12,0]);
 const trousers=material(p.pants),shirt=material(p.shirt);
 cube(body,p.pants,[0,-.055,0],[.46,.25,.31]);
 mesh(body,new T.CylinderGeometry(.30,.23,.63,6),shirt,[0,.30,0],[1,1,.65]);
 // Lapels, collar and buttons give each figure an intentional dressed silhouette.
 for(const side of [-1,1]){const collar=cube(body,index===1?0xeae5d8:p.shirt,[side*.09,.59,.145],[.16,.13,.045]);collar.rotation.z=side*.42}
 if(index===1||index===5)cube(body,0xece6d9,[0,.40,.182],[.13,.43,.025]);
 for(let n=0;n<3;n++)ball(body,index===5?0xb29b60:0xe8dfc5,[0,.40-n*.13,.201],[.018,.018,.012],curl);
 cube(body,index===3?0x584835:0x665744,[0,-.01,.165],[.44,.045,.023]);
 cube(body,0xb8a479,[.035,-.01,.182],[.07,.045,.012]);
 ball(body,p.skin,[0,.69,0],[.10,.15,.10]);
 const head=joint(body,[0,.99,0]);
 ball(head,p.skin,[0,0,0],[.31,.37,.265]);
 for(const side of [-1,1])ball(head,p.skin,[side*.303,-.02,0],[.065,.10,.055]);
 // Eyes and features exist only on the front of the rotating head.
 for(const side of [-1,1]){
  ball(head,0xf5eee4,[side*.118,.015,.244],[.057,.072,.026]);
  ball(head,0x2b2520,[side*.118,.012,.268],[.035,.049,.018]);
  ball(head,0xffffff,[side*.106,.04,.281],[.010,.014,.007]);
  const brow=cube(head,p.kind==='senior'?0x9b9a8f:p.hair,[side*.119,.124,.247],[.12,.026,.028]);brow.rotation.z=side*-.10;
 }
 const nose=mesh(head,new T.ConeGeometry(.047,.13,4),p.skin,[0,-.062,.285],[1,1,1]);nose.rotation.x=Math.PI/2;
 if(p.kind==='beard'||p.kind==='senior'){
  mesh(head,new T.SphereGeometry(1,10,5,0,Math.PI*2,Math.PI/2,Math.PI/2),p.hair,[0,-.115,.014],[.285,.235,.27]);
  for(const side of [-1,1]){const stache=ball(head,p.hair,[side*.052,-.112,.269],[.075,.04,.028],curl);stache.rotation.z=side*.16}
 }
 line(head,p.kind==='senior'?0x74655b:0x86563e,[[-.065,-.155,.263],[0,-.178,.282],[.065,-.155,.263]],.009);
 if(p.kind==='bun'||p.kind==='senior'){
  for(const side of [-1,1]){
   if(p.kind==='senior'){
    const frame=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.178,.13,.019)),new T.LineBasicMaterial({color:0x34312b}));frame.position.set(side*.12,.025,.295);head.add(frame);
   }else mesh(head,new T.TorusGeometry(.088,.010,4,16),0x513d29,[side*.12,.025,.291],[1,1,1]);
  }
  cube(head,0x514536,[0,.035,.295],[.065,.015,.018]);
  for(const side of [-1,1])cube(head,0x514536,[side*.23,.035,.15],[.015,.016,.28]);
 }
 if(p.kind==='bob'){for(const side of [-1,1])for(let n=0;n<3;n++)ball(head,0xbd895c,[side*(.15+n*.025),-.09,.235],[.007,.008,.006],curl)}
 if(p.kind==='senior')for(const side of [-1,1])line(head,0xac8d78,[[side*.20,-.04,.207],[side*.24,-.06,.18]],.005);
 hair(head,p);
 if(p.earring)ball(head,p.earring,[.315,-.13,.02],[.04,.04,.04]);
 const arms=[-1,1].map(side=>({side,upper:segment(body,p.shirt,.09,.11),lower:segment(body,index===5?p.shirt:p.skin,.065,.08),hand:ball(body,p.skin,[side*.37,-.10,0],[.069,.09,.065])}));
 const legs=[-1,1].map(side=>({side,upper:segment(root,p.pants,index===4?.135:.105,index===4?.15:.13),lower:segment(root,p.pants,index===4?.14:.09,index===4?.135:.105),shoe:joint(root,[side*.14,.10,0])}));
 legs.forEach(l=>{cube(l.shoe,p.shoe,[0,-.015,.07],[.23,.12,.37]);cube(l.shoe,index===2||index===5?0x473b2e:0xddd9ce,[0,-.075,.07],[.24,.045,.39]);cube(l.shoe,index===2||index===5?p.shoe:0xe6e1d7,[0,.035,.015],[.18,.06,.22])});
 const prop=joint(root,[0,0,0]);
 if(index===4){
  // The hinge belongs on the far edge of the keyboard, away from Jules.
  softBox(prop,0x65716e,[0,.82,.46],[.57,.035,.36]);
  cube(prop,0x394943,[0,.842,.46],[.50,.008,.29]);
  for(let row=0;row<3;row++)for(let col=0;col<7;col++)cube(prop,0xb9c9bc,[-.21+col*.07,.850,.39+row*.065],[.048,.005,.043]);
  cube(prop,0x91a39a,[0,.850,.32],[.14,.005,.055]);
  const hinge=joint(prop,[0,.842,.64]);hinge.rotation.x=.24;
  softBox(hinge,0x465b51,[0,.18,0],[.57,.36,.025]);
  // Inner display faces -Z, toward the operator; the outer casing faces +Z.
  cube(hinge,0xc9dbbd,[0,.18,-.017],[.50,.29,.006]);
  cube(hinge,0x72957b,[0,.285,-.022],[.40,.019,.003]);
  for(const x of [-.115,.105])for(const y of [.115,.205])cube(hinge,0xa0b99f,[x,y,-.022],[.17,.062,.003]);
  ball(hinge,0xa8b9ac,[0,.18,.016],[.027,.027,.004]);
  mergeStatic(hinge);
 }else if(index===3||index===5){
  cube(prop,0x786e4d,[0,.86,.43],[.51,.035,.34]);const page=cube(prop,0xeee7ce,[0,.885,.43],[.46,.018,.30]);cube(prop,0xc0b69a,[0,.898,.43],[.01,.007,.28]);
  for(let n=0;n<3;n++)cube(prop,0xb5ad94,[-.11,.898,.35+n*.055],[.15,.004,.009]);
 }
 mergeStatic(prop);
 function pose(phase,blend,time,seat=0){
  const work=workstations[index],s=T.MathUtils.smoothstep(seat,0,1),wave=Math.sin(phase*Math.PI*2),hipY=T.MathUtils.lerp(1.09,work.height,s);
  prop.visible=s>.65&&index>=3;prop.position.y=index===5?.14:0;
  body.position.z=-HIP_BACK*s;prop.position.z=-HIP_BACK*s;body.position.y=T.MathUtils.lerp(1.12+blend*.012*Math.cos(phase*Math.PI*4),work.height+.03,s);
  body.rotation.z=blend*.025*wave*(1-s);body.rotation.x=T.MathUtils.lerp(index===5?.045:blend*.025,index===4?-.07:.045,s)+.22*Math.sin(Math.PI*s);
  head.rotation.y=blend*.045*wave*(1-s)+s*.055*Math.sin(time*.6+index);head.rotation.x=s*(work.activity==='typing'?.015:.12)+s*.018*Math.sin(time*.42);
  legs.forEach((l,n)=>{
   const f=(phase+n*.5)%1;let {forward:z,lift}=footPlacement(f);z*=blend;lift*=blend;
   const walkHip=V(l.side*.14,1.09,0),walkAnkle=V(l.side*.14,.10+lift,z),d=walkAnkle.clone().sub(walkHip),len=Math.min(d.length(),.979),axis=d.clone().normalize(),bend=V(0,axis.z,-axis.y).normalize();
   const walkKnee=walkHip.clone().addScaledVector(axis,len/2).addScaledVector(bend,Math.sqrt(Math.max(0,.49*.49-len*len/4)));
   const hip=V(l.side*.14,hipY,-HIP_BACK*s),knee=walkKnee.lerp(V(l.side*.16,.59,0),s),ankle=walkAnkle.lerp(V(l.side*.16,.10,0),s);
   fit(l.upper,hip,knee);fit(l.lower,knee,ankle);l.shoe.position.copy(ankle);l.shoe.rotation.x=blend*(1-s)*(f>.62?-.18*Math.sin((f-.62)/.38*Math.PI):0);
  });
  arms.forEach((a,n)=>{
   const swing=Math.sin(phase*Math.PI*2+n*Math.PI)*.22*blend,shoulder=V(a.side*.30,.57,0),elbow=V(a.side*.37,.25,swing*.5-.015),wrist=V(a.side*.38,-.055,swing);
   const typing=work.activity==='typing'||work.activity==='laptop',tap=typing?.017*Math.sin(time*(index===4?8:12)+n*Math.PI):.012*Math.sin(time*2+n);
   elbow.lerp(V(a.side*.34,index===4?.22:.26,.25),s);if(index===4){a.hand.scale.y=T.MathUtils.lerp(.09,.035,s);a.hand.scale.z=T.MathUtils.lerp(.065,.09,s)}wrist.lerp(V(a.side*(index===4?.14:index===5&&n===1?.17:.21),index===4?.14+tap:typing?.26+tap:index===5?.30+tap:.17+tap,index===4?.45:typing?.60:.48),s);
   fit(a.upper,shoulder,elbow);fit(a.lower,elbow,wrist);a.hand.position.copy(wrist).add(V(0,-.045,0));
  });
 }

 mergeStatic(head);mergeStatic(body,new Set(arms.flatMap(a=>[a.upper,a.lower,a.hand])));legs.forEach(l=>mergeStatic(l.shoe));
 pose(0,0,0,1);return {root,pose};
}
const softGeometries=new Map();
function softBox(parent,color,position,size){
 const [w,h,d]=size,b=Math.min(w,h,d)*.18,key=size.join(',');
 if(!softGeometries.has(key)){const shape=new T.Shape();shape.moveTo(-w/2+b,-h/2+b);shape.lineTo(w/2-b,-h/2+b);shape.lineTo(w/2-b,h/2-b);shape.lineTo(-w/2+b,h/2-b);shape.closePath();const geometry=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1,curveSegments:1});geometry.translate(0,0,-d/2+b);softGeometries.set(key,geometry)}
 return mesh(parent,softGeometries.get(key),color,position,[1,1,1]);
}
function makeFurniture(scene,ground){
 const items=[];
 for(const spec of chairs){
  const root=new T.Group(),floor=seatFloor(spec);root.position.copy(ground(...floor));root.scale.setScalar(CHARACTER_SCALE);scene.add(root);
  const upper=joint(root,[0,0,0]);upper.rotation.y=spec.heading;
  const green=0x71866d,wood=0x705e43;
  if(spec.kind==='office'||spec.kind==='meeting'){
   if(spec.kind==='office'){
    mesh(root,new T.CylinderGeometry(.055,.07,.35,8),0x464b45,[0,.30,0],[1,1,1]);
    for(let n=0;n<5;n++){const angle=n*Math.PI*2/5,tip=V(Math.sin(angle)*.43,.10,Math.cos(angle)*.43),bar=segment(root,0x454a44,.025,.025);fit(bar,V(0,.15,0),tip);ball(root,0x303731,[tip.x,.065,tip.z],[.067,.065,.067],curl)}
   }else for(const x of [-.27,.27])for(const z of [-.25,.25]){const leg=segment(upper,wood,.025,.029);fit(leg,V(x,.05,z),V(x,.51,z))}
   mesh(upper,new T.CylinderGeometry(.5,.49,.12,8),green,[0,.52,0],[.76,1,.70]);
   const back=softBox(upper,green,[0,.98,-.29],[.66,.73,.085]);back.rotation.x=-.11;
   softBox(upper,0x7f9277,[0,.98,-.238],[.55,.59,.018]);
   if(spec.kind==='meeting'){cube(upper,wood,[-.28,.73,-.29],[.035,.44,.035]);cube(upper,wood,[.28,.73,-.29],[.035,.44,.035])}
  }else{
   const sofa=spec.kind==='sofa',width=sofa?2.6:1.12,c=sofa?0x315d54:0xc29648;
   softBox(upper,c,[0,.36,0],[width,.30,.86]);
   const back=softBox(upper,c,[0,.99,-.35],[width,.81,.17]);back.rotation.x=-.08;
   for(const side of [-1,1])softBox(upper,c,[side*(width/2-.09),.75,0],[.18,.52,.90]);
   const count=sofa?3:1,space=(width-.4)/count;
   for(let n=0;n<count;n++){const x=(n-(count-1)/2)*space;softBox(upper,sofa?0x416f63:0xd3aa58,[x,.535,.035],[space-.025,.09,.68]);}
   for(const x of [-width/2+.13,width/2-.13])for(const z of [-.29,.29]){const leg=segment(upper,wood,.035,.045);fit(leg,V(x,.03,z),V(x,.25,z))}
   if(sofa){const pillow=softBox(upper,0xd7c9a8,[-.8,.83,-.18],[.38,.38,.11]);pillow.rotation.z=.16;const pillow2=softBox(upper,0x7c8c6d,[.82,.85,-.17],[.4,.4,.12]);pillow2.rotation.z=-.2;}
  }
  mergeStatic(upper);mergeStatic(root);const shadow=new T.Mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0x493b2c,transparent:true,opacity:.12,depthWrite:false}));shadow.position.copy(root.position);shadow.position.y=.002;shadow.rotation.x=-Math.PI/2;shadow.scale.set((spec.kind==='sofa'?1.45:.62)*CHARACTER_SCALE,.48*CHARACTER_SCALE,1);scene.add(shadow);items.push({spec,root,upper});
 }
 // The display front is local -Z, pointing directly back toward its worker.
 for(const w of workstations.slice(0,3)){
  const spec=monitorAt(w),monitor=new T.Group();monitor.position.copy(ground(...spec.floor));monitor.position.y=.96*CHARACTER_SCALE;monitor.scale.setScalar(CHARACTER_SCALE);monitor.rotation.y=spec.heading;scene.add(monitor);
  softBox(monitor,0x3d4845,[0,.018,0],[.34,.036,.22]);cube(monitor,0x46524e,[0,.12,0],[.045,.21,.045]);softBox(monitor,0x26342f,[0,.36,0],[.76,.48,.052]);
  cube(monitor,0xe1eadb,[0,.36,-.031],[.68,.40,.009]);cube(monitor,0x73917b,[-.26,.36,-.038],[.10,.36,.003]);cube(monitor,0x9eb5a0,[.03,.50,-.039],[.42,.027,.003]);
  const i=workstations.indexOf(w);
  if(i===0){for(let n=0;n<4;n++)cube(monitor,n===0?0x668c74:0xb0c3af,[.015,.43-n*.065,-.039],[n===0?.38:.30,.018,.003])}
  else if(i===1){for(let n=0;n<3;n++){cube(monitor,0xb0c4ac,[-.10+n*.15,.35,-.039],[.11,.10,.003]);if(n<2)cube(monitor,0x73957d,[-.025+n*.15,.35,-.04],[.04,.009,.003])}}
  else{for(const x of [-.09,.13])for(const y of [.27,.39])cube(monitor,0xa3bea8,[x,y,-.039],[.18,.085,.003])}
  softBox(monitor,0x5b6760,[0,.014,-.39],[.57,.028,.24]);for(let row=0;row<3;row++)for(let col=0;col<8;col++)cube(monitor,0xc8d1c2,[-.23+col*.065,.031,-.47+row*.065],[.043,.006,.04]);ball(monitor,0x52645b,[.40,.035,-.38],[.06,.03,.09]);mergeStatic(monitor);
 }
 // Match the photographed table surface with an invisible depth surface. This
 // lets knees and feet pass underneath it rather than drawing over its top.
 const depth=new T.MeshBasicMaterial({colorWrite:false,depthWrite:true,side:T.DoubleSide});
 const tabletop=new T.Mesh(new T.CircleGeometry(1,40),depth);tabletop.rotation.x=-Math.PI/2;tabletop.position.copy(ground(45.5,61.5+.96*CHARACTER_SCALE*9.245));tabletop.position.y=.96*CHARACTER_SCALE;tabletop.scale.set(1.6*CHARACTER_SCALE,.85*CHARACTER_SCALE,1);tabletop.renderOrder=-10;scene.add(tabletop);
 const coffee=new T.Mesh(new T.CircleGeometry(1,32),depth);coffee.rotation.x=-Math.PI/2;coffee.position.copy(ground(83.6,69.7+.65*CHARACTER_SCALE*9.245));coffee.position.y=.65*CHARACTER_SCALE;coffee.scale.set(.82*CHARACTER_SCALE,.45*CHARACTER_SCALE,1);coffee.renderOrder=-10;scene.add(coffee);
 return {update(actors){for(const item of items){const i=workstations.findIndex(w=>w.id===item.spec.id);if(i>=0&&item.spec.kind==='office'&&actors[i].seat>.01)item.upper.rotation.y=actors[i].heading}}};
}

export function createCharacterRenderer(container,actors){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setClearColor(0x000000,0);renderer.shadowMap.enabled=false;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.domElement.className='character-world';renderer.domElement.setAttribute('aria-hidden','true');container.querySelector('.room-plate').after(renderer.domElement);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,100);camera.position.set(0,8,12);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0);
 const ground=(x,y)=>{ray.setFromCamera(new T.Vector2(x/50-1,1-y/50),camera);return ray.ray.intersectPlane(plane,V())};
 const hemisphere=new T.HemisphereLight(0xfff5dd,0xa3a08d,1.7);scene.add(hemisphere);const sun=new T.DirectionalLight(0xffe2b0,2.5);sun.position.set(-6,12,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;sun.shadow.bias=-.001;sun.shadow.normalBias=.03;scene.add(sun);
 const furniture=makeFurniture(scene,ground);
 const shadowGeometry=new T.CircleGeometry(1,16),shadowMaterial=new T.MeshBasicMaterial({color:0x413828,transparent:true,opacity:.16,depthWrite:false});
 const rigs=actors.map((_,i)=>{const rig=makeCharacter(i);scene.add(rig.root);const shadow=new T.Mesh(shadowGeometry,shadowMaterial);shadow.rotation.x=-Math.PI/2;shadow.scale.set(.37,.22,1);scene.add(shadow);rig.shadow=shadow;return rig});
 let width=0,height=0,disposed=false,signature='',stats=null;
 function draw(){if(disposed)return;const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false);signature=''}const next=actors.map(a=>[a.x,a.y,a.heading,a.phase,a.blend,a.seat,a.clock].map(n=>n.toFixed(4)).join(',')).join(';');if(next===signature)return stats;signature=next;
  furniture.update(actors);actors.forEach((a,i)=>{const rig=rigs[i];rig.root.position.copy(ground(a.x,a.y));rig.shadow.position.copy(rig.root.position);rig.shadow.position.y=.003;rig.root.rotation.y=a.heading;rig.root.scale.setScalar(CHARACTER_SCALE);rig.pose(a.phase,a.blend,a.clock||0,a.seat)});renderer.render(scene,camera);stats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frame:renderer.info.render.frame};return stats;
 }
 const lose=e=>{e.preventDefault();container.classList.add('render-unavailable');container.querySelector('.motion-state').textContent='3D rendering paused — reload to restore.'};renderer.domElement.addEventListener('webglcontextlost',lose);
 return {draw,ground,setScene(theme){hemisphere.color.set(theme.hemisphere);hemisphere.groundColor.set(theme.ground);hemisphere.intensity=theme.ambient;sun.color.set(theme.sun);sun.intensity=theme.sunIntensity;signature=''},mount(next){if(container!==next){container=next;container.querySelector('.room-plate').after(renderer.domElement);width=0;height=0}},dispose(){disposed=true;renderer.domElement.removeEventListener('webglcontextlost',lose);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}};
}
