import {roadSamples,roadControls,roadCurvePath,smoothPoints,MAX_POINTS,BUILDINGS} from './world-maps-geometry-v43.mjs?v=4.9.1';
import {assetBounds,rectangularAsset} from './world-maps-assets-v485.mjs?v=4.9.1';
const RAD=Math.PI/180,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const ROUNDABOUTS=['roundabout-grass','roundabout-concrete','roundabout-plants'];
export const TRAFFIC_ASSETS=['traffic-stop','traffic-light'];
export const isRoundabout=o=>o?.kind==='building'&&ROUNDABOUTS.includes(o.asset);
export const isTrafficControl=o=>o?.kind==='building'&&TRAFFIC_ASSETS.includes(o.asset);
export function roundaboutRoad(o){
 const d=Math.min(o.w,o.h),width=d*.24,rx=Math.max(.001,(o.w-width)/2),ry=Math.max(.001,(o.h-width)/2),a=(o.rotation||0)*RAD,c=Math.cos(a),s=Math.sin(a),points=[];
 for(let i=0;i<=48;i++){const t=i*Math.PI/24,x=rx*Math.cos(t),y=ry*Math.sin(t);points.push([o.x+x*c-y*s,o.y+x*s+y*c]);}
 return {id:o.id,kind:'road',style:'residential',points,width,color:o.fill||'#929ba0',markings:false,opacity:o.opacity,roundabout:o};
}
export const networkRoads=objects=>objects.filter(o=>o.kind==='road'||isRoundabout(o)).map(o=>isRoundabout(o)?roundaboutRoad(o):o);
const projection=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return [a[0]+t*dx,a[1]+t*dy];};
const bbox=(a,b,pad=0)=>[Math.min(a[0],b[0])-pad,Math.min(a[1],b[1])-pad,Math.max(a[0],b[0])+pad,Math.max(a[1],b[1])+pad];
const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
/* Spatially index sampled centerlines. Bounded cells keep huge segments/maps from
   allocating unbounded grids; large segments stay in a small fallback list. */
