import {rekeyNetworkCopies} from './world-maps-network-v49.mjs?v=4.9.1';
import {isLot,lotRoute} from './world-maps-editor-v483.mjs?v=4.9.1';
import {newMap,validate,id} from './world-maps-core.mjs?v=4.9.1';
import {markExpanded,roadControls} from './world-maps-geometry-v43.mjs?v=4.9.1';
// Intersect the viewport with the original canvas, rounding outward to whole pixels.
export function visibleRegion(canvas,view){
 const x=Math.max(0,Math.floor(view.x)),y=Math.max(0,Math.floor(view.y)),right=Math.min(canvas.width,Math.ceil(view.x+view.w)),bottom=Math.min(canvas.height,Math.ceil(view.y+view.h));
 if(right-x<100||bottom-y<100)throw Error('Zoom out until at least 100 × 100 map units are visible.');
 return {x,y,w:right-x,h:bottom-y};
}
// Conservative envelopes keep crossing objects whole and editable; viewport clips them.
function envelope(o){
 if(o.kind==='stroke'||o.kind==='road'){const pts=[...o.points];if(o.kind==='road'&&o.curves)for(let i=0;i<o.curves.length;i++)if(o.curves[i])pts.push(...roadControls(o,i));const m=(o.width||3)+Math.max(0,(o.name||'').length*12);return {l:Math.min(...pts.map(p=>p[0]))-m,r:Math.max(...pts.map(p=>p[0]))+m,t:Math.min(...pts.map(p=>p[1]))-m,b:Math.max(...pts.map(p=>p[1]))+m};}
 if(isLot(o)){const route=lotRoute(o),pts=[...route.points];if(route.curves)for(let i=0;i<route.curves.length;i++)if(route.curves[i])pts.push(...roadControls(route,i));const r=(o.rotation||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),world=pts.map(([x,y])=>[o.x+x*o.w*c-y*o.h*s,o.y+x*o.w*s+y*o.h*c]),pad=4+(o.name||'').length*12;return {l:Math.min(...world.map(p=>p[0]))-pad,r:Math.max(...world.map(p=>p[0]))+pad,t:Math.min(...world.map(p=>p[1]))-pad,b:Math.max(...world.map(p=>p[1]))+pad};}
 const radius=o.kind==='text'?Math.max(1,o.text?.length||1)*(o.fontSize||30)*1.4:o.kind==='stamp'?160*(o.scale||1):Math.hypot(o.w||1,o.h||1)+Math.max(0,(o.name||'').length*12);
 return {l:o.x-radius,r:o.x+radius,t:o.y-radius,b:o.y+radius};
}
export function copyRegion(source,region,title){
 const {x,y,w,h}=region;
 if(![x,y,w,h].every(Number.isInteger)||x<0||y<0||w<100||h<100||x+w>source.canvas.width||y+h>source.canvas.height)throw Error('Invalid map region.');
 const map=newMap({title,scope:source.scope,owner:source.owner,width:w,height:h,background:source.canvas.background});map.originId=source.id;map.canvas.grid=source.canvas.grid;if(source.canvas.calibration)map.canvas.calibration=structuredClone(source.canvas.calibration);
 map.objects=source.objects.filter(o=>{const e=envelope(o);return e.r>=x&&e.l<=x+w&&e.b>=y&&e.t<=y+h}).map(o=>{const n=structuredClone(o);n.id=id();n.source=null;if(n.points)n.points=n.points.map(([a,b])=>[a-x,b-y]);else{n.x-=x;n.y-=y}return n});
 rekeyNetworkCopies(map.objects,id);markExpanded(map);validate(map);return map;
}
