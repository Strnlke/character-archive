/* Local deterministic geometry and reusable vector templates. No network dependencies. */
export const MAX_POINTS=2048;
export const ROAD_STYLES={residential:{width:12,color:'#9da3a6',markings:false},main:{width:20,color:'#91999e',markings:true},highway:{width:34,color:'#89939a',markings:true},dirt:{width:12,color:'#bd9a70',markings:false},path:{width:5,color:'#cbbd9a',markings:false},rail:{width:10,color:'#797e81',markings:false}};
// Normalized footprints: body and optional roof/detail paths, in a [-.5,.5] square.
export const BUILDINGS={
 'roundabout-grass':['M-.5 0A.5 .5 0 1 0 .5 0A.5 .5 0 1 0 -.5 0',''],
 'roundabout-concrete':['M-.5 0A.5 .5 0 1 0 .5 0A.5 .5 0 1 0 -.5 0',''],
 'roundabout-plants':['M-.5 0A.5 .5 0 1 0 .5 0A.5 .5 0 1 0 -.5 0',''],
 'traffic-stop':['M-.2 -.5H.2L.5 -.2V.2L.2 .5H-.2L-.5 .2V-.2Z',''],
 'traffic-light':['M-.25 -.5H.25V.5H-.25Z',''],
 house:['M-.5 -.5H.5V.5H-.5Z','M-.5 -.5L0 0 .5 -.5M-.5 .5L0 0 .5 .5M0 -.5V.5'],
 largeHouse:['M-.5 -.5H.1V-.22H.5V.5H-.5Z','M-.5 -.5L-.2 -.15 .1 -.5M-.2 -.15V.5M.1 -.22L.5 .14 .1 .5'],
 apartments:['M-.5 -.5H.5V.5H-.5Z','M-.25 -.5V.5M0 -.5V.5M.25 -.5V.5'],
 school:['M-.5 -.5H.5V.5H.2V-.05H-.2V.5H-.5Z','M-.5 -.25H.5'],
 hospital:['M-.18 -.5H.18V-.18H.5V.18H.18V.5H-.18V.18H-.5V-.18H-.18Z','M-.18 -.18H.18V.18H-.18Z'],
 church:['M-.16 -.5H.16V-.16H.5V.16H.16V.5H-.16V.16H-.5V-.16H-.16Z','M0 -.5V.5M-.5 0H.5'],
 police:['M-.5 -.5H.5V.5H-.5Z','M-.4 -.1H.4V.25H-.4Z'],
 fire:['M-.5 -.5H.5V.5H-.5Z','M-.33 .05V.5M0 .05V.5M.33 .05V.5M-.5 .05H.5'],
 store:['M-.5 -.5H.5V.5H-.5Z','M-.5 .27H.5M-.35 .27V.5M0 .27V.5M.35 .27V.5'],
 restaurant:['M-.5 -.5H.5V.5H-.5Z','M-.35 -.35H.35V.1H-.35ZM-.15 .1V.5'],
 office:['M-.5 -.5H.5V.5H-.5Z','M-.37 -.37H.37V.37H-.37Z'],
 warehouse:['M-.5 -.5H.5V.5H-.5Z','M-.5 0H.5M-.25 -.5V.5M.25 -.5V.5'],
 barn:['M-.5 -.5H.5V.5H-.5Z','M-.5 -.25H.5M-.5 .25H.5M0 -.5V.5'],
 gas:['M-.5 -.5H.5V.5H-.5Z','M-.4 -.4H.1V-.12H-.4ZM-.35 .12H.35V.35H-.35ZM0 .12V.35'],
 'parking-blank':['M-.5 -.5H.5V.5H-.5Z',''],
 'parking-space':['M-.5 -.5H.5V.5H-.5Z',''],
 parking:['M-.5 -.5H.5V.5H-.5Z','M-.4 -.5V-.15M-.2 -.5V-.15M0 -.5V-.15M.2 -.5V-.15M.4 -.5V-.15M-.4 .5V.15M-.2 .5V.15M0 .5V.15M.2 .5V.15M.4 .5V.15'],
 bridge:['M-.5 -.5H.5V.5H-.5Z','M-.5 -.36H.5M-.5 .36H.5M-.5 0H.5'],
 park:['M-.5 -.5H.5V.5H-.5Z','M-.5 .28Q-.2 -.5 .1 0T.5 -.3'],
 sports:['M-.5 -.5H.5V.5H-.5Z','M0 -.5V.5M-.15 0A.15 .2 0 1 0 .15 0A.15 .2 0 1 0 -.15 0M-.5 -.25H-.3V.25H-.5M.5 -.25H.3V.25H.5'],
 tower:['M-.5 0A.5 .5 0 1 0 .5 0A.5 .5 0 1 0 -.5 0','M-.3 0A.3 .3 0 1 0 .3 0A.3 .3 0 1 0 -.3 0'],
 rectangle:['M-.5 -.5H.5V.5H-.5Z',''],circle:['M-.5 0A.5 .5 0 1 0 .5 0A.5 .5 0 1 0 -.5 0',''],
 lshape:['M-.5 -.5H0V0H.5V.5H-.5Z',''],tshape:['M-.5 -.5H.5V0H.15V.5H-.15V0H-.5Z',''],ushape:['M-.5 -.5H-.2V.15H.2V-.5H.5V.5H-.5Z','']};
