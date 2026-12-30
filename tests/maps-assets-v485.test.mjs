import test from 'node:test';
import assert from 'node:assert/strict';
import {parkingDefaults,proportionalDimensions,resizeDimensions,lockedAssetEntries,filterLockedEntries,assetBounds,focusAssetView} from '../world-maps-assets-v485.mjs';
import {parkingGeometry,PARKING_BAY_WIDTH,PARKING_BAY_DEPTH} from '../world-maps-refinement-v482.mjs';
import {transformCorner,scaleFromCorner} from '../world-maps-live-v481.mjs';
import {copyAnnotation} from '../world-maps-interactions-v423.mjs';
const space={id:'p',kind:'building',asset:'parking-space',w:9,h:18,x:30,y:40,rotation:37};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('standard standalone spaces use precisely the same map-unit dimensions as marked bays',()=>{
 assert.deepEqual(parkingDefaults('parking-space'),[PARKING_BAY_WIDTH,PARKING_BAY_DEPTH]);
 const [w,h]=parkingDefaults('parking'),lines=parkingGeometry(w,h);
 close(Math.abs(lines[1][0][0]-lines[0][0][0]),space.w);close(Math.abs(lines[0][0][1]-lines[0][1][1]),space.h);
});
test('live scale and width or depth changes preserve original aspect ratio without compounding',()=>{
 for(const [key,value,w,h] of [['sizeScale',50,4.5,9],['sizeScale',10,.9,1.8],['w',3,3,6],['h',8,4,8]]){
  const d=resizeDimensions(space,key,value,9);close(d.w,w);close(d.h,h);
 }
 assert.deepEqual(resizeDimensions(space,'w',4,9,false),{w:4});
 const small=proportionalDimensions(9,18,.00001);close(small.w,.01);close(small.h,.02);
 const big=proportionalDimensions(9,18,100000);close(big.w,6000);close(big.h,12000);
});
test('rotated corner drag maintains opposite corner and ratio; explicit free resize changes ratio',()=>{
 const opposite=transformCorner(space,-1,-1),originalCorner=transformCorner(space,1,1);
 const target={x:(opposite.x+originalCorner.x)/2,y:(opposite.y+originalCorner.y)/2};
 const n=scaleFromCorner(space,1,1,target);close(n.w,4.5);close(n.h,9);
 const p=transformCorner(n,-1,-1);close(p.x,opposite.x);close(p.y,opposite.y);
 const free=scaleFromCorner({...space,rotation:0},1,1,{x:space.x-4.5+20,y:space.y-9+5},false);close(free.w,20);close(free.h,5);
 const c=copyAnnotation(n,'new');assert.equal(c.w,n.w);assert.equal(c.h,n.h);assert.equal(c.rotation,n.rotation);
});
test('locked asset names, type filter, text search and stable numbering include legacy terrain',()=>{
 const rows=lockedAssetEntries([{kind:'shape',id:'a',template:'landmass'},{kind:'stamp',id:'b',asset:'tree'},{kind:'stamp',id:'c',asset:'tree',locked:true},{kind:'road',id:'d',style:'main',name:'Elm Street',locked:true},{kind:'text',id:'e',text:'Jerryland',locked:true},{kind:'text',id:'f',text:'Unlocked'}]);
 assert.deepEqual(rows.map(r=>r.id),['a','c','d','e']);assert.equal(rows[1].title,'Tree 2');
 assert.deepEqual(filterLockedEntries(rows,'elm road').map(r=>r.id),['d']);assert.deepEqual(filterLockedEntries(rows,'','text').map(r=>r.id),['e']);
 assert.deepEqual(filterLockedEntries(rows,'land','shape').map(r=>r.id),['a']);
});
test('focus frame centers rotated asset and includes road curves plus width',()=>{
 const b=assetBounds(space),v=focusAssetView(b,{w:1600,h:800},{width:1600,height:1000});close(v.x+v.w/2,space.x);close(v.y+v.h/2,space.y);
 assert.ok(v.w<1600&&v.w>=b.w&&v.h>=b.h);
 const road={kind:'road',points:[[0,0],[100,0]],curves:[{out:[33,150],in:[-33,150]}],width:20};
 const rb=assetBounds(road);assert.ok(rb.h>=150);const r=focusAssetView(rb,{w:1600,h:800},{width:1600,height:1000});assert.ok(r.h>=rb.h);
});
