/*
 * Forma's animated studio, as a component Studio can drive. Movement, routing, chair docking and
 * the 3D rigs are Forma's own modules unchanged; this file replaces Forma's page-bound motion.js
 * with createRoom(container, options) so the room reflects real project state:
 *   setActivity(i, label)  — the label under a specialist (their actual task)
 *   setBubble(i, text)     — a speech bubble (e.g. waiting on your answer); null clears it
 *   setMeeting(on)         — everyone walks to the review table / back to their desks
 */
import {studioScenes,sceneById} from './studio-scenes.js';
import {createCharacterRenderer} from './characters-3d.js';
import {advancePhase,wrapAngle,travelHeading} from './walk-math.js';
import {findRoute,canStep} from './walk-navigation.js';
import {workstations,monitorLinks,CHARACTER_SCALE,seatRoot} from './workstations.js';
import {furnitureBlocked} from './furniture-physics.js';

const ring=[[30,51],[43,43],[59,49],[65,62],[60,79],[43,85],[28,77],[25,64]];
const meeting=[[28,62],[45,44],[64,59],[64,79],[53,84],[29,82],[74,72]]; // front two raised from Forma's 88 / 84 so their labels clear the scene's control bar
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const wrap=wrapAngle;

export {studioScenes};

export function createRoom(container,{names,roles,sceneId,onAgent,onMonitor,monitorLabels}={}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let scene=sceneById(sceneId),paused=reduced,meetingMode=false,assembled=false,last=0,elapsed=0,nextWalk=60,disposed=false,raf=0,nextFrame=0;
 const actors=names.map((_,i)=>({x:workstations[i].seat[0],y:workstations[i].seat[1],path:[],heading:workstations[i].heading,phase:i*.17,blend:0,speed:0,walking:false,seat:1,clock:i*.7,atWork:true,docking:null,pendingWork:false,activity:'',bubble:null}));

 container.classList.add('forma-room');
 container.innerHTML=`<img class="room-plate" alt="Studio room with six specialists" src="/forma/${scene.image}"><div class="room-scene-label">${scene.name}</div>
  <div class="monitor-links">${monitorLinks.map((m,i)=>`<button type="button" class="monitor-link" data-monitor="${m.stage}" aria-label="Open ${monitorLabels?.[i]??m.label}" style="left:${m.x}%;top:${m.y}%;width:${m.w}%;height:${m.h}%"><span>${monitorLabels?.[i]??m.label} ↗</span></button>`).join('')}</div>
  <div class="motion-actors">${names.map((n,i)=>`<button type="button" class="room-actor" data-agent="${i}" aria-label="${n}, ${roles[i]}"><span class="actor-name">${n}<small>${roles[i]}</small><em class="actor-activity"></em></span><span class="actor-speech" hidden></span></button>`).join('')}</div>
  <span class="motion-state" aria-live="polite"></span>`;
 const plate=container.querySelector('.room-plate');
 const els=[...container.querySelectorAll('.room-actor')].map(el=>({el,speech:el.querySelector('.actor-speech'),activity:el.querySelector('.actor-activity')}));
 const click=e=>{const a=e.target.closest('[data-agent]');if(a){onAgent?.(+a.dataset.agent);return}const m=e.target.closest('[data-monitor]');if(m)onMonitor?.(+m.dataset.monitor)};
 container.addEventListener('click',click);

 const listeners=new Set();let status='';
 let renderer=null;
 try{renderer=createCharacterRenderer(container,actors);renderer.setScene(scene)}catch(error){console.error('3D characters could not initialize',error);container.classList.add('render-unavailable')}

 function planRoute(i,target){const a=actors[i];a.routeTarget=[...target];// a teammate already standing at my shoulder can't block my start (stepping away is always allowed), and after waiting ~3s I stop yielding altogether, so two characters can never wait on each other forever
const stuck=(a.waitedFor||0)>3;const others=stuck?[]:actors.filter((o,j)=>j!==i&&Math.hypot(o.x-a.x,o.y-a.y)>=7).map(o=>[o.x,o.y]);const path=findRoute([a.x,a.y],target,others);a.path=path||[];a.waitingTarget=path?null:[...target];a.waitedFor=path?0:a.waitedFor||0;a.blockedFor=0;a.speed=0;if(reduced){a.x=target[0];a.y=target[1];a.path=[];a.waitingTarget=null}a.walking=!paused&&a.path.length>0}
 function route(i,target){const a=actors[i];a.pendingWork=false;a.returnAt=null;a.autoVisit=false;if(a.atWork||a.docking||a.seat>.01){a.atWork=false;a.nextGoal=[...target];a.exitAligned=false;a.docking={target:workstations[i].approach,exit:true,path:null};a.path=[];a.waitingTarget=null;a.speed=0}else planRoute(i,target)}
 function goHome(i){if(actors[i].atWork)return;route(i,workstations[i].approach);actors[i].pendingWork=true}
 function label(a,i){return a.waitingTarget?'Letting a teammate pass':a.seat>.01&&!a.atWork?'Getting up':a.docking&&!a.docking.exit?'Taking a seat':a.path.length||a.docking?'Walking':meetingMode?'At the review table':a.activity||workstations[i].label}

 function dock(a,i,dt){
  const state=a.docking,work=workstations[i];
  if(!state.path){const others=actors.filter((_,j)=>j!==i).map(o=>[o.x,o.y]);const pre=state.exit?state.target:[state.target[0]+.25*Math.sin(work.exitHeading)*CHARACTER_SCALE*6.25,state.target[1]+.25*Math.cos(work.exitHeading)*CHARACTER_SCALE*6.163];state.path=findRoute([a.x,a.y],pre,others,work.id);if(state.path&&!state.exit)state.path.push([...state.target]);if(!state.path){a.walking=false;return}}
  const target=state.path[0];if(!target){a.docking=null;a.speed=0;a.blend=0;a.walking=false;if(state.exit){const next=a.nextGoal;a.nextGoal=null;planRoute(i,next)}else{a.atWork=true;a.pendingWork=false}return}
  const dx=target[0]-a.x,dy=target[1]-a.y,d=Math.hypot(dx,dy);if(d<.14){a.x=target[0];a.y=target[1];state.path.shift();return}
  const heading=state.exit?travelHeading(dx,dy):state.path.length===1?work.exitHeading:travelHeading(dx,dy),angle=wrap(heading-a.heading);a.heading=wrap(a.heading+Math.max(-dt*3.1,Math.min(dt*3.1,angle)));
  const step=Math.min(d,dt*(!state.exit&&state.path.length===1?1.8:4.1)*(state.exit||state.path.length!==1?Math.max(0,Math.cos(wrap(travelHeading(dx,dy)-a.heading))):Math.abs(Math.cos(wrap(travelHeading(dx,dy)-a.heading))))**2),nx=a.x+dx/d*step,ny=a.y+dy/d*step;
  const others=actors.filter((_,j)=>j!==i).map(o=>[o.x,o.y]);// a teammate in the way makes me re-plan, but after ~3s blocked I step past them (never through furniture), so a doorway standoff can't last forever
  if(furnitureBlocked([nx,ny],work.id)||(!canStep([a.x,a.y],[nx,ny],others)&&(a.jam=(a.jam||0)+dt)<3)){state.path=null;a.walking=false;return}a.jam=0;
  const oldX=a.x,oldY=a.y;a.x=nx;a.y=ny;a.phase=advancePhase(a.phase,Math.hypot((a.x-oldX)*.16,(a.y-oldY)*.16225)*(!state.exit&&state.path.length===1?-1:1),CHARACTER_SCALE);a.blend+=(Number(step>.001)-a.blend)*(1-Math.exp(-dt*12));a.walking=step>.001;
 }

 function advance(a,i,dt){
  if(elapsed<(a.readyAt||0))return;
  const work=workstations[i];
  if(a.atWork){
   // the hips stay anchored to the cushion while a swivel chair turns
   if(a.seat<1){a.heading=work.exitHeading;a.seat=Math.min(1,a.seat+dt*.95)}else a.heading=wrap(a.heading+Math.max(-dt*1.5,Math.min(dt*1.5,wrap(work.heading-a.heading))));
   const root=seatRoot(work,a.heading);a.x=root[0];a.y=root[1];a.walking=false;return;
  }
  if(a.seat>0){
   if(!a.exitAligned){const angle=wrap(work.exitHeading-a.heading);a.heading=wrap(a.heading+Math.max(-dt*1.5,Math.min(dt*1.5,angle)));const root=seatRoot(work,a.heading);a.x=root[0];a.y=root[1];if(Math.abs(angle)<.03)a.exitAligned=true;a.walking=false;return}
   a.seat=Math.max(0,a.seat-dt*.95);a.walking=false;return;
  }
  if(a.docking){dock(a,i,dt);return}
  if(a.waitingTarget){a.blockedFor=(a.blockedFor||0)+dt;a.waitedFor=(a.waitedFor||0)+dt;if(a.blockedFor>1)planRoute(i,a.waitingTarget);return}
  let dx=0,dy=0,d=0,desiredSpeed=0,turning=0;
  if(a.path.length){
   const target=a.path[0];dx=target[0]-a.x;dy=target[1]-a.y;d=Math.hypot(dx,dy);
   if(d<.08){a.x=target[0];a.y=target[1];a.path.shift();return advance(a,i,dt)}
   dx/=d;dy/=d;
   const heading=travelHeading(dx,dy),angle=wrap(heading-a.heading);
   const turn=Math.max(-dt*4.2,Math.min(dt*4.2,angle));a.heading=wrap(a.heading+turn);turning=Math.abs(turn)/Math.max(dt,.001);
   desiredSpeed=(i===5?4.7:6.0)*Math.max(0,Math.cos(angle))**3*Math.min(1,d/2);
  }else if(meetingMode){
   const heading=travelHeading(45-a.x,63-a.y),angle=wrap(heading-a.heading);
   const turn=Math.max(-dt*2.8,Math.min(dt*2.8,angle));a.heading=wrap(a.heading+turn);turning=Math.abs(turn)/Math.max(dt,.001);
  }
  a.speed+=(desiredSpeed-a.speed)*(1-Math.exp(-dt*9));
  const step=Math.min(d,a.speed*dt),oldX=a.x,oldY=a.y;
  if(a.path.length&&step>.001){const nx=a.x+dx*step,ny=a.y+dy*step;const others=actors.filter((_,j)=>j!==i).map(o=>[o.x,o.y]);if(!furnitureBlocked([nx,ny])&&(canStep([a.x,a.y],[nx,ny],others)||(a.jam=(a.jam||0)+dt)>3)){a.x=nx;a.y=ny;a.blockedFor=0;a.jam=0}else{a.speed*=.4;a.blockedFor=(a.blockedFor||0)+dt;if(a.blockedFor>.7)planRoute(i,a.routeTarget)}}
  const travelled=Math.hypot((a.x-oldX)*.16,(a.y-oldY)*.16225);
  // footfall timing follows the distance travelled, not a free-running animation
  a.phase=advancePhase(a.phase,travelled,CHARACTER_SCALE);if(travelled<.0001&&turning>.1)a.phase=(a.phase+dt*.35)%1;
  const targetBlend=travelled>.0001?1:turning>.1?.35:0;
  a.blend+=(targetBlend-a.blend)*(1-Math.exp(-dt*12));a.walking=travelled>.0001;
  if(!a.path.length&&!a.waitingTarget&&a.speed<.1){if(a.pendingWork){a.docking={target:workstations[i].exit,exit:false,path:null}}else if(a.autoVisit){a.autoVisit=false;a.returnAt=elapsed+5}else if(a.returnAt&&elapsed>a.returnAt)goHome(i)}
 }

 const text=(el,v)=>{if(el.textContent!==v)el.textContent=v};
 function paint(){
  container.classList.toggle('motion-paused',paused);container.classList.toggle('team-meeting',meetingMode);
  const walking=actors.some(a=>a.walking||a.docking||(a.seat>.01&&!a.atWork));
  const st=paused?'Movement paused':meetingMode?(assembled?'Team gathered at the review table':'Team walking to the review table…'):walking?'Stretching their legs…':'Studio at work · typing, reading & refining';
  text(container.querySelector('.motion-state'),st);if(st!==status){status=st;listeners.forEach(f=>f())}
  els.forEach(({el,speech,activity},i)=>{const a=actors[i];el.style.left=a.x.toFixed(3)+'%';el.style.top=a.y.toFixed(3)+'%';el.style.zIndex=String(Math.round(a.y*10));el.toggleAttribute('data-high',a.y<55);el.dataset.posture=a.atWork?'seated':a.docking?'docking':a.path.length?'walking':'standing';text(activity,label(a,i));el.classList.toggle('walking',a.walking&&!paused);const b=a.bubble&&(!meetingMode||assembled)?a.bubble:'';speech.hidden=!b;text(speech,b)});
  renderer?.draw();
 }

 function gather(){meetingMode=true;assembled=false;listeners.forEach(f=>f());actors.forEach((a,i)=>{route(i,meeting[i]);a.readyAt=elapsed+(actors.length-1-i)*.35});if(reduced)assembled=true;paint()}
 function disperse(){meetingMode=false;assembled=false;actors.forEach((_,i)=>goHome(i));nextWalk=elapsed+90;paint()}
 function walk(){meetingMode=false;assembled=false;const assigned=[];actors.forEach((a,i)=>{let n=(i+Math.floor(elapsed)+3)%ring.length;for(let k=0;k<8&&(furnitureBlocked(ring[n])||assigned.includes(n));k++)n=(n+1)%ring.length;assigned.push(n);route(i,ring[n]);a.readyAt=elapsed+i*.45;a.autoVisit=true});nextWalk=elapsed+45;paint()}

 function tick(time){
  if(disposed)return;
  raf=requestAnimationFrame(tick);
  if(time<nextFrame)return;nextFrame=Math.max(nextFrame+1000/60,time);
  const dt=Math.min((time-last)/1000||0,.05);last=time;
  if(paused||document.hidden||!container.isConnected)return;
  elapsed+=dt;actors.forEach((a,i)=>{a.clock+=dt;advance(a,i,dt)});
  if(meetingMode&&!assembled&&actors.every(a=>!a.docking&&!a.nextGoal&&!a.path.length&&!a.waitingTarget&&a.speed<.1&&!a.atWork)){assembled=true;listeners.forEach(f=>f())}
  // between tasks someone occasionally stretches their legs; never during a meeting
  if(!meetingMode&&elapsed>nextWalk){const free=actors.map((a,i)=>({a,i})).filter(v=>v.a.atWork&&!v.a.bubble&&!v.a.busy);if(free.length){const {a,i}=free[Math.floor(elapsed/38)%free.length];let t=(i+2)%ring.length;for(let n=0;n<8&&(furnitureBlocked(ring[t])||actors.some((o,j)=>j!==i&&distance([o.x,o.y],ring[t])<7));n++)t=(t+1)%ring.length;route(i,ring[t]);a.autoVisit=true}nextWalk=elapsed+38}
  paint();
 }
 paint();raf=requestAnimationFrame(tick);

 return {
  setActivity(i,label,busy=false){actors[i].activity=label;actors[i].busy=busy;paint()},
  setBubble(i,t){actors[i].bubble=t||null;paint()},
  setMeeting(on){if(on===meetingMode)return;on?gather():disperse()},
  walk(){walk()},
  backToWork(){disperse()},
  get meeting(){return meetingMode},
  get assembled(){return assembled},
  get status(){return status},
  onChange(fn){listeners.add(fn);return()=>listeners.delete(fn)},
  setPaused(p){paused=!!p;paint()},
  get paused(){return paused},
  async setScene(id){const next=sceneById(id);if(next.id===scene.id)return;const img=new Image();img.src='/forma/'+next.image;await img.decode();scene=next;plate.src=img.src;container.querySelector('.room-scene-label').textContent=next.name;renderer?.setScene(next);paint()},
  dispose(){disposed=true;cancelAnimationFrame(raf);container.removeEventListener('click',click);renderer?.dispose();container.innerHTML='';container.classList.remove('forma-room')},
 };
}
