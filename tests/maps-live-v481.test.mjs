import test from 'node:test';
import assert from 'node:assert/strict';
import {bendRoadSegment,transformCorner,scaleFromCorner,applyLiveProperty,textAttributes,mapShortcut} from '../world-maps-live-v481.mjs';
import {roadSegmentPoint} from '../world-maps-geometry-v43.mjs';
import {newMap,validate,duplicateMap} from '../world-maps-core.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('straight road midpoint follows the mouse exactly with fixed endpoints',()=>{const r={points:[[0,0],[100,0]],smooth:false};bendRoadSegment(r,0,50,42);const m=roadSegmentPoint(r,0);close(m[0],50);close(m[1],42);assert.deepEqual(r.points,[[0,0],[100,0]])});
test('curved midpoint can be adjusted repeatedly (noncumulative baseline)',()=>{const r={points:[[0,0],[100,100],[300,100]],smooth:false};bendRoadSegment(r,0,60,20);bendRoadSegment(r,0,75,10);const m=roadSegmentPoint(r,0);close(m[0],75);close(m[1],10);assert.equal(r.curves[1],null)});
for(const o of [{kind:'stamp',asset:'house',x:100,y:200,scale:1.5,rotation:31},{kind:'building',asset:'house',x:100,y:200,w:65,h:50,rotation:31}]){
 test(`corner transformation preserves opposite corner and aspect ratio: ${o.kind}`,()=>{const fixed=transformCorner(o,-1,-1),p=transformCorner(o,1,1),target={x:fixed.x+(p.x-fixed.x)*2,y:fixed.y+(p.y-fixed.y)*2},next=scaleFromCorner(o,1,1,target),anchor=transformCorner(next,-1,-1);close(anchor.x,fixed.x);close(anchor.y,fixed.y);if(o.kind==='stamp')close(next.scale,o.scale*2);else{close(next.w,o.w*2);close(next.h,o.h*2)}});
}
test('live property fields preserve all other data and convert percentages',()=>{const o={kind:'stamp',scale:1,rotation:0,source:{mapId:'a',objectId:'b'}};assert.deepEqual(applyLiveProperty(o,'opacity',45),{...o,opacity:.45});assert.deepEqual(applyLiveProperty(o,'scale',200),{...o,scale:2});assert.equal(o.scale,1)});
test('text typography properties are rendered and duplicate without mutating the source',()=>{const m=newMap();m.objects=[{id:'t',kind:'text',text:'Road',x:10,y:10,fontFamily:'serif',align:'center',bold:false,italic:true,opacity:.3}];assert.equal(validate(m),true);const copy=duplicateMap(m);assert.equal(copy.objects[0].opacity,.3);assert.equal(textAttributes(copy.objects[0])['text-anchor'],'middle');assert.equal(textAttributes(copy.objects[0])['font-weight'],400);assert.throws(()=>validate({...m,objects:[{...m.objects[0],opacity:2}]}))});
test('keyboard supports all mapped letters, modifier shortcuts, and avoids repeats',()=>{assert.equal(mapShortcut({key:'B'}),'road');assert.equal(mapShortcut({key:'z',ctrlKey:true,shiftKey:true}),'redo');assert.equal(mapShortcut({key:'S',metaKey:true}),'save');assert.equal(mapShortcut({key:'B',repeat:true}),null);assert.equal(mapShortcut({key:'b',altKey:true}),null)});