export const BUILDING_NAMES={'roundabout-grass':'Roundabout · grass','roundabout-concrete':'Roundabout · concrete','roundabout-plants':'Roundabout · plants','traffic-stop':'Stop sign','traffic-light':'Traffic light',largeHouse:'Large house',lshape:'L-shaped',tshape:'T-shaped',ushape:'U-shaped',gas:'Gas station',parking:'Parking Lot','parking-blank':'Lot','parking-space':'Parking space',sports:'Sports field',tower:'Water tower',police:'Police station',fire:'Fire station'};
export const buildingColor=a=>a.startsWith('roundabout-')?'#929ba0':a==='traffic-stop'?'#b94945':a==='traffic-light'?'#31424b':a==='parking-space'?'#f2ecda':['park','sports'].includes(a)?'#79966c':['parking','parking-blank','parking-space','bridge'].includes(a)?'#929ba0':['hospital','office','warehouse','apartments','police','tower'].includes(a)?'#a7b6bf':a==='fire'?'#b47a69':'#b7a18a';
const round=n=>Math.round(n*10000)/10000;
function random(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)>>>0;let t=Math.imul(n^(n>>>15),n|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
// Synthetic elevation contours, not copied terrestrial outlines. The broad landform
// and the local coastline texture are independent; no polar/radial harmonics.
function noiseGrid(r,n){const a=Array.from({length:(n+1)*(n+1)},()=>r()*2-1);return (x,y)=>{x=Math.max(0,Math.min(n-1e-8,x*n));y=Math.max(0,Math.min(n-1e-8,y*n));const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),k=j*(n+1)+i;return (a[k]*(1-s)+a[k+1]*s)*(1-t)+(a[k+n+1]*(1-s)+a[k+n+2]*s)*t;};}
function ringArea(p){return Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0))/2;}
function contour(field,N){const values=Array.from({length:N+1},(_,y)=>Array.from({length:N+1},(_,x)=>field(x/N,y/N))),nodes=new Map(),links=new Map();
 const add=(a,b)=>{if(a===b)return;if(!links.has(a))links.set(a,[]);if(!links.has(b))links.set(b,[]);links.get(a).push(b);links.get(b).push(a);};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const v=[values[y][x],values[y][x+1],values[y+1][x+1],values[y+1][x]],p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]],keys=[`h${x},${y}`,`v${x+1},${y}`,`h${x},${y+1}`,`v${x},${y}`],cross=[];
  for(let e=0;e<4;e++){const f=(e+1)%4;if((v[e]>0)===(v[f]>0))continue;const k=keys[e],t=v[e]/(v[e]-v[f]);if(!nodes.has(k))nodes.set(k,[(p[e][0]+t*(p[f][0]-p[e][0]))/N,(p[e][1]+t*(p[f][1]-p[e][1]))/N]);cross.push(e);}
  if(cross.length===2)add(keys[cross[0]],keys[cross[1]]);else if(cross.length===4){const center=v.reduce((s,a)=>s+a,0)>0;if(center===(v[0]>0)){add(keys[0],keys[1]);add(keys[2],keys[3]);}else{add(keys[0],keys[3]);add(keys[1],keys[2]);}}
 }
 const seen=new Set(),rings=[];for(const start of links.keys()){if(seen.has(start))continue;let k=start,prev=null,p=[],closed=false;while(k&&!seen.has(k)){seen.add(k);p.push(nodes.get(k));const next=links.get(k)?.find(a=>a!==prev);prev=k;k=next;if(k===start){closed=true;break;}}if(closed&&p.length>=3)rings.push(p);}return rings.sort((a,b)=>ringArea(b)-ringArea(a));
}
function naturalRing(r,rough){
 for(let attempt=0;attempt<10;attempt++){
  const a=r()*Math.PI,co=Math.cos(a),si=Math.sin(a),elong=.9+r()*1.6,bend=(r()-.5)*.24;
  const lumps=[],cuts=[],n=3+Math.floor(r()*3),length=.18+r()*.16;
  for(let i=0;i<n;i++){const t=i/(n-1)-.5,u=t*length*2+(r()-.5)*.09,v=bend*(t*t*4-.35)+(r()-.5)*.13;const x=.5+u*co-v*si,y=.5+u*si+v*co;const sx=.095+r()*.115,sy=(.09+r()*.12)/Math.sqrt(elong);lumps.push({x,y,sx,sy,a:a+(r()-.5)*1.6,w:.82+r()*.45});}
  // An occasional narrow spur or offset headland, never evenly spaced around a center.
  if(r()<.75){const sign=r()<.5?-1:1,u=(r()-.5)*.30,v=sign*(.15+r()*.10);lumps.push({x:.5+u*co-v*si,y:.5+u*si+v*co,sx:.07+r()*.075,sy:.07+r()*.05,a:a+sign*(.4+r()*1.1),w:.8+r()*.4});}
  for(let i=0;i<1+Math.floor(r()*3);i++){const t=r()*Math.PI*2;cuts.push({x:.5+Math.cos(t)*(.18+r()*.12),y:.5+Math.sin(t)*(.18+r()*.12),sx:.045+r()*.08,sy:.045+r()*.07,a:r()*Math.PI,w:.4+r()*.55});}
  const gauss=(x,y,b)=>{const dx=x-b.x,dy=y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);return b.w*Math.exp(-.5*((dx*c+dy*s)**2/b.sx**2+(dy*c-dx*s)**2/b.sy**2));};
  const low=noiseGrid(r,4),mid=noiseGrid(r,9),fine=noiseGrid(r,22),tiny=noiseGrid(r,45),texture=noiseGrid(r,3),warpX=noiseGrid(r,5),warpY=noiseGrid(r,5);
  const field=(x,y)=>{if(x===0||y===0||x===1||y===1)return -2;const wx=.5+(x-.5)*1.32+.095*warpX(x,y),wy=.5+(y-.5)*1.32+.095*warpY(x,y);const z=lumps.map(b=>gauss(wx,wy,b)),peak=Math.max(...z),sum=z.reduce((s,v)=>s+v,0),edge=Math.min(x,y,1-x,1-y);const detail=.35+.65*(texture(x,y)+1)/2;
   return peak+.15*(sum-peak)-.58-cuts.reduce((s,b)=>s+gauss(wx,wy,b),0)+.19*low(x,y)+(.065+.13*rough)*mid(x,y)+detail*(.025+.13*rough)*fine(x,y)+detail*rough*.045*tiny(x,y)-Math.max(0,.045-edge)*22;};
  const p=contour(field,112)[0];if(!p)continue;const b=bounds(p),area=ringArea(p)/(b.w*b.h);if(b.w<.15||b.h<.15||area<.27||area>.82)continue;
  // Drop sub-pixel duplicates without smoothing away meaningful bays.
  const q=simplify(p,.0018);if(q.length>=24)return q.map(([x,y])=>[(x-b.x)/b.w,(y-b.y)/b.h]);
 }
 // A bounded fallback using a different deterministic seed is not needed under
 // normal generation; retain a connected, non-radial asymmetric coastline.
 return [[-.48,-.12],[-.43,-.31],[-.24,-.44],[-.1,-.36],[.13,-.48],[.31,-.32],[.43,-.12],[.35,.02],[.49,.18],[.28,.31],[.12,.28],[.06,.49],[-.17,.4],[-.23,.18],[-.44,.21]];
}
export function generateRings({seed=Date.now(),roughness=.5,count=1}={}){
 const r=random(seed),rough=Math.max(0,Math.min(1,roughness)),n=Math.max(1,Math.min(8,Math.round(count))),rings=[];
 if(n===1)rings.push(naturalRing(r,rough));else{
  // Pack unequal islands in an irregular two-dimensional chain. Non-overlapping
  // bounding boxes leave water channels; no circular/equally spaced arrangement.
  const boxes=[];for(let i=0;i<n;i++){const size=i===0?.36:.11+r()*.17,ratio=.6+r()*.75,w=size,h=size*ratio;let b;
   for(let k=0;k<350;k++){const x=.10+r()*.80,y=.10+r()*.80;const candidate={x,y,w,h};if(boxes.every(q=>Math.abs(x-q.x)>(w+q.w)/2+.022||Math.abs(y-q.y)>(h+q.h)/2+.022)){b=candidate;break;}}
   if(!b){const right=Math.max(...boxes.map(q=>q.x+q.w/2));b={x:right+w/2+.04,y:.15+r()*.7,w,h};}boxes.push(b);
   rings.push(naturalRing(r,rough).map(([x,y])=>[b.x+x*b.w,b.y+y*b.h]));
  }
 }
 const box=bounds(rings.flat());return rings.map(ring=>ring.map(([x,y])=>[round((x-box.x)/box.w),round((y-box.y)/box.h)]));
}
export function bounds(points){let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const [x,y] of points){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}return {x:(minX+maxX)/2,y:(minY+maxY)/2,w:Math.max(1e-9,maxX-minX),h:Math.max(1e-9,maxY-minY)}}
export function simplify(points,tolerance=1){if(points.length<3)return points.map(p=>[...p]);const out=[points[0]];for(let i=1;i<points.length-1;i++){const p=points[i],q=out.at(-1);if(Math.hypot(p[0]-q[0],p[1]-q[1])>=tolerance)out.push(p)}out.push(points.at(-1));return out.slice(0,MAX_POINTS).map(p=>p.map(round));}
export function closedGeometry(points){if(points.length<3)throw Error('Add at least three boundary points.');const b=bounds(points);if(b.w<1||b.h<1)throw Error('Draw a larger boundary.');const area=points.reduce((s,p,i)=>{const q=points[(i+1)%points.length];return s+p[0]*q[1]-p[1]*q[0]},0);if(Math.abs(area)<1)throw Error('Draw a boundary enclosing an area.');return {...b,rings:[points.map(([x,y])=>[round((x-b.x)/b.w),round((y-b.y)/b.h)])]};}
export function smoothPoints(points,closed=false){if(points.length<3)return points;const out=closed?[]:[points[0]];for(let i=0;i<points.length-(closed?0:1);i++){const a=points[i],b=points[(i+1)%points.length];out.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]])}if(!closed)out.push(points.at(-1));return out;}
export function pathFor(points,closed=false,smooth=false){const p=smooth?smoothPoints(points,closed):points;return p.length?'M'+p.map(q=>q.map(round).join(' ')).join('L')+(closed?'Z':''):'';}
export function routeLength(points){return points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0)}
export function rotatePoints(points,degrees){const b=bounds(points),r=degrees*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return points.map(([x,y])=>[round(b.x+(x-b.x)*c-(y-b.y)*s),round(b.y+(x-b.x)*s+(y-b.y)*c)])}
export function snapRoadPoint(point,roads,tolerance){let best=point,d=tolerance;for(const road of roads){const points=roadSamples(road);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(dx*dx+dy*dy||1))),p=[a[0]+t*dx,a[1]+t*dy],dist=Math.hypot(point[0]-p[0],point[1]-p[1]);if(dist<d){best=p;d=dist}}}return best.map(round)}
export function expandedObject(o){return o.kind==='road'||o.kind==='building'||(o.kind==='shape'&&Array.isArray(o.rings))}
export function markExpanded(map){if(map.canvas.calibration||map.objects.some(expandedObject))map.schema=2;return map}
export function validateExpanded(map){
 const num=(n,min=-1e7,max=1e7)=>Number.isFinite(n)&&n>=min&&n<=max;
 const pts=(p,min)=>Array.isArray(p)&&p.length>=min&&p.length<=MAX_POINTS&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>num(v)));
 let total=0;for(const o of map.objects){if(o.kind==='shape'&&o.rings!==undefined&&!Array.isArray(o.rings))throw Error('Invalid closed boundary');if(!expandedObject(o))continue;if(map.schema!==2)throw Error('Expanded map objects require schema 2');
  if(o.kind==='road'){if(o.cornerSmoothing!==undefined&&!num(o.cornerSmoothing,0,100))throw Error('Invalid corner smoothing');if(o.networkId!==undefined&&(typeof o.networkId!=='string'||!o.networkId.length||o.networkId.length>150))throw Error('Invalid road link ID');if(!pts(o.points,2)||!Object.hasOwn(ROAD_STYLES,o.style)||!num(o.width,.1,10000))throw Error('Invalid road geometry');total+=o.points.length;if(o.curves!==undefined){if(!Array.isArray(o.curves)||o.curves.length!==o.points.length-1||!o.curves.every(c=>c===null||(c&&['out','in'].every(k=>Array.isArray(c[k])&&c[k].length===2&&c[k].every(v=>num(v))))))throw Error('Invalid road curve controls');total+=o.curves.filter(Boolean).length*2;}}
  else {if(!num(o.x)||!num(o.y)||!num(o.w,.001,1e6)||!num(o.h,.001,1e6)||!num(o.rotation||0))throw Error('Invalid expanded shape dimensions');
   if(o.kind==='building'&&!Object.hasOwn(BUILDINGS,o.asset)&&o.asset!=='custom')throw Error('Unknown building template');
   if(o.rings!==undefined){if(!Array.isArray(o.rings)||!o.rings.length||o.rings.length>8||!o.rings.every(r=>pts(r,3)))throw Error('Invalid closed boundary');total+=o.rings.reduce((s,r)=>s+r.length,0);}else if(o.kind==='building'&&o.asset==='custom')throw Error('Missing custom boundary');
  }
  if(o.lotCurves!==undefined){if(o.kind!=='building'||o.asset!=='parking-blank'||o.rings?.length!==1||!Array.isArray(o.lotCurves)||o.lotCurves.length!==o.rings[0].length||!o.lotCurves.every(c=>c===null||(c&&['out','in'].every(k=>Array.isArray(c[k])&&c[k].length===2&&c[k].every(v=>num(v))))))throw Error('Invalid lot curve controls');total+=o.lotCurves.filter(Boolean).length*2;}
  if(o.kind==='building'&&o.asset==='parking')for(const key of ['bayWidth','bayDepth'])if(o[key]!==undefined&&!num(o[key],.1,12000))throw Error('Invalid parking bay size');
  for(const key of ['name','notes'])if(o[key]!==undefined&&(typeof o[key]!=='string'||o[key].length>(key==='name'?150:2000)))throw Error('Invalid object text');
 }
 if(total>200000)throw Error('Map geometry exceeds 200,000 saved points');
 const c=map.canvas.calibration;if(c&&(map.schema!==2||!num(c.unitsPerPixel,1e-12,1e12)||!['ft','m','mi','km'].includes(c.unit)))throw Error('Invalid map calibration');
}

