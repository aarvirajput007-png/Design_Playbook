import {travelHeading} from './walk-math.js';
export const CHARACTER_SCALE=1.12, HIP_BACK=.46, SEAT_SURFACE=.58, HIP_HEIGHT=.73;
export const seatFloor=w=>[w.cushion[0],w.cushion[1]+SEAT_SURFACE*CHARACTER_SCALE*9.245];
export function seatRoot(w,heading=w.heading){const floor=seatFloor(w);return [floor[0]+HIP_BACK*Math.sin(heading)*CHARACTER_SCALE*6.25,floor[1]+HIP_BACK*Math.cos(heading)*CHARACTER_SCALE*6.163]}
const specs=[
 {cushion:[14.7,57.7],approach:[23,69],heading:-2.72,kind:'office',activity:'typing',label:'Clarifying the brief'},
 {cushion:[27.9,46.9],approach:[33,59],heading:-2.72,kind:'office',activity:'typing',label:'Researching patterns'},
 {cushion:[36.6,38.5],approach:[44,43],heading:-2.72,kind:'office',activity:'typing',label:'Mapping the user flow'},
 {cushion:[74.9,58.5],approach:[67,78],heading:-.55,kind:'armchair',activity:'reading',label:'Reviewing interactions'},
 {cushion:[89.7,61],approach:[88,82],heading:-.55,kind:'sofa',activity:'laptop',label:'Refining the design'},
 {cushion:[33.6,68.5],approach:[27,83],heading:2.4,kind:'meeting',activity:'writing',label:'Reviewing the decisions'},
 // Noor, the art director, takes the empty chair behind the round table: reviewing prints of the screens
 {cushion:[51.5,55],approach:[62,52],heading:-.4,kind:'meeting',activity:'reading',label:'Reviewing the visuals'}
];
export const workstations=specs.map((w,i)=>{const floor=seatFloor(w),exitHeading=w.kind==='office'?travelHeading(w.approach[0]-floor[0],w.approach[1]-floor[1]):w.heading;return {...w,id:'work-'+i,height:HIP_HEIGHT,exitHeading,seat:seatRoot(w),exit:seatRoot(w,exitHeading)}});
export const chairs=[...workstations.filter(w=>w.kind!=='sofa'),{id:'meeting-front',cushion:[45,74.8],heading:Math.PI,kind:'meeting'},{id:'meeting-right',cushion:[57.4,66.8],heading:-2.35,kind:'meeting'},{id:'sofa',cushion:[88.5,60.8],heading:-.55,kind:'sofa'}];
export function monitorAt(w){const floor=seatFloor(w),forward=.92;return {floor:[floor[0]+forward*Math.sin(w.heading)*CHARACTER_SCALE*6.25,floor[1]+forward*Math.cos(w.heading)*CHARACTER_SCALE*6.163],heading:w.heading,displayFacing:w.heading+Math.PI}}
export const monitorLinks=workstations.slice(0,3).map((w,i)=>{const m=monitorAt(w),cx=m.floor[0],cy=m.floor[1]-1.32*CHARACTER_SCALE*9.245;return {x:cx-3,y:cy-3.5,w:6,h:7,stage:i,label:['Project brief','Research & flows','Design canvas'][i],owner:['Maya','Kai','Arjun'][i]}});
