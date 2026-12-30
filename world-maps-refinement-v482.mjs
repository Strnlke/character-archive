import {roadControls,roadSegmentPoint,routeLength} from './world-maps-geometry-v43.mjs?v=4.8.6';
export const PARKING_BAY_WIDTH=9, PARKING_BAY_DEPTH=18;
export const isTerrain=o=>o?.kind==='shape';
export function terrainDragAllowed(o,enabledId){return !isTerrain(o)||o.id===enabledId;}
export function parkingGeometry(w,h,bayWidth=PARKING_BAY_WIDTH,bayDepth=PARKING_BAY_DEPTH){
 // Draw in unscaled map coordinates. Keep every bay identical as the lot grows.
 if(![w,h,bayWidth,bayDepth].every(n=>Number.isFinite(n)&&n>0))return [];
 const vertical=h>w,length=vertical?h:w,across=vertical?w:h;
 const n=Math.min(1000,Math.floor(length/bayWidth)),rows=across>=bayDepth*2+bayWidth*2?2:across>=bayDepth?1:0;
 if(n<1||!rows)return [];
 const start=-n*bayWidth/2,lines=[],xy=(a,b)=>vertical?[b,a]:[a,b];
 for(let row=0;row<rows;row++){
  const side=row===0?-1:1,outer=side*across/2,inner=outer-side*bayDepth;
  for(let i=0;i<=n;i++){const a=start+i*bayWidth;lines.push([xy(a,outer),xy(a,inner)]);}
  lines.push([xy(start,outer),xy(start+n*bayWidth,outer)]);
 }
 return lines;
}
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function cubicLength(a,b,c,d,tolerance,depth=0){
 const chord=dist(a,d),polygon=dist(a,b)+dist(b,c)+dist(c,d);
 // Cubic length lies between chord and control polygon; adaptive subdivision
 // bounds the approximation error without depending on camera zoom.
 if(depth>=18||polygon-chord<=tolerance*2)return (polygon+chord)/2;
 const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),abc=mid(ab,bc),bcd=mid(bc,cd),m=mid(abc,bcd);
 return cubicLength(a,ab,abc,m,tolerance/2,depth+1)+cubicLength(m,bcd,cd,d,tolerance/2,depth+1);
}
export function measurementLength(path){
 if(!path?.points||path.points.length<2)return 0;
 const points=path.points;if(!path.curves)return routeLength(points);
 let length=0;for(let i=0;i<points.length-1;i++){
  if(!path.curves[i])length+=dist(points[i],points[i+1]);
  else{const controls=roadControls(path,i);const tolerance=Math.max(.0001,dist(controls[0],controls[3])*1e-6);length+=cubicLength(...controls,tolerance);}
 }return length;
}
export function formatMeasurement(length,cal){
 if(!cal||!Number.isFinite(cal.unitsPerPixel)||cal.unitsPerPixel<=0)return length.toLocaleString(undefined,{maximumFractionDigits:2})+' map units';
 let n=length*cal.unitsPerPixel,unit=cal.unit;
 if(unit==='m'&&n>=1000){n/=1000;unit='km';}else if(unit==='km'&&n<1){n*=1000;unit='m';}
 else if(unit==='ft'&&n>=5280){n/=5280;unit='mi';}else if(unit==='mi'&&n<1){n*=5280;unit='ft';}
 const digits=n===0?0:n<.01?6:n<1?3:2;
 return n.toLocaleString(undefined,{maximumFractionDigits:digits})+' '+unit;
}