// 4.8: segment-local cubic controls are relative to their respective anchors.
// Legacy smooth routes retain their original appearance until explicitly edited.
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1]], mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export function roadControls(road,i){const a=road.points[i],b=road.points[i+1],c=road.curves?.[i];return c?[a,add(a,c.out),add(b,c.in),b]:[a,mix(a,b,1/3),mix(a,b,2/3),b]}
export function roadSegmentPoint(road,i,t=.5){const [a,b,c,d]=roadControls(road,i),ab=mix(a,b,t),bc=mix(b,c,t),cd=mix(c,d,t);return mix(mix(ab,bc,t),mix(bc,cd,t),t)}
export function roadCurvePath(road){if(!road.curves)return pathFor(road.points,false,road.smooth);let d='M'+road.points[0].map(round).join(' ');for(let i=0;i<road.points.length-1;i++){const [,b,c,end]=roadControls(road,i);d+=road.curves[i]?'C'+[b,c,end].map(p=>p.map(round).join(' ')).join(' '):'L'+end.map(round).join(' ')}return d}
export function roadSamples(road){if(!road.curves)return road.smooth?smoothPoints(road.points):road.points;const out=[road.points[0]];for(let i=0;i<road.points.length-1;i++){if(road.curves[i])for(let k=1;k<=16;k++)out.push(roadSegmentPoint(road,i,k/16));else out.push(road.points[i+1]);}return out}
function initCurves(road){if(!road.curves){road.curves=Array(road.points.length-1).fill(null);road.smooth=false}}
export function setRoadCurve(road,i,curved){if(!Number.isInteger(i)||i<0||i>=road.points.length-1)throw Error('Select a road segment.');initCurves(road);if(!curved){road.curves[i]=null;return}if(road.curves[i])return;const [dx,dy]=sub(road.points[i+1],road.points[i]);road.curves[i]={out:[dx/3-dy*.20,dy/3+dx*.20],in:[-dx/3-dy*.20,-dy/3+dx*.20]}}
export function insertRoadAnchor(road,i){if(!Number.isInteger(i)||i<0||i>=road.points.length-1||road.points.length>=MAX_POINTS)throw Error('Cannot insert anchor here.');initCurves(road);const [a,b,c,d]=roadControls(road,i),ab=mix(a,b,.5),bc=mix(b,c,.5),cd=mix(c,d,.5),abc=mix(ab,bc,.5),bcd=mix(bc,cd,.5),mid=mix(abc,bcd,.5);const curved=road.curves[i];road.points.splice(i+1,0,mid);road.curves.splice(i,1,curved?{out:sub(ab,a),in:sub(abc,mid)}:null,curved?{out:sub(bcd,mid),in:sub(cd,d)}:null);return i+1}
export function removeRoadAnchor(road,i){if(!Number.isInteger(i)||i<0||i>=road.points.length||road.points.length<=2)throw Error('Roads need at least two anchors.');initCurves(road);if(i===0)road.curves.shift();else if(i===road.points.length-1)road.curves.pop();else road.curves.splice(i-1,2,null);road.points.splice(i,1)}
export function rotateRoad(road,degrees){road.points=rotatePoints(road.points,degrees);const r=degrees*Math.PI/180,c=Math.cos(r),s=Math.sin(r);if(road.curves)for(const v of road.curves)if(v)for(const key of ['out','in']){const [x,y]=v[key];v[key]=[x*c-y*s,x*s+y*c]}}
