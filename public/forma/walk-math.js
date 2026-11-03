export const STRIDE=.78;
export function footPlacement(phase){const f=((phase%1)+1)%1;if(f<.62)return {forward:.24-STRIDE*f,lift:0};const t=(f-.62)/.38;return {forward:-.2436+.4836*(t*t*(3-2*t)),lift:.17*Math.sin(Math.PI*t)}}
export const advancePhase=(phase,distance,scale)=>((phase+distance/(STRIDE*scale))%1+1)%1;
export const wrapAngle=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
export const travelHeading=(dx,dy)=>Math.atan2(dx*.16,dy*.16225);
