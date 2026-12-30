import {BUILDING_NAMES,ROAD_STYLES,bounds,roadControls} from './world-maps-geometry-v43.mjs?v=4.8.6';
import {objectLocked,lotRoute,isLot} from './world-maps-editor-v483.mjs?v=4.8.6';
import {transformHalfSize,transformCorner,clamp} from './world-maps-live-v481.mjs?v=4.8.6';
import {PARKING_BAY_WIDTH,PARKING_BAY_DEPTH} from './world-maps-refinement-v482.mjs?v=4.8.6';

export const isParkingAsset=asset=>['parking','parking-blank','parking-space'].includes(asset);
export const parkingDefaults=asset=>asset==='parking-space'?[PARKING_BAY_WIDTH,PARKING_BAY_DEPTH]:[90,54];
export const rectangularAsset=o=>['shape','building'].includes(o?.kind)&&o.w>0&&o.h>0;
export function proportionalDimensions(w,h,f,min=.01,max=12000){
 const low=Math.max(min/w,min/h),high=Math.min(max/w,max/h);
 const scale=clamp(f,Math.min(low,high),Math.max(low,high));
 return {w:clamp(w*scale,min,max),h:clamp(h*scale,min,max)};
}
export function resizeDimensions(o,key,value,referenceWidth,keep=true){
 if(key==='sizeScale')return proportionalDimensions(o.w,o.h,referenceWidth*value/(100*o.w));
 if(key==='w'||key==='h'){
  if(!keep)return {[key]:clamp(value,.01,12000)};
  return proportionalDimensions(o.w,o.h,value/o[key]);
 }
 return {};
}
const labelize=s=>String(s||'').replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const kindLabels={shape:'Terrain',building:'Buildings & lots',stamp:'Symbols',road:'Roads & paths',stroke:'Pencil strokes',text:'Text'};
export function lockedAssetEntries(objects){
 const counts=new Map(),rows=[];
 for(const o of objects){
  const type=o.kind==='building'?BUILDING_NAMES[o.asset]||labelize(o.asset)||'Building':o.kind==='stamp'?labelize(o.asset)||'Symbol':o.kind==='road'?({residential:'Residential street',main:'Main road',highway:'Highway',dirt:'Dirt / gravel road',path:'Footpath',rail:'Railway'})[o.style]||labelize(o.style)||'Road':o.kind==='shape'?labelize(o.template)||'Terrain':o.kind==='text'?'Text':'Pencil stroke';
  const key=o.kind+':'+type,n=(counts.get(key)||0)+1;counts.set(key,n);
  if(!objectLocked(o))continue;
  const name=String((o.kind==='text'?o.text:o.name)||'').trim();
  rows.push({id:o.id,kind:o.kind,title:name||type+' '+n,detail:kindLabels[o.kind]+' · '+type+(name?' '+n:''),type});
 }
 return rows;
}
export function filterLockedEntries(rows,query='',kind='all'){
 const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(kind==='all'||kind===r.kind)&&words.every(s=>(r.title+' '+r.detail+' '+r.id).toLocaleLowerCase().includes(s)));
}
const rotatedPoints=(o,points)=>{const a=(o.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return points.map(([x,y])=>[o.x+x*c-y*s,o.y+x*s+y*c]);};
export function assetBounds(o){
 let points=[],padding=0;
 if(o.kind==='road'){for(let i=0;i<o.points.length-1;i++)points.push(...roadControls(o,i));padding=(o.width||12)/2+2;}
 else if(o.kind==='stroke'){points=o.points;padding=(o.width||3)/2;}
 else if(o.kind==='text'){const fs=o.fontSize||30,w=Math.max(fs,Array.from(o.text||'').length*fs*.62),left=o.align==='center'?-w/2:o.align==='right'?-w:0;points=rotatedPoints(o,[[left,-fs/2],[left+w,-fs/2],[left+w,fs/2],[left,fs/2]]);}
 else if(transformHalfSize(o)){
  points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const p=transformCorner(o,x,y);return [p.x,p.y];});
  if(isLot(o)){const route=lotRoute(o),ring=[];for(let i=0;i<route.points.length-1;i++)ring.push(...roadControls(route,i));points.push(...rotatedPoints(o,ring.map(([x,y])=>[x*o.w,y*o.h])));}
  else if(o.rings)points.push(...rotatedPoints(o,o.rings.flat().map(([x,y])=>[x*o.w,y*o.h])));
 }else points=[[o.x,o.y]];
 const b=bounds(points.filter(p=>p.every(Number.isFinite)));return {...b,w:b.w+padding*2,h:b.h+padding*2};
}
export function focusAssetView(box,view,canvas){
 if(!box||![box.x,box.y,box.w,box.h].every(Number.isFinite))return view;
 const ratio=view.w/view.h||canvas.width/canvas.height;
 const w=clamp(Math.max(box.w,box.h*ratio)*2.1,canvas.width*.01,canvas.width*10),h=w/ratio;
 return {x:box.x-w/2,y:box.y-h/2,w,h};
}
