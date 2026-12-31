/* Original vector pavement union helpers. All derived geometry stays out of saved maps.
   Native SVG draws the exact road, lot and ellipse; sampled boundaries are used only
   to locate local, tangent-continuous corner fillets and footprint contacts. */
import {ROAD_STYLES,buildingColor,roadSamples,smoothPoints,pathFor,roadCurvePath,roadControls} from './world-maps-geometry-v43.mjs?v=4.9.2';
import {lotRoute} from './world-maps-editor-v483.mjs?v=4.9.2';
import {isRoundabout,networkRoads,roadIndex,visibleRoad,roadJunctions} from './world-maps-network-v49.mjs?v=4.9.2';
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],len=a=>Math.hypot(...a),dist=(a,b)=>len(sub(a,b)),unit=a=>mul(a,1/(len(a)||1)),normal=a=>[-a[1],a[0]],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fmt=p=>p.map(v=>+v.toFixed(5)).join(' '),EPS=1e-6;
const angle=v=>Math.atan2(v[1],v[0]),rot=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)];
export const isPavedLot=o=>o?.kind==='building'&&['parking','parking-blank'].includes(o.asset);
export const isPavement=o=>isPavedLot(o)||isRoundabout(o)||(o?.kind==='road'&&o.style!=='rail');
const asphalt=new Set([ROAD_STYLES.residential.color,ROAD_STYLES.main.color,ROAD_STYLES.highway.color,'#929ba0']);
const neutral=s=>s.asphalt&&asphalt.has(s.originalColor.toLowerCase());
function box(points){let b=[Infinity,Infinity,-Infinity,-Infinity];for(const p of points){b[0]=Math.min(b[0],p[0]);b[1]=Math.min(b[1],p[1]);b[2]=Math.max(b[2],p[0]);b[3]=Math.max(b[3],p[1]);}return b;}
const padded=(b,d)=>[b[0]-d,b[1]-d,b[2]+d,b[3]+d],overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
const projection=(p,a,b)=>{const v=sub(b,a);return add(a,mul(v,clamp(dot(sub(p,a),v)/(dot(v,v)||1),0,1)));};
function intersect(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(c,a),den=cross(u,v);if(Math.abs(den)<EPS)return null;const t=cross(w,v)/den,s=cross(w,u)/den;if(t< -EPS||t>1+EPS||s< -EPS||s>1+EPS)return null;return add(a,mul(u,clamp(t,0,1)));}
function closest(a,b,c,d){const q=intersect(a,b,c,d);if(q)return {p:q,q,d:0};let best=null;for(const [p,q] of [[a,projection(a,c,d)],[b,projection(b,c,d)],[projection(c,a,b),c],[projection(d,a,b),d]]){const n=dist(p,q);if(!best||n<best.d)best={p,q,d:n};}return best;}
function clean(points){const p=[];for(const q of points)if(!p.length||dist(q,p.at(-1))>EPS)p.push(q);if(p.length>2&&dist(p[0],p.at(-1))<EPS)p.pop();return p;}
function polyContains(p,rings){let inside=false;for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
function arc(out,p,r,from,sweep){const count=Math.max(1,Math.ceil(Math.abs(sweep)/(Math.PI/32)));for(let i=0;i<=count;i++){const t=from+sweep*i/count;out.push(add(p,[Math.cos(t)*r,Math.sin(t)*r]));}}
/* Boundary of a round-capped, round-joined polyline. For very dense curves cap
   boundary sampling separately; the painted SVG centerline is never simplified. */
export function strokeBoundary(points,r){
 const src=points.filter((p,i)=>!i||dist(p,points[i-1])>EPS);if(src.length<2||r<=0)return [];
 const closed=src.length>3&&dist(src[0],src.at(-1))<EPS,ps=closed?src.slice(0,-1):src,n=ps.length;
 function side(sign){const out=[];for(let i=0;i<n;i++){
  const p=ps[i],before=i>0?ps[i-1]:closed?ps[n-1]:null,after=i<n-1?ps[i+1]:closed?ps[0]:null;
  if(!before||!after){const u=unit(before?sub(p,before):sub(after,p));out.push(add(p,mul(normal(u),r*sign)));continue;}
  const u=unit(sub(p,before)),v=unit(sub(after,p)),turn=Math.atan2(cross(u,v),dot(u,v)),a=mul(normal(u),sign),b=mul(normal(v),sign);
  if(Math.abs(turn)<.0001){out.push(add(p,mul(a,r)));continue;}
  if(turn*sign<0||Math.abs(turn)>Math.PI*.95){arc(out,p,r,angle(a),turn);continue;}
  const m=unit(add(a,b)),scale=r/(dot(m,a)||1);
  if(Math.abs(scale)>r*3){out.push(add(p,mul(a,r)),add(p,mul(b,r)));}else out.push(add(p,mul(m,scale)));
 }return clean(out);}
 const left=side(1),right=side(-1);
 if(closed)return [left,right].filter(r=>r.length>=3);
 const u=unit(sub(ps[1],ps[0])),v=unit(sub(ps.at(-1),ps.at(-2))),out=[...left];
 arc(out,ps.at(-1),r,angle(normal(v)),-Math.PI);out.push(...right.reverse());arc(out,ps[0],r,angle(mul(normal(u),-1)),-Math.PI);
 return [clean(out)];
}
function ellipseData(o){const a=(o.rotation||0)*Math.PI/180,rx=o.w/2,ry=o.h/2,c=[o.x,o.y],toWorld=p=>add(c,rot(p,a)),local=p=>rot(sub(p,c),-a),at=t=>toWorld([rx*Math.cos(t),ry*Math.sin(t)]);return {rx,ry,c,at,local,toWorld};}
export function ellipseBoundary(o){const e=ellipseData(o);return Array.from({length:192},(_,i)=>e.at(i*2*Math.PI/192));}
const strokeWidth=o=>o.width||12;
function roadSurface(o,key=o.id){const src=roadSamples(o),p=src.length>2048?src.filter((_,i)=>i%Math.ceil(src.length/2048)===0||i===src.length-1):src,r=strokeWidth(o)/2,rings=strokeBoundary(p,r),color=o.color||ROAD_STYLES[o.style].color;
 if(!rings.length)return null;
 return {id:o.id,key,object:o,kind:'road',rings,box:box(rings.flat()),size:strokeWidth(o),d:roadCurvePath(o),color,originalColor:color,opacity:o.opacity??1,asphalt:['main','residential','highway'].includes(o.style),contains:q=>polyContains(q,rings)};
}
function roundSurface(o){const e=ellipseData(o),rings=[ellipseBoundary(o)],color=o.fill||buildingColor(o.asset);
 return {id:o.id,key:o.id,kind:'roundabout',object:o,rings,box:box(rings[0]),size:Math.min(o.w,o.h)*.48,color,originalColor:color,opacity:o.opacity??1,asphalt:true,contains:p=>{const [x,y]=e.local(p);return (x/e.rx)**2+(y/e.ry)**2<1;}};
}
function lotSurface(o){const a=(o.rotation||0)*Math.PI/180,toWorld=p=>add([o.x,o.y],rot([p[0]*o.w,p[1]*o.h],a)),base=o.rings||[[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]],local=o.lotCurves?[clean(roadSamples(lotRoute(o)))]:base.map(r=>o.smooth?smoothPoints(r,true):r),rings=local.map(r=>clean(r.map(toWorld))).filter(r=>r.length>=3),color=o.fill||buildingColor(o.asset);
 if(!rings.length)return null;
 let d;if(o.lotCurves){const route=lotRoute(o),vector=p=>rot([p[0]*o.w,p[1]*o.h],a);d=roadCurvePath({...route,points:route.points.map(toWorld),curves:route.curves.map(c=>c?{out:vector(c.out),in:vector(c.in)}:null)})+'Z';}else d=rings.map(r=>pathFor(r,true,false)).join(' ');
 return {id:o.id,key:o.id,kind:'lot',object:o,rings,box:box(rings.flat()),size:Math.min(o.w,o.h),d,color,originalColor:color,opacity:o.opacity??1,asphalt:true,contains:p=>polyContains(p,rings)};
}
/* Look for real pavement proximity even when the road endpoint approaches a
   roundabout from its side, or when the roundabout is added after the road.
   Analytic segment/ellipse intersections identify entrances; outside contacts
   use the nearest actual ellipse boundary, not the ring centerline. */
function ellipseCross(a,b,e){const p=e.local(a),q=e.local(b),v=[(q[0]-p[0])/e.rx,(q[1]-p[1])/e.ry],u=[p[0]/e.rx,p[1]/e.ry],A=dot(v,v),B=2*dot(u,v),C=dot(u,u)-1,disc=B*B-4*A*C;if(A<EPS||disc<0)return [];
 return [(-B-Math.sqrt(Math.max(0,disc)))/(2*A),(-B+Math.sqrt(Math.max(0,disc)))/(2*A)].filter(t=>t>=0&&t<=1).map(t=>add(a,mul(sub(b,a),t)));
}
function nearestEllipseSegment(a,b,e,ring){let best=null;
 for(let i=0;i<ring.length;i++){const c=ring[i],d=ring[(i+1)%ring.length],h=closest(a,b,c,d);if(!best||h.d<best.d)best=h;}
 if(!best)return null;const q=e.local(best.q),exact=e.at(Math.atan2(q[1]/e.ry,q[0]/e.rx)),p=projection(exact,a,b);return {p,q:exact,d:dist(p,exact)};
}
export function roundaboutContacts(roads,roundabouts,index=roadIndex(roads)){
 const out=[];
 for(const o of roundabouts){if((o.opacity??1)<=0)continue;const e=ellipseData(o),ring=ellipseBoundary(o),near=index.query(padded(box(ring),2)),candidates=[];
  for(const s of near){const r=s.road;if(r.style==='rail'||r.roundabout||(r.opacity??1)<=0)continue;
   const intersections=ellipseCross(s.a,s.b,e);
   for(const p of intersections)candidates.push({road:r,roundabout:o,p,q:p,d:0,cross:true});
   if(intersections.length)continue;
   // Do not manufacture a mouth for a segment completely within the island/disc.
   const within=p=>{const [x,y]=e.local(p);return (x/e.rx)**2+(y/e.ry)**2<1;};if(within(s.a)&&within(s.b))continue;
   const h=nearestEllipseSegment(s.a,s.b,e,ring);if(h&&h.d<=strokeWidth(r)/2+Math.min(1.2,strokeWidth(r)*.12))candidates.push({road:r,roundabout:o,...h,cross:false});
  }
  // Keep one mouth per contiguous contact region, with separate entrances on opposite sides.
  candidates.sort((a,b)=>a.d-b.d||Number(b.cross)-Number(a.cross));const kept=[];
  for(const h of candidates){const separation=Math.max(2,Math.min(strokeWidth(h.road)*1.05,Math.min(o.w,o.h)*.5));if(!kept.some(k=>k.road.id===h.road.id&&dist(k.q,h.q)<separation))kept.push(h);}
  out.push(...kept);
 }
 return out;
}
function insideMouth(h,w){const e=ellipseData(h.roundabout);return add(h.q,mul(unit(sub(e.c,h.q)),Math.min(w*.4,Math.min(h.roundabout.w,h.roundabout.h)*.15)));}
const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
// Leave the unaffected part of a curved segment exactly intact while trimming
// a small portion at the terminal bend. De Casteljau works for straight lines too.
function trimEnd(road,end,t){
 const n=road.points.length,i=end===0?0:n-2,[a,b,c,d]=roadControls(road,i),ab=mix(a,b,t),bc=mix(b,c,t),cd=mix(c,d,t),abc=mix(ab,bc,t),bcd=mix(bc,cd,t),q=mix(abc,bcd,t),points=road.points.map(p=>p.slice()),curves=road.curves.map(c=>c?{out:c.out.slice(),in:c.in.slice()}:null);
 if(end===0){points[0]=q;if(curves[i])curves[i]={out:sub(bcd,q),in:sub(cd,d)};}
 else{points[n-1]=q;if(curves[i])curves[i]={out:sub(ab,a),in:sub(abc,q)};}
 return {...road,points,curves};
}
function extendEnd(road,h,end){
 const ps=road.smooth&&!road.curves?roadSamples(road):road.points,points=ps.map(p=>p.slice()),curves=road.curves?road.curves.map(c=>c?{out:c.out.slice(),in:c.in.slice()}:null):Array(points.length-1).fill(null),w=strokeWidth(road),q=insideMouth(h,Math.min(w,Math.min(h.roundabout.w,h.roundabout.h)*.72));
 let base={...road,points,curves,smooth:false},p=end===0?points[0]:points.at(-1),sample=roadSamples(base),adj=end===0?sample[1]:sample.at(-2),entry=unit(sub(p,adj)),aim=unit(sub(q,p));
 if(dot(entry,aim)<.82){
  const chord=dist(points[end===0?0:points.length-1],points[end===0?1:points.length-2]);
  const fraction=Math.min(.68,w*.95/Math.max(chord,EPS));if(fraction>.02)base=trimEnd(base,end,end===0?fraction:1-fraction);
  p=end===0?base.points[0]:base.points.at(-1);sample=roadSamples(base);adj=end===0?sample[1]:sample.at(-2);entry=unit(sub(p,adj));aim=unit(sub(q,p));
 }
 const delta=sub(q,p),d=len(delta);if(d<EPS)return road;
 if(dot(entry,aim)<-.35)entry=aim;
 const inward=unit(sub([h.roundabout.x,h.roundabout.y],h.q)),out=mul(entry,Math.min(d*.46,w*1.2)),into=mul(inward,-Math.min(d*.4,w));
 // Paint markings only on the retained approach, not the new connector.
 const marking=base.pavingMarking?trimMarking(base.pavingMarking,end,p):{...base,points:base.points.map(p=>p.slice()),curves:base.curves.map(c=>c?{out:c.out.slice(),in:c.in.slice()}:null)};
 const nextPoints=base.points.map(v=>v.slice()),nextCurves=base.curves.slice();
 if(end===0){nextPoints.unshift(q);nextCurves.unshift({out:into,in:out});}
 else{nextPoints.push(q);nextCurves.push({out,in:into});}
 return {...base,points:nextPoints,curves:nextCurves,pavingMarking:marking};
}
function trimMarking(road,end,p){
 // Two opposite roundabouts can trim two ends; align the second marking
 // endpoint with its retained centerline and leave the other end alone.
 const n={...road,points:road.points.map(q=>q.slice()),curves:road.curves?.map(c=>c?{out:c.out.slice(),in:c.in.slice()}:null)};n.points[end===0?0:n.points.length-1]=p.slice();return n;
}
function lotEndContact(r,end,lots){
 const p=end===0?r.points[0]:r.points.at(-1),w=strokeWidth(r),max=w/2+Math.min(1.2,w*.12);let best=null;
 for(const s of lots){if(s.opacity<=0||!overlap([p[0]-max,p[1]-max,p[0]+max,p[1]+max],s.box)||s.contains(p))continue;
  for(const ring of s.rings)for(let i=0;i<ring.length;i++){const q=projection(p,ring[i],ring[(i+1)%ring.length]),d=dist(p,q);if(d>max||d<EPS||best&&d>=best.d)continue;
   const inward=unit(sub(q,p)),inside=add(q,mul(inward,Math.min(w*.4,s.size*.15)));if(s.contains(inside))best={s,p,q,inside,d};
  }
 }
 return best;
}
function extendLotEnd(r,end,h){
 // A very short rounded continuation makes a touching cap a usable lot
 // entrance; original saved road anchors are never changed.
 const points=r.smooth&&!r.curves?roadSamples(r).map(p=>p.slice()):r.points.map(p=>p.slice()),curves=r.curves?r.curves.map(c=>c?{out:c.out.slice(),in:c.in.slice()}:null):Array(points.length-1).fill(null),p=end===0?points[0]:points.at(-1),q=h.inside,d=dist(p,q);if(d<EPS)return r;
 const next=end===0?points[1]:points.at(-2),entry=unit(sub(p,next)),aim=unit(sub(q,p)),u=dot(entry,aim)<-.25?aim:entry,out=mul(u,d*.32),into=mul(aim,-d*.32),marking=r.pavingMarking||{...r,points:points.map(v=>v.slice()),curves:curves.slice(),smooth:false};
 if(end===0){points.unshift(q);curves.unshift({out:into,in:out});}else{points.push(q);curves.push({out,in:into});}
 return {...r,points,curves,smooth:false,pavingMarking:marking};
}
export function pavementNetwork(objects){
 const raw=networkRoads(objects).filter(o=>!o.roundabout),ordinaryIndex=roadIndex(raw),base=raw.map(o=>visibleRoad(o,ordinaryIndex)),roundabouts=objects.filter(isRoundabout),contacts=roundaboutContacts(base.filter(o=>o.style!=='rail'),roundabouts),remaining=[],ends=new Map();
 for(const h of contacts){
  if(h.cross){remaining.push(h);continue;}
  const p=h.road.points,dist0=dist(p[0],h.p),dist1=dist(p.at(-1),h.p),end=dist0<=dist1?0:1,tol=Math.max(.1,Math.min(2,h.road.width*.08));
  if(Math.min(dist0,dist1)>tol){remaining.push(h);continue;}
  const k=h.road.id+':'+end,old=ends.get(k);if(!old||h.d<old.d){if(old)remaining.push(old);ends.set(k,h);}else remaining.push(h);
 }
 const lots=objects.filter(isPavedLot).map(lotSurface).filter(Boolean);
 const roads=base.map(o=>{if(o.style==='rail')return o;let r=o;for(const end of [0,1]){const h=ends.get(o.id+':'+end);if(h){r=extendEnd(r,h,end);continue;}const contact=lotEndContact(r,end,lots);if(contact)r=extendLotEnd(r,end,contact);}return r;});
 return {roads,paved:roads.filter(o=>o.style!=='rail'),roundabouts,contacts,remaining};
}
function bridgeSurface(h,i){
 if(h.cross)return null;
 const {road:r,roundabout:o}=h,w=Math.min(strokeWidth(r),Math.min(o.w,o.h)*.72),inside=insideMouth(h,w);
 // The bridge is a real round-capped continuation, not a triangular overlay.
 const p=h.p;if(dist(p,inside)<EPS)return null;
 const r2={...r,points:[p,inside],width:w,smooth:false,curves:undefined,markings:false,opacity:Math.min(r.opacity??1,o.opacity??1)};
 const s=roadSurface(r2,r.id+':mouth:'+i);if(s){s.kind='connector';s.target=o.id;}return s;
}
function edges(rings){const out=[];for(const ring of rings)for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];if(dist(a,b)>EPS)out.push({a,b,ring,i,box:box([a,b])});}return out;}
function edgeGrid(es,size=48){
 const grid=new Map(),large=[];for(const e of es){const [x0,y0,x1,y1]=e.box.map(v=>Math.floor(v/size));if((x1-x0+1)*(y1-y0+1)>128){large.push(e);continue;}for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const k=x+','+y;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(e);}}
 return b=>{const [x0,y0,x1,y1]=b.map(v=>Math.floor(v/size));if((x1-x0+1)*(y1-y0+1)>256)return es.filter(e=>overlap(e.box,b));const out=new Set(large);for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(const e of grid.get(x+','+y)||[])out.add(e);return [...out].filter(e=>overlap(e.box,b));};
}
function walk(e,q,sign,amount){
 const {ring,i}=e,n=ring.length;let p=q,k=sign>0?(i+1)%n:i,left=amount;
 for(let count=0;count<=n;count++){const v=ring[k],d=dist(p,v);if(d>=left&&d>EPS){const u=unit(sub(v,p));return {point:add(p,mul(u,left)),away:u};}left-=d;p=v;k=(k+sign+n)%n;}
 return null;
}
function exposed(e,q,other,d){
 const probe=Math.max(.03,Math.min(.3,d*.15));let best=null;
 for(const sign of [-1,1]){const near=walk(e,q,sign,probe),far=walk(e,q,sign,d);if(near&&far&&!other.contains(near.point)&&!other.contains(far.point)&&dist(far.point,q)>=d*.4){if(best)return null;best=far;}}
 return best;
}
/* Add the small concave wedge bounded by two real exposed boundaries. The
   same Bezier path is painted for border and surface; controls cannot overshoot
   the measured boundary walk. There are no separately generated outline spikes. */
