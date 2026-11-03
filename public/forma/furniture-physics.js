import {chairs,CHARACTER_SCALE,seatFloor} from './workstations.js';
export function chairLocal(point,spec){const floor=seatFloor(spec),x=(point[0]-floor[0])*.16/CHARACTER_SCALE,z=(point[1]-floor[1])*.16225/CHARACTER_SCALE,c=Math.cos(spec.heading),s=Math.sin(spec.heading);return [c*x-s*z,s*x+c*z]}
export function furnitureBlocked(point,seatAccess=null){
 for(const chair of chairs){const [x,z]=chairLocal(point,chair);const width=chair.kind==='sofa'?2.6:chair.kind==='armchair'?1.12:.86,depth=chair.kind==='sofa'||chair.kind==='armchair'?.90:.86;
  if(chair.kind==='office'){const ownedOffice=chair.id===seatAccess;if(Math.hypot(x,z)<(ownedOffice?.30:.65))return true;continue}
  const owned=chair.id===seatAccess||(seatAccess==='work-4'&&chair.id==='sofa'),pad=owned?-.08:.18;
  if(Math.abs(x)<width/2+pad&&Math.abs(z)<depth/2+pad)return true;
 }
 // The round table and coffee table have fixed floor footprints. Chair access
 // permits feet under a tabletop, while still protecting its physical legs.
 const [x,y]=point;
 if(!seatAccess&&((x-45.5)/12.8)**2+((y-71.44)/7.5)**2<1)return true;
 if(((x-83.6)/6.5)**2+((y-77)/4.8)**2<1)return true;
 for(const leg of [[36.5,78.5],[49.5,80.5],[55,74.5]])if(Math.hypot(x-leg[0],y-leg[1])<1.5)return true;
 return false;
}
