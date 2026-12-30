import {rekeyNetworkCopies} from './world-maps-network-v49.mjs?v=4.9.1';
import {assetBounds} from './world-maps-assets-v485.mjs?v=4.9.1';
export function translateAsset(o,dx,dy){
 const next=structuredClone(o);
 if(['road','stroke'].includes(next.kind))next.points=next.points.map(([x,y])=>[x+dx,y+dy]);
 else{next.x+=dx;next.y+=dy;}
 return next;
}
export function selectionBounds(objects){
 const boxes=objects.map(assetBounds).filter(b=>[b.x,b.y,b.w,b.h].every(Number.isFinite));
 if(!boxes.length)return {left:0,right:0,top:0,bottom:0,w:0,h:0};
 const left=Math.min(...boxes.map(b=>b.x-b.w/2)),right=Math.max(...boxes.map(b=>b.x+b.w/2)),top=Math.min(...boxes.map(b=>b.y-b.h/2)),bottom=Math.max(...boxes.map(b=>b.y+b.h/2));
 return {left,right,top,bottom,w:right-left,h:bottom-top};
}
export function nearbyOffset(objects,canvas){
 const b=selectionBounds(objects),gap=Math.max(.08,Math.min(8,Math.min(b.w,b.h)*.08)),x=b.w+gap,y=b.h+gap;
 const generic=x<=y?[[x,0],[0,y],[-x,0],[0,-y]]:[[0,y],[x,0],[0,-y],[-x,0]];
 const o=objects[0];
 let candidates=generic;
 if(objects.length===1&&o.kind==='building'&&o.asset==='parking-space'){
  const a=(o.rotation||0)*Math.PI/180,step=o.w+Math.max(.08,o.w*.03),v=[step*Math.cos(a),step*Math.sin(a)];
  candidates=[v,[-v[0],-v[1]],...generic];
 }
 const fits=([dx,dy])=>b.left+dx>=-1e-8&&b.right+dx<=canvas.width+1e-8&&b.top+dy>=-1e-8&&b.bottom+dy<=canvas.height+1e-8;
 const full=candidates.find(fits);
 // Keep relative geometry intact; if a full neighboring copy cannot fit, use the largest nearby in-bounds step.
 if(full)return full.map(n=>Math.abs(n)<1e-10?0:n);
 const clamp=(n,min,max)=>min<=max?Math.max(min,Math.min(max,n)):n;
 const partial=candidates.map(([dx,dy])=>[clamp(dx,-b.left,canvas.width-b.right),clamp(dy,-b.top,canvas.height-b.bottom)]).filter(v=>Math.hypot(...v)>1e-6);
 return partial[0]||[gap,gap];
}
export function duplicateAssets(objects,canvas,makeId){
 const [dx,dy]=nearbyOffset(objects,canvas);
 return rekeyNetworkCopies(objects.map(o=>({...translateAsset(o,dx,dy),id:makeId(),source:null})),makeId);
}
