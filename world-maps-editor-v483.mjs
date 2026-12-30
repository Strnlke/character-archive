/* Persistent editing conventions; existing object IDs and map schema remain intact. */
import {roadCurvePath,roadSegmentPoint,insertRoadAnchor,removeRoadAnchor,setRoadCurve,MAX_POINTS} from './world-maps-geometry-v43.mjs?v=4.8.6';
import {bendRoadSegment} from './world-maps-live-v481.mjs?v=4.8.6';
export const objectLocked=o=>!!o&&(o.locked??(o.kind==='shape'));
export const PENCIL_STYLES=Object.freeze({solid:'Solid',dashed:'Dashed',dotted:'Dotted',dashdot:'Dash-dot'});
export const PENCIL_CAPS=Object.freeze({round:'Rounded',butt:'Flat',square:'Square'});
export const pencilDefaults=Object.freeze({lineStyle:'solid',dashLength:12,dashGap:7,smoothing:0,lineCap:'round'});
export const pencilValue=(o,k)=>o[k]??pencilDefaults[k];
export function pencilAttributes(o){
 const v=k=>pencilValue(o,k),dash=v('dashLength'),gap=v('dashGap'),style=v('lineStyle');
 return {'stroke-linecap':v('lineCap'),'stroke-linejoin':'round','stroke-dasharray':style==='dashed'?`${dash} ${gap}`:style==='dotted'?`0.1 ${gap}`:style==='dashdot'?`${dash} ${gap} 0.1 ${gap}`:null};
}
export function pencilPoints(o){
 const amount=pencilValue(o,'smoothing')/100;let p=o.points||[];
 if(amount===0||p.length<3)return p;
 // Smooth stored raw points without discarding the original. Endpoints stay fixed.
 for(let n=0;n<3;n++)p=p.map((q,i)=>i===0||i===p.length-1?q:q.map((v,k)=>v*(1-amount*.5)+(p[i-1][k]+p[i+1][k])*amount*.25));
 return p;
}
export const isLot=o=>o?.kind==='building'&&o.asset==='parking-blank';
const rectangle=()=>[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
export const lotRing=o=>o.rings?.[0]||rectangle();
export function lotRoute(o){const points=structuredClone(lotRing(o));points.push([...points[0]]);return {points,curves:o.lotCurves?structuredClone(o.lotCurves):undefined,smooth:false};}
export function lotPath(o){return roadCurvePath(lotRoute(o))+'Z';}
export const lotMidpoint=(o,i)=>roadSegmentPoint(lotRoute(o),i);
export function updateLot(o,action,index,x,y){
 const route=lotRoute(o),n=route.points.length-1;
 if(!Number.isInteger(index)||index<0||index>=n)throw Error('Select a lot anchor or edge.');
 if(action==='anchor'){route.points[index]=[x,y];if(index===0)route.points[n]=[x,y];}
 else if(action==='bend')bendRoadSegment(route,index,x,y);
 else if(action==='straight')setRoadCurve(route,index,false);
 else if(action==='curve')setRoadCurve(route,index,true);
 else if(action==='insert'){if(n>=MAX_POINTS-1)throw Error('Lot point limit reached.');insertRoadAnchor(route,index);}
 else if(action==='remove'){
   if(n<=3)throw Error('A lot needs at least three anchors.');
   // Rotate a closed ring before removing its first point, so the closing edge stays valid.
   if(index===0){route.points.pop();route.points.push(route.points.shift());route.points.push([...route.points[0]]);if(route.curves)route.curves.push(route.curves.shift());index=n-1;}
   removeRoadAnchor(route,index);
 }else throw Error('Unknown lot edit.');
 route.points.pop();
 if(!route.points.every(p=>p.every(Number.isFinite)))throw Error('Invalid lot boundary.');
 const next={...o,rings:[route.points],smooth:false};
 if(route.curves)next.lotCurves=route.curves;else delete next.lotCurves;
 return next;
}
