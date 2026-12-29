import {roadControls,roadSegmentPoint,rotateRoad,rotatePoints} from './world-maps-geometry-v43.mjs?v=4.8.3';
export const MAP_FONTS=Object.freeze({sans:'System sans',serif:'Georgia / serif',mono:'Monospace',humanist:'Trebuchet / humanist',classic:'Times / classic',modern:'Verdana / modern'});
export const FONT_STACKS=Object.freeze({sans:'Arial, sans-serif',serif:'Georgia, serif',mono:'Consolas, monospace',humanist:'Trebuchet MS, sans-serif',classic:'Times New Roman, serif',modern:'Verdana, sans-serif'});
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function bendRoadSegment(road,index,x,y){
 if(!Number.isInteger(index)||index<0||index>=road.points.length-1||!Number.isFinite(x)||!Number.isFinite(y))throw Error('Invalid road segment.');
 const [a,b,c,d]=roadControls(road,index),mid=roadSegmentPoint(road,index);
 // Equal control displacement yields exactly the requested cubic midpoint:
 // Bernstein weights for the two inner controls at t=.5 sum to .75.
 const dx=(x-mid[0])*4/3,dy=(y-mid[1])*4/3;
 if(Math.abs(dx)+Math.abs(dy)<1e-9)return road;
 if(!road.curves){road.curves=Array(road.points.length-1).fill(null);road.smooth=false;}
 road.curves[index]={out:[b[0]-a[0]+dx,b[1]-a[1]+dy],in:[c[0]-d[0]+dx,c[1]-d[1]+dy]};
 return road;
}
export function transformHalfSize(obj){
 if(obj.kind==='stamp'){const large=['forest-large','mountains'].includes(obj.asset),medium=['forest-small','village'].includes(obj.asset),s=obj.scale||1;return {hw:(large?78:medium?55:36)*s,hh:(large?66:medium?50:40)*s};}
 if(['shape','building'].includes(obj.kind))return {hw:obj.w/2,hh:obj.h/2};
 return null;
}
const rotate=(x,y,deg)=>{const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return {x:x*c-y*s,y:x*s+y*c}};
export function transformCorner(obj,sx,sy){const {hw,hh}=transformHalfSize(obj);const p=rotate(sx*hw,sy*hh,obj.rotation||0);return {x:obj.x+p.x,y:obj.y+p.y};}
export function scaleFromCorner(original,sx,sy,target){
 const {hw,hh}=transformHalfSize(original),anchor=transformCorner(original,-sx,-sy),r=original.rotation||0;
 const vec=rotate(target.x-anchor.x,target.y-anchor.y,-r),vx=sx*hw*2,vy=sy*hh*2;
 const min=original.kind==='stamp'?.01/(original.scale||1):Math.max(.01/original.w,.01/original.h);
 const max=original.kind==='stamp'?1000/(original.scale||1):Math.min(12000/original.w,12000/original.h);
 const f=clamp((vec.x*vx+vec.y*vy)/(vx*vx+vy*vy||1),Math.min(min,max),Math.max(min,max)),shift=rotate(sx*hw*f,sy*hh*f,r);
 const next={...original,x:anchor.x+shift.x,y:anchor.y+shift.y};
 if(original.kind==='stamp')next.scale=(original.scale||1)*f;else{next.w=original.w*f;next.h=original.h*f;}return next;
}
export function textAttributes(o){
 const font=Object.hasOwn(FONT_STACKS,o.fontFamily)?FONT_STACKS[o.fontFamily]:'sans-serif';
 return {'font-family':font,'font-weight':o.bold===false?400:650,'font-style':o.italic?'italic':'normal','text-anchor':({left:'start',center:'middle',right:'end'})[o.align]||'start'};
}
export function applyLiveProperty(obj,key,value,baseline=obj){
 const next=structuredClone(obj);
 if(key==='rotateBy'){const prior=structuredClone(baseline);if(prior.kind==='road')rotateRoad(prior,value);else if(prior.kind==='stroke')prior.points=rotatePoints(prior.points,value);next.points=prior.points;if(prior.curves)next.curves=prior.curves;return next;}
 if(key==='scale')next.scale=value/100;
 else if(key==='opacity')next.opacity=value/100;
 else next[key]=value;
 return next;
}
export function mapShortcut(e){
 if(!e||e.altKey||e.repeat||e.isComposing)return null;
 const k=String(e.key||'').toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(mod)return ({z:e.shiftKey?'redo':'undo',y:'redo',c:'copy',v:'paste',d:'duplicate',s:'save'})[k]||null;
 return ({z:'navigate',a:'pencil',b:'edit-points',r:'road',d:'text',f:'stamp',q:'terrain',w:'erase',c:'copy',v:'paste',x:'delete',delete:'delete',escape:'cancel',enter:'finish'})[k]||null;
}
