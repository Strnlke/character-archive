import test from 'node:test';
import assert from 'node:assert/strict';
import {translateAsset,selectionBounds,nearbyOffset,duplicateAssets} from '../world-maps-selection-v486.mjs';
const space=(x,y,w=9,h=18,rotation=0)=>({id:'a',kind:'building',asset:'parking-space',x,y,w,h,rotation,source:{id:'source'},locked:true});
test('nearby placement chooses the local width axis even at 90 degrees and tiny scale',()=>{
 const a=space(50,50,2.25,4.5,90),[x,y]=nearbyOffset([a],{width:100,height:100});assert.ok(Math.abs(x)<1e-9);assert.ok(Math.abs(y-2.33)<1e-9);
});
test('parking space close to canvas edge duplicates back toward map instead of far off canvas',()=>{
 const a=space(95,50,9,18),[x,y]=nearbyOffset([a],{width:100,height:100});assert.ok(x<0);assert.ok(Math.abs(y)<1e-9);assert.ok(Math.abs(x)<10);
});
test('duplicate group preserves ordering, relative position, lot geometry, lock and properties and new provenance',()=>{
 const a=space(50,50),b={id:'b',kind:'road',points:[[70,70],[80,90]],curves:[{out:[2,3],in:[-4,-5]}],width:10,color:'#123456'};
 let n=0;const next=duplicateAssets([a,b],{width:200,height:200},()=>String(++n));assert.deepEqual(next.map(o=>o.id),['1','2']);assert.equal(next[0].locked,true);assert.equal(next[0].source,null);assert.deepEqual(next[1].curves,b.curves);
 assert.equal(next[1].points[0][0]-next[0].x,20);assert.equal(next[1].points[0][1]-next[0].y,20);assert.equal(a.x,50);assert.equal(b.points[0][0],70);
});
test('translation preserves curved blank lot local points and independent properties',()=>{
 const o={id:'lot',kind:'building',asset:'parking-blank',x:50,y:50,w:30,h:20,rotation:30,rings:[[[-.5,-.5],[.5,-.5],[.5,.5]]],lotCurves:[{out:[.1,.2],in:[-.1,.1]}]};const moved=translateAsset(o,10,20);assert.deepEqual(moved,{...o,x:60,y:70});assert.notEqual(moved.rings,o.rings);
});
test('oversize selection uses one common displacement instead of scaling or splitting',()=>{
 const objects=[space(5,10),space(95,90)],canvas={width:100,height:100},[dx,dy]=nearbyOffset(objects,canvas);assert.ok(Number.isFinite(dx)&&Number.isFinite(dy));assert.ok(Math.abs(dx)<101&&Math.abs(dy)<101);assert.ok(selectionBounds(objects).w>90);
});
