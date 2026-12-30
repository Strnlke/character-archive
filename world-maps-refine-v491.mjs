import {roadSamples,roadControls,smoothPoints,MAX_POINTS,ROAD_STYLES} from './world-maps-geometry-v43.mjs?v=4.9.1';
import {roadIndex,nearestRoadPoint,isRoundabout,isTrafficControl} from './world-maps-network-v49.mjs?v=4.9.1';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>a.map(v=>v*k),len=a=>Math.hypot(...a),dist=(a,b)=>len(sub(a,b)),unit=a=>mul(a,1/(len(a)||1)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],normal=a=>[-a[1],a[0]];
const distSegment=(p,a,b)=>{const d=sub(b,a),t=clamp(dot(sub(p,a),d)/(dot(d,d)||1),0,1);return dist(p,add(a,mul(d,t)));};
/* Ramer-Douglas-Peucker retains endpoints and important bends. Iterative stack avoids recursion. */
export function simplifyRoute(points,tolerance=1,max=MAX_POINTS){
 if(points.length<=2)return points.map(p=>[...p]);
 const keep=new Set([0,points.length-1]),stack=[[0,points.length-1]];
 while(stack.length){const [a,b]=stack.pop();let largest=tolerance,iBest=-1;for(let i=a+1;i<b;i++){const d=distSegment(points[i],points[a],points[b]);if(d>largest){largest=d;iBest=i;}}
  if(iBest>=0){keep.add(iBest);stack.push([a,iBest],[iBest,b]);}}
 const result=[...keep].sort((a,b)=>a-b).map(i=>points[i].slice());
 if(result.length<=max)return result;return result.filter((_,i)=>i===0||i===result.length-1||i%Math.ceil(result.length/(max-2))===0);
}
// Uniform tangent direction at each interior anchor, with independently bounded handle length.
// Zero keeps straight segments; 100 rounds corners while still passing through every anchor.
export function smoothRoad(road,amount=60,onlyAnchor=null){
 const next=structuredClone(road),p=next.points,n=p.length,f=clamp(amount,0,100)/100;
 const closed=n>2&&dist(p[0],p.at(-1))<1e-7;
 const tangent=i=>{const prev=i===0?(closed?p[n-2]:p[0]):p[i-1],after=i===n-1?(closed?p[1]:p[n-1]):p[i+1],a=unit(sub(p[i],prev)),b=unit(sub(after,p[i]));const v=add(a,b);return len(v)<1e-8?unit(sub(after,prev)):unit(v);};
 const strength=(i,segmentLength)=>{if(!closed&&(i===0||i===n-1))return segmentLength/3;const prev=i===0?p[n-2]:p[i-1],after=i===n-1?p[1]:p[i+1];return Math.min(segmentLength*.45,dist(p[i],prev)*.45,dist(p[i],after)*.45)*f;};
 if(onlyAnchor==null){next.smooth=false;next.cornerSmoothing=clamp(amount,0,100);next.curves=Array(n-1).fill(null);if(f===0)return next;
  for(let i=0;i<n-1;i++){const d=dist(p[i],p[i+1]);if(d<1e-8)continue;next.curves[i]={out:mul(tangent(i),strength(i,d)),in:mul(tangent(i+1),-strength(i+1,d))};}return next;
 }
 if(!Number.isInteger(onlyAnchor)||onlyAnchor<0||onlyAnchor>=n)return next;
 if(!next.curves){next.curves=Array(n-1).fill(null);next.smooth=false;}
 const sides=[];if(onlyAnchor>0)sides.push([onlyAnchor-1,'in',-1]);if(onlyAnchor<n-1)sides.push([onlyAnchor,'out',1]);if(closed&&onlyAnchor===0)sides.push([n-2,'in',-1]);if(closed&&onlyAnchor===n-1)sides.push([0,'out',1]);
 for(const [i,key,sign] of sides){const [a,b,c,d]=roadControls(next,i),dlen=dist(a,d);const curve=next.curves[i]||{out:sub(b,a),in:sub(c,d)};curve[key]=mul(tangent(onlyAnchor),strength(onlyAnchor,dlen)*sign);next.curves[i]=curve;}
 return next;
}
export const railRoad=o=>o?.kind==='road'&&o.style==='rail';
export const railEndpoints=r=>[r.points[0],r.points.at(-1)];
export function nearestRailEnd(point,objects,exclude=null,tolerance=8){
 let best=null;for(const o of objects){if(!railRoad(o)||o.id===exclude)continue;for(const i of [0,o.points.length-1]){const d=dist(point,o.points[i]);if(d<=tolerance&&(!best||d<best.distance))best={road:o,index:i,point:o.points[i].slice(),distance:d};}}return best;
}
// Links are endpoint topology, not mere at-grade crossings. A branch touches an existing anchor only intentionally.
export function railComponent(ids,roads,tolerance=1){
 const rail=roads.filter(railRoad),found=new Set(ids),q=rail.filter(r=>found.has(r.id)),grid=new Map(),cell=Math.max(1e-6,tolerance);
 const key=(x,y)=>x+','+y,bin=p=>[Math.floor(p[0]/cell),Math.floor(p[1]/cell)];
 for(const r of rail)for(const p of railEndpoints(r)){const [x,y]=bin(p),k=key(x,y);if(!grid.has(k))grid.set(k,[]);grid.get(k).push({r,p});}
 for(let k=0;k<q.length;k++)for(const p of railEndpoints(q[k])){const [x,y]=bin(p);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const e of grid.get(key(x+dx,y+dy))||[])if(!found.has(e.r.id)&&dist(p,e.p)<=tolerance){found.add(e.r.id);q.push(e.r);}}
 return found;
}
const compatibleRail=(a,b)=>a.width===b.width&&(a.color||'#797e81')===(b.color||'#797e81')&&(a.opacity??1)===(b.opacity??1)&&(!a.name||!b.name||a.name===b.name)&&(!a.notes||!b.notes||a.notes===b.notes)&&!a.source&&!b.source;
function explicitRail(r){const n=structuredClone(r);if(n.smooth&&!n.curves){n.points=smoothPoints(n.points,false);if(n.points.length>MAX_POINTS)n.points=simplifyRoute(n.points,.1);n.smooth=false;}if(!n.curves)n.curves=Array(n.points.length-1).fill(null);return n;}
function reverseRail(r){const n=explicitRail(r);n.points.reverse();n.curves.reverse();n.curves=n.curves.map(c=>c?{out:c.in.slice(),in:c.out.slice()}:null);return n;}
function joinPair(a,b,ai,bi){
 const x=ai===0?reverseRail(a):explicitRail(a),y=bi===0?explicitRail(b):reverseRail(b);
 const at=x.points.at(-1),bt=y.points[0];if(dist(at,bt)>1e-8){const p=mul(add(at,bt),.5);x.points[x.points.length-1]=p;y.points[0]=p;}
 return {...x,points:[...x.points,...y.points.slice(1)],curves:[...x.curves,...y.curves],smooth:false,name:x.name||y.name||'',notes:x.notes||y.notes||''};
}
/* Weld only degree-two compatible endpoint chains; never destroy branches, different styling or locked/source objects. */
export function weldRailChains(objects,seedIds,tolerance=1,makeId=()=>crypto.randomUUID()){
 const component=railComponent(seedIds,objects,tolerance),targets=objects.filter(o=>railRoad(o)&&component.has(o.id)&&!o.locked),selected=new Set(targets.map(o=>o.id));
 const result=objects.map(o=>selected.has(o.id)?structuredClone(o):o),remap=new Map(),rank=new Map(result.map((o,i)=>[o.id,i]));let welded=0;
 for(;welded<256&&targets.length<=512;){const members=result.filter(o=>selected.has(o.id)&&railRoad(o));let pair=null;
  outer:for(const a of members)for(const ai of [0,a.points.length-1]){
   const p=a.points[ai],matches=[];
   for(const b of result)if(railRoad(b)&&b.id!==a.id)for(const bi of [0,b.points.length-1])if(dist(p,b.points[bi])<=tolerance)matches.push({b,bi});
   if(matches.length!==1)continue;
   const {b,bi}=matches[0];if(!selected.has(b.id)||b.locked||!compatibleRail(a,b)||a.points.length+b.points.length-1>MAX_POINTS)continue;
   const otherAt=b.points[bi];let count=0;for(const c of result)if(railRoad(c)&&c.id!==b.id)for(const ci of [0,c.points.length-1])if(dist(otherAt,c.points[ci])<=tolerance)count++;
   if(count!==1)continue;
   const joined=joinPair(a,b,ai,bi);if(joined.points.length>MAX_POINTS)continue;
   // Keep lower original z-order ID and replace it in place.
   const survivor=rank.get(a.id)<=rank.get(b.id)?a:b,removed=survivor===a?b:a;joined.id=survivor.id;joined.networkId=survivor.networkId||removed.networkId;
   if(!joined.networkId)delete joined.networkId;
   pair={survivor,removed,joined};break outer;
  }
  if(!pair)break;const i=result.findIndex(o=>o.id===pair.survivor.id),j=result.findIndex(o=>o.id===pair.removed.id);
  result[i]=pair.joined;result.splice(j,1);selected.delete(pair.removed.id);remap.set(pair.removed.id,pair.survivor.id);welded++;
 }
 const remaining=result.filter(o=>selected.has(o.id));if(remaining.length<=512){const anchors=[];for(const r of remaining)for(const i of [0,r.points.length-1]){const p=r.points[i];const coincident=anchors.find(a=>a.id!==r.id&&dist(a.p,p)<=tolerance);if(coincident)r.points[i]=coincident.p.slice();else anchors.push({id:r.id,p:p.slice()});}}
 if(remaining.length>1){const link=remaining.find(o=>o.networkId)?.networkId||makeId();for(const r of remaining)r.networkId=link;}
 return {objects:result,ids:remaining.map(o=>o.id),remap,welded};
}
// Move coincident shared railway anchors together. The source is always included; locked neighbors block.
export function sharedRailAnchorRefs(objects,road,index,tolerance=.05){
 if(!railRoad(road))return [{id:road.id,index}];const p=road.points[index],refs=[{id:road.id,index}];
 if(index!==0&&index!==road.points.length-1){ // allow branch endpoint meeting an interior anchor
  for(const o of objects)if(railRoad(o)&&o.id!==road.id)for(const i of [0,o.points.length-1])if(dist(p,o.points[i])<=tolerance)refs.push({id:o.id,index:i});
 }else for(const o of objects)if(railRoad(o)){for(let i=0;i<o.points.length;i++)if((o.id!==road.id||i!==index)&&dist(p,o.points[i])<=tolerance)refs.push({id:o.id,index:i});}
 return refs;
}
export function trafficDefault(asset,width=20){
 const size=clamp(width*.16,1.1,5.5);return {w:size,h:size*(asset==='traffic-light'?1.4:1)};
}
// Smoothly flared throat at a road endpoint: the trunk receives a gradient-colored
// union patch, with a wider outer outline on the preceding shared outline pass.
export function junctionFlare(branch,trunk,q,approach,trunkTangent){
 if(railRoad(branch)||railRoad(trunk)||branch.roundabout||!approach||!trunkTangent)return null;
 const u=unit(sub(q,approach)),n=normal(u);let t=unit(trunkTangent);if(dot(n,t)<0)t=mul(t,-1);
 const sine=Math.abs(cross(u,t));if(sine<.38||len(sub(q,approach))<.001)return null;
 const h=(branch.width||12)/2,k=(trunk.width||12)/2,depth=k/sine,flare=Math.min(h*1.15,k*.72,Math.max(1,len(sub(q,approach))*.35));
 // Do not extend far past a very short branch.
 if(depth>len(sub(q,approach))+Math.max(h,k)*1.4)return null;
 const edge=add(q,mul(u,-depth)),base=add(edge,mul(u,-flare)),end=add(q,mul(u,.12*k));
 function path(pad){
  const b=add(base,mul(u,-pad)),extent=(h+pad)/sine+flare,p1=add(b,mul(n,h+pad)),p2=add(edge,mul(t,extent)),p3=add(end,mul(t,extent)),p4=add(end,mul(t,-extent)),p5=add(edge,mul(t,-extent)),p6=add(b,mul(n,-h-pad));
  const control1=add(edge,mul(n,h+pad)),control2=add(edge,mul(n,-h-pad));
  const str=p=>p.map(v=>+v.toFixed(4)).join(' ');
  return `M${str(p1)} Q${str(control1)} ${str(p2)} L${str(p3)} L${str(p4)} L${str(p5)} Q${str(control2)} ${str(p6)} Z`;
 }
 return {branch:branch.id,trunk:trunk.id,outer:path(2),inner:path(0),base,end,near:branch.color||ROAD_STYLES[branch.style]?.color||'#929ba0',far:trunk.color||ROAD_STYLES[trunk.style]?.color||'#929ba0',opacity:Math.min(branch.opacity??1,trunk.opacity??1)};
}
export function roadFlares(roads,index=roadIndex(roads)){
 const out=[],byId=new Map(roads.map(r=>[r.id,r]));
 for(const r of roads){if(r.roundabout||railRoad(r)||(r.opacity??1)<=0)continue;const pts=r.points;
  for(const [p,ordered] of [[pts[0],pts.slice(1)],[pts.at(-1),pts.slice(0,-1).reverse()]]){const a=ordered.find(v=>dist(v,p)>Math.max(3,r.width*.8))||ordered.at(-1);
   const hit=nearestRoadPoint(p,index,r.id,2,r.width,a,t=>t.style!=='rail');if(!hit||railRoad(hit.road)||hit.distance>Math.max(2,(hit.road.width||12)/2+2))continue;
   const segments=index.byId.get(hit.road.id)||[];let nearest=null,best=Infinity;for(const s of segments){const d=distSegment(hit.point,s.a,s.b);if(d<best){best=d;nearest=s;}}
   if(!nearest)continue;
   // Only flare into an interior centerline or roundabout, not another free endpoint.
   if(!hit.road.roundabout&&railEndpoints(hit.road).some(v=>dist(v,hit.point)<Math.max(1,hit.road.width*.18)))continue;
   const patch=junctionFlare(r,byId.get(hit.road.id)||hit.road,hit.point,a,sub(nearest.b,nearest.a));if(patch)out.push(patch);
  }
 }
 return out;
}
