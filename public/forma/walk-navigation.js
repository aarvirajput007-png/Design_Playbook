import {furnitureBlocked} from './furniture-physics.js';
const GAP=6.3,STEP=2,X0=8,Y0=38,W=44,H=28;
export function canStep(from,to,others){return !others.some(o=>{const before=Math.hypot(from[0]-o[0],from[1]-o[1]),after=Math.hypot(to[0]-o[0],to[1]-o[1]);return after<GAP&&after<before-1e-8})}
export function findRoute(start,target,others,seatAccess=null){
 const point=id=>[X0+(id%W)*STEP,Y0+Math.floor(id/W)*STEP];
 const blocked=(x,y)=>x<X0||x>94||y<Y0||y>92||(!seatAccess&&x<31&&y<57)||(x>71&&y<56)||furnitureBlocked([x,y],seatAccess)||others.some(o=>Math.hypot(x-o[0],y-o[1])<GAP+.3);
 const segmentClear=(a,b)=>{const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*8));for(let n=0;n<=steps;n++)if(blocked(a[0]+(b[0]-a[0])*n/steps,a[1]+(b[1]-a[1])*n/steps))return false;return true};
 if(blocked(...start)||blocked(...target))return null;
 const walls=Array.from({length:W*H},(_,i)=>blocked(...point(i)));
 function closest(p){return Array.from({length:W*H},(_,i)=>i).filter(i=>!walls[i]).sort((a,b)=>Math.hypot(point(a)[0]-p[0],point(a)[1]-p[1])-Math.hypot(point(b)[0]-p[0],point(b)[1]-p[1])).find(i=>segmentClear(p,point(i)))}
 const first=closest(start),last=closest(target);if(first===undefined||last===undefined)return null;
 const cost=new Float64Array(W*H).fill(Infinity),previous=new Int32Array(W*H).fill(-1),closed=new Uint8Array(W*H);cost[first]=0;
 const open=[first],heuristic=i=>Math.hypot((i%W)-(last%W),Math.floor(i/W)-Math.floor(last/W));
 while(open.length){let best=0;for(let i=1;i<open.length;i++)if(cost[open[i]]+heuristic(open[i])<cost[open[best]]+heuristic(open[best]))best=i;const current=open.splice(best,1)[0];if(current===last){const path=[];for(let at=last;at!==-1;at=previous[at])path.push(point(at));path.reverse();path.push([...target]);const smooth=[];let anchor=start,index=0;while(index<path.length){let end=path.length-1;for(;end>index&&!segmentClear(anchor,path[end]);end--);if(!segmentClear(anchor,path[end]))return null;smooth.push(path[end]);anchor=path[end];index=end+1}return smooth}
  closed[current]=1;const x=current%W,y=Math.floor(current/W);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||nx>=W||ny<0||ny>=H)continue;const n=ny*W+nx;if(walls[n]||closed[n]||!segmentClear(point(current),point(n)))continue;const next=cost[current]+Math.hypot(dx,dy);if(next<cost[n]){previous[n]=current;cost[n]=next;if(!open.includes(n))open.push(n)}}
 }
 return null;
}
