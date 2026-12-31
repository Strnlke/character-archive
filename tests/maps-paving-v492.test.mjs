import test from 'node:test';
import assert from 'node:assert/strict';
import {pavementLayout,pavementNetwork,pavementJunctions,isPavement,strokeBoundary} from '../world-maps-paving-v492.mjs';
import {roadIndex,roundaboutRoad} from '../world-maps-network-v49.mjs';
import {ROAD_STYLES,roadCurvePath} from '../world-maps-geometry-v43.mjs';
const road=(id,points,width=20,style='main',color=ROAD_STYLES[style].color)=>({id,kind:'road',points,width,style,color,markings:style==='main'});
const ring=(id,x,y,w=80,h=w,rotation=0)=>({id,kind:'building',asset:'roundabout-grass',x,y,w,h,rotation});
const lot=(id,x,y,w,h,asset='parking-blank',rotation=0)=>({id,kind:'building',asset,x,y,w,h,rotation});
const finite=layout=>assert.ok(layout.surfaces.every(s=>s.rings.flat().every(p=>p.every(Number.isFinite)))&&layout.patches.every(f=>!/(NaN|Infinity)/.test(f.d)));
test('T junction default asphalt shares one surface and uses two local fillets; source immutable',()=>{
 const a=road('a',[[100,0],[100,200]],28),b=road('b',[[0,100],[100,100]],18,'residential'),objects=[a,b],before=structuredClone(objects),l=pavementLayout(objects);
 assert.equal(l.groups.length,1);assert.equal(l.patches.length,2);assert.ok(l.surfaces.every(s=>s.color==='#929ba0'));assert.ok(l.patches.every(p=>p.d.includes('C')));finite(l);assert.deepEqual(objects,before);
});
test('four-way intersection has four fillets rather than overlapping cap patches',()=>{
 const l=pavementLayout([road('a',[[100,0],[100,200]],28),road('b',[[0,100],[200,100]],18,'residential')]);assert.equal(l.patches.length,4);finite(l);
});
test('isolated parallel roads and unrelated buildings are not merged',()=>{
 const a=road('a',[[0,10],[100,10]],12),b=road('b',[[0,45],[100,45]],22),house=lot('house',20,10,30,20,'house');
 const l=pavementLayout([a,b,house]);assert.equal(l.groups.length,2);assert.equal(l.patches.length,0);assert.equal(isPavement(house),false);assert.equal(l.surfaces[0].color,a.color);
});
test('custom road and dirt colors remain unchanged when touching default asphalt',()=>{
 const l=pavementLayout([road('a',[[100,0],[100,200]],28,'main','#584b42'),road('b',[[0,100],[100,100]],12,'dirt')]);assert.equal(l.groups.length,1);assert.deepEqual(l.surfaces.map(s=>s.color),['#584b42',ROAD_STYLES.dirt.color]);
});
test('side roundabout placement on old endpoint detects actual footprints in both object orders',()=>{
 const a=road('a',[[171,92],[180,128],[205,197]],27),b=ring('b',119,94,78),objects=[a,b],before=structuredClone(objects);
 for(const order of [objects,[b,a]]){const l=pavementLayout(order);assert.equal(l.contacts.length,1);assert.equal(l.contacts[0].roundabout.id,'b');assert.equal(l.paved[0].points.length,a.points.length+1);assert.ok(l.paved[0].curves[0]);assert.ok(l.paved[0].pavingMarking);assert.ok(l.patches.length>=1);finite(l);const visible=[...l.roads,roundaboutRoad(b)],index=roadIndex(visible);for(const o of visible)assert.equal(pavementJunctions(o,index,l.contacts).length,1);}
 assert.deepEqual(objects,before);const moved=pavementNetwork([a,{...b,x:20}]);assert.equal(moved.contacts.length,0);assert.deepEqual(moved.roads[0].points,a.points);
});
test('roundabout receives multiple approaches and supports rotated noncircular roundabouts',()=>{
 const b=ring('b',100,100,80,60,25),a=road('a',[[100,0],[100,90]],18),c=road('c',[[220,100],[125,100]],18),d=road('d',[[100,200],[100,125]],18),l=pavementLayout([a,b,c,d]);
 assert.equal(new Set(l.contacts.map(c=>c.road.id)).size,3);assert.equal(l.groups.length,1);finite(l);assert.ok(l.patches.length>=3);
});
test('midroad footprint contact adds a usable connector; detached circles do not',()=>{
 const a=road('a',[[163,12],[163,199]],18),b=ring('b',112,104,86);const l=pavementLayout([a,b]);assert.equal(l.contacts.length,1);assert.ok(l.surfaces.some(s=>s.kind==='connector'));assert.ok(l.patches.length>=2);assert.equal(pavementLayout([a,{...b,x:60}]).contacts.length,0);finite(l);
});
test('road-to-lot and adjacent lots share one pavement without rewriting their individual assets',()=>{
 const a=road('a',[[16,105],[80,105]],20),b=lot('b',126,105,72,82),c=lot('c',198,105,72,82,'parking'),objects=[a,b,c],before=structuredClone(objects),l=pavementLayout(objects);
 assert.equal(l.groups.length,1);assert.equal(l.surfaces.length,3);assert.ok(l.patches.length>=2);assert.equal(l.paved[0].points.length,3);assert.ok(l.surfaces.every(s=>s.color==='#929ba0'));assert.deepEqual(objects,before);finite(l);
});
test('rotated editable lot keeps its exact cubic contour and independent parking markings source',()=>{
 const a={...lot('a',120,100,85,68,'parking-blank',-27),rings:[[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]],lotCurves:[null,{out:[.3,0],in:[.3,0]},null,null]},b=lot('b',181,64,56,58,'parking',-27),before=structuredClone([a,b]),l=pavementLayout([a,b]);
 assert.equal(l.groups.length,1);assert.ok(l.surfaces[0].d.includes('C'));assert.equal(l.surfaces[1].object.asset,'parking');assert.deepEqual([a,b],before);finite(l);
});
test('rail remains an independent exact geometry, with no connector or fill from roundabout overlap',()=>{
 const a=road('a',[[20,30],[112,150],[220,45]],12,'rail'),b=ring('b',112,150,70),l=pavementLayout([a,b]);assert.equal(l.contacts.length,0);assert.equal(l.surfaces.length,1);assert.deepEqual(l.roads[0],a);assert.equal(roadCurvePath(l.roads[0]),roadCurvePath(a));assert.equal(l.patches.length,0);
});
test('closed loop stroke has two boundaries and tight bends produce finite contours',()=>{
 const rings=strokeBoundary([[0,0],[100,0],[100,100],[0,100],[0,0]],10);assert.equal(rings.length,2);assert.ok(rings.flat().every(p=>p.every(Number.isFinite)));finite(pavementLayout([road('r',[[0,0],[10,0],[0,1],[40,0]],16),ring('b',70,0,40)]));
});
