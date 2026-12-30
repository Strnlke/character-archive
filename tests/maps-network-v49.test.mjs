import test from 'node:test';
import assert from 'node:assert/strict';
import {networkRoads,roadIndex,nearestRoadPoint,visibleRoad,roadJunctions,connectedRoadIds,linkedIds,roundaboutRoad,groupFrame,groupScale,scaleGroupCorner,framePoint,rekeyNetworkCopies} from '../world-maps-network-v49.mjs';
import {newMap,validate,duplicateMap,combine} from '../world-maps-core.mjs';
import {markExpanded} from '../world-maps-geometry-v43.mjs';
import {duplicateAssets} from '../world-maps-selection-v486.mjs';
const road=(id,points,style='main',width=20)=>({id,kind:'road',style,points,width,color:'#91999e'});
const space=(id,x,y,rotation=45)=>({id,kind:'building',asset:'parking-space',x,y,w:9,h:18,rotation});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
test('cross-type legacy road touches main road and extends to center without mutating saved source',()=>{
 const a=road('a',[[100,0],[100,200]],'main',24),b=road('b',[[150,100],[111,100]],'residential',9),index=roadIndex([a,b]),v=visibleRoad(b,index);
 assert.deepEqual(v.points.at(-1),[100,100]);assert.deepEqual(b.points.at(-1),[111,100]);assert.deepEqual(roadJunctions(a,roadIndex([a,v]))[0].point,[100,100]);
});
test('exact cross-type T, X and collinear terminal connections are detected',()=>{
 const a=road('a',[[0,100],[200,100]]),b=road('b',[[50,50],[50,150]],'path',5),c=road('c',[[100,0],[100,100]],'dirt'),d=road('d',[[200,100],[250,100]],'residential');
 const idx=roadIndex([a,b,c,d]),j=roadJunctions(a,idx);assert.equal(j.length,3);assert.deepEqual([...connectedRoadIds(['a'],[a,b,c,d],idx)].sort(),['a','b','c','d']);
});
test('existing parallel roads are not visually pulled sideways',()=>{
 const a=road('a',[[0,100],[200,100]]),b=road('b',[[30,110],[100,110]],'path',5);assert.deepEqual(visibleRoad(b,roadIndex([a,b])).points,b.points);
});
test('curved routes snap to sampled centerline and retain legacy control data',()=>{
 const a={...road('a',[[0,100],[200,100]]),curves:[{out:[50,100],in:[-50,100]}]},hit=nearestRoadPoint([100,176],roadIndex([a]),null,8,8);near(hit.point[0],100);near(hit.point[1],175);
});
test('roundabout variants validate, expose circular road centerline and support connections',()=>{
 const r={id:'r',kind:'building',asset:'roundabout-plants',x:100,y:100,w:100,h:100,fill:'#929ba0'},proxy=roundaboutRoad(r);near(proxy.points[0][0],138);near(proxy.points[0][1],100);near(proxy.points.at(-1)[0],138);
 const a=road('a',[[200,100],[146,100]],'residential',12),roads=networkRoads([r,a]),v=visibleRoad(a,roadIndex(roads));near(v.points.at(-1)[0],138);assert.ok(roadJunctions(proxy,roadIndex([proxy,v])).length>=1);
 const map=newMap();map.objects=[r,{...r,id:'s',asset:'roundabout-grass'},{...r,id:'t',asset:'roundabout-concrete'},{...r,id:'stop',asset:'traffic-stop',junctionControl:true}];markExpanded(map);assert.equal(validate(map),true);
});
test('rotated parking group uses common local axes and preserves relative position through uniform scaling',()=>{
 const a=space('a',100,100),b=space('b',100+10/Math.sqrt(2),100+10/Math.sqrt(2)),f=groupFrame([a,b]);near(f.w,19);near(f.h,18);assert.equal(f.independent,true);
 const scaled=groupScale([a,b],f,2,2);near(scaled[0].w,18);near(scaled[1].h,36);near(scaled[1].x-scaled[0].x,20/Math.sqrt(2));assert.equal(scaled[1].rotation,45);
 const anchor=framePoint(f,f.left,f.top),target=framePoint(f,f.left+f.w*2,f.top+f.h*2),corner=scaleGroupCorner([a,b],f,1,1,{x:target[0],y:target[1]},true),g=groupFrame(corner);near(g.w,38);near(g.h,36);const fixed=framePoint(g,g.left,g.top);near(fixed[0],anchor[0]);near(fixed[1],anchor[1]);
});
test('independent local width/depth for aligned rectangles, mixed groups stay uniform',()=>{
 const group=[space('a',100,100,0),space('b',120,100,0)],f=groupFrame(group),scaled=groupScale(group,f,2,.5);near(scaled[0].w,18);near(scaled[0].h,9);near(scaled[1].x-scaled[0].x,40);
 const mixed=[...group,road('r',[[0,0],[20,20]])],m=groupFrame(mixed);assert.equal(m.independent,false);const n=groupScale(mixed,m,2,.5);near(n[0].h,36);near(n[2].width,40);
});
test('uniform group transform scales road width and relative curve vectors, not local lot geometry',()=>{
 const a={...road('a',[[100,100],[150,100]]),curves:[{out:[10,20],in:[-10,20]}]},b={...space('b',150,150),asset:'parking-blank',rings:[[[-.5,-.5],[.5,-.5],[.5,.5]]]};
 const out=groupScale([a,b],groupFrame([a,b]),2,2);assert.deepEqual(out[0].curves,[{out:[20,40],in:[-20,40]}]);assert.deepEqual(out[1].rings,b.rings);near(out[0].width,40);
});
test('persistent road links maintain individual styles and copies do not share original link identity',()=>{
 const a={...road('a',[[10,10],[20,20]]),networkId:'link'},b={...road('b',[[20,20],[30,30]],'rail'),networkId:'link'};assert.deepEqual(linkedIds([a,b],['a']),['a','b']);
 let n=0;const copies=duplicateAssets([a,b],{width:100,height:100},()=>String(++n));assert.notEqual(copies[0].networkId,'link');assert.equal(copies[0].networkId,copies[1].networkId);assert.equal(copies[1].style,'rail');
 const m=newMap();m.objects=[a,b];markExpanded(m);validate(m);const copied=duplicateMap(m);assert.equal(copied.objects[0].networkId,copied.objects[1].networkId);assert.notEqual(copied.objects[0].networkId,'link');
 const combined=combine(m,copied).map;assert.notEqual(combined.objects[2].networkId,'link');assert.equal(combined.objects[2].networkId,combined.objects[3].networkId);
});