function fillet(a,b,ea,eb,q){
 const d=Math.min(a.size,b.size)*.48;if(d<.12)return null;
 const limit=Math.min(d,22),p=exposed(ea,q,b,limit),r=exposed(eb,q,a,limit);if(!p||!r)return null;
 const u=unit(sub(p.point,q)),v=unit(sub(r.point,q)),turn=dot(u,v);
 if(turn>.995||turn<-.93)return null;
 const A=p.point,B=r.point,ctrl=Math.min(limit*.56,dist(A,B)*.62),c1=sub(A,mul(p.away,ctrl)),c2=sub(B,mul(r.away,ctrl));
 // Close well inside the already-painted union. This hides the root and
 // makes the outward round stroke exactly follow the shared curve.
 const bury=Math.max(.3,Math.min(limit*.48,Math.min(a.size,b.size)*.25,6));
 const inside=(P,tangent,otherRay,s)=>{let n=normal(tangent);if(dot(n,otherRay)>0)n=mul(n,-1);let p=add(P,mul(n,bury));if(!s.contains(p)&&s.contains(add(P,mul(n,-bury))))p=add(P,mul(n,-bury));return p;};
 const innerA=inside(A,p.away,v,a),innerB=inside(B,r.away,u,b),root=add(q,mul(unit(add(u,v)),-bury));
 // Bury every closing edge inside the painted union instead of ending at the
 // sampled intersection; this removes hairline cusps at tight curved joins.
 const dPath='M'+fmt(A)+'C'+[c1,c2,B].map(fmt).join(' ')+'L'+[innerB,root,innerA].map(fmt).join('L')+'Z';
 return {a,b,d:dPath,point:q,from:A,to:B,opacity:Math.min(a.opacity,b.opacity)};
}
function components(surfaces,makeFillets=true){
 const parents=surfaces.map((_,i)=>i),find=i=>{while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)parents[b]=a;};
 const patches=[],order=surfaces.map((s,i)=>({s,i})).sort((a,b)=>a.s.box[0]-b.s.box[0]),active=[],cache=new Map();
 const info=s=>{if(!cache.has(s)){const es=edges(s.rings);cache.set(s,{es,query:edgeGrid(es)});}return cache.get(s);};
 for(const item of order){const {s:a,i}=item;for(let k=active.length-1;k>=0;k--)if(active[k].s.box[2]<a.box[0]-EPS)active.splice(k,1);
  if(a.opacity<=0)continue;
  for(const {s:b,i:j} of active){if(!overlap(padded(a.box,EPS),padded(b.box,EPS))||b.opacity<=0)continue;
   const A=info(a),B=info(b),seen=[];let hit=false;
   // Intersections, touching edges, or full containment connect the same pavement.
   for(const ea of A.es){for(const eb of B.query(padded(ea.box,EPS))){const q=intersect(ea.a,ea.b,eb.a,eb.b);if(!q){if(!hit&&closest(ea.a,ea.b,eb.a,eb.b).d<EPS)hit=true;continue;}hit=true;
    if(!makeFillets||seen.some(p=>dist(p,q)<Math.max(.12,Math.min(a.size,b.size)*.055)))continue;seen.push(q);
    const f=fillet(a,b,ea,eb,q);if(f)patches.push(f);
   }}
   if(!hit)hit=b.contains(a.rings[0][0])||a.contains(b.rings[0][0]);
   if(hit)join(i,j);
  }
  active.push(item);
 }
 const groups=new Map();for(let i=0;i<surfaces.length;i++){const k=find(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(surfaces[i]);}
 // Only standard asphalt shades in a connected component share a render color.
 // Explicit custom colors and dirt/path materials are never overwritten.
 for(const g of groups.values())if(new Set(g.map(s=>s.id)).size>1)for(const s of g)if(neutral(s))s.color='#929ba0';
 return {groups:[...groups.values()],patches};
}
export function pavementLayout(objects){
 const {roads,paved,contacts,remaining}=pavementNetwork(objects),byId=new Map(paved.map(r=>[r.id,r])),surfaceList=[];
 for(const o of objects){let s;if(o.kind==='road'&&o.style!=='rail')s=roadSurface(byId.get(o.id)||o);else if(isRoundabout(o))s=roundSurface(o);else if(isPavedLot(o))s=lotSurface(o);if(s)surfaceList.push(s);}
 remaining.forEach((h,i)=>{const s=bridgeSurface(h,i);if(s&&s.opacity>0)surfaceList.push(s);});
 const {groups,patches}=components(surfaceList);
 return {roads,paved,surfaces:surfaceList,patches,groups,contacts};
}
export function pavementJunctions(road,index,contacts){
 const out=roadJunctions(road,index).filter(j=>!contacts.some(h=>j.roadIds.includes(h.road.id)&&j.roadIds.includes(h.roundabout.id)&&dist(j.point,h.q)<Math.max(h.road.width,h.roundabout.w*.25)));
 for(const h of contacts){if(h.road.id!==road.id&&h.roundabout.id!==road.id)continue;const ids=[h.road.id,h.roundabout.id],point=h.q;if(!out.some(j=>ids.every(id=>j.roadIds.includes(id))&&dist(j.point,point)<Math.max(1,h.road.width*.3)))out.push({point:[...point],roadIds:ids,width:Math.max(h.road.width,Math.min(h.roundabout.w,h.roundabout.h)*.24)});}
 return out.sort((a,b)=>a.point[0]-b.point[0]||a.point[1]-b.point[1]);
}
