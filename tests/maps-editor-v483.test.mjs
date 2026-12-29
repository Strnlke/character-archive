import test from 'node:test';
import assert from 'node:assert/strict';
import {objectLocked,pencilAttributes,pencilPoints,lotRing,lotMidpoint,lotPath,updateLot,lotRoute} from '../world-maps-editor-v483.mjs';
import {newMap,validate,duplicateMap,stripImageBytes} from '../world-maps-core.mjs';
import {parkingGeometry,PARKING_BAY_WIDTH,PARKING_BAY_DEPTH} from '../world-maps-refinement-v482.mjs';
import {copyAnnotation} from '../world-maps-interactions-v423.mjs';
import {copyRegion} from '../world-maps-region-v48.mjs';
const lot=()=>({id:'lot',kind:'building',asset:'parking-blank',x:200,y:200,w:100,h:80});
const asMap=o=>({...newMap(),schema:2,objects:[o]});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('all six object types support persisted explicit locks, legacy terrain defaults locked',()=>{
 for(const o of [{kind:'shape',id:'terrain',template:'rectangle'},{kind:'stamp',id:'stamp',asset:'tree'},{kind:'text',id:'text',text:'x'},{kind:'stroke',id:'stroke',points:[[1,2],[5,6]]},{kind:'road',id:'road',points:[[1,2],[5,6]],style:'main',width:20},lot()]){
  assert.equal(objectLocked(o),o.kind==='shape');const m=asMap({...o,locked:true});assert.equal(validate(m),true);assert.equal(objectLocked(JSON.parse(JSON.stringify(m)).objects[0]),true);assert.equal(objectLocked(stripImageBytes(m).objects[0]),true);assert.equal(objectLocked(duplicateMap(m).objects[0]),true);assert.equal(objectLocked({...o,locked:false}),false);
  assert.throws(()=>validate(asMap({...o,locked:'true'})),/lock/);
 }
});
test('legacy pencil solid remains unchanged and every pattern uses exact adjustable dash spacing',()=>{
 const old={points:[[1,2],[2,9],[3,4]]};assert.equal(pencilAttributes(old)['stroke-dasharray'],null);assert.deepEqual(pencilPoints(old),old.points);
 for(const [lineStyle,a] of Object.entries({dashed:'15 6',dotted:'0.1 6',dashdot:'15 6 0.1 6'}))assert.equal(pencilAttributes({...old,lineStyle,dashLength:15,dashGap:6})['stroke-dasharray'],a);
 assert.equal(pencilAttributes({lineCap:'square'})['stroke-linecap'],'square');
});
test('smoothing leaves raw geometry and endpoints intact and adjusts visible jitter',()=>{const o={points:[[0,0],[10,10],[20,-10],[30,10],[40,0]],smoothing:100};const p=pencilPoints(o);assert.deepEqual(p[0],o.points[0]);assert.deepEqual(p.at(-1),o.points.at(-1));assert.ok(Math.abs(p[2][1])<Math.abs(o.points[2][1]));assert.equal(o.points[2][1],-10);assert.deepEqual(pencilPoints({...o,smoothing:0}),o.points)});
test('pencil settings validate and survive copy and serialization; malformed settings rejected',()=>{const o={id:'p',kind:'stroke',points:[[0,0],[10,10]],lineStyle:'dashdot',dashLength:12,dashGap:5,smoothing:70,lineCap:'square',opacity:.5,locked:true};const m=asMap(o);assert.ok(validate(m));assert.deepEqual(JSON.parse(JSON.stringify(m)).objects[0],o);const c=copyAnnotation(o,'p2');assert.equal(c.lineStyle,o.lineStyle);assert.equal(c.smoothing,70);assert.equal(c.locked,true);for(const bad of [{lineStyle:'bad'},{dashGap:0},{dashLength:Infinity},{smoothing:101},{lineCap:'bad'}])assert.throws(()=>validate(asMap({...o,...bad})));});
test('pre-existing rectangular Lot gains edit anchors without mutating data just by selection',()=>{const o=lot();assert.equal(lotRing(o).length,4);assert.equal(o.rings,undefined);assert.equal(lotPath(o),'M-0.5 -0.5L0.5 -0.5L0.5 0.5L-0.5 0.5L-0.5 -0.5Z');assert.equal(o.rings,undefined)});
test('morphing a Lot edge moves cubic midpoint exactly with original anchors fixed',()=>{const o=lot(),b=updateLot(o,'bend',0,0,-.9);assert.deepEqual(lotRing(b),lotRing(o));close(lotMidpoint(b,0)[0],0);close(lotMidpoint(b,0)[1],-.9);assert.match(lotPath(b),/C/);assert.match(lotPath(b),/Z$/);assert.equal(b.asset,'parking-blank');assert.ok(validate(asMap(b)));assert.deepEqual(duplicateMap(asMap(b)).objects[0].lotCurves,b.lotCurves)});
test('closing Lot edge supports insert and removal without opening the outline',()=>{let o=updateLot(lot(),'bend',3,-.8,0);o=updateLot(o,'insert',3);assert.equal(lotRing(o).length,5);assert.equal(o.lotCurves.length,5);close(lotRing(o)[4][0],-.8);o=updateLot(o,'remove',0);assert.equal(lotRing(o).length,4);assert.equal(o.lotCurves.length,4);const route=lotRoute(o);assert.deepEqual(route.points[0],route.points.at(-1));assert.ok(validate(asMap(o)));o=updateLot(o,'remove',1);assert.throws(()=>updateLot(o,'remove',1),/three/);});
test('moving and straightening a Lot anchor retains other edges and supports round-trip validation',()=>{let o=updateLot(lot(),'bend',0,0,-.9);o=updateLot(o,'anchor',0,-.7,-.8);assert.deepEqual(lotRing(o)[0],[-.7,-.8]);assert.deepEqual(lotRoute(o).points.at(-1),[-.7,-.8]);o=updateLot(o,'straight',0);assert.equal(o.lotCurves[0],null);assert.ok(validate(asMap(o)));assert.throws(()=>validate(asMap({...o,lotCurves:[]})),/lot curve controls/);});
test('visible region retains a bent Lot even when original bounds are outside the crop',()=>{let o={...lot(),x:50,y:50,w:50,h:50};o=updateLot(o,'bend',1,4,0);const m=asMap(o),c=copyRegion(m,{x:200,y:0,w:100,h:100},'detail');assert.equal(c.objects.length,1);assert.deepEqual(c.objects[0].lotCurves,o.lotCurves);});
test('marked parking bays have 1:2 proportions, consistent line dimensions and open aisle',()=>{assert.equal(PARKING_BAY_DEPTH,PARKING_BAY_WIDTH*2);const w=90,h=54,lines=parkingGeometry(w,h);assert.equal(lines.filter(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1])===PARKING_BAY_DEPTH).length,22);assert.equal(lines[0][0][1],-27);assert.equal(lines[0][1][1],-9);assert.ok(lines.some(([a,b])=>a[1]===-27&&b[1]===-27));assert.ok(!lines.some(([a,b])=>a[1]===-9&&b[1]===-9));});