export function roadIndex(roads){
 const estimated=roads.reduce((n,r)=>n+r.points.length+15*(r.curves?.filter(Boolean).length||0),0),stride=Math.max(1,Math.ceil(estimated/100000)),cell=96*Math.max(1,Math.ceil(Math.sqrt(estimated/10000)));
 const cells=new Map(),large=[],all=[],byId=new Map();
 for(const road of roads){
  const full=roadSamples(road),samples=stride===1?full:full.filter((_,i)=>i%stride===0||i===full.length-1),segments=[];byId.set(road.id,segments);
  for(let i=1;i<samples.length;i++){
   const a=samples[i-1],b=samples[i];if(dist(a,b)<1e-8)continue;
   const box=bbox(a,b,Math.min(10000,(road.width||12)/2+10)),seg={road,a,b,box};segments.push(seg);all.push(seg);
   const x0=Math.floor(box[0]/cell),y0=Math.floor(box[1]/cell),x1=Math.floor(box[2]/cell),y1=Math.floor(box[3]/cell);
   if((x1-x0+1)*(y1-y0+1)>128){large.push(seg);continue;}
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+','+y;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(seg);}
  }
 }
 const query=box=>{
  const x0=Math.floor(box[0]/cell),y0=Math.floor(box[1]/cell),x1=Math.floor(box[2]/cell),y1=Math.floor(box[3]/cell);
  if((x1-x0+1)*(y1-y0+1)>256)return all.filter(s=>overlap(s.box,box));
  const out=new Set(large);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(const s of cells.get(x+','+y)||[])out.add(s);
  return [...out].filter(s=>overlap(s.box,box));
 };
 return {query,byId};
}
export function nearestRoadPoint(p,index,exclude=null,tolerance=8,width=0,approach=null,accept=null){
 let best=null,score=Infinity;
 for(const s of index.query(bbox(p,p,tolerance+Math.min(10000,width/2)))){
  if(s.road.id===exclude||(accept&&!accept(s.road)))continue;
  const q=projection(p,s.a,s.b),d=dist(p,q),limit=Math.max(tolerance,(s.road.width||12)/2+Math.min(width/2,8)+2);
  if(d>limit||d>=score)continue;
  // Avoid surprising side-by-side parallel snapping when retroactively joining legacy ends.
  if(approach&&d>1){const a=[p[0]-approach[0],p[1]-approach[1]],v=[q[0]-p[0],q[1]-p[1]],cos=(a[0]*v[0]+a[1]*v[1])/(Math.hypot(...a)*d||1);if(cos<.15)continue;}
  best={point:q,road:s.road,distance:d};score=d;
 }
 return best;
}
export function snapNetworkEnds(road,index,tolerance=8){
 if(!road?.points?.length||road.roundabout)return road;
 const next=structuredClone(road);
 for(const i of [0,next.points.length-1]){const hit=nearestRoadPoint(next.points[i],index,road.id,tolerance,road.width);if(hit)next.points[i]=hit.point;}
 return next;
}
export function visibleRoad(road,index){
 if(road.roundabout||road.style==='rail')return road;
 const pts=road.points,first=nearestRoadPoint(pts[0],index,road.id,2,road.width,pts[1],r=>r.style!=='rail'),last=nearestRoadPoint(pts.at(-1),index,road.id,2,road.width,pts.at(-2),r=>r.style!=='rail');
 if((!first||first.distance<.01)&&(!last||last.distance<.01))return road;
 const next={...road,points:road.smooth&&!road.curves?smoothPoints(pts):pts.map(p=>[...p]),smooth:false,curves:road.curves?.map(c=>c&&structuredClone(c))};
 if(first&&first.distance>=.01){next.points.unshift(first.point);if(next.curves)next.curves.unshift(null);}
 if(last&&last.distance>=.01){next.points.push(last.point);if(next.curves)next.curves.push(null);}
 return next;
}
const cross=(u,v)=>u[0]*v[1]-u[1]*v[0];
function segmentCross(a,b,c,d){const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],delta=[c[0]-a[0],c[1]-a[1]],den=cross(u,v);if(Math.abs(den)<1e-8)return null;const t=cross(delta,v)/den,s=cross(delta,u)/den;if(t<-.000001||t>1.000001||s<-.000001||s>1.000001)return null;return [a[0]+clamp(t,0,1)*u[0],a[1]+clamp(t,0,1)*u[1]];}
export function roadJunctions(road,index){
 const results=[],segments=index.byId.get(road.id)||[],seen=new Set();
 function add(other,p){if(other.id===road.id)return;const k=other.id+':'+Math.round(p[0]*10)+':'+Math.round(p[1]*10);if(seen.has(k))return;seen.add(k);
  if(results.some(r=>r.roadIds.includes(other.id)&&dist(r.point,p)<Math.max(.5,Math.min(road.width,other.width)/4)))return;
  const existing=results.find(r=>dist(r.point,p)<Math.max(1,Math.min(road.width,other.width)/3));if(existing){if(!existing.roadIds.includes(other.id))existing.roadIds.push(other.id);return;}
  results.push({point:p,roadIds:[road.id,other.id],width:Math.max(road.width,other.width)});
 }
 for(const s of segments){
  for(const other of index.query(bbox(s.a,s.b,1))){
   if(other.road.id===road.id)continue;const p=segmentCross(s.a,s.b,other.a,other.b);if(p)add(other.road,p);
   // Endpoint contacts, including collinear endpoint joins. Interior overlap is not considered a junction.
   for(const end of [other.road.points[0],other.road.points.at(-1)])if(dist(end,projection(end,s.a,s.b))<.15)add(other.road,end);
  }
 }
 for(const end of [road.points[0],road.points.at(-1)]){const hit=nearestRoadPoint(end,index,road.id,2,road.width);if(hit&&hit.distance<=.15)add(hit.road,hit.point);}
 return results.sort((a,b)=>a.point[0]-b.point[0]||a.point[1]-b.point[1]);
}
export function connectedRoadIds(seed,roads,index=roadIndex(roads)){
 const byId=new Map(roads.map(r=>[r.id,r])),visited=new Set(seed),queue=[...seed];
 for(let i=0;i<queue.length;i++){const road=byId.get(queue[i]);if(!road)continue;
  const junctions=roadJunctions(road,index);
  for(const j of junctions)for(const id of j.roadIds)if(!visited.has(id)){visited.add(id);queue.push(id);}
 }
 return visited;
}
export function linkedIds(objects,ids){
 const set=new Set(ids),links=new Set(objects.filter(o=>set.has(o.id)&&o.kind==='road'&&o.networkId).map(o=>o.networkId));
 for(const o of objects)if(o.kind==='road'&&links.has(o.networkId))set.add(o.id);
 return [...set];
}
export function rekeyNetworkCopies(copies,makeId){const groups=new Map();for(const o of copies)if(o.kind==='road'&&o.networkId){if(!groups.has(o.networkId))groups.set(o.networkId,makeId());o.networkId=groups.get(o.networkId);}return copies;}
// A common rotated local frame makes parallel parking spaces resize as a single rectangular assembly.
const local=(x,y,a)=>[x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a)];
const world=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
export function groupFrame(objects){
 const angle=objects.length&&!objects.some(isRoundabout)&&objects.every(rectangularAsset)&&objects.every(o=>Math.abs(Math.sin(((o.rotation||0)-(objects[0].rotation||0))*RAD))<1e-7)?(objects[0].rotation||0)*RAD:0;
 const independent=objects.length>0&&objects.every(rectangularAsset)&&objects.every(o=>Math.abs(Math.sin(((o.rotation||0)-angle/RAD)*RAD))<1e-7)&&!objects.some(isRoundabout);
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const o of objects){let b;
  if(independent){const [x,y]=local(o.x,o.y,angle);b={x,y,w:o.w,h:o.h};}
  else{const q=assetBounds(o);const [x,y]=local(q.x,q.y,angle);b={...q,x,y};}
  left=Math.min(left,b.x-b.w/2);right=Math.max(right,b.x+b.w/2);top=Math.min(top,b.y-b.h/2);bottom=Math.max(bottom,b.y+b.h/2);
 }
 if(!Number.isFinite(left))return null;
 return {angle,independent,left,right,top,bottom,w:Math.max(.001,right-left),h:Math.max(.001,bottom-top)};
}
export const framePoint=(f,x,y)=>world(x,y,f.angle);
export function groupScale(objects,frame,sx,sy,anchor=[(frame.left+frame.right)/2,(frame.top+frame.bottom)/2]){
 if(!frame.independent)sy=sx;
 sx=clamp(sx,.00001,10000);sy=clamp(sy,.00001,10000);
 // Clamp the whole group, never individual members, so relative dimensions don't drift.
 let loX=0,hiX=Infinity,loY=0,hiY=Infinity;
 for(const o of objects){if(rectangularAsset(o)){loX=Math.max(loX,.01/o.w);hiX=Math.min(hiX,12000/o.w);loY=Math.max(loY,.01/o.h);hiY=Math.min(hiY,12000/o.h);}
  else if(o.kind==='stamp'){loX=Math.max(loX,.01/(o.scale||1));hiX=Math.min(hiX,1000/(o.scale||1));}
  else if(o.kind==='text'){loX=Math.max(loX,1/(o.fontSize||30));hiX=Math.min(hiX,512/(o.fontSize||30));}
  else if(o.kind==='road'||o.kind==='stroke'){loX=Math.max(loX,.1/(o.width||3));hiX=Math.min(hiX,10000/(o.width||3));}}
 if(Math.abs(sx-sy)<1e-8||!frame.independent){const t=clamp(sx,Math.max(loX,loY),Math.min(hiX,hiY));sx=sy=t;}else{sx=clamp(sx,loX,hiX);sy=clamp(sy,loY,hiY);}
 const p=([x,y])=>{const [u,v]=local(x,y,frame.angle);return world(anchor[0]+(u-anchor[0])*sx,anchor[1]+(v-anchor[1])*sy,frame.angle);};
 return objects.map(o=>{const n=structuredClone(o);if(n.kind==='road'||n.kind==='stroke'){n.points=n.points.map(p);n.width=(n.width||3)*sx;if(n.curves)for(const v of n.curves)if(v)for(const k of ['out','in'])v[k]=v[k].map(x=>x*sx);if(n.kind==='stroke'){if(n.dashLength!==undefined)n.dashLength=clamp(n.dashLength*sx,.1,1000);if(n.dashGap!==undefined)n.dashGap=clamp(n.dashGap*sx,.1,1000);}}
 else{[n.x,n.y]=p([n.x,n.y]);if(rectangularAsset(n)){n.w*=sx;n.h*=sy;}else if(n.kind==='stamp')n.scale=(n.scale||1)*sx;else if(n.kind==='text')n.fontSize=(n.fontSize||30)*sx;}return n;});
}
export function scaleGroupCorner(objects,frame,cx,cy,target,keep=true){
 const ax=cx>0?frame.left:frame.right,ay=cy>0?frame.top:frame.bottom,[x,y]=local(target.x,target.y,frame.angle);
 let sx=Math.max(.001,(x-ax)*cx/frame.w),sy=Math.max(.001,(y-ay)*cy/frame.h);
 if(keep||!frame.independent){const w=frame.w,h=frame.h;const s=(sx*w*w+sy*h*h)/(w*w+h*h);sx=sy=s;}
 return groupScale(objects,frame,sx,sy,[ax,ay]);
}
