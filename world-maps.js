import {isPavement,pavementLayout,pavementNetwork,pavementJunctions} from './world-maps-paving-v492.mjs?v=4.9.2';
import {simplifyRoute,smoothRoad,railRoad,nearestRailEnd,railComponent,weldRailChains,sharedRailAnchorRefs,trafficDefault} from './world-maps-refine-v491.mjs?v=4.9.2';
import {ROUNDABOUTS,TRAFFIC_ASSETS,isRoundabout,isTrafficControl,roundaboutRoad,networkRoads,roadIndex,nearestRoadPoint,snapNetworkEnds,visibleRoad,roadJunctions,connectedRoadIds,linkedIds,groupFrame,framePoint,groupScale,scaleGroupCorner} from './world-maps-network-v49.mjs?v=4.9.2';
import {translateAsset,duplicateAssets} from './world-maps-selection-v486.mjs?v=4.9.2';
import {isParkingAsset,parkingDefaults,rectangularAsset,proportionalDimensions,resizeDimensions,lockedAssetEntries,filterLockedEntries,assetBounds,focusAssetView} from './world-maps-assets-v485.mjs?v=4.9.2';
import {FONT_GROUPS,fontExportData} from './world-maps-fonts-v484.mjs?v=4.9.2';
import {objectLocked,PENCIL_STYLES,PENCIL_CAPS,pencilValue,pencilAttributes,pencilPoints,isLot,lotRing,lotMidpoint,lotPath,updateLot} from './world-maps-editor-v483.mjs?v=4.9.2';
import {PARKING_BAY_WIDTH,PARKING_BAY_DEPTH,parkingGeometry,measurementLength,formatMeasurement} from './world-maps-refinement-v482.mjs?v=4.9.2';
import {MAP_FONTS,FONT_STACKS,clamp,bendRoadSegment,transformHalfSize,transformCorner,scaleFromCorner,textAttributes,applyLiveProperty,mapShortcut} from './world-maps-live-v481.mjs?v=4.9.2';
import {visibleRegion,copyRegion} from './world-maps-region-v48.mjs?v=4.9.2';
import {MAX_POINTS,ROAD_STYLES,BUILDINGS,BUILDING_NAMES,buildingColor,generateRings,closedGeometry,simplify,pathFor,routeLength,rotatePoints,snapRoadPoint,expandedObject,markExpanded,bounds,roadSamples,roadCurvePath,roadControls,roadSegmentPoint,setRoadCurve,insertRoadAnchor,removeRoadAnchor,rotateRoad} from './world-maps-geometry-v43.mjs?v=4.9.2';
import {SCHEMA,id,newMap,duplicateMap,compatible,combine,recoverMap,stripImageBytes,validate,STAMPS,SHAPES} from './world-maps-core.mjs?v=4.9.2';
import {resizeAnnotation} from './world-maps-interactions-v423.mjs?v=4.4';
import {discoverSavedMaps,discoverSavedMapJSON,prepareIndependentMap,verifySourceImage} from './world-maps-import-v427.mjs?v=4.9.2';
/* World Maps: additive map data in current Bookshelf writer folder; no legacy migration. */
const $ = x => document.getElementById(x);
const NS='http://www.w3.org/2000/svg';
const DIR_NAME='Character Bookshelf World Maps';
const INDEX='world-maps-index.json';
let root=null, work=null, current=null, records=[], allMaps=new Map(), savedHashes=new Map();
let dirty=false, busy=false, autosave=null, editVersion=0, imageUrl=null, tool='navigate', history=[],future=[], draft=null;
let pan={x:0,y:0,w:1600,h:1000}, gesture=null, previewObjects=[], selectedId=null;
let panHeld=false;
let multiSelection=new Set(),selectionMap=null,selectionPrimary=null;
let sessionRecovery=new Map();
let attached=null, attachedBridge=null, attachedLoading=false;
let copiedAnnotation=null, pasteAnchor=null, lastClickedObjectId=null;
let liveEdit=null,inlineEdit=null,placementKind='stamp',placementBuilding='house',assetTab='symbols',hoverPoint=null,skipNextStageClick=false;
function notify(msg,ms=5500){$('message').textContent=msg;$('message').classList.remove('hidden');clearTimeout(notify.t);notify.t=setTimeout(()=>$('message').classList.add('hidden'),ms)}
function status(msg){$('save-status').textContent=msg}
function sanitize(s){return String(s||'').trim().slice(0,150)}
function ext(file){return (file?.name||'').split('.').pop().toLowerCase()}
function fileMime(file){return file?.type || ({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext(file)]||'')}
function bgColor(){return {dark:'#18232e',white:'#ffffff',parchment:'#f2e8cd'}[current?.canvas.background]||'#f2e8cd'}
const jsonText=o=>JSON.stringify(o,null,2)+'\n';
async function sha(bytes){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('')}
async function getFile(dir,name,create=false){return dir.getFileHandle(name,{create})}
async function getDir(dir,name){return dir.getDirectoryHandle(name,{create:true})}
async function readText(dir,name){try{return await (await getFile(dir,name)).getFile().then(f=>f.text())}catch(e){if(e.name==='NotFoundError')return null;throw e}}
async function readBytes(dir,name){return (await getFile(dir,name)).getFile()}
async function writeVerified(dir,name,content,known=null){
 const old=await readText(dir,name);
 if(known!==null && await sha(new TextEncoder().encode(old||''))!==known) throw Error(`${name} changed outside this editor. No overwrite was performed.`);
 if(known===null && old!==null) throw Error(`Refusing to overwrite existing file ${name}`);
 const h=await getFile(dir,name,true),w=await h.createWritable();
 await w.write(content);await w.close();
 const bytes=await (await h.getFile()).arrayBuffer();
 const expected=content instanceof Blob?await content.arrayBuffer():typeof content==='string'?new TextEncoder().encode(content):content;
 if(await sha(bytes)!==await sha(expected))throw Error(`Readback verification failed for ${name}`);
 if(attachedBridge)try{await attachedBridge.registerVerifiedMapFile(dir,name,expected)}catch(e){console.warn('RAM recovery registration failed; on-disk map was verified:',e);notify('Map saved, but RAM recovery could not be updated. Export a full writer backup.',9500)}
 return await sha(bytes);
}
async function workspace(){
 if(!('showDirectoryPicker' in window)) throw Error('This requires a Chromium browser with the File System Access API, served over HTTPS or localhost.');
 root=await showDirectoryPicker({mode:'readwrite'});
 work=await getDir(root,DIR_NAME);
 const old=await readText(work,INDEX);
 if(old){let data=JSON.parse(old);if(data.schema!==SCHEMA||!Array.isArray(data.maps))throw Error('Unsupported World Maps index schema');records=data.maps;savedHashes.set(INDEX,await sha(new TextEncoder().encode(old)))}
 else {records=[];savedHashes.delete(INDEX);await writeIndex()}
 allMaps.clear();await refreshList();$('new-map').disabled=false;$('backup-full').disabled=false;
 status(`Connected • ${root.name} • local only`);
 notify('Local folder connected. World Maps data is stored in its own subfolder.');
}
async function connectToBookshelf(){
 attachedBridge=window.parent!==window?window.parent.CBWorldMapsBridge:null;
 if(!attachedBridge)return;
 attached=attachedBridge.getContext();if(attachedBridge.globalToolbar)document.body.classList.add('cb-global-map-toolbar');
 root=attached.writerDir;
 work=await getDir(root,'world-maps');
 const old=await readText(work,INDEX);
 if(old){const data=JSON.parse(old);if(data.schema!==SCHEMA||!Array.isArray(data.maps))throw Error('Unsupported World Maps index schema');records=data.maps;savedHashes.set(INDEX,await sha(new TextEncoder().encode(old)))}
 else{records=[];savedHashes.delete(INDEX);await writeIndex()}
 allMaps.clear();await refreshList();$('new-map').disabled=false;$('backup-full').disabled=false;
 $('choose-folder').classList.add('hidden');$('backup-full').textContent='Maps backup ZIP';
 $('filter-scope').value=attached.context.scope;
 setupAttachedOwners();
 $('workspace-owner').textContent=' / '+(attached.context.scope==='series'?(attached.series.find(x=>x.id===attached.context.id)?.name||'Series'):(attached.novels.find(x=>x.id===attached.context.id)?.name||'Novel'));
 status('Connected to '+attached.writerName+' • local folder');
 if(attached.context.mapId){const record=records.find(r=>r.id===attached.context.mapId&&shownOwners().has(r.owner)&&r.scope===attached.context.scope&&r.owner===attached.context.id);if(record){$('filter-scope').value=record.scope;await selectMap(record.id);if(current?.id===record.id&&attached.context.exportMap)$('dlg-export').showModal();}else notify('The pinned map is no longer available.',9500);}
 if(attached.context.backup){if(confirm('Download a backup ZIP of this writer’s maps?'))$('backup-full').click();}
 notify('Maps belong to this writer and are included in regular writer backups.');
}
function ownerOptions(scope){
 if(!attached)return [];
 const c=attached.context;
 if(c.scope==='series'){
  const s=attached.series.find(s=>s.id===c.id);
  if(scope==='series')return s?[{id:s.id,name:s.name}]:[];
  return (s?.bookIds||[]).map(id=>attached.novels.find(n=>n.id===id)).filter(Boolean);
 }
 const n=attached.novels.find(n=>n.id===c.id);
 if(scope==='novel')return n?[n]:[];
 const s=attached.series.find(s=>s.bookIds.includes(c.id));
 return s?[{id:s.id,name:s.name}]:[];
}
function readableOwner(scope,id){return ownerOptions(scope).find(o=>o.id===id)?.name||id}
function chooseAttachedOwner(form){
 if(!attached)return;
 const scope=$(form+'-scope').value;
 const select=$(form+'-owner-select');select.replaceChildren();
 for(const x of ownerOptions(scope)){select.add(new Option(x.name,x.id))}
 select.disabled=!select.options.length;
 const original=$(form+'-owner');original.classList.add('hidden');
 select.classList.remove('hidden');
 if(form==='new'&&scope===attached.context.scope) select.value=attached.context.id;
 if(form==='copy'&&scope===attached.context.scope) select.value=attached.context.id;
}
function setupAttachedOwners(){
 for(const prefix of ['new','copy']){
  const input=$(prefix+'-owner'),select=document.createElement('select');
  select.id=prefix+'-owner-select';select.setAttribute('aria-label','Destination novel or series');select.classList.add('hidden');
  input.required=false;input.insertAdjacentElement('afterend',select);
  $(prefix+'-scope').onchange=()=>chooseAttachedOwner(prefix);
  chooseAttachedOwner(prefix);
 }
 // Book-level editor defaults to book; series editor defaults to series.
 $('new-scope').value=attached.context.scope;chooseAttachedOwner('new');
 $('copy-scope').value=attached.context.scope;chooseAttachedOwner('copy');
}
function currentOwner(form){return attached?$(form+'-owner-select').value:sanitize($(form+'-owner').value)}
function shownOwners(){if(!attached)return null;
 const c=attached.context;if(c.scope==='series'){const s=attached.series.find(x=>x.id===c.id);return new Set([c.id,...(s?.bookIds||[])])}
 const n=attached.novels.find(x=>x.id===c.id);return new Set([c.id,n?.seriesId].filter(Boolean));
}

async function mapDir(){return await getDir(work,'maps')}
async function imgDir(){return await getDir(work,'images')}
async function revDir(){return await getDir(work,'revisions')}
async function writeIndex(){const contents=jsonText({schema:SCHEMA,product:'Character Bookshelf World Maps',maps:records});const h=await writeVerified(work,INDEX,contents,savedHashes.get(INDEX)||null);savedHashes.set(INDEX,h)}
async function loadMap(mid){
 if(allMaps.has(mid))return structuredClone(allMaps.get(mid));
 const dir=await mapDir();const name=`${mid}.json`;const text=await readText(dir,name);
 if(!text)throw Error(`Map file ${name} is missing`);
 const m=JSON.parse(text);validate(m);savedHashes.set(name,await sha(new TextEncoder().encode(text)));allMaps.set(mid,m);
 return structuredClone(m);
}
async function writeMap(m){
 validate(m);const dir=await mapDir(),filename=`${m.id}.json`,old=await readText(dir,filename);
 const known=savedHashes.get(filename)||null;
 const hash=await writeVerified(dir,filename,jsonText(m),known);
 savedHashes.set(filename,hash);allMaps.set(m.id,structuredClone(m));
 const r=records.find(r=>r.id===m.id),summary={id:m.id,title:m.title,scope:m.scope,owner:m.owner,familyId:m.familyId,updatedAt:m.updatedAt,combinedOf:m.combinedOf,originId:m.originId||null};
 if(r)Object.assign(r,summary);else records.push(summary);
 try{await writeIndex()}catch(e){notify(`Map data saved, but index update failed: ${e.message}`,9500);throw e}
}
async function saveNow(){
 if(!current||!work||busy||!dirty)return;
 if(gesture||liveEdit||inlineEdit){clearTimeout(autosave);autosave=setTimeout(saveNow,500);return;}
 busy=true;clearTimeout(autosave);status('Saving…');const startedVersion=editVersion;
 try {const saving=structuredClone(current);saving.updatedAt=new Date().toISOString();await writeMap(saving);dirty=editVersion!==startedVersion;if(!dirty) current.updatedAt=saving.updatedAt;status(`Saved • ${new Date().toLocaleTimeString()}`);renderList()}
 catch(e){status('SAVE FAILED • Emergency Recovery available');notify(e.message,10000)}finally{busy=false;if(dirty&&editVersion!==startedVersion){clearTimeout(autosave);autosave=setTimeout(saveNow,900)}}
}
function changed(){if(!current)return;markExpanded(current);editVersion++;dirty=true;sessionRecovery.set(current.id,stripImageBytes(current));if(attachedBridge)void attachedBridge.registerPendingMap(stripImageBytes(current)).catch(e=>console.warn('Could not register unsaved map recovery snapshot',e));$('emergency-save').disabled=false;status('Unsaved changes • RAM snapshot available');clearTimeout(autosave);autosave=setTimeout(saveNow,900);updateMeta()}
function checkpoint(){if(!current)return;history.push(structuredClone(current));if(history.length>35)history.shift();future=[];}
function undo(){if(gesture)return;finishInline(true);commitLiveEdit();if(tool==='design'&&designMode()==='measure'&&measurePath){if(measureUndo.length){measureRedo.push(structuredClone(measurePath));measurePath=measureUndo.pop();syncDesignControls();render();}return;}if(tool==='design'&&designMode()==='measure'&&!designPoints.length&&!designRedo.length)return;if(pointDraftMode()&&(designPoints.length||designRedo.length)){if(designPoints.length){designRedo.push(designPoints.pop());updateDesignUI();render();}else notify('No unfinished points to undo. Finish or cancel this tool to undo saved objects.');return;}if(!history.length||!current)return;const oldImage=JSON.stringify(current.baseImage);future.push(structuredClone(current));current=history.pop();pruneSelection();clearCurveSelection();changed();render();if(oldImage!==JSON.stringify(current.baseImage))void setImageUrl().then(render);}
function redo(){if(gesture)return;finishInline(true);commitLiveEdit();if(tool==='design'&&designMode()==='measure'&&measurePath){if(measureRedo.length){measureUndo.push(structuredClone(measurePath));measurePath=measureRedo.pop();syncDesignControls();render();}return;}if(tool==='design'&&designMode()==='measure'&&!designPoints.length&&!designRedo.length)return;if(pointDraftMode()&&(designPoints.length||designRedo.length)){if(designRedo.length){designPoints.push(designRedo.pop());updateDesignUI();render();}return;}if(!future.length||!current)return;const oldImage=JSON.stringify(current.baseImage);history.push(structuredClone(current));current=future.pop();pruneSelection();clearCurveSelection();changed();render();if(oldImage!==JSON.stringify(current.baseImage))void setImageUrl().then(render);}
function svgEl(name,attrs={},text=null){const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))if(v!==null&&v!==undefined)e.setAttribute(k,String(v));if(text!==null)e.textContent=String(text);return e}
function viewState(){return `${pan.x} ${pan.y} ${pan.w} ${pan.h}`}
function fit(){if(!current)return;const rect=$('stage-wrap').getBoundingClientRect();const cw=Math.max(1,rect.width),ch=Math.max(1,rect.height);const ratio=Math.max(current.canvas.width/cw,current.canvas.height/ch);const w=cw*ratio,h=ch*ratio;pan={x:(current.canvas.width-w)/2,y:(current.canvas.height-h)/2,w,h};render()}
function pos(e){const svg=$('stage'),matrix=svg.getScreenCTM();if(matrix){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());return {x:p.x,y:p.y}}const r=svg.getBoundingClientRect();return {x:pan.x+(e.clientX-r.left)/r.width*pan.w,y:pan.y+(e.clientY-r.top)/r.height*pan.h}}
const pathTemplates={landmass:'M -0.50 -0.05 L -0.38 -0.34 L -0.12 -0.29 L 0.02 -0.47 L 0.21 -0.28 L 0.46 -0.30 L 0.49 0.02 L 0.30 0.18 L 0.35 0.37 L 0.04 0.48 L -0.12 0.30 L -0.37 0.44 L -0.50 0.12 Z',islands:'M -0.47 -0.27 L -0.27 -0.43 L -0.06 -0.22 L -0.15 0.03 L -0.38 0.06 Z M 0.14 -0.40 L 0.43 -0.29 L 0.49 0.03 L 0.27 0.14 L 0.12 -0.09 Z M -0.12 0.30 L 0.05 0.12 L 0.31 0.36 L 0.11 0.48 Z'};
function makeShape(obj){const {template,x,y,w,h,fill='#638a77',stroke='#213845',strokeWidth=3,rotation=0}=obj;const g=svgEl('g',{transform:`translate(${x} ${y}) rotate(${rotation}) scale(${w} ${h})`});let s;
 if(obj.rings)s=svgEl('path',{d:obj.rings.map(r=>pathFor(r,true,obj.smooth)).join(' '),'fill-rule':'evenodd'});
 else if(template==='circle')s=svgEl('ellipse',{cx:0,cy:0,rx:.5,ry:.5});
 else if(template==='rectangle')s=svgEl('rect',{x:-.5,y:-.5,width:1,height:1});
 else if(template==='triangle')s=svgEl('path',{d:'M 0 -0.5 L 0.5 0.5 L -0.5 0.5 Z'});
 else s=svgEl('path',{d:pathTemplates[template]||pathTemplates.landmass});
 for(const [k,v] of Object.entries({fill,stroke,'stroke-width':strokeWidth,'vector-effect':'non-scaling-stroke'}))s.setAttribute(k,v);g.append(s);return g;
}
/* Understated hybrid cartography: sparse ink outlines, minimal muted fills.
   A forest, village, or range is still a single persistent annotation object. */
function drawTree(g,x,y,s=1,ink='#394c55'){
 const t=svgEl('g',{transform:`translate(${x} ${y}) scale(${s})`,stroke:ink,fill:'none','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});
 t.append(svgEl('path',{d:'M 0 -25 L -10 -9 H -5 L -15 5 H -7 L -18 18 H 18 L 7 5 H 15 L 5 -9 H 10 Z'}));
 t.append(svgEl('path',{d:'M 0 -25 V 27 M -7 11 L 0 16 L 8 10',opacity:'.55','stroke-width':1.4}));g.append(t);
}
function makeStamp(obj){
 const {x=0,y=0,scale=1,rotation=0,asset='tree',color='#394c55'}=obj;
 const ink=color,soft='#84918a';
 const g=svgEl('g',{transform:`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});
 const path=(d,width=2.6,stroke=ink,other={})=>g.append(svgEl('path',{d,stroke,'stroke-width':width,fill:'none',...other}));
 if(asset==='tree')drawTree(g,0,0,1,ink);
 else if(asset==='forest-small'||asset==='forest-large'){
  const pts=asset==='forest-small'?[[-22,-8,.78],[2,-18,.9],[25,-6,.76],[-7,17,.85],[19,21,.73]]:[[-48,-24,.72],[-22,-32,.77],[4,-29,.8],[29,-25,.78],[51,-14,.69],[-39,-2,.79],[-14,-9,.89],[17,-6,.85],[41,7,.74],[-52,24,.74],[-26,26,.79],[0,23,.9],[27,28,.8],[53,28,.69]];
  pts.forEach(([a,b,size],i)=>drawTree(g,a,b,size,i%4===0?soft:ink));
 }else if(asset==='mountain'||asset==='mountains'){
  const peaks=asset==='mountain'?[{x:0,s:1}]:[{x:-36,s:.76},{x:0,s:1},{x:37,s:.81}];
  peaks.forEach(({x:a,s:sz})=>{
   const sub=svgEl('g',{transform:`translate(${a} 1) scale(${sz})`,stroke:ink,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
   sub.append(svgEl('path',{d:'M -26 24 L -6 -14 L 1 -26 L 29 24','stroke-width':2.7}));
   sub.append(svgEl('path',{d:'M -14 3 L -7 -4 L 0 1 L 9 -14 M 7 -3 L 3 12 M -5 12 L -9 18','stroke-width':1.55,opacity:'.75'}));g.append(sub);
  });
 }else if(asset==='house'||asset==='village'){
  const pts=asset==='village'?[[-25,9,.7],[8,-10,.83],[22,22,.66]]:[[0,0,1]];
  pts.forEach(([a,b,sc])=>{const home=svgEl('g',{transform:`translate(${a} ${b}) scale(${sc})`,stroke:ink,fill:'none','stroke-width':2.5,'stroke-linejoin':'round'});
   home.append(svgEl('path',{d:'M -23 -2 L 0 -21 L 23 -2 M -18 -5 V 20 H 18 V -5 M -6 20 V 4 H 6 V 20'}));g.append(home)});
 }else if(asset==='castle'||asset==='ruins'){
  path('M -27 21 V -4 H -18 V -13 H -7 V -4 H 6 V -13 H 17 V -4 H 27 V 21 Z M -30 21 H 30',2.7);
  path('M -10 21 V 8 Q 0 -1 10 8 V 21 M -19 -7 V -19 H -11 M 12 -19 H 20 V -7',1.9);
  if(asset==='ruins'){path('M -28 -6 L -17 1 M 13 -14 L 24 -23 M 18 20 L 26 13',2);}
 }else if(asset==='water'){
  for(let i=0;i<3;i++)path(`M -32 ${-15+i*15} Q -23 ${-24+i*15} -14 ${-15+i*15} T 4 ${-15+i*15} T 22 ${-15+i*15} T 40 ${-15+i*15}`,2.4);
 }else if(asset==='bridge'){
  path('M -31 19 L -31 3 Q 0 -31 31 3 V 19 M -31 6 Q 0 -15 31 6 M -35 20 H 35',2.6);
  path('M -17 -5 V 13 M 0 -12 V 13 M 17 -5 V 13',1.4);
 }else if(asset==='cave'){
  path('M -30 20 L -21 -8 L -3 -28 L 10 -22 L 30 20 Z',2.8);
  path('M -14 20 Q -16 -8 0 -8 Q 16 -8 14 20',2.8);
  path('M -20 1 L -12 -7 M 18 4 L 25 10',1.5);
 }else if(asset==='camp'){
  path('M -27 20 L 0 -25 L 27 20 Z M 0 -25 V 20 M -27 20 H 27 M -7 20 L 0 0 L 8 20',2.7);
 }
 // Broad invisible hit region: detailed ink lines are intentionally thin but stamps must remain easy to grab or erase.
 const large=['forest-large','mountains'].includes(asset),medium=['forest-small','village'].includes(asset);
 const rx=large?-78:medium?-55:-36, ry=large?-66:medium?-49:-38;
 const rw=large?156:medium?110:72,rh=large?132:medium?100:78;
 g.prepend(svgEl('rect',{x:rx,y:ry,width:rw,height:rh,fill:'transparent',stroke:'none',class:'stamp-hit','pointer-events':'all'}));
 return g;
}
function objectLabel(obj,x,y){return svgEl('text',{x,y,fill:'#243641','font-size':18,'font-weight':650,'font-family':'sans-serif','text-anchor':'middle','paint-order':'stroke',stroke:'#f2e8cd','stroke-width':3,'stroke-linejoin':'round','pointer-events':'none'},obj.name||'')}
function roundaboutIsland(o){
 const d=Math.min(o.w,o.h),w=d*.24,rx=Math.max(.001,o.w/2-w),ry=Math.max(.001,o.h/2-w),g=svgEl('g',{transform:`translate(${o.x} ${o.y}) rotate(${o.rotation||0})`,opacity:o.opacity??1});
 g.append(svgEl('ellipse',{cx:0,cy:0,rx,ry,fill:o.asset==='roundabout-concrete'?'#d2d0c7':'#729b70',stroke:'#48555a','stroke-width':Math.max(.5,d*.013)}));
 if(o.asset==='roundabout-plants')for(const [x,y,r] of [[-.35,-.2,.23],[.35,-.15,.18],[0,.34,.22],[-.4,.38,.11],[.38,.38,.1]])g.append(svgEl('circle',{cx:x*rx,cy:y*ry,r:r*Math.min(rx,ry),fill:'#456b4e',stroke:'#335643','stroke-width':Math.max(.2,d*.005)}));
 return g;
}
function trafficIcon(o){
 const g=svgEl('g',{transform:`translate(${o.x} ${o.y}) rotate(${o.rotation||0}) scale(${o.w} ${o.h})`});
 if(o.asset==='traffic-stop'){g.append(svgEl('path',{d:BUILDINGS[o.asset][0],fill:o.fill||'#b94945',stroke:'#fbf6ec','stroke-width':.06}),svgEl('text',{x:0,y:.06,'text-anchor':'middle','font-size':.28,'font-weight':'bold',fill:'#fff','pointer-events':'none'},'STOP'));}
 else{g.append(svgEl('rect',{x:-.26,y:-.5,width:.52,height:1,rx:.09,fill:o.fill||'#31424b',stroke:'#e4e1d4','stroke-width':.035}));for(const [y,color] of [[-.28,'#ed6b59'],[0,'#f4c555'],[.28,'#64ae6b']])g.append(svgEl('circle',{cx:0,cy:y,r:.115,fill:color,'pointer-events':'none'}));}
 return g;
}
function makeBuilding(obj){
 if(ROUNDABOUTS.includes(obj.asset)){const o={...obj,kind:'building'},g=svgEl('g');g.append(makeRoad(roundaboutRoad(o)),roundaboutIsland(o));return g;}
 if(TRAFFIC_ASSETS.includes(obj.asset))return trafficIcon(obj);
 const outer=svgEl('g',{transform:`translate(${obj.x} ${obj.y}) rotate(${obj.rotation||0})`}),g=svgEl('g',{transform:`scale(${obj.w} ${obj.h})`}),template=BUILDINGS[obj.asset],d=isLot(obj)&&(!obj.smooth||obj.lotCurves)?lotPath(obj):obj.rings?obj.rings.map(r=>pathFor(r,true,obj.smooth)).join(' '):template?.[0];
 if(obj.asset==='parking-space'){g.append(svgEl('rect',{x:-.5,y:-.5,width:1,height:1,fill:'transparent','pointer-events':'all'}));outer.append(g,svgEl('path',{d:`M${-obj.w/2} ${obj.h/2}V${-obj.h/2}H${obj.w/2}V${obj.h/2}`,fill:'none',stroke:obj.fill||'#e8e8da','stroke-width':.65,'stroke-linejoin':'round','pointer-events':'none'}));return outer;}
 g.append(svgEl('path',{d,fill:obj.fill||buildingColor(obj.asset),stroke:'#394c55','stroke-width':1.5,'vector-effect':'non-scaling-stroke','fill-rule':'evenodd'}));
 if(template?.[1]&&!obj.rings&&obj.asset!=='parking')g.append(svgEl('path',{d:template[1],fill:'none',stroke:obj.asset==='sports'?'#e8e8da':'#59656a','stroke-width':1,'vector-effect':'non-scaling-stroke','pointer-events':'none'}));outer.append(g);
 if(obj.asset==='parking'&&!obj.rings){const lines=parkingGeometry(obj.w,obj.h,obj.bayWidth??PARKING_BAY_WIDTH,obj.bayDepth??PARKING_BAY_DEPTH),d=lines.map(([a,b])=>`M${a.join(' ')}L${b.join(' ')}`).join(' ');if(d)outer.append(svgEl('path',{d,fill:'none',stroke:'#f2ecda','stroke-width':.65,'pointer-events':'none'}));}
 return outer;
}
function roadPath(obj){return roadCurvePath(obj)}
function roadStroke(obj,layer){const width=obj.width||12,attrs={d:roadPath(obj),fill:'none','stroke-linecap':'round','stroke-linejoin':'round','pointer-events':'none',opacity:obj.opacity??1};
 if(layer==='outline')return svgEl('path',{...attrs,stroke:'#48555a','stroke-width':width+4});
 if(layer==='surface')return svgEl('path',{...attrs,stroke:obj.color||ROAD_STYLES[obj.style].color,'stroke-width':width,'pointer-events':'stroke'});
 if(layer==='marking'&&(obj.markings||obj.style==='rail'))return svgEl('path',{...attrs,stroke:obj.style==='rail'?'#dedcd2':'#f2dfaa','stroke-width':obj.style==='rail'?width*.8:Math.max(1,width*.085),'stroke-dasharray':obj.style==='rail'?`2 ${Math.max(5,width*.65)}`:`${Math.max(5,width*.55)} ${Math.max(4,width*.35)}`,'stroke-linecap':'butt'});return null;}
function makeRoad(obj){const g=svgEl('g');for(const layer of ['outline','surface','marking']){const p=roadStroke(obj,layer);if(p)g.append(p)}if(obj.name){const b=bounds(obj.points);g.append(objectLabel(obj,b.x,b.y-obj.width/2-8))}return g;}
// One shared pavement shell: draw exterior border, then all fills, with parking
// markings and center islands last. Derived curves never edit saved assets.
function pavementShape(s,paint,border=false,editor=false){
 const width=border?4:.12,opacity=s.opacity,road=s.kind==='road'||s.kind==='connector';
 let e;
 if(road)e=svgEl('path',{d:s.d,fill:'none',stroke:paint,'stroke-width':(s.object.width||12)+(border?4:0), 'stroke-linecap':'round','stroke-linejoin':'round'});
 else if(s.kind==='roundabout'){const o=s.object;e=svgEl('ellipse',{cx:o.x,cy:o.y,rx:o.w/2,ry:o.h/2,transform:`rotate(${o.rotation||0} ${o.x} ${o.y})`,fill:paint,stroke:paint,'stroke-width':width});}
 else e=svgEl('path',{d:s.d,fill:paint,stroke:paint,'stroke-width':width,'stroke-linejoin':'round','fill-rule':'evenodd'});
 e.setAttribute('pointer-events','none');
 if(editor&&!border&&s.kind!=='connector'){e.setAttribute('data-id',s.id);e.setAttribute('pointer-events',road?'stroke':'all');e.classList.add('editable');if(isSelected(s.id))e.classList.add('wm-selected');}
 return e;
}
function pavementFillet(f,paint,border=false){return svgEl('path',{d:f.d,fill:paint,stroke:paint,'stroke-width':border?4:.12,'stroke-linejoin':'round','stroke-linecap':'round','pointer-events':'none','data-pavement-fillet':'true'});}
function parkingMarks(o){const g=svgEl('g',{transform:`translate(${o.x} ${o.y}) rotate(${o.rotation||0})`,'pointer-events':'none',opacity:o.opacity??1});if(o.asset==='parking'&&!o.rings){const lines=parkingGeometry(o.w,o.h,o.bayWidth??PARKING_BAY_WIDTH,o.bayDepth??PARKING_BAY_DEPTH),d=lines.map(([a,b])=>`M${a.join(' ')}L${b.join(' ')}`).join(' ');if(d)g.append(svgEl('path',{d,fill:'none',stroke:'#f2ecda','stroke-width':.65,'data-pavement-parking-marks':'true'}));}return g;}
function appendPavement(svg,layout,editor){
 const {surfaces,patches,paved}=layout,visible=surfaces.filter(s=>s.opacity>0);if(!surfaces.length)return;
 const defs=svgEl('defs'),g=svgEl('g',{'data-pavement-layer':'true'});svg.append(defs,g);
 const rect=()=>svgEl('rect',{x:0,y:0,width:current.canvas.width,height:current.canvas.height,fill:'white'});
 // A luminance mask removes every shared/internal border, even for translucent
 // pavement. Both the border and cutout use precisely the same vector geometry.
 const borderMask=svgEl('mask',{id:'wm-paving-exterior',maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:0,y:0,width:current.canvas.width,height:current.canvas.height,'mask-type':'luminance'});
 borderMask.append(rect());for(const s of visible)borderMask.append(pavementShape(s,'black'));for(const f of patches)borderMask.append(pavementFillet(f,'black'));defs.append(borderMask);
 const shell=svgEl('g',{mask:'url(#wm-paving-exterior)','pointer-events':'none','data-pavement-shell':'true'});
 for(const s of visible){const n=pavementShape(s,'#48555a',true);n.setAttribute('opacity',s.opacity);shell.append(n);}
 for(const f of patches){const n=pavementFillet(f,'#48555a',true);n.setAttribute('opacity',f.opacity);shell.append(n);}g.append(shell);
 // Fillets are beneath both real surfaces, so no gradient, cap, or patch
 // can cover the original road or a parking bay. Equal asphalt paints unite.
 for(let i=0;i<patches.length;i++){
  const f=patches[i];let color=f.a.color;if(f.a.color!==f.b.color){const id='wm-paving-blend-'+i,gradient=svgEl('linearGradient',{id,gradientUnits:'userSpaceOnUse',x1:f.from[0],y1:f.from[1],x2:f.to[0],y2:f.to[1]});gradient.append(svgEl('stop',{offset:'0%','stop-color':f.a.color}),svgEl('stop',{offset:'100%','stop-color':f.b.color}));defs.append(gradient);color='url(#'+id+')';}const n=pavementFillet(f,color);n.setAttribute('opacity',f.opacity);g.append(n);
 }
 // Paint derived connectors first. Native road and lot/roundabout fills are on
 // top, with independent hit targets in map object order.
 const priority=s=>s.asphalt?1:0;
 const painted=[...visible].sort((a,b)=>priority(a)-priority(b)||Number(b.kind==='connector')-Number(a.kind==='connector'));
 for(const s of painted){const e=pavementShape(s,s.color);e.setAttribute('opacity',s.opacity);g.append(e);}
 if(editor)for(const s of surfaces){if(s.kind==='connector')continue;const e=pavementShape(s,'transparent',false,true);e.setAttribute('opacity','0');g.append(e);}
 const index=roadIndex(paved),extra=visible.filter(s=>s.kind!=='road');
 for(let i=0;i<paved.length;i++){
  const o=paved[i],mark=roadStroke(o.pavingMarking||o,'marking');if(!mark)continue;
  const neighbors=new Map();for(const seg of index.byId.get(o.id)||[]){for(const other of index.query(seg.box))if(other.road.id!==o.id&&(other.road.opacity??1)>0&&!neighbors.has(other.road.id)&&neighbors.size<80)neighbors.set(other.road.id,other.road);}
  const id='wm-paving-marking-'+i,m=svgEl('mask',{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:0,y:0,width:current.canvas.width,height:current.canvas.height});m.append(rect());
  for(const r of neighbors.values())m.append(svgEl('path',{d:roadPath(r),fill:'none',stroke:'black','stroke-width':r.width+2,'stroke-linecap':'round','stroke-linejoin':'round'}));
  const own=surfaces.find(s=>s.kind==='road'&&s.id===o.id),touch=(a,b)=>a&&b&&a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
  for(const s of extra)if(touch(own?.box,s.box))m.append(pavementShape(s,'black',true));
  for(const f of patches)if(f.a.id===o.id||f.b.id===o.id)m.append(pavementFillet(f,'black',true));
  defs.append(m);mark.setAttribute('mask','url(#'+id+')');g.append(mark);
 }
 for(const s of surfaces){const o=s.object;if(s.kind==='lot'){g.append(parkingMarks(o));if(o.name)g.append(objectLabel(o,o.x,o.y+o.h/2+18));}
  if(s.kind==='roundabout'){const island=roundaboutIsland(o);if(editor){island.setAttribute('data-id',o.id);island.classList.add('editable');}g.append(island);if(o.name)g.append(objectLabel(o,o.x,o.y+o.h/2+18));}
  if(s.kind==='road'&&o.name){const b=bounds(o.points),label=objectLabel(o,b.x,b.y-o.width/2-8);label.setAttribute('opacity',String(s.opacity));g.append(label);}}
}
// Railways retain v4.9.1's existing geometry, selection and marking masks.
function appendRailRun(svg,roads,editor){
 if(!roads.length)return;const defs=svgEl('defs'),g=svgEl('g'),index=roadIndex(roads);svg.append(defs,g);for(const o of roads)g.append(roadStroke(o,'outline'));
 for(const o of roads){const p=roadStroke(o,'surface');if(editor){p.setAttribute('data-id',o.id);p.classList.add('editable');if(isSelected(o.id))p.classList.add('wm-selected');}g.append(p);}
 for(let i=0;i<roads.length;i++){const o=roads[i],p=roadStroke(o,'marking');if(p){if(roads.length>1){const neighbors=new Map();for(const seg of index.byId.get(o.id)||[])for(const other of index.query(seg.box))if(other.road.id!==o.id&&(other.road.opacity??1)>0&&!neighbors.has(other.road.id)&&neighbors.size<80)neighbors.set(other.road.id,other.road);const id='wm-rail-mask-'+i,m=svgEl('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:current.canvas.width,height:current.canvas.height});m.append(svgEl('rect',{width:current.canvas.width,height:current.canvas.height,fill:'white'}));for(const other of neighbors.values())m.append(svgEl('path',{d:roadPath(other),fill:'none',stroke:'black','stroke-width':other.width+2,'stroke-linecap':'round','stroke-linejoin':'round'}));defs.append(m);p.setAttribute('mask','url(#'+id+')');}g.append(p);}
 if(o.name){const b=bounds(o.points),label=objectLabel(o,b.x,b.y-o.width/2-8);label.setAttribute('opacity',String(o.opacity??1));g.append(label);}}
}
function makeObject(obj,ghost=false){let el;
 if(obj.kind==='shape')el=makeShape(obj);
 if(obj.kind==='stamp')el=makeStamp(obj);
 if(obj.kind==='building')el=makeBuilding(obj);
 if(obj.kind==='road')el=makeRoad(obj);
 if(el&&obj.kind!=='road'&&expandedObject(obj)&&obj.name){const wrapper=svgEl('g');wrapper.append(el,objectLabel(obj,obj.x,obj.y+obj.h/2+18));el=wrapper;}
 if(obj.kind==='stroke')el=svgEl('polyline',{points:pencilPoints(obj).map(p=>p.join(',')).join(' '),fill:'none',stroke:obj.color||'#263f4b','stroke-width':obj.width||3,...pencilAttributes(obj)});
 if(obj.kind==='text')el=svgEl('text',{x:obj.x,y:obj.y,transform:`rotate(${obj.rotation||0} ${obj.x} ${obj.y})`,fill:obj.color||'#263f4b','font-size':obj.fontSize||30,...textAttributes(obj),'dominant-baseline':'middle'},obj.text??'Location');
 if(!el)return null;
 if(ghost){el.setAttribute('opacity',String(.45*(obj.opacity??1)));if(obj.kind!=='stroke')el.setAttribute('stroke-dasharray','7 5');el.setAttribute('pointer-events','none');}
 else{if(obj.opacity!==undefined)el.setAttribute('opacity',String(obj.opacity));el.setAttribute('data-id',obj.id);el.classList.add('editable');if(isSelected(obj.id))el.classList.add('wm-selected');}
 return el;
}
function makeCanvas({annotationsOnly=false,withImage=true,ghosts=true,editorGrid=false}={}){
 const m=current,svg=svgEl('svg',{xmlns:NS,width:m.canvas.width,height:m.canvas.height,viewBox:`0 0 ${m.canvas.width} ${m.canvas.height}`});
 if(!annotationsOnly){svg.append(svgEl('rect',{width:m.canvas.width,height:m.canvas.height,fill:bgColor()}));
  if(withImage&&m.baseImage&&imageUrl)svg.append(svgEl('image',{href:imageUrl,x:0,y:0,width:m.canvas.width,height:m.canvas.height,preserveAspectRatio:'none'}));
  if(editorGrid&&m.canvas.grid&&!m.baseImage){const g=svgEl('g',{stroke:'#63788a','stroke-width':1,opacity:.20});for(let x=0;x<m.canvas.width;x+=100)g.append(svgEl('line',{x1:x,x2:x,y1:0,y2:m.canvas.height}));for(let y=0;y<m.canvas.height;y+=100)g.append(svgEl('line',{y1:y,y2:y,x1:0,x2:m.canvas.width}));svg.append(g)}
 }
 const clip=svgEl('clipPath',{id:'wm-canvas-clip'});clip.append(svgEl('rect',{width:m.canvas.width,height:m.canvas.height}));svg.append(clip);const annotations=svgEl('g',{'clip-path':'url(#wm-canvas-clip)'});svg.append(annotations);let pavementRendered=false,railsRendered=false;const layout=pavementLayout(m.objects);for(let i=0;i<m.objects.length;i++){const o=m.objects[i];if(isPavement(o)){if(!pavementRendered){appendPavement(annotations,layout,editorGrid);pavementRendered=true;}}else if(o.kind==='road'){if(!railsRendered){appendRailRun(annotations,layout.roads.filter(r=>r.style==='rail'),editorGrid);railsRendered=true;}}else{const e=makeObject(o);if(e){if(!editorGrid){e.removeAttribute('filter');e.removeAttribute('data-id');e.classList.remove('wm-selected')}annotations.append(e)}}}
 if(ghosts)for(const o of previewObjects){const e=makeObject(o,true);if(e)annotations.append(e)}
 return svg;
}
function render(){updateStampContext();updateExpandedContext();updateInspector();const stage=$('stage');stage.replaceChildren();if(!current){stage.classList.add('hidden');$('empty').classList.remove('hidden');$('fit-map').disabled=true;return}
 $('empty').classList.add('hidden');stage.classList.remove('hidden');stage.dataset.tool=tool;
 stage.setAttribute('viewBox',viewState());stage.setAttribute('preserveAspectRatio','xMidYMid meet');
 const fragment=makeCanvas({editorGrid:true});while(fragment.firstChild)stage.append(fragment.firstChild);
 $('relink').classList.toggle('hidden',!current.baseImage?.unlinked);
 $('hint').textContent=current.baseImage?.unlinked?`Unlinked • Missing ${current.baseImage.filename||'source image'}. Annotations are displayed; re-link or convert to blank.`:`${current.title} • ${current.objects.length} objects • Drag land or empty space to pan, scroll to zoom, double-click an object to edit • Esc exits drawing tools`;
 $('fit-map').disabled=false;
 drawDesignOverlay();drawSelectionOverlay();drawPlacementGhost();positionInline();updateMeta();
}
function updateMeta(){$('duplicate-map').disabled=!current||busy;if(!current){$('map-meta').textContent='No map selected';return}$('map-meta').textContent=`${current.scope} • ${current.owner} • ${current.canvas.width}×${current.canvas.height} • ${current.objects.length} objects${dirty?' • Unsaved':''}`}
function renderList(){
 const list=$('maps-list');list.replaceChildren();const filter=$('filter-scope').value,allowed=shownOwners();
 const entries=records.filter(x=>(!allowed||allowed.has(x.owner))&&(filter==='all'||x.scope===filter)).sort((a,b)=>a.owner.localeCompare(b.owner)||a.familyId.localeCompare(b.familyId)||Number(!!a.combinedOf)-Number(!!b.combinedOf)||a.title.localeCompare(b.title));
 if(!entries.length){list.textContent='No maps found. Create one to begin.';return}
 const groups=new Map();for(const r of entries){const key=JSON.stringify([r.scope,r.owner]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
 for(const family of groups.values()){
  const wrap=document.createElement('section');wrap.className='map-family';
  const label=document.createElement('div');label.className='map-family-heading';
  label.textContent=readableOwner(family[0].scope,family[0].owner);wrap.append(label);
  for(const r of family){const b=document.createElement('button');b.className=`map-card ${r.combinedOf?'combined-map-card ':''}${current?.id===r.id?'active':''}`;
   const strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=r.title;
   small.textContent=(r.combinedOf?'Combined copy':r.originId?'Independent copy':'Original map');
   b.append(strong,small);b.onclick=()=>selectMap(r.id);wrap.append(b)}list.append(wrap);
 }
}
async function refreshList(){renderList()}
async function setImageUrl(){if(imageUrl){URL.revokeObjectURL(imageUrl);imageUrl=null}if(!current?.baseImage||current.baseImage.unlinked)return;const mapId=current.id,expected=current.baseImage.storageFile;try{const f=await readBytes(await imgDir(),expected);if(current?.id===mapId&&current.baseImage?.storageFile===expected)imageUrl=URL.createObjectURL(f)}catch{if(current?.id!==mapId||current.baseImage?.storageFile!==expected)return;current.baseImage.unlinked=true;current.baseImage.storageFile=null;notify('Map annotations recovered, but the original image is unavailable. Re-link it when ready.',8500)}}
async function selectMap(mid){finishInline(true);commitLiveEdit();if(current?.id===mid)return;if(gesture||designPoints.length)return notify('Finish or cancel your drawing before changing maps.');await saveNow();if(dirty){notify('Unsaved changes must be resolved before switching maps. Export emergency recovery if needed.',9000);return}
 try{const loaded=await loadMap(mid);resetDesign();current=loaded;history=[];future=[];previewObjects=[];setSelection([]);copiedAnnotation=null;pasteAnchor=null;await setImageUrl();fit();renderList();$('emergency-save').disabled=false;status(`Loaded • ${current.title}`)}catch(e){notify(e.message,9000)}
}
async function saveNew(m,image=null,originalImageFilename=null){validate(m);if(records.some(r=>r.id===m.id))throw Error('Duplicate map identity');
 if(image){await saveImageFor(m,image);if(originalImageFilename)m.baseImage.filename=originalImageFilename}
 await writeMap(m);resetDesign();current=m;history=[];future=[];setSelection([]);copiedAnnotation=null;pasteAnchor=null;dirty=false;sessionRecovery.set(m.id,stripImageBytes(m));$('filter-scope').value=m.scope;await setImageUrl();fit();renderList();$('emergency-save').disabled=false;status('Saved • new map');
}
async function saveImageFor(map,file){const mime=fileMime(file);if(!['image/png','image/jpeg','image/webp'].includes(mime))throw Error('Only PNG, JPEG, and WebP are supported');if(file.size>64*1024*1024)throw Error('Image too large (64 MiB limit)');
 const bytes=await file.arrayBuffer();const hash=await sha(bytes),storageFile=`${map.id}.${mime==='image/png'?'png':mime==='image/webp'?'webp':'jpg'}`;
 const target=await imgDir();const handle=await getFile(target,storageFile,true),writer=await handle.createWritable();await writer.write(bytes);await writer.close();if(await sha(await (await handle.getFile()).arrayBuffer())!==hash)throw Error('Image write verification failed');
 const img=await createImageBitmap(file);map.baseImage={filename:file.name,sha256:hash,width:img.width,height:img.height,mime,storageFile,unlinked:false};img.close();
}
let lockedListMap=null,lockedListSignature='',lockedListLimit=100;
function refreshLockedList(force=false){
 if(lockedListMap!==current?.id){lockedListMap=current?.id;lockedListSignature='';lockedListLimit=100;$('wm-locked-search').value='';$('wm-locked-kind').value='all';}
 if(!$('wm-lock-menu').open&&!force)return;
 const entries=filterLockedEntries(lockedAssetEntries(current?.objects||[]),$('wm-locked-search').value,$('wm-locked-kind').value||'all'),visible=entries.slice(0,lockedListLimit);
 const signature=JSON.stringify([lockedListMap,visible,entries.length,[...selectionIds()]]);if(!force&&signature===lockedListSignature)return;lockedListSignature=signature;
 const list=$('wm-locked-list'),mapId=lockedListMap;list.replaceChildren();
 for(const item of visible){
  const row=document.createElement('div');row.className='wm-locked-row';
  const locate=document.createElement('button');locate.type='button';locate.dataset.locateLocked=item.id;locate.title='Locate '+item.title;locate.setAttribute('aria-label','Locate '+item.title);locate.setAttribute('aria-pressed',String(isSelected(item.id)));
  const title=document.createElement('span'),detail=document.createElement('small');title.textContent=item.title;detail.textContent=item.detail;locate.append(title,detail);locate.onclick=()=>locateLockedAsset(item.id,false,mapId);
  const unlock=document.createElement('button');unlock.type='button';unlock.dataset.unlockLocked=item.id;unlock.textContent='Unlock';unlock.title='Locate and unlock '+item.title;unlock.setAttribute('aria-label',unlock.title);unlock.onclick=()=>locateLockedAsset(item.id,true,mapId);row.append(locate,unlock);list.append(row);
 }
 $('wm-locked-results').textContent=entries.length?('Showing '+visible.length+' of '+entries.length+' locked assets'):'No matching locked assets.';
 $('wm-locked-more').classList.toggle('hidden',visible.length===entries.length);
}
function locateLockedAsset(id,unlock=false,mapId=current?.id){
 if(!current||current.id!==mapId||gesture||!['navigate','edit-points'].includes(tool))return;
 finishInline(true);commitLiveEdit();const o=current.objects.find(x=>x.id===id&&objectLocked(x));if(!o)return refreshLockedList(true);
 setSelection([id]);clearCurveSelection();tool='edit-points';hoverPoint=null;pan=focusAssetView(assetBounds(o),pan,current.canvas);$('wm-lock-menu').open=false;inspectorSignature='';
 if(unlock){const before=structuredClone(current);o.locked=false;if(commitGesture(before))notify('Asset unlocked.');}
 render();focusStage();
}
function setSelectedLocks(locked){
 finishInline(true);commitLiveEdit();const objects=selectedObjects();if(!objects.length||gesture)return;
 const before=structuredClone(current);for(const o of objects)if(objectLocked(o)!==locked)o.locked=locked;clearCurveSelection();commitGesture(before);inspectorSignature='';$('wm-lock-menu').open=false;render();focusStage();
}
function toggleObjectLock(){const objects=selectedObjects();if(objects.length)setSelectedLocks(!objects.every(objectLocked));}
function setAllObjectLocks(locked){
 if(!current||gesture||!['navigate','edit-points'].includes(tool))return;
 finishInline(true);commitLiveEdit();$('wm-lock-menu').open=false;
 const targets=current.objects.filter(o=>objectLocked(o)!==locked);if(!targets.length){render();return;}
 const before=structuredClone(current);for(const o of targets)o.locked=locked;
 clearCurveSelection();const committed=commitGesture(before);inspectorSignature='';render();focusStage();
 if(committed)notify(`${targets.length} asset${targets.length===1?'':'s'} ${locked?'locked':'unlocked'}.`);
}
function activateEdit(o=selectedObject(),inline=false){if(!o)return requestTool('edit-points');setSelection([o.id]);changeTool('edit-points');expandInspector();if(inline&&o.kind==='text'&&!objectLocked(o))openInlineText(o,false);else{render();focusStage();}}
function changeTool(v){finishInline(true);commitLiveEdit();closeMapMenus(document);hoverPoint=null;clearDesignDraft();tool=v;clearCurveSelection();$('design-panel').classList.toggle('hidden',tool!=='design');$('stage').dataset.tool=tool;updateRail();if(tool==='design')updateDesignUI();render()}
const placementPrefs=new Map();
function requestTool(v,mode=null){
 if(!current)return notify('Open or create a map first.');
 finishInline(true);commitLiveEdit();
 if(gesture)return notify('Finish the current gesture first.');
 if(tool==='design'&&designPoints.length){
  if(['measure','calibrate'].includes(designMode()))clearDesignDraft();
  else{finishDesign();if(designPoints.length)return notify('Finish a valid drawing, or cancel it before switching tools.');}
 }
 if(mode&&designMode()!==mode){$('design-tool').value=mode;setDesignColorForMode();}
 if(v!=='navigate'&&v!=='edit-points')setSelection([]);else if(v==='navigate'&&selectedObjects().length===1)setSelection(navigationIds([...selectionIds()]));
 if(['pencil','text','stamp'].includes(tool)&&tool!==v)placementPrefs.set(tool,{color:$('draw-color').value,opacity:$('wm-placement-opacity').value,rotation:$('wm-placement-rotation').value});
 if(['pencil','text','stamp'].includes(v)&&tool!==v){const pref=placementPrefs.get(v);$('draw-color').value=pref?.color||(v==='stamp'&&placementKind==='building'?buildingColor(placementBuilding):'#394c55');$('wm-placement-opacity').value=pref?.opacity||'100';$('wm-placement-rotation').value=pref?.rotation||'0';syncPair('wm-placement-opacity');syncPair('wm-placement-rotation');}
 changeTool(v);focusStage();
}
function updateRail(){const m=designMode();document.querySelectorAll('.wm-rail button[data-tool],.wm-rail button[data-design]').forEach(b=>{const d=b.dataset.design,match=d==='landmass'?generatedMode(m)||['custom-land','custom-water'].includes(m):d==='building'?['building','custom-building','custom-parking'].includes(m):d==='measure'?['measure','calibrate'].includes(m):d===m;const active=b.dataset.tool===tool||(tool==='design'&&d&&match);b.classList.toggle('active',Boolean(active));b.setAttribute('aria-pressed',String(Boolean(active)))})}
function clickStage(e){
 if(!current||skipNextStageClick){skipNextStageClick=false;return;}const p=pos(e),target=objectTarget(e);
 if(tool==='text'){
  if(target?.kind==='text'){activateEdit(target,true);return;}
  if(current.objects.length>=15000)return notify('Map object safety limit reached.');
  const before=structuredClone(current),obj={id:id(),kind:'text',x:p.x,y:p.y,source:null,text:'',...placementTextStyle()};
  placementPrefs.set('text',{color:$('draw-color').value,opacity:$('wm-placement-opacity').value,rotation:$('wm-placement-rotation').value});current.objects.push(obj);setSelection([obj.id]);openInlineText(obj,true,before);return;
 }
 if(tool==='stamp'){
  hoverPoint=null;const obj=placementAssetObject(p);if(addDesignObject(obj)){setSelection([obj.id]);if(!$('wm-stamp-repeat').checked)changeTool('navigate');else render();}
 }
}
/* v4.2.1 pointer state machine. Keep the SVG tree in place during gestures.
   Capturing + rebuilding that tree was cancelling/retargeting input on some browsers. */
function objectTarget(e,through=false){
 const lookup=node=>{const el=node?.closest?.('[data-id]');return el&&current?.objects.find(o=>o.id===el.getAttribute('data-id'));};
 const direct=lookup(e.target);if(!through||!current)return direct;
 // Parking bay geometry resolves overlapping stroke hit regions and edit handles.
 const p=pos(e);let best=null,score=Infinity;
 for(let i=current.objects.length-1;i>=0;i--){const o=current.objects[i];if(o.kind!=='building'||o.asset!=='parking-space')continue;const [x,y]=worldToPoint(o,p);
  if(Math.abs(x)<=.5+1e-7&&Math.abs(y)<=.5+1e-7){const d=x*x+y*y;if(d<score){best=o;score=d;}}}
 if(best&&(!direct||direct.kind==='road'||direct.kind==='shape'||isParkingAsset(direct.asset)))return best;if(direct)return direct;
 for(const el of document.elementsFromPoint?.(e.clientX,e.clientY)||[]){const o=lookup(el);if(o)return o;}return null;
}
function eraseTarget(e){
 const direct=objectTarget(e);if(direct)return direct;
 // A thin hand-drawn stroke should be erasable even when the click misses its line by a few pixels.
 if(!current)return null;
 const p=pos(e),rect=$('stage-wrap').getBoundingClientRect();
 const tolerance=numberIn('wm-erase-radius',3,40,10)*pan.w/Math.max(1,rect.width),limit=tolerance*tolerance;
 let best=null,bestD=limit;
 for(let i=current.objects.length-1;i>=0;i--){const obj=current.objects[i];if(obj.kind!=='stroke'||objectLocked(obj))continue;
  const pts=pencilPoints(obj);for(let k=1;k<pts.length;k++){
   const [ax,ay]=pts[k-1],[bx,by]=pts[k],dx=bx-ax,dy=by-ay;
   const t=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.y-ay)*dy)/(dx*dx+dy*dy||1)));
   const dist=(p.x-ax-t*dx)**2+(p.y-ay-t*dy)**2;
   if(dist<bestD){best=obj;bestD=dist}
  }
 }return best;
}
function updateStampContext(){
 const selected=selectedObject();
 const isStamp=selected?.kind==='stamp';
 if(isStamp)document.querySelector('.main')?.style.setProperty('--stamp-context-top',Math.ceil($('toolbar').getBoundingClientRect().height+7)+'px');
 $('stamp-context').classList.toggle('hidden',!isStamp);
 if(isStamp)$('stamp-scale').textContent=Math.round((selected.scale||1)*100)+'%';
}
function selectVisual(){for(const node of $('stage').querySelectorAll('[data-id]'))node.classList.toggle('wm-selected',isSelected(node.getAttribute('data-id')));updateStampContext();updateExpandedContext();updateInspector();$('stage').querySelector('[data-design-overlay]')?.remove();drawDesignOverlay();drawSelectionOverlay()}
function updateObjectVisual(obj){
 const node=Array.from($('stage').querySelectorAll('[data-id]')).find(n=>n.getAttribute('data-id')===obj.id);
 if(!node)return;
 if(obj.kind==='stamp')node.setAttribute('transform',`translate(${obj.x} ${obj.y}) rotate(${obj.rotation||0}) scale(${obj.scale||1})`);
 else if(obj.kind==='shape')node.setAttribute('transform',`translate(${obj.x} ${obj.y}) rotate(${obj.rotation||0}) scale(${obj.w} ${obj.h})`);
 else if(obj.kind==='text'){node.setAttribute('x',obj.x);node.setAttribute('y',obj.y);node.setAttribute('transform',`rotate(${obj.rotation||0} ${obj.x} ${obj.y})`)}
 else if(obj.kind==='stroke')node.setAttribute('points',obj.points.map(p=>p.join(',')).join(' '));
}
/* Default navigation: drag empty space (or an unselected object) to pan.
   Double-click enables an object for moving; a blank click deselects it. */
function pointerDown(e){
 if(!current||gesture||(e.button!==0&&!(e.button===1&&['navigate','edit-points'].includes(tool))))return;
 finishInline(true);commitLiveEdit();focusStage();
 if(['navigate','edit-points'].includes(tool)&&(panHeld||e.button===1)){const matrix=$('stage').getScreenCTM();gesture={type:'pan',explicit:true,px:e.clientX,py:e.clientY,initial:{...pan},scale:matrix?Math.hypot(matrix.a,matrix.b):null,moved:false,pointerId:e.pointerId};e.preventDefault();$('stage').setPointerCapture(e.pointerId);return;}
 if(['navigate','edit-points'].includes(tool)&&(e.ctrlKey||e.metaKey)){
  const obj=objectTarget(e,true);lastClickedObjectId=obj?.id||null;
  gesture={type:'selection-toggle',clickedObject:obj?.id||null,pointerId:e.pointerId,px:e.clientX,py:e.clientY,moved:false};e.preventDefault();$('stage').setPointerCapture(e.pointerId);return;
 }
 const groupCorner=e.target.closest?.('[data-group-corner]'),group=selectedObjects();
 if(tool==='edit-points'&&groupCorner&&group.length>1&&!group.some(objectLocked)){
  const [sx,sy]=groupCorner.dataset.groupCorner.split(',').map(Number),frame=groupFrame(group),p=pos(e),corner=framePoint(frame,sx<0?frame.left:frame.right,sy<0?frame.top:frame.bottom);
  gesture={type:'group-transform',sx,sy,frame,originals:structuredClone(group),before:structuredClone(current),offset:{x:corner[0]-p.x,y:corner[1]-p.y},keep:$('wm-group-keep').checked,pointerId:e.pointerId,moved:false};e.preventDefault();$('stage').setPointerCapture(e.pointerId);return;
 }
 const handle=e.target.closest?.('[data-transform-corner]'),mid=e.target.closest?.('[data-road-midpoint]'),node=e.target.closest?.('[data-point]'),control=e.target.closest?.('[data-curve-handle]');
 if(tool==='edit-points'&&handle&&selectedObject()&&!objectLocked(selectedObject())&&!designPoints.length){const [sx,sy]=handle.dataset.transformCorner.split(',').map(Number),start=pos(e),corner=transformCorner(selectedObject(),sx,sy);gesture={keepProportions:resizeContext(selectedObject()).keep,offset:{x:corner.x-start.x,y:corner.y-start.y},type:'transform',obj:selectedId,before:structuredClone(current),original:structuredClone(selectedObject()),sx,sy,pointerId:e.pointerId,moved:false};e.preventDefault();$('stage').setPointerCapture(e.pointerId);return;}
 if(tool==='edit-points'&&(mid||node||control)&&selectedObject()&&!objectLocked(selectedObject())&&!designPoints.length){designPointerDown(e);return;}
 if(tool==='design'){designPointerDown(e);return;}
 if(tool==='erase'){
  const obj=eraseTarget(e);if(!obj)return;if(objectLocked(obj))return notify('Unlock this asset before erasing it.');
  e.preventDefault();checkpoint();current.objects=current.objects.filter(o=>o.id!==obj.id);
  pruneSelection();changed();render();return;
 }
 if(['navigate','edit-points'].includes(tool)){
  const obj=objectTarget(e,true);lastClickedObjectId=obj?.id||null;
  if(obj&&!objectLocked(obj)){
   if(!isSelected(obj.id)){clearCurveSelection();setSelection(tool==='navigate'?navigationIds([obj.id]):[obj.id]);selectVisual();}
   let ids=[...selectionIds()];if(railRoad(obj))ids=[...new Set([...ids,...linkedIds(current.objects,[obj.id]),...railComponent([obj.id],current.objects,.05)])];
   if(current.objects.filter(o=>ids.includes(o.id)).every(o=>!objectLocked(o)))gesture={type:'move',ids,start:pos(e),moved:false};
  }
  if(!gesture){const matrix=$('stage').getScreenCTM();gesture={type:tool==='navigate'?'pan':'edit-idle',px:e.clientX,py:e.clientY,initial:{...pan},moved:false,scale:matrix?Math.hypot(matrix.a,matrix.b):null,clickedObject:obj?.id||null};}
 }else if(tool==='pencil'){
  const p=pos(e);draft={id:id(),kind:'stroke',points:[[p.x,p.y]],...placementPencilStyle(),source:null};
  gesture={type:'draw',preview:makeObject(draft)};gesture.preview.removeAttribute('data-id');gesture.preview.setAttribute('pointer-events','none');$('stage').append(gesture.preview);
 }
 if(!gesture)return;
 gesture.pointerId=e.pointerId;e.preventDefault();$('stage').setPointerCapture(e.pointerId);
}
function pointerMove(e){
 if(!current)return;if(gesture?.pointerId!=null&&gesture.pointerId!==e.pointerId)return;if(!gesture){hoverPoint=pos(e);drawPlacementGhost();return;}
 if(gesture.type==='selection-toggle'||gesture.type==='edit-idle'){gesture.moved=Math.hypot(e.clientX-gesture.px,e.clientY-gesture.py)>8;return;}
 if(gesture.type==='group-transform'){const g=gesture,p=pos(e),next=scaleGroupCorner(g.originals,g.frame,g.sx,g.sy,{x:p.x+g.offset.x,y:p.y+g.offset.y},g.keep);replaceGroup(next);g.moved=true;render();return;}
 if(gesture.type==='transform'){if(e.pointerId!==gesture.pointerId)return;const p=pos(e),next=scaleFromCorner(gesture.original,gesture.sx,gesture.sy,{x:p.x+gesture.offset.x,y:p.y+gesture.offset.y},gesture.keepProportions);current.objects=current.objects.map(o=>o.id===next.id?next:o);gesture.moved=true;render();syncSelectionFields(next);return;}
 if(gesture.type==='design-place'&&e.pointerId!==gesture.pointerId)return;
 if(gesture.type.startsWith('design-')){designPointerMove(e);return;}
 if(gesture.type==='pan'){
  if(!gesture.moved&&Math.hypot(e.clientX-gesture.px,e.clientY-gesture.py)<3)return;
  gesture.moved=true;$('stage').classList.add('dragging');
  const rect=$('stage-wrap').getBoundingClientRect();
  const scale=gesture.scale||Math.min(rect.width/gesture.initial.w,rect.height/gesture.initial.h)||1;pan.x=gesture.initial.x-(e.clientX-gesture.px)/scale;
  pan.y=gesture.initial.y-(e.clientY-gesture.py)/scale;
  $('stage').setAttribute('viewBox',viewState());return;
 }
 const p=pos(e);
 if(gesture.type==='draw'){
  const pts=draft.points,last=pts[pts.length-1];
  if(Math.hypot(p.x-last[0],p.y-last[1])>Math.max(.15,pointRadius()*.24)){if(pts.length>=MAX_POINTS){const reduced=pts.filter((_,i)=>i%2===0||i===pts.length-1);draft.points=reduced;}draft.points.push([Math.round(p.x*100)/100,Math.round(p.y*100)/100]);gesture.preview.setAttribute('points',pencilPoints(draft).map(v=>v.join(',')).join(' '));}
 }else if(gesture.type==='move'){
  const dx=p.x-gesture.start.x,dy=p.y-gesture.start.y;
  if(!gesture.moved&&Math.hypot(dx,dy)<1)return;
  if(!gesture.moved){
   const ids=new Set(gesture.ids),targets=current.objects.filter(o=>ids.has(o.id));
   if(targets.some(objectLocked))return;
   gesture.before=structuredClone(current);gesture.originals=new Map(targets.map(o=>[o.id,structuredClone(o)]));gesture.moved=true;
  }
  current.objects=current.objects.map(o=>gesture.originals.has(o.id)?translateAsset(gesture.originals.get(o.id),dx,dy):o);
  render();syncSelectionFields(selectedObject());
 }
}
function pointerUp(e){
 if(!gesture||gesture.pointerId!=null&&gesture.pointerId!==e.pointerId)return;
 if(gesture.type==='transform'||gesture.type==='group-transform'){if(e.pointerId!==gesture.pointerId)return;const g=gesture;gesture=null;if($('stage').hasPointerCapture(e.pointerId))$('stage').releasePointerCapture(e.pointerId);if(g.moved)commitGesture(g.before);render();return;}
 if(gesture.type==='design-place'&&e.pointerId!==gesture.pointerId)return;
 if(gesture.type.startsWith('design-')){designPointerUp(e);return;}
 let needsRender=false,needsSelectionVisual=false;
 if(gesture.type==='selection-toggle'){if(Math.hypot(e.clientX-gesture.px,e.clientY-gesture.py)<=8&&gesture.clickedObject){const ids=new Set(selectionIds());const linked=tool==='navigate'?navigationIds([gesture.clickedObject]):[gesture.clickedObject],remove=ids.has(gesture.clickedObject);for(const id of linked)remove?ids.delete(id):ids.add(id);setSelection(ids);clearCurveSelection();needsSelectionVisual=true;}}
 else if(gesture.type==='draw'&&draft){
  if(draft.points.length>1&&draft.points.length<MAX_POINTS){const p=pos(e),last=draft.points.at(-1);if(Math.hypot(p.x-last[0],p.y-last[1])>.01)draft.points.push([p.x,p.y]);}
  if(draft.points.length===1)draft.points.push([draft.points[0][0]+1,draft.points[0][1]+1]);
  const obj=draft;draft=null;gesture.preview?.remove?.();addDesignObject(obj);needsRender=true;
 }else if(gesture.type==='move'&&gesture.moved){commitGesture(gesture.before);needsRender=true;}
 else if(['pan','edit-idle'].includes(gesture.type)&&!gesture.moved&&!gesture.explicit){const next=gesture.clickedObject||null;if(!next||!isSelected(next)||tool==='edit-points'){clearCurveSelection();setSelection(next?(tool==='navigate'?navigationIds([next]):[next]):[]);needsSelectionVisual=true;}}
 gesture=null;if(e?.pointerId!=null&&$('stage').hasPointerCapture(e.pointerId))$('stage').releasePointerCapture(e.pointerId);$('stage').classList.remove('dragging');
 // Keep SVG nodes stable across both clicks: replacing them here swallows native double-click events.
 if(needsRender)render();else if(needsSelectionVisual)selectVisual();
}
function wheel(e){if(!current)return;e.preventDefault();if(gesture)return;const pointer=pos(e),scale=e.deltaY>0?1.15:.87;const nw=Math.max(current.canvas.width*.01,Math.min(current.canvas.width*10,pan.w*scale)),nh=pan.h*nw/pan.w;const fx=(pointer.x-pan.x)/pan.w,fy=(pointer.y-pan.y)/pan.h;pan={x:pointer.x-fx*nw,y:pointer.y-fy*nh,w:nw,h:nh};render()}
function duplicateSelection(objects){
 if(!current||!objects.length)return null;
 if(current.objects.length+objects.length>15000){notify('Map object safety limit reached.');return null;}
 const before=structuredClone(current),copies=duplicateAssets(objects,current.canvas,id);
 current.objects.push(...copies);
 if(!commitGesture(before))return null;
 setSelection(copies.map(o=>o.id));clearCurveSelection();render();return copies;
}
function pasteAnnotation(){
 if(!current||!copiedAnnotation)return;
 const copies=duplicateSelection(pasteAnchor||copiedAnnotation);
 if(copies)pasteAnchor=structuredClone(copies);
}
function copySelected(){
 const objects=selectedObjects();if(!objects.length)return false;
 copiedAnnotation=structuredClone(objects);pasteAnchor=null;notify(objects.length+' asset'+(objects.length===1?'':'s')+' copied. Press V or Ctrl+V to paste.');return true;
}
function adjustSelected(action){
 finishInline(true);commitLiveEdit();
 if(gesture||designPoints.length)return notify('Finish or cancel your drawing before editing objects.');
 if(action==='copy'){if(!copySelected())notify('Select an asset first.');return;}
 if(action==='paste'){if(!copiedAnnotation)return notify('Copy an asset first.');if(tool!=='navigate')changeTool('navigate');pasteAnnotation();return;}
 const objects=selectedObjects();if(!objects.length)return notify('Select an asset first.');
 if(action==='duplicate'){duplicateSelection(objects);return;}
 if(objects.some(objectLocked))return notify('Unlock all selected assets before changing or deleting them.');
 const before=structuredClone(current);
 if(action==='delete'){const ids=new Set(selectionIds());current.objects=current.objects.filter(o=>!ids.has(o.id));}
 else{
  if(objects.length!==1)return notify('Select one asset for individual adjustments.');
  const obj=objects[0];
  if(action==='rotate'){if(obj.kind==='road')rotateRoad(obj,15);else obj.rotation=((obj.rotation||0)+15)%360;}
  else if(action==='enlarge'||action==='shrink')resizeAnnotation(obj,action);
 }
 if(commitGesture(before))pruneSelection();render();
}
function zoom(f){if(!current)return;pan={x:pan.x+pan.w*(1-f)/2,y:pan.y+pan.h*(1-f)/2,w:pan.w*f,h:pan.h*f};render()}
async function makeNewMap(){finishInline(true);commitLiveEdit();if(gesture||designPoints.length)return notify('Finish or cancel your drawing first.');if(!work){notify('Choose a folder first');return}$('dlg-new').showModal()}
function askImage(){return new Promise(resolve=>{const inp=$('pick-image');inp.value='';inp.onchange=()=>resolve(inp.files?.[0]||null);inp.oncancel=()=>resolve(null);inp.click();})}
async function finishNew(dialog){
 const title=sanitize($('new-title').value),scope=$('new-scope').value,owner=currentOwner('new'),mode=$('new-mode').value;
 const width=Number($('new-width').value),height=Number($('new-height').value);
 if(!title||!owner){notify('Enter a map and novel/series name');return}if(!Number.isInteger(width)||!Number.isInteger(height)||width<100||height<100||width>12000||height>12000){notify('Choose canvas dimensions from 100 to 12000');return}
 const map=newMap({title,scope,owner,width,height,background:$('new-background').value,outline:mode==='image'?'none':$('new-outline').value});map.canvas.grid=mode==='blank'&&$('new-grid').checked;
 let image=null;if(mode==='image'){try{image=await askImage();if(!image)return;image=await prepareMapImage(image);const dummy=await createImageBitmap(image);map.canvas.width=dummy.width;map.canvas.height=dummy.height;dummy.close();if(map.canvas.width>12000||map.canvas.height>12000||map.canvas.width<100||map.canvas.height<100)throw Error('Image must be 100–12000 pixels on each side.');}catch(e){notify(e.message,10000);return}}
 await saveNow();if(dirty)return;
 try{await saveNew(map,image);dialog.close()}catch(e){notify(e.message,10000)}
}
let copyCombined=false,copySameOwner=false;
function openCopy(combined=false,sameOwner=false){finishInline(true);commitLiveEdit();if(!current||busy||gesture||designPoints.length)return notify('Finish or cancel your drawing before copying a map.');copyCombined=combined;copySameOwner=sameOwner;$('copy-heading').textContent=combined?'Create independent combined version':sameOwner?'Duplicate map':'Copy map to destination';$('copy-title').value=combined?`${current.title} (Combined)`:`${current.title} (Copy)`;$('copy-scope').value=combined?'series':current.scope;if(attached){chooseAttachedOwner('copy');$('copy-owner-select').value=ownerOptions($('copy-scope').value).some(x=>x.id===current.owner)?current.owner:(ownerOptions($('copy-scope').value)[0]?.id||'')}else $('copy-owner').value=current.owner;$('copy-scope').disabled=sameOwner;$(attached?'copy-owner-select':'copy-owner').disabled=sameOwner;$('dlg-copy').showModal()}
async function doCopy(){if(!current||busy)return;
 const sourceId=current.id,title=sanitize($('copy-title').value),scope=copySameOwner?current.scope:$('copy-scope').value,owner=copySameOwner?current.owner:currentOwner('copy'),combined=copyCombined;
 if(!title||!owner)return notify('Enter a destination and title');if(combined&&scope!=='series')return notify('Combined versions belong to a series');
 await saveNow();if(dirty||busy||!current||current.id!==sourceId)return notify('Save the original map before duplicating it.',9500);
 busy=true;const buttons=[...$('form-copy').querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);const source=structuredClone(current);
 try{const map=duplicateMap(source,{scope,owner,title,combined});
  let image=null;if(source.baseImage&&!source.baseImage.unlinked){image=await readBytes(await imgDir(),source.baseImage.storageFile);if(await sha(await image.arrayBuffer())!==source.baseImage.sha256)throw Error('Source image changed. Re-link the original before copying.');}
  else if(source.baseImage){map.baseImage={...map.baseImage,unlinked:true,storageFile:null}}
  await saveNew(map,image,source.baseImage?.filename);$('dlg-copy').close();notify('Independent map copy saved; the original was not changed.')
 }catch(e){notify(e.message,9500)}finally{busy=false;buttons.forEach(b=>b.disabled=false);updateMeta();}
}
function listSources(){const sel=$('combine-source');sel.replaceChildren();const allowed=shownOwners();for(const r of records){if(r.id===current.id||(allowed&&!allowed.has(r.owner)))continue;const m=allMaps.get(r.id);if(!m||!compatible(current,m))continue;const op=document.createElement('option');op.value=r.id;op.textContent=`${r.title} (${r.scope}: ${r.owner})`;sel.append(op)}return sel.options.length}
async function openCombine(){if(!current)return;if(current.scope!=='series'||!current.combinedOf)return notify('Create a separate Combined Copy of a series map before importing book annotations. The original series map stays untouched.',9500);await saveNow();if(dirty)return;for(const r of records)await loadMap(r.id);if(!listSources())return notify('No compatible maps. Copy a map into another book or series first.');$('combine-mode').value='all';updateCombine();$('dlg-combine').showModal()}
function selectedSource(){return allMaps.get($('combine-source').value)}
function updateCombine(){const src=selectedSource(),box=$('combine-picks');box.replaceChildren();previewObjects=[];
 if(!src){render();return}const selected=$('combine-mode').value==='selected';box.classList.toggle('hidden',!selected);
 for(let i=0;i<src.objects.length;i++){
  const o=src.objects[i],row=document.createElement('label'),cb=document.createElement('input'),txt=document.createElement('span');cb.type='checkbox';cb.value=o.id;cb.checked=true;cb.addEventListener('change',previewCombine);txt.textContent=`${i+1}. ${o.kind}${o.text?' — '+o.text.slice(0,30):o.asset?' — '+o.asset:''}`;row.className='pickrow';row.append(cb,txt);box.append(row);
 }
 previewCombine();
}
function chosenIds(){const src=selectedSource();if(!src)return[];return $('combine-mode').value==='all'?src.objects.map(x=>x.id):[...$('combine-picks').querySelectorAll('input:checked')].map(x=>x.value)}
function previewCombine(){const src=selectedSource();if(!src)return;const wanted=new Set(chosenIds());const existing=new Set(current.objects.filter(x=>x.source).map(x=>`${x.source.mapId}:${x.source.objectId}`));previewObjects=src.objects.filter(x=>wanted.has(x.id)).filter(o=>{const source=o.source||{mapId:src.id,objectId:o.id};return !existing.has(`${source.mapId}:${source.objectId}`)});
 $('combine-preview').textContent=`Preview: ${previewObjects.length} additions from ${src.objects.length} source annotations, shown faintly on the map. Previously imported objects are skipped.`;render()}
async function doCombine(){const src=selectedSource();if(!src)return;const ids=chosenIds();if(!ids.length)return notify('No annotations selected');
 try{const before=structuredClone(current),result=combine(current,src,ids);if(!result.added){notify(`No new annotations to import (${result.skipped} duplicates).`);return}
  await saveRevision(before,'before-combine');checkpoint();current=result.map;previewObjects=[];changed();render();$('dlg-combine').close();notify(`Imported ${result.added} object(s) as one undoable action. ${result.skipped} duplicate(s) skipped.`)}
 catch(e){notify(e.message,9500)}
}
async function saveRevision(map,reason){const dir=await revDir();const filename=`${map.id}--${Date.now()}--${reason}.json`;await writeVerified(dir,filename,jsonText(map))}
function relinkDialog(){if(!current?.baseImage?.unlinked)return; $('expected-filename').textContent=current.baseImage.filename||'(unknown)';$('dlg-relink').showModal()}
async function doRelink(){const original=current.baseImage;const file=await askImage();if(!file)return;const hash=await sha(await file.arrayBuffer());if(hash!==original.sha256)return notify('Image fingerprint does not match the original. Nothing was replaced. Please choose the original file.',11000);
 checkpoint();await saveImageFor(current,file);changed();await setImageUrl();render();$('dlg-relink').close();notify('Original image successfully re-linked.')}
function toBlank(reset=false){if(!current)return;const msg=reset?'Discard every recovered annotation and start a new blank canvas? A revision copy will be saved first.':'Convert this map to a blank canvas while keeping all recovered annotations?';if(!confirm(msg))return;
 const before=structuredClone(current);saveRevision(before,reset?'before-reset':'before-convert').then(()=>{checkpoint();current.baseImage=null;if(reset)current.objects=[];changed();setImageUrl().then(render);$('dlg-relink').close();notify(reset?'New blank map created.':'Converted to blank canvas; recovered work retained.')}).catch(e=>notify('Revision backup failed; no changes were made. '+e.message))}
function downloadBlob(blob,name){const link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function safeName(s){return s.replace(/[^a-zA-Z0-9_-]+/g,'_').slice(0,90)||'World_Map'}
async function emergency(){finishInline(true);commitLiveEdit();if(!current)return;const payload={type:'character-bookshelf-world-map-recovery',schema:SCHEMA,exportedAt:new Date().toISOString(),notice:'Image bytes deliberately excluded',map:stripImageBytes(current)};
 downloadBlob(new Blob([jsonText(payload)],{type:'application/json'}),`${safeName(current.title)}_Emergency_Annotations.json`);notify('Emergency file downloaded. Source image excluded. Keep it somewhere safe.');}
async function restoreEmergency(file){try{const payload=JSON.parse(await file.text());if(payload.type!=='character-bookshelf-world-map-recovery')throw Error('Not a World Maps emergency file');const m=recoverMap(payload.map);validate(m);m.id=id();m.title=`${m.title} (Recovered)`;m.createdAt=new Date().toISOString();m.updatedAt=m.createdAt;await saveNow();if(dirty)return;await saveNew(m,null);notify('Annotations restored. Re-upload the original source image if this map is Unlinked.',9000)}catch(e){notify(e.message,10000)}}
async function imageData(file){return new Promise((res,rej)=>{const r=new FileReader();r.onerror=()=>rej(r.error);r.onload=()=>res(r.result);r.readAsDataURL(file)})}
async function exportSvg({annotationsOnly=false}={}){
 if(!current)return '';const exportObjects=structuredClone(current.objects),baseImage=structuredClone(current.baseImage);const tree=makeCanvas({annotationsOnly,withImage:!annotationsOnly,ghosts:false,editorGrid:false});
 tree.querySelectorAll('.stamp-hit').forEach(n=>n.remove());
 if(!annotationsOnly&&baseImage&&!baseImage.unlinked){const img=tree.querySelector('image');if(img){const f=await readBytes(await imgDir(),baseImage.storageFile);img.setAttribute('href',await imageData(f))}}
 else if(!annotationsOnly&&baseImage?.unlinked){notify('Original image missing: exporting annotations on their canvas background.',8500)}
 // Embed only the OFL faces actually used in this map. Device font files are never read.
 const fontAssets=await fontExportData(exportObjects,async path=>{const response=await fetch(path);if(!response.ok)throw Error('Missing bundled map font: '+path);return imageData(new Blob([await response.arrayBuffer()],{type:'font/ttf'}));},async path=>{const response=await fetch(path);if(!response.ok)throw Error('Missing font license: '+path);return response.text();});
 if(fontAssets.css){tree.prepend(svgEl('style',{type:'text/css'},fontAssets.css));tree.prepend(svgEl('metadata',{},fontAssets.notices));}
 return new XMLSerializer().serializeToString(tree);
}
async function doExport(){finishInline(true);commitLiveEdit();if(!current)return;const format=$('export-format').value,annotationsOnly=$('export-content').value==='annotations',name=safeName(current.title),{width,height}=current.canvas;try{const str=await exportSvg({annotationsOnly});
 if(format==='svg'){downloadBlob(new Blob([str],{type:'image/svg+xml;charset=utf-8'}),name+'.svg');}
 else if(format==='png'){
  if(width*height>35_000_000||Math.max(width,height)>8192)throw Error('PNG export exceeds browser-safe size. Export SVG or reduce canvas dimensions.');
  const url=URL.createObjectURL(new Blob([str],{type:'image/svg+xml'}));const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=()=>rej(Error('Browser could not render SVG export'));img.src=url});
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);URL.revokeObjectURL(url);const blob=await new Promise(res=>canvas.toBlob(res,'image/png'));if(!blob)throw Error('PNG encoding failed');downloadBlob(blob,name+'.png');
 }else if(format==='pdf'){
  downloadBlob(await CBPDF.graphicPdf(new Blob([str],{type:'image/svg+xml'})),name+'.pdf');
 }
 $('dlg-export').close();notify('Export ready; editable map files were not changed.');
 }catch(e){notify(e.message,10000)}}
function crc32(data){let v=0xffffffff;for(const b of data){v^=b;for(let i=0;i<8;i++)v=(v&1)?(v>>>1)^0xedb88320:v>>>1}return (v^0xffffffff)>>>0}
function zipStored(entries){let offset=0,locals=[],centrals=[];const enc=new TextEncoder();const u16=(v)=>[v&255,(v>>8)&255];const u32=(v)=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];const array=(...parts)=>Uint8Array.from(parts.flat());
 for(const {name,bytes} of entries){const n=enc.encode(name),c=crc32(bytes),sz=bytes.length;const lh=array(...u32(0x04034b50),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(c),...u32(sz),...u32(sz),...u16(n.length),...u16(0));locals.push(lh,n,bytes);const ch=array(...u32(0x02014b50),...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(c),...u32(sz),...u32(sz),...u16(n.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset));centrals.push(ch,n);offset+=lh.length+n.length+sz;}
 const centralLen=centrals.reduce((a,p)=>a+p.length,0);const end=array(...u32(0x06054b50),...u16(0),...u16(0),...u16(entries.length),...u16(entries.length),...u32(centralLen),...u32(offset),...u16(0));return new Blob([...locals,...centrals,end],{type:'application/zip'});
}
async function fullBackup(){finishInline(true);commitLiveEdit();if(gesture||designPoints.length)return notify('Finish or cancel your drawing before backing up.');if(!work)return;await saveNow();if(dirty)return;try{status('Building full backup ZIP…');const entries=[],enc=new TextEncoder();let total=0;
 async function add(name,bytes){total+=bytes.byteLength;if(total>512*1024*1024)throw Error('Backup exceeds the 512 MiB safety budget');entries.push({name,bytes:new Uint8Array(bytes)})}
 await add(INDEX,enc.encode(jsonText({schema:SCHEMA,maps:records,product:'Character Bookshelf World Maps'})));
 for(const r of records){const m=await loadMap(r.id);await add(`maps/${m.id}.json`,enc.encode(jsonText(m)));if(m.baseImage&&!m.baseImage.unlinked){const blob=await readBytes(await imgDir(),m.baseImage.storageFile);await add(`images/${m.baseImage.storageFile}`,await blob.arrayBuffer())}}
 for await (const [filename,handle] of (await revDir()).entries()){if(handle.kind==='file'){const f=await handle.getFile();await add('revisions/'+filename,await f.arrayBuffer())}}
 const zip=zipStored(entries);downloadBlob(zip,`Character_Bookshelf_World_Maps_Backup_${new Date().toISOString().slice(0,10)}.zip`);notify('Full ZIP backup downloaded. Store it separately from your working folder.');
 }catch(e){notify('Backup failed: '+e.message,9500)}finally{status('Connected • local folder')}}
/* v4.2.7 — importing an editable saved map from a different storage location.
   Source handles are used read-only; imports always create independent IDs. */
let externalMapChoices=[];
let importingExternalMap=false;
function openSavedMapImport(){
 if(!work)return notify('Connect a library folder before importing a saved map.');
 externalMapChoices=[];$('import-map-fields').classList.add('hidden');
 $('import-map-source-status').textContent='No source selected.';
 $('import-map-confirm').disabled=true;
 $('dlg-import-map').showModal();
}
function importTargetOptions(){
 if(!attached)return;
 const input=$('import-map-owner');let select=$('import-map-owner-select');if(!select){select=document.createElement('select');select.id='import-map-owner-select';select.setAttribute('aria-label','Destination novel or series');input.insertAdjacentElement('afterend',select)}
 const options=ownerOptions($('import-map-scope').value);select.replaceChildren();
 for(const entry of options)select.add(new Option(entry.name,entry.id));
 select.disabled=!options.length;select.classList.remove('hidden');input.classList.add('hidden');
 const selected=attached.context.scope===$('import-map-scope').value?attached.context.id:null;
 if(selected&&options.some(e=>e.id===selected))select.value=selected;
}
function selectedImportChoice(){return externalMapChoices[Number($('import-map-choice').value)]||null}
function showImportMapPreview(){
 const selection=selectedImportChoice();if(!selection)return;
 const m=selection.map;
 $('import-map-title').value=`${m.title} (Imported)`.slice(0,150);
 if(!attached)$('import-map-scope').value=m.scope;
 importTargetOptions();
 if(!attached)$('import-map-owner').value=String(m.owner||'').slice(0,150);
 const imageStatus=!m.baseImage?'No source image (blank map)':
    (selection.imageFile?'Source image found; fingerprint will be verified before copying.':
    'Source image unavailable; annotations can be imported as an Unlinked map and re-linked later.');
 const count=records.filter(r=>r.scope===$('import-map-scope').value&&r.title===m.title).length;
 $('import-map-preview').textContent=`${m.objects.length} editable annotations · ${m.canvas.width}×${m.canvas.height}. ${imageStatus} ${count?'A map with this original title already exists; this import creates a separate copy.':''}`;
 $('import-map-confirm').disabled=false;
}
function setImportMapSources(entries){
 externalMapChoices=entries;$('import-map-choice').replaceChildren();
 entries.forEach((entry,index)=>$('import-map-choice').add(new Option(`${entry.map.title} · ${entry.map.scope} · ${entry.map.objects.length} annotations`,String(index))));
 $('import-map-source-status').textContent=`Found ${entries.length} editable map${entries.length===1?'':'s'}; original location is read-only.`;
 $('import-map-fields').classList.remove('hidden');showImportMapPreview();
}
async function chooseExternalMapFolder(){
 try{if(!('showDirectoryPicker' in window))throw Error('Choose-source-folder requires Edge or Chrome with local-folder access');
  const chosen=await showDirectoryPicker({mode:'read'});
  const entries=await discoverSavedMaps(chosen);setImportMapSources(entries);
 }catch(e){if(e.name==='AbortError')return;$('import-map-source-status').textContent=e.message;notify('Map discovery failed: '+e.message,8500)}
}
async function chooseExternalMapJSON(file){
 try{const entries=await discoverSavedMapJSON(file);setImportMapSources(entries)}
 catch(e){$('import-map-source-status').textContent=e.message;notify('Map file rejected: '+e.message,9500)}
}
async function removeStagedImportFiles(m){
 // Only remove the new, unregistered generated-ID files. Never touch source or existing maps.
 const index=await readText(work,INDEX);
 if(!index)throw Error('Cannot verify map index; leaving staged files for manual inspection');
 const disk=JSON.parse(index);
 if(!Array.isArray(disk.maps)||disk.maps.some(r=>r.id===m.id))throw Error('Map may be registered; leaving files untouched for safety');
 const dirs=[[await mapDir(),`${m.id}.json`]];
 if(m.baseImage?.storageFile)dirs.push([await imgDir(),m.baseImage.storageFile]);
 for(const [dir,filename] of dirs){
  try{await dir.getFileHandle(filename);await dir.removeEntry(filename);
   if(attachedBridge&&filename.endsWith('.json'))await attachedBridge.registerMapDeletion(dir,filename);
  }catch(e){if(e.name!=='NotFoundError')throw e}
 }
 records=records.filter(r=>r.id!==m.id);allMaps.delete(m.id);savedHashes.delete(`${m.id}.json`);
}
async function importExternalMap(){
 if(importingExternalMap)return;
 const source=selectedImportChoice();if(!source)return notify('Choose a saved map first');
 const scope=$('import-map-scope').value;
 const owner=attached?$('import-map-owner-select').value:sanitize($('import-map-owner').value);
 const title=sanitize($('import-map-title').value);
 if(!owner||!title)return notify('Enter a destination and title.');
 importingExternalMap=true;$('import-map-confirm').disabled=true;
 let map=null,attemptedWrite=false;
 try{
  await saveNow();if(dirty||busy)throw Error('Current map has unsaved changes. Resolve the save before importing.');
  const original=source.map;map=prepareIndependentMap(original,{title,scope,owner});
  const srcImage=await verifySourceImage(original,source.imageFile);
  // A file chosen without its source folder intentionally remains Unlinked.
  if(srcImage){const filename=`${map.id}.${original.baseImage.mime==='image/png'?'png':original.baseImage.mime==='image/webp'?'webp':'jpg'}`;
   try{await (await imgDir()).getFileHandle(filename);throw Error('An image with the generated ID already exists; refusing overwrite')}
   catch(e){if(e.name!=='NotFoundError')throw e}}
  const existing=await readText(await mapDir(),`${map.id}.json`);
  if(existing!==null)throw Error('Generated map ID already exists; refusing overwrite');
  attemptedWrite=true;await saveNew(map,srcImage,original.baseImage?.filename||null);
  $('dlg-import-map').close();notify(srcImage?'Editable map and its verified source image imported as an independent copy.':'Map annotations imported as an independent copy. Re-link its original source image if needed.',9500);
 }catch(e){
  let cleanupMessage='';if(map&&attemptedWrite){try{await removeStagedImportFiles(map)}catch(cleanErr){cleanupMessage=' Review the destination for a partially imported map before retrying: '+cleanErr.message}}
  notify('Import failed: '+e.message+cleanupMessage,12500);
 }finally{importingExternalMap=false;$('import-map-confirm').disabled=!selectedImportChoice()}
}
async function deleteMap(){finishInline(true);commitLiveEdit();if(!current||gesture||designPoints.length)return;if(!confirm(`Delete map "${current.title}"? This cannot be undone. Create a full backup first.`))return;const m=current;try{await saveNow();if(dirty)return;const dir=await mapDir();const name=`${m.id}.json`,text=await readText(dir,name);if(!text)throw Error('Map file missing');if(await sha(new TextEncoder().encode(text))!==savedHashes.get(name))throw Error('Map changed externally; refusing delete');await dir.removeEntry(name); if(attachedBridge)try{await attachedBridge.registerMapDeletion(dir,name)}catch(e){console.warn('RAM recovery deletion registration failed',e)} // do not destroy image or revisions: manual cleanup safer
  records=records.filter(r=>r.id!==m.id);await writeIndex();allMaps.delete(m.id);savedHashes.delete(name);current=null;setSelection([]);copiedAnnotation=null;pasteAnchor=null;history=[];future=[];await setImageUrl();render();renderList();notify('Map JSON removed from index. Source image/revisions retained for safety.');}
 catch(e){notify(e.message,10000)}}
/* v4.3: explicit design session. Only committed objects enter persistent data/history. */
let designPoints=[], designRedo=[], designSeed=Math.floor(Math.random()*4294967296), designRings=[], measurePoints=[], measurePath=null, measureUndo=[], measureRedo=[], scaleReference=0, skipDesignClick=false;
function navigationIds(ids){const out=new Set(linkedIds(current.objects,ids)),rails=current.objects.filter(r=>out.has(r.id)&&railRoad(r));if(rails.length)for(const i of railComponent(rails.map(r=>r.id),current.objects,.05))out.add(i);return [...out];}
function setSelection(ids){multiSelection=new Set(ids);selectedId=[...multiSelection].at(-1)||null;selectionPrimary=selectedId;selectionMap=current?.id;}
function selectionIds(){return selectionMap===current?.id&&selectionPrimary===selectedId?multiSelection:new Set(selectedId?[selectedId]:[]);}
function isSelected(id){return selectionIds().has(id);}
function selectedObjects(){const ids=selectionIds();return current?.objects.filter(o=>ids.has(o.id))||[];}
function selectedObject(){const ids=selectionIds();return ids.size===1?current?.objects.find(o=>ids.has(o.id)):undefined;}
function pruneSelection(){setSelection(selectedObjects().map(o=>o.id));}
const designMode=()=>$('design-tool').value;
const customMode=m=>['custom-land','custom-water','custom-building','custom-parking'].includes(m);
const generatedMode=m=>['landmass','islands','circle','rectangle','triangle'].includes(m);
const numberIn=(key,min,max,fallback)=>{const n=Number($(key).value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback};
const selectedColor=()=> $('design-color').value;
const unitNames={ft:'ft',m:'m',mi:'mi',km:'km'};
function pointDraftMode(){return tool==='design'&&!gesture&&(designMode()==='measure'||designMode()==='calibrate'||((customMode(designMode())||designMode()==='road')&&$('draw-method').value==='points'));}
function clearDesignDraft(){designPoints=[];designRedo=[];measurePoints=[];measurePath=null;measureUndo=[];measureRedo=[];scaleReference=0;skipDesignClick=false;if(gesture?.type.startsWith('design-')){if(['design-node','design-curve','design-bend'].includes(gesture.type)&&gesture.before)current=gesture.before;const g=gesture;gesture=null;if(g.type==='design-place'){restorePlacementFields(g);if($('stage').hasPointerCapture(g.pointerId))$('stage').releasePointerCapture(g.pointerId);}}$('design-finish').disabled=true;}
function resetDesign(){clearDesignDraft();clearCurveSelection();tool='navigate';$('design-panel').classList.add('hidden');$('stage').dataset.tool=tool;updateRail();}
function regenerateTerrain(newSeed=true){if(newSeed)designSeed=(designSeed+1)>>>0;const m=designMode();if(['landmass','islands'].includes(m))designRings=generateRings({seed:designSeed,roughness:numberIn('terrain-rough',0,100,50)/100,count:m==='islands'?numberIn('terrain-count',2,8,3):1});const p=$('terrain-preview');p.replaceChildren();const w=numberIn('terrain-width',5,12000,320),h=numberIn('terrain-height',5,12000,230),max=Math.max(w,h);const obj={kind:'shape',template:m,x:0,y:0,w:w/max,h:h/max,fill:selectedColor(),strokeWidth:1.3};if(m==='landmass'||m==='islands')obj.rings=designRings;p.append(makeShape(obj));}
function updateBuildingPreview(){const a=$('building-asset').value,p=$('building-preview');p.replaceChildren();const w=numberIn('building-width',.1,12000,60),h=numberIn('building-height',.1,12000,45),r=Math.max(w,h)*.65;p.setAttribute('viewBox',`${-r} ${-r} ${2*r} ${2*r}`);p.append(makeBuilding({asset:a,x:0,y:0,w,h,fill:selectedColor()}));}
function setDesignColorForMode(){const m=designMode();$('design-color').value=m==='road'?ROAD_STYLES[$('road-style').value].color:m==='building'?buildingColor($('building-asset').value):m==='custom-parking'?buildingColor('parking-blank'):m==='custom-building'?'#b7a18a':m==='custom-water'?'#507f97':'#638a77';}
function updateDesignUI(){const m=designMode(),gen=generatedMode(m),road=m==='road',bld=m==='building',draw=customMode(m)||road,measure=['measure','calibrate'].includes(m);
 $('design-terrain').classList.toggle('hidden',!gen);$('design-road').classList.toggle('hidden',!road);$('design-building').classList.toggle('hidden',!bld);$('design-method').classList.toggle('hidden',!draw);$('design-color-label').classList.toggle('hidden',measure);$('terrain-count').parentElement.classList.toggle('hidden',m!=='islands');$('terrain-rough').parentElement.classList.toggle('hidden',!['landmass','islands'].includes(m));$('terrain-reroll').classList.toggle('hidden',!['landmass','islands'].includes(m));
 $('design-repeat-label').classList.toggle('hidden',measure);$('design-finish').classList.toggle('hidden',gen||bld);$('design-finish').disabled=designPoints.length<(customMode(m)?3:2);$('design-help').textContent=gen||bld?(bld&&$('building-asset').value==='parking-space'?'Click to place, or drag to resize proportionally. Shift allows free resizing.':'Click to place, or drag to size. Shift = equal proportions.'):m==='calibrate'?'Click two reference points, then enter their known distance.':m==='measure'?'Click two or more points. Drag a blue midpoint to bend; drag white endpoints to refine. Length updates live.':$('draw-method').value==='points'?'Click points, then Finish or Enter. Undo/Redo edits points; Esc cancels.':'Drag to draw, release to finish. Esc cancels.';
 if(gen)regenerateTerrain(false);if(bld)updateBuildingPreview();syncDesignControls();
}
function updateExpandedContext(){const o=selectedObject(),show=Boolean(o&&expandedObject(o)&&['navigate','edit-points'].includes(tool));$('expanded-context').classList.toggle('hidden',!show);if(!show)return;$('expanded-title').textContent=o.kind==='road'?'Selected road':o.kind==='building'?'Selected building':'Selected boundary';$('expanded-points').classList.toggle('hidden',!(o.rings||o.kind==='road'));$('expanded-points').textContent=tool==='edit-points'?'Done editing points':'Edit points';}
function addDesignObject(obj){if(!current)return false;if(current.objects.length>=15000){notify('Map object safety limit reached.');return false;}
 // Validate the candidate before making any persistent change; schema 2 gates old clients.
 const candidate={...current,objects:[...current.objects,obj]};markExpanded(candidate);try{validate(candidate)}catch(e){notify(e.message);return false;}
 checkpoint();current.objects.push(obj);markExpanded(current);changed();render();return true;}
function afterDesignPlacement(obj){designPoints=[];designRedo=[];if(obj.kind==='shape'&&['landmass','islands'].includes(obj.template))designSeed=(designSeed+1)>>>0;setSelection([obj.id]);if($('design-repeat').checked){updateDesignUI();render();}else changeTool(obj.kind==='road'?'edit-points':'navigate');}
// v4.3.2: placement commits only on pointerup, not the synthetic click.
function placementMode(m){return generatedMode(m)||m==='building';}
function placementFields(m){return m==='building'?['building-width','building-height']:['terrain-width','terrain-height'];}
function restorePlacementFields(g){g.fields.forEach((key,i)=>$(key).value=g.originalFields[i]);}
function placementObject(m,p){const base={id:id(),x:p.x,y:p.y,source:null,rotation:0,opacity:numberIn('wm-design-opacity',0,100,100)/100};
 if(m==='building')return {...base,kind:'building',asset:$('building-asset').value,w:numberIn('building-width',.1,12000,60),h:numberIn('building-height',.1,12000,45),fill:selectedColor(),name:'',notes:''};
 const obj={...base,kind:'shape',template:m,w:numberIn('terrain-width',5,12000,320),h:numberIn('terrain-height',5,12000,230),fill:selectedColor(),stroke:'#243d45',strokeWidth:2};if(['landmass','islands'].includes(m))obj.rings=structuredClone(designRings);return obj;
}
function updatePlacement(g,e){const p=pos(e);if(!g.moved&&Math.hypot(e.clientX-g.px,e.clientY-g.py)<4)return;g.moved=true;
 const min=g.mode==='building'?2:5,dx=p.x-g.start.x,dy=p.y-g.start.y;
 let w=Math.max(min,Math.min(12000,Math.round(Math.abs(dx)))),h=Math.max(min,Math.min(12000,Math.round(Math.abs(dy))));
 if(g.mode==='building'&&ROUNDABOUTS.includes(g.base.asset)){w=h=Math.max(w,h);}
 else if(g.mode==='building'&&g.base.asset==='parking-space'){
  if(!e.shiftKey){const d=proportionalDimensions(g.base.w,g.base.h,Math.max(w/g.base.w,h/g.base.h),2);w=d.w;h=d.h;}
 }else if(e.shiftKey)w=h=Math.max(w,h);
 g.object={...g.base,x:g.start.x+(dx<0?-1:1)*w/2,y:g.start.y+(dy<0?-1:1)*h/2,w,h};
 g.fields.forEach((key,i)=>$(key).value=String(i===0?w:h));
}
function designClick(e){if(!current)return;if(skipDesignClick){skipDesignClick=false;return}const m=designMode();if(placementMode(m)||m==='calibrate'&&scaleReference)return;const p=pos(e),xy=[p.x,p.y];
 if((customMode(m)||m==='road')&&$('draw-method').value==='freehand')return;
 if(designPoints.length>=MAX_POINTS)return notify('Point limit reached; finish the current shape.');
 if(customMode(m)&&designPoints.length>=3&&Math.hypot(xy[0]-designPoints[0][0],xy[1]-designPoints[0][1])<pointRadius()*2){finishDesign();return;}
 if(m==='measure'&&measurePath){measurePath=null;measureUndo=[];measureRedo=[];}designPoints.push(xy);designRedo=[];measurePoints=[];if(m==='calibrate'&&designPoints.length===2){finishDesign();return;}updateDesignUI();render();
}
function pointRadius(){const rect=$('stage').getBoundingClientRect();return Math.max(.2,pan.w/Math.max(1,rect.width)*5);}
function finishDesign(){if(!current)return;const m=designMode(),pts=m==='road'&&$('draw-method').value==='freehand'?simplifyRoute(designPoints,Math.max(.75,pointRadius()*.8),180):simplify(designPoints,Math.max(.15,pointRadius()*.25));
 if(m==='measure'||m==='calibrate'){if(pts.length<2)return notify('Choose at least two points.');const d=routeLength(pts);if(d<=0)return notify('Choose two different points.');if(m==='calibrate'){scaleReference=d;measurePoints=structuredClone(pts);$('scale-distance').value=current.canvas.calibration?String(+(d*current.canvas.calibration.unitsPerPixel).toPrecision(8)):'100';if(current.canvas.calibration)$('scale-units').value=current.canvas.calibration.unit;designPoints=[];designRedo=[];expandInspector();}else{measurePath={points:structuredClone(pts),smooth:false};measurePoints=[];designPoints=[];designRedo=[];measureUndo=[];measureRedo=[];}updateDesignUI();render();if(m==='calibrate')$('scale-distance').focus?.();return;}
 const base={id:id(),source:null,name:'',notes:'',smooth:$('draw-smooth').checked,opacity:numberIn('wm-design-opacity',0,100,100)/100};let obj;try{
 if(customMode(m)){const b=closedGeometry(pts);obj={...base,...b,kind:['custom-building','custom-parking'].includes(m)?'building':'shape',...(m==='custom-parking'?{asset:'parking-blank'}:m==='custom-building'?{asset:'custom'}:{template:'custom',stroke:'#243d45',strokeWidth:2}),fill:selectedColor(),rotation:0};}
 else if(m==='road'){if(pts.length<2||routeLength(pts)<1)throw Error('Draw a road with at least two different points.');const style=$('road-style').value,width=numberIn('road-width',1,1000,20);if($('road-snap').checked){const index=roadIndex(networkRoads(current.objects)),tol=pointRadius()*2;for(const i of [0,pts.length-1]){const hit=style==='rail'?nearestRailEnd(pts[i],current.objects,null,Math.max(2,Math.min(20,tol+width*.4))):nearestRoadPoint(pts[i],index,null,tol,width,null,r=>r.style!=='rail');if(hit)pts[i]=hit.point;}}if(routeLength(pts)<1)throw Error('Road endpoints are too close.');obj={...base,kind:'road',points:pts,style,width,color:selectedColor(),markings:$('road-markings').checked,smooth:false};if(base.smooth)obj=smoothRoad(obj,60);}
 else return;
 }catch(e){notify(e.message);return;}
 if(railRoad(obj)&&$('road-snap').checked&&current.objects.length<15000){
  const before=structuredClone(current),res=weldRailChains([...current.objects,obj],[obj.id],.05,id);current.objects=res.objects;markExpanded(current);try{validate(current);}catch(e){current=before;notify(e.message);return;}
  commitGesture(before);const selected=current.objects.find(o=>o.id===obj.id)||current.objects.find(o=>res.ids.includes(o.id));if(selected)afterDesignPlacement(selected);
 }else if(addDesignObject(obj))afterDesignPlacement(obj);
}
function drawDesignOverlay(){if(!current)return;const stage=$('stage'),r=pointRadius();
 if(tool==='design'&&gesture?.type==='design-place'&&gesture.moved){const g=svgEl('g',{'pointer-events':'none','data-placement-preview':'true'}),o=gesture.object;g.append(makeObject(o,true),svgEl('rect',{x:o.x-o.w/2,y:o.y-o.h/2,width:o.w,height:o.h,fill:'none',stroke:'#4777bd','stroke-width':r*.4,'stroke-dasharray':`${r} ${r*.6}`}));stage.append(g);}
 if(tool==='design'&&designMode()==='measure'){drawMeasureOverlay(stage,r);}
 else if(tool==='design'&&(designPoints.length||measurePoints.length)){const pts=designPoints.length?designPoints:measurePoints,m=designMode();const g=svgEl('g',{'pointer-events':'none','data-design-overlay':'true'});if(pts.length>1){g.append(svgEl('path',{d:pathFor(pts,customMode(m)&&pts.length>=3,$('draw-smooth').checked&&!['measure','calibrate'].includes(m)),fill:customMode(m)&&pts.length>=3?selectedColor():'none','fill-opacity':.35,opacity:numberIn('wm-design-opacity',0,100,100)/100,stroke:m==='road'?selectedColor():'#4777bd','stroke-width':m==='road'?numberIn('road-width',1,1000,20):r*.55,'stroke-dasharray':m==='road'?null:`${r*1.4} ${r*.7}`,'stroke-linecap':'round','stroke-linejoin':'round'}));}for(const p of pts)g.append(svgEl('circle',{cx:p[0],cy:p[1],r:r*.58,fill:'#edf3ff',stroke:'#4777bd','stroke-width':r*.3}));if(m==='measure'&&pts.length>1){const c=current.canvas.calibration,len=routeLength(pts),p=pts.at(-1);g.append(svgEl('text',{x:p[0],y:p[1]-r*2,'font-size':r*3,fill:'#263f4b',stroke:'#fff','stroke-width':r*.45,'paint-order':'stroke'},c?`${(len*c.unitsPerPixel).toFixed(2)} ${c.unit}`:`${len.toFixed(1)} map units`));}stage.append(g);}
 if(tool==='edit-points'){const obj=selectedObject();if(!obj||objectLocked(obj)||['road','stroke'].includes(obj.kind)||isLot(obj))return;const g=svgEl('g',{'data-design-overlay':'true'}),rings=obj.rings||[];rings.forEach((ring,j)=>ring.forEach((p,i)=>{const q=pointToWorld(obj,p);g.append(svgEl('circle',{cx:q[0],cy:q[1],r:r*.72,fill:obj.kind==='road'&&curveAnchor===i?'#f5b94e':'#f2f6ff',stroke:'#4777bd','stroke-width':r*.35,class:'point-handle','data-ring':j,'data-point':i}));}));stage.append(g);}
}
function pointToWorld(obj,p){if(['road','stroke'].includes(obj.kind))return p;const a=(obj.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=p[0]*obj.w,y=p[1]*obj.h;return [obj.x+x*c-y*s,obj.y+x*s+y*c];}
function worldToPoint(obj,p){if(['road','stroke'].includes(obj.kind))return [p.x,p.y];const a=(obj.rotation||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=p.x-obj.x,y=p.y-obj.y;return [(x*c+y*s)/obj.w,(-x*s+y*c)/obj.h];}
function designPointerDown(e){if(tool==='design'&&designMode()==='measure'){
 const mid=e.target.closest?.('[data-measure-midpoint]'),anchor=e.target.closest?.('[data-measure-anchor]');if(!mid&&!anchor)return;
 if(!measurePath){if(designPoints.length<2)return;measurePath={points:structuredClone(designPoints),smooth:false};designPoints=[];designRedo=[];}
 const index=Number(mid?mid.dataset.measureMidpoint:anchor.dataset.measureAnchor),original=structuredClone(measurePath),p=pos(e),at=mid?roadSegmentPoint(original,index):original.points[index];if(!at)return;
 gesture={type:mid?'design-measure-bend':'design-measure-anchor',index,original,offset:[at[0]-p.x,at[1]-p.y],pointerId:e.pointerId,moved:false};e.preventDefault();$('stage').setPointerCapture(e.pointerId);updateDesignUI();render();return;
 }if(tool==='edit-points'){const obj=selectedObject(),handle=e.target.closest?.('[data-curve-handle]'),seg=e.target.closest?.('[data-road-midpoint]'),h=e.target.closest?.('[data-point]');if(!obj||objectLocked(obj))return;if(handle){curveSegment=Number(handle.dataset.curveIndex);gesture={type:'design-curve',index:curveSegment,handle:handle.dataset.curveHandle,before:structuredClone(current),moved:false};}else if(seg){curveSegment=Number(seg.dataset.roadMidpoint);curveAnchor=null;const original=structuredClone(obj),mid=isLot(obj)?pointToWorld(obj,lotMidpoint(obj,curveSegment)):roadSegmentPoint(obj,curveSegment),p=pos(e);gesture={type:'design-bend',index:curveSegment,original,before:structuredClone(current),offset:[mid[0]-p.x,mid[1]-p.y],pointerId:e.pointerId,moved:false};}else if(h){curveAnchor=Number(h.dataset.point);curveSegment=null;const ring=Number(h.dataset.ring),point=curveAnchor,p=pos(e),q=pointToWorld(obj,isLot(obj)?lotRing(obj)[point]:['road','stroke'].includes(obj.kind)?obj.points[point]:obj.rings[ring][point]);gesture={type:'design-node',ring,point,before:structuredClone(current),offset:[q[0]-p.x,q[1]-p.y],moved:false};}else return;}
 else{const m=designMode();if(placementMode(m)){const p=pos(e),fields=placementFields(m);gesture={type:'design-place',mode:m,pointerId:e.pointerId,start:p,px:e.clientX,py:e.clientY,fields,originalFields:fields.map(key=>$(key).value),base:placementObject(m,p),moved:false};e.preventDefault();$('stage').setPointerCapture(e.pointerId);return;}if(!(customMode(m)||m==='road')||$('draw-method').value!=='freehand')return;const p=pos(e);designPoints=[[p.x,p.y]];measurePoints=[];gesture={type:'design-freehand'};}
 gesture.pointerId=e.pointerId;e.preventDefault();$('stage').setPointerCapture(e.pointerId);render();}
function designPointerMove(e){if(['design-measure-bend','design-measure-anchor'].includes(gesture.type)){const g=gesture,p=pos(e),next=structuredClone(g.original),x=p.x+g.offset[0],y=p.y+g.offset[1];if(g.type==='design-measure-bend')bendRoadSegment(next,g.index,x,y);else next.points[g.index]=[x,y];measurePath=next;g.moved=JSON.stringify(next)!==JSON.stringify(g.original);syncDesignControls();render();return;}if(gesture.type==='design-place'){updatePlacement(gesture,e);$('stage').querySelector('[data-placement-preview]')?.remove();drawDesignOverlay();return;}const p=pos(e);if(gesture.type==='design-freehand'){const prev=designPoints.at(-1);if(designPoints.length<MAX_POINTS&&Math.hypot(p.x-prev[0],p.y-prev[1])>=Math.max(.2,pointRadius()*.55)){designPoints.push([p.x,p.y]);$('stage').querySelector('[data-design-overlay]')?.remove();drawDesignOverlay();}}
 else if(gesture.type==='design-bend'){const g=gesture,p=pos(e),next=structuredClone(g.original);let edited=next;if(isLot(next)){const q=worldToPoint(next,{x:p.x+g.offset[0],y:p.y+g.offset[1]});edited=updateLot(next,'bend',g.index,...q);}else bendRoadSegment(next,g.index,p.x+g.offset[0],p.y+g.offset[1]);current.objects=current.objects.map(o=>o.id===edited.id?edited:o);g.moved=JSON.stringify(edited)!==JSON.stringify(g.original);render();}
 else if(gesture.type==='design-curve'){const o=selectedObject(),i=gesture.index,k=gesture.handle,a=o.points[i+(k==='in'?1:0)];o.curves[i][k]=[p.x-a[0],p.y-a[1]];gesture.moved=true;render();}
 else if(gesture.type==='design-node'){const o=selectedObject();if(!o)return;const q=worldToPoint(o,{x:p.x+gesture.offset[0],y:p.y+gesture.offset[1]});if(isLot(o)){const next=updateLot(o,'anchor',gesture.point,...q);current.objects=current.objects.map(x=>x.id===next.id?next:x);}else if(railRoad(o)){const original=gesture.before.objects.find(x=>x.id===o.id),refs=sharedRailAnchorRefs(gesture.before.objects,original,gesture.point);if(refs.some(ref=>objectLocked(current.objects.find(x=>x.id===ref.id))))return;for(const ref of refs)current.objects.find(x=>x.id===ref.id).points[ref.index]=q.slice();}else{const ring=['road','stroke'].includes(o.kind)?o.points:o.rings[gesture.ring];ring[gesture.point]=q;}gesture.moved=true;render();}}
function designPointerUp(e){const g=gesture;if(['design-measure-bend','design-measure-anchor'].includes(g.type)){gesture=null;if($('stage').hasPointerCapture(e.pointerId))$('stage').releasePointerCapture(e.pointerId);if(g.moved){measureUndo.push(g.original);measureRedo=[];}skipDesignClick=true;setTimeout(()=>skipDesignClick=false,0);syncDesignControls();render();return;}if(g.type==='design-place'){updatePlacement(g,e);gesture=null;if($('stage').hasPointerCapture(g.pointerId))$('stage').releasePointerCapture(g.pointerId);$('stage').querySelector('[data-placement-preview]')?.remove();const obj=g.moved?g.object:g.base;if(addDesignObject(obj))afterDesignPlacement(obj);else {restorePlacementFields(g);updateDesignUI();render();}return;}gesture=null;if(e?.pointerId!=null&&$('stage').hasPointerCapture(e.pointerId))$('stage').releasePointerCapture(e.pointerId);if(g.type==='design-freehand'){skipDesignClick=true;finishDesign();if(designPoints.length){updateDesignUI();render();}setTimeout(()=>skipDesignClick=false,0);}
 else if(['design-node','design-curve','design-bend'].includes(g.type)&&g.moved){const o=selectedObject();if(g.type==='design-node'&&o?.kind==='road'&&$('road-snap').checked&&(g.point===0||g.point===o.points.length-1)){if(railRoad(o)){const refs=sharedRailAnchorRefs(g.before.objects,g.before.objects.find(x=>x.id===o.id),g.point),excluded=new Set(refs.map(r=>r.id));const hit=nearestRailEnd(o.points[g.point],current.objects.filter(x=>!excluded.has(x.id)),o.id,Math.max(2,Math.min(20,pointRadius()*2+o.width*.4)));if(hit&&!refs.some(ref=>objectLocked(current.objects.find(x=>x.id===ref.id))))for(const ref of refs)current.objects.find(x=>x.id===ref.id).points[ref.index]=hit.point.slice();}else{const hit=nearestRoadPoint(o.points[g.point],roadIndex(networkRoads(current.objects)),o.id,pointRadius()*2,o.width,null,r=>r.style!=='rail');if(hit)o.points[g.point]=hit.point;}}commitGesture(g.before);render();}}
function openProperties(){if(!selectedObject())return;expandInspector();render();}
function saveProperties(e){e.preventDefault();const o=selectedObject();if(!o||objectLocked(o))return;const next=structuredClone(o);next.name=$('prop-name').value.trim();next.notes=$('prop-notes').value;next.smooth=$('prop-smooth').checked;if(o.kind==='road'){next.style=$('prop-style').value;next.width=numberIn('prop-road-width',.1,10000,o.width);next.color=$('prop-color').value;next.markings=$('prop-markings').checked;}else{next.w=numberIn('prop-width',.01,12000,o.w);next.h=numberIn('prop-height',.01,12000,o.h);next.rotation=numberIn('prop-rotation',-360,360,o.rotation||0);next.fill=$('prop-color').value;}let objects=current.objects.map(x=>x.id===o.id?next:x);const layer=$('prop-layer').value;if(layer!=='keep'){objects=objects.filter(x=>x.id!==o.id);layer==='front'?objects.push(next):objects.unshift(next)}try{validate({...current,objects});checkpoint();current.objects=objects;changed();$('dlg-map-properties').close();render();}catch(err){notify(err.message);}}
function setScale(e){e.preventDefault();if(!current||!scaleReference)return;const n=Number($('scale-distance').value);if(!Number.isFinite(n)||n<=0||n>1e9)return notify('Enter a positive reference distance.');const calibration={unitsPerPixel:n/scaleReference,unit:$('scale-units').value};const next={...current,schema:2,canvas:{...current.canvas,calibration}};try{validate(next);checkpoint();current.canvas.calibration=calibration;markExpanded(current);changed();scaleReference=0;measurePoints=[];requestTool('design','measure');notify('Map scale saved. Click points to measure distance.');}catch(err){notify(err.message);}}
function populateChoices(id,keys,names){for(const k of keys){const op=document.createElement('option');op.value=k;op.textContent=names[k]||k[0].toUpperCase()+k.slice(1);$(id).append(op);}}
const roadNames={residential:'Residential street',main:'Main road',highway:'Highway',dirt:'Dirt / gravel road',path:'Footpath',rail:'Railway'};
populateChoices('road-style',Object.keys(ROAD_STYLES),roadNames);populateChoices('prop-style',Object.keys(ROAD_STYLES),roadNames);populateChoices('building-asset',Object.keys(BUILDINGS),BUILDING_NAMES);$('road-style').value='main';

$('design-tool').onfocus=()=>{$('design-tool').dataset.previous=designMode()};$('design-tool').onchange=()=>{const next=designMode(),old=$('design-tool').dataset.previous||next;$('design-tool').value=old;requestTool('design',next);$('design-tool').dataset.previous=designMode()};$('draw-method').onfocus=()=>{$('draw-method').dataset.previous=$('draw-method').value};$('draw-method').onchange=()=>{if(designPoints.length){$('draw-method').value=$('draw-method').dataset.previous||'points';notify('Finish or cancel your drawing before changing the drawing method.');return}clearDesignDraft();updateDesignUI();render()};$('draw-smooth').onchange=render;$('design-color').oninput=()=>{updateDesignUI();render()};$('terrain-rough').oninput=()=>regenerateTerrain(false);$('terrain-count').onchange=()=>regenerateTerrain(false);$('terrain-reroll').onclick=()=>regenerateTerrain(true);$('terrain-width').onchange=$('terrain-height').onchange=()=>regenerateTerrain(false);$('road-style').onchange=()=>{const s=ROAD_STYLES[$('road-style').value];$('road-width').value=s.width;$('road-markings').checked=s.markings;$('design-color').value=s.color;};$('building-asset').onchange=()=>{setDesignColorForMode();updateBuildingPreview()};$('design-finish').onclick=finishDesign;$('design-cancel').onclick=()=>changeTool('navigate');$('expanded-properties').onclick=()=>{expandInspector();render()};$('expanded-points').onclick=()=>{if(tool==='edit-points')changeTool('navigate');else changeTool('edit-points')};$('prop-cancel').onclick=()=>$('dlg-map-properties').close();$('form-map-properties').onsubmit=saveProperties;$('form-map-scale').onsubmit=setScale;$('scale-cancel').onclick=()=>{scaleReference=0;measurePoints=[];updateDesignUI();render();focusStage();};$('scale-clear').onclick=()=>{if(current?.canvas.calibration){checkpoint();delete current.canvas.calibration;changed();}scaleReference=0;measurePoints=[];updateDesignUI();render();focusStage();};


function pngFromCanvas(canvas,name){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(new File([blob],name,{type:'image/png'})):reject(Error('Could not create PNG image.')),'image/png'))}
async function decodeMapImage(file){try{return await createImageBitmap(file)}catch(e){const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}}}
async function prepareMapImage(file){
 if(file.size>64*1024*1024)throw Error('Image too large (64 MiB limit).');
 const extension=ext(file),mime=fileMime(file);
 if(['image/png','image/jpeg','image/webp'].includes(mime))return file;
 if(!['svg','jxl'].includes(extension)&&!['image/svg+xml','image/jxl'].includes(mime))throw Error('Choose PNG, JPEG, WebP, SVG or JPEG XL.');
 let input=file;
 if(extension==='svg'||mime==='image/svg+xml'){
  const raw=await file.text();if(/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(raw))throw Error('SVG must be self-contained without external declarations.');
  const xml=new DOMParser().parseFromString(raw,'image/svg+xml');
  if(xml.querySelector('parsererror')||xml.documentElement.localName!=='svg')throw Error('Invalid SVG image.');
  for(const el of xml.querySelectorAll('*')){
   if(['script','foreignobject','iframe','object','embed','animate','animatetransform','animatemotion','set','style'].includes(el.localName.toLowerCase()))throw Error('SVG contains unsupported active content or stylesheet. Export a static PNG instead.');
   for(const a of el.attributes){const k=a.localName.toLowerCase(),v=a.value.trim();if(k.startsWith('on')||k==='base'||(k==='href'&&!v.startsWith('#'))||(/url\s*\(/i.test(v)&&!/^url\(\s*#[\w:.-]+\s*\)$/i.test(v))||((k==='style')&&(/@|\\|url\s*\(/i.test(v))))throw Error('SVG references external or active content. Use a self-contained static SVG or PNG.');}
  }
  input=new File([new XMLSerializer().serializeToString(xml.documentElement)],file.name,{type:'image/svg+xml'});
 }
 let bitmap;try{bitmap=await decodeMapImage(input)}catch{throw Error(extension==='jxl'||mime==='image/jxl'?'This browser cannot decode JPEG XL. Convert the image to PNG, JPEG or WebP and try again.':'This SVG cannot be rasterized by this browser. Export a PNG and try again.')}
 try{const w=bitmap.width||bitmap.naturalWidth,h=bitmap.height||bitmap.naturalHeight;if(w<100||h<100||w>12000||h>12000||w*h>35000000)throw Error('Converted images must be 100–12000 px per side and at most 35 million pixels.');const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(bitmap,0,0);const result=await pngFromCanvas(canvas,file.name.replace(/\.[^.]+$/,'')+'_converted.png');if(result.size>64*1024*1024)throw Error('Converted PNG exceeds 64 MiB. Resize the original image.');downloadBlob(result,result.name);notify('Image converted to PNG. Keep the downloaded source copy for emergency re-linking.',9000);return result;}finally{bitmap.close?.()}
}
async function createVisibleMap(){finishInline(true);commitLiveEdit();
 if(!current||busy||gesture||designPoints.length)return notify('Finish or cancel your current drawing before copying a region.');
 const sourceId=current.id;let region;try{const rect=$('stage').getBoundingClientRect(),matrix=$('stage').getScreenCTM().inverse(),a=new DOMPoint(rect.left,rect.top).matrixTransform(matrix),b=new DOMPoint(rect.right,rect.bottom).matrixTransform(matrix);region=visibleRegion(current.canvas,{x:a.x,y:a.y,w:b.x-a.x,h:b.y-a.y});}catch(e){return notify(e.message)}
 const title=sanitize(prompt('Create an independent map from the visible area. Name the new map:',current.title+' (Detail)'));if(!title)return;
 await saveNow();if(dirty||busy||current?.id!==sourceId)return notify('Save the original map before copying a region.');
 const source=structuredClone(current);busy=true;let map,attempted=false;
 try{if(source.baseImage?.unlinked)throw Error('Re-link the original image before copying a region.');map=copyRegion(source,region,title);let file=null;
  if(source.baseImage){if(region.w*region.h>35000000)throw Error('The cropped image is too large. Zoom in further.');const original=await readBytes(await imgDir(),source.baseImage.storageFile);if(await sha(await original.arrayBuffer())!==source.baseImage.sha256)throw Error('Original image changed; refusing to copy.');const image=await createImageBitmap(original);try{const canvas=document.createElement('canvas');canvas.width=region.w;canvas.height=region.h;canvas.getContext('2d').drawImage(image,region.x*image.width/source.canvas.width,region.y*image.height/source.canvas.height,region.w*image.width/source.canvas.width,region.h*image.height/source.canvas.height,0,0,region.w,region.h);file=await pngFromCanvas(canvas,safeName(title)+'_source.png');}finally{image.close()}}
  attempted=true;await saveNew(map,file);if(file)downloadBlob(file,file.name);notify('Independent detail map saved. The original was not changed.');
 }catch(e){if(attempted&&map)try{await removeStagedImportFiles(map)}catch{}notify('Could not create detail map: '+e.message,10000)}finally{busy=false;updateMeta()}
}

/* UI wiring */
$('choose-folder').onclick=()=>workspace().catch(e=>notify('Folder connection failed: '+e.message,10000));
$('back-to-bookshelf').onclick=()=>{finishInline(true);commitLiveEdit();if(window.parent!==window&&window.parent.CBWorldMapsBridge){if(!window.parent.CBWorldMapsBridge.close())notify('Map changes are still saving. Wait for Saved or use Emergency Recovery before leaving.',9000)}else window.history.back()};
$('toggle-sidebar').onclick=()=>{const hidden=document.body.classList.toggle('sidebar-collapsed');$('toggle-sidebar').setAttribute('aria-expanded',String(!hidden))};
$('new-map').onclick=makeNewMap;
$('form-new').addEventListener('submit',e=>{if(e.submitter?.value==='create'){e.preventDefault();finishNew($('dlg-new'))}});
$('filter-scope').onchange=renderList;
document.querySelectorAll('.wm-rail [data-tool]').forEach(b=>b.onclick=()=>requestTool(b.dataset.tool));document.querySelectorAll('.wm-rail [data-design]').forEach(b=>b.onclick=()=>{if(b.dataset.design==='building'){requestTool('stamp');if(tool==='stamp')chooseAssetTab('buildings');}else requestTool('design',b.dataset.design);});
$('undo').onclick=undo;$('redo').onclick=redo;$('zoom-in').onclick=()=>zoom(.8);$('zoom-out').onclick=()=>zoom(1.25);$('fit-map').onclick=fit;document.querySelectorAll('[data-adjust]').forEach(b=>b.onclick=()=>adjustSelected(b.dataset.adjust));
$('crop-map').onclick=createVisibleMap;$('duplicate-map').onclick=()=>openCopy(false,true);$('copy-map').onclick=()=>openCopy(false,false);$('combined-map').onclick=()=>openCopy(true);
$('dlg-copy').addEventListener('cancel',e=>{if(busy)e.preventDefault()});$('form-copy').addEventListener('submit',e=>{if(e.submitter?.value==='copy'){e.preventDefault();doCopy()}});
$('import-annotations').onclick=openCombine;
$('combine-source').onchange=updateCombine;$('combine-mode').onchange=updateCombine;
$('form-combine').addEventListener('submit',e=>{if(e.submitter?.value==='merge'){e.preventDefault();doCombine()}});
$('dlg-combine').addEventListener('close',()=>{previewObjects=[];render()});
$('relink').onclick=relinkDialog;
$('form-relink').addEventListener('submit',e=>{const action=e.submitter?.value;if(action!=='cancel'){e.preventDefault();if(action==='link')doRelink().catch(e=>notify(e.message));if(action==='blank')toBlank(false);if(action==='reset')toBlank(true)}});
$('export-map').onclick=()=>$('dlg-export').showModal();
$('form-export').addEventListener('submit',e=>{if(e.submitter?.value==='export'){e.preventDefault();doExport()}});
$('delete-map').onclick=deleteMap;
$('emergency-save').onclick=emergency;
$('backup-full').onclick=fullBackup;
$('import-saved-map').onclick=openSavedMapImport;
$('import-saved-map-menu').onclick=openSavedMapImport;
$('choose-source-map-folder').onclick=chooseExternalMapFolder;
$('choose-source-map-json').onclick=()=>$('pick-map-json').click();
$('pick-map-json').onchange=e=>{const file=e.target.files?.[0];if(file)void chooseExternalMapJSON(file);e.target.value=''};
$('import-map-choice').onchange=showImportMapPreview;
$('import-map-scope').onchange=importTargetOptions;
$('import-map-cancel').onclick=()=>{if(!importingExternalMap)$('dlg-import-map').close('cancel')};
$('import-map-confirm').onclick=importExternalMap;
$('import-recovery').onclick=()=>$('pick-recovery').click();
$('pick-recovery').onchange=e=>{const f=e.target.files?.[0];if(f)restoreEmergency(f);e.target.value=''};
$('stage').addEventListener('click',e=>{if(gesture)return;if(skipNextStageClick){skipNextStageClick=false;return;}if(tool==='design'){designClick(e);return;}if(['text','stamp'].includes(tool))clickStage(e)});
function doubleClickStage(e){
 if(!current||e.ctrlKey||e.metaKey)return;const target=e.target.closest?.('[data-id]'),targetId=target?.getAttribute('data-id')||lastClickedObjectId,o=current.objects.find(x=>x.id===targetId);
 if(!o||!['navigate','edit-points'].includes(tool))return;
 e.preventDefault();setSelection([o.id]);expandInspector();
 activateEdit(o,true);
}
$('stage').addEventListener('dblclick',doubleClickStage);
$('map-text-cancel').onclick=()=>$('dlg-map-text').close();
$('form-map-text').onsubmit=e=>{e.preventDefault();$('dlg-map-text').close()};
$('toggle-grid').onclick=()=>{if(!current)return;checkpoint();current.canvas.grid=!current.canvas.grid;changed();render()};
$('stage').addEventListener('pointerdown',pointerDown);$('stage').addEventListener('pointermove',pointerMove);$('stage').addEventListener('pointerup',pointerUp);
$('stage').addEventListener('lostpointercapture',e=>{if(gesture?.pointerId===e.pointerId)cancelGesture();});
$('stage').addEventListener('pointercancel',()=>cancelGesture());
$('stage').addEventListener('pointerleave',()=>{hoverPoint=null;drawPlacementGhost()});
$('stage').addEventListener('wheel',wheel,{passive:false});
window.addEventListener('resize',()=>{if(current)render()});
window.addEventListener('beforeunload',e=>{if(dirty||liveEdit||inlineEdit||gesture){e.preventDefault();e.returnValue=''}});
document.addEventListener('keydown',e=>{if(handleMapKey(e)){e.preventDefault();e.stopPropagation();}},true);
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.key===' ')panHeld=false;},true);window.addEventListener('blur',()=>panHeld=false);
/* 4.8.1 interactive tool inspectors */
let curveSegment=null,curveAnchor=null,inspectorSignature='';
function clearCurveSelection(){curveSegment=null;curveAnchor=null;}
function focusStage(){$('stage').focus?.({preventScroll:true});}
function expandInspector(){document.querySelector('.wm-inspector')?.classList.remove('collapsed');$('wm-inspector-toggle').textContent='›';}
function commitGesture(before){
 if(!current||!before||JSON.stringify(before.objects)===JSON.stringify(current.objects))return false;
 try{markExpanded(current);validate(current);history.push(before);if(history.length>35)history.shift();future=[];changed();return true;}
 catch(err){current=before;notify(err.message);return false;}
}
function cancelGesture(){
 const g=gesture;if(!g)return;gesture=null;
 if(g.type.startsWith('design-measure'))measurePath=g.original;if(g.before)current=g.before;if(g.initial)pan=g.initial;if(g.type==='design-place')restorePlacementFields(g);
 if(g.type==='design-freehand'){designPoints=[];designRedo=[];}draft=null;hoverPoint=null;
 if(g.pointerId!=null&&$('stage').hasPointerCapture?.(g.pointerId))$('stage').releasePointerCapture(g.pointerId);
 $('stage').classList.remove('dragging');updateDesignUI();render();
}
function handleMapKey(e){
 if(mapModalOpen()||!current)return false;
 const action=mapShortcut(e),target=e.target,editing=target?.isContentEditable||['TEXTAREA','SELECT'].includes(target?.tagName)||target?.tagName==='INPUT'&&!['range','checkbox','button','radio'].includes(target.type);
 if(action==='cancel'){const menu=document.querySelector('details.menu[open]');if(menu){closeMapMenus(document);menu.querySelector('summary')?.focus();return true;}}
 // A typeface/lock menu is a native keyboard control, even while a label is being edited.
 if(action==='finish'&&target?.closest?.('details.menu')&&['SUMMARY','BUTTON'].includes(target.tagName))return false;
 if(inlineEdit&&action==='finish'){finishInline(true);focusStage();return true;}
 if(inlineEdit&&action==='cancel'){finishInline(false);focusStage();return true;}
 if(action==='cancel'){if(gesture)cancelGesture();else if(liveEdit)cancelLiveEdit();else if(tool!=='navigate'||designPoints.length)changeTool('navigate');else{setSelection([]);render();}focusStage();return true;}
 if(!editing&&['navigate','edit-points'].includes(tool)&&(e.code==='Space'||e.key===' ')&&!target?.closest?.('button,summary,input,select')){panHeld=true;return true;}
 if(editing||!action)return false;
 if(action==='finish'){if(tool==='design'&&designPoints.length){finishDesign();return true;}return false;}
 if(action==='save'){finishInline(true);commitLiveEdit();void saveNow();return true;}
 if(action==='undo'||action==='redo'){(action==='undo'?undo:redo)();return true;}
 if(['copy','paste','delete','duplicate'].includes(action)){adjustSelected(action);return true;}
 if(action==='road'||action==='terrain')requestTool('design',action==='road'?'road':'landmass');else requestTool(action);
 return true;
}
function assetSelectionShape(o,r,index){
 const attrs={'data-group-highlight':o.id,'pointer-events':'none'},ink='#4ab2e8',style={fill:'none',stroke:ink,'stroke-width':r*.4,'vector-effect':'non-scaling-stroke','stroke-dasharray':objectLocked(o)?'5 3':null,'stroke-linejoin':'round','pointer-events':'none'};
 // SVG vector-effect uses screen pixels: keep it thin at all zoom levels.
 style['stroke-width']=1.7;
 const g=svgEl('g',attrs);
 if(o.kind==='shape'){const shape=makeShape(o);for(const c of Array.from(shape.children)){for(const [k,v] of Object.entries(style))if(v!==null)c.setAttribute(k,v);}g.append(shape);}
 else if(isRoundabout(o)){g.append(svgEl('ellipse',{cx:o.x,cy:o.y,rx:o.w/2,ry:o.h/2,transform:`rotate(${o.rotation||0} ${o.x} ${o.y})`,...style}));}
 else if(o.kind==='building'){const d=isLot(o)&&(!o.smooth||o.lotCurves)?lotPath(o):o.rings?o.rings.map(ring=>pathFor(ring,true,o.smooth)).join(' '):BUILDINGS[o.asset]?.[0];g.append(svgEl('path',{d,transform:`translate(${o.x} ${o.y}) rotate(${o.rotation||0}) scale(${o.w} ${o.h})`,...style}));}
 else if(o.kind==='road'){const road=index?visibleRoad(o,index):o;g.append(svgEl('path',{d:roadPath(road),fill:'none',stroke:ink,'stroke-width':road.width+4,'stroke-opacity':.43,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':objectLocked(o)?r*2+' '+r:null}));}
 else if(o.kind==='stroke')g.append(svgEl('polyline',{points:pencilPoints(o).map(p=>p.join(',')).join(' '),...pencilAttributes(o),fill:'none',stroke:ink,'stroke-width':Math.max(o.width||3,r*.4),'stroke-opacity':.75}));
 else if(o.kind==='stamp'){const stamp=makeStamp({...o,color:ink});stamp.querySelector('.stamp-hit')?.remove();g.append(stamp);}
 else if(o.kind==='text')g.append(svgEl('text',{x:o.x,y:o.y,transform:`rotate(${o.rotation||0} ${o.x} ${o.y})`,'font-size':o.fontSize||30,...textAttributes(o),'dominant-baseline':'middle',...style},o.text));
 return g;
}
function addJunctionHighlight(g,o,r){if(activeJunctions.length&&o&&(o.kind==='road'||isRoundabout(o))){const j=activeJunctions[junctionIndex];if(j)g.append(svgEl('circle',{cx:j.point[0],cy:j.point[1],r:r*1.9,fill:'none',stroke:'#f4b94e','stroke-width':r*.35,'stroke-dasharray':r+' '+r*.4,'pointer-events':'none','data-junction-highlight':'true'}));}}
function drawSelectionOverlay(){
 const stage=$('stage');stage.querySelector('[data-selection-overlay]')?.remove();const o=selectedObject(),objects=selectedObjects();
 if(!objects.length||inlineEdit||designPoints.length||!['navigate','edit-points'].includes(tool))return;
 const g=svgEl('g',{'data-selection-overlay':'true'}),r=pointRadius();
 if(objects.length>1||!objectLocked(o)&&tool==='navigate'){
  const roads=objects.some(a=>a.kind==='road')?roadIndex(networkRoads(current.objects).filter(r=>!r.roundabout)):null;
  for(const asset of objects)g.append(assetSelectionShape(asset,r,roads));
  if(objects.length>1&&!objects.some(objectLocked)){
   const f=groupFrame(objects);if(f){
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>framePoint(f,x<0?f.left:f.right,y<0?f.top:f.bottom));
    g.append(svgEl('polygon',{points:corners.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#4ab2e8','stroke-width':r*.25,'stroke-dasharray':r+' '+r*.65,'pointer-events':'none','data-group-frame':'true'}));
    if(tool==='edit-points')corners.forEach(([x,y],i)=>g.append(svgEl('rect',{x:x-r*.8,y:y-r*.8,width:r*1.6,height:r*1.6,fill:'#eff8fb',stroke:'#25669c','stroke-width':r*.35,'data-group-corner':[[-1,-1],[1,-1],[1,1],[-1,1]][i].join(','),class:'wm-handle point-handle'})));
   }
  }
  addJunctionHighlight(g,o,r);stage.append(g);return;
 }
 if(objectLocked(o)){
  const b=assetBounds(o),x=b.x,y=b.y;
  const highlight=assetSelectionShape(o,r,o.kind==='road'?roadIndex(networkRoads(current.objects).filter(r=>!r.roundabout)):null);highlight.setAttribute('data-locked-highlight','true');g.append(highlight);
  if([x,y].every(Number.isFinite)){const badge=svgEl('g',{transform:`translate(${x} ${y-r*2.5})`,'pointer-events':'none','data-lock-indicator':'true'});badge.append(svgEl('rect',{x:-r*1.3,y:-r*1.15,width:r*2.6,height:r*2.5,rx:r*.4,fill:'#263f4b',stroke:'#f4e5b5','stroke-width':r*.2}),svgEl('path',{d:`M${-r*.45} ${-r*.15}v${-r*.35}a${r*.45} ${r*.45} 0 0 1 ${r*.9} 0v${r*.35}M${-r*.7} ${-r*.15}h${r*1.4}v${r*.95}h${-r*1.4}z`,stroke:'#fff',fill:'none','stroke-width':r*.19}));g.append(badge);}
 }else if(tool==='edit-points'&&isLot(o)){
  const ring=lotRing(o);ring.forEach((p,i)=>{const [x,y]=pointToWorld(o,lotMidpoint(o,i));g.append(svgEl('circle',{cx:x,cy:y,r:r*1.1,fill:curveSegment===i?'#f5b94e':'#9fd5ed',stroke:'#244e85','stroke-width':r*.35,'data-road-midpoint':i,class:'point-handle'}));const [ax,ay]=pointToWorld(o,p);g.append(svgEl('circle',{cx:ax,cy:ay,r:r*.85,fill:curveAnchor===i?'#f5b94e':'#f2f6ff',stroke:'#4777bd','stroke-width':r*.35,'data-point':i,'data-ring':0,class:'point-handle'}));});
 }else if(tool==='edit-points'&&o.kind==='stroke'){
  // Only existing anchors; the smoothing slider preserves underlying raw points.
  o.points.forEach((p,i)=>g.append(svgEl('circle',{cx:p[0],cy:p[1],r:r*.55,fill:'#f2f6ff',stroke:'#4777bd','stroke-width':r*.25,'data-point':i,'data-ring':0,class:'point-handle'})));
 }else if(tool==='edit-points'&&o.kind==='road'){
  const stride=Math.max(1,Math.ceil(o.points.length/100));
  for(let i=0;i<o.points.length-1;i++){
   if(i%stride!==0&&i!==curveSegment)continue;
   const [a,b,c,d]=roadControls(o,i),[x,y]=roadSegmentPoint(o,i);
   if($('wm-advanced-curve').open&&o.curves?.[i])for(const [anchor,p,key] of [[a,b,'out'],[d,c,'in']]){
    g.append(svgEl('line',{x1:anchor[0],y1:anchor[1],x2:p[0],y2:p[1],stroke:'#476ba2','stroke-width':r*.3,'pointer-events':'none'}),svgEl('rect',{x:p[0]-r*.65,y:p[1]-r*.65,width:r*1.3,height:r*1.3,fill:'#abd5f5',stroke:'#244e85','stroke-width':r*.3,'data-curve-index':i,'data-curve-handle':key,class:'point-handle'}));
   }
   g.append(svgEl('circle',{cx:x,cy:y,r:r*1.25,fill:curveSegment===i?'#f5b94e':'#9fd5ed',stroke:'#244e85','stroke-width':r*.4,'data-road-midpoint':i,'data-segment':i,class:'point-handle wm-midpoint'}));
  }
  o.points.forEach((p,i)=>{if(i%stride!==0&&i!==o.points.length-1&&i!==curveAnchor)return;g.append(svgEl('circle',{cx:p[0],cy:p[1],r:r*.85,fill:curveAnchor===i?'#f5b94e':'#f2f6ff',stroke:'#4777bd','stroke-width':r*.35,'data-point':i,'data-ring':0,class:'point-handle'}));});
 }else if(tool==='edit-points'&&transformHalfSize(o)){
  const signs=[[-1,-1],[1,-1],[1,1],[-1,1]],corners=signs.map(([sx,sy])=>transformCorner(o,sx,sy));
  g.append(svgEl('polygon',{points:corners.map(p=>p.x+','+p.y).join(' '),stroke:'#4ab2e8','stroke-width':r*.35,fill:'none','pointer-events':'none'}));
  corners.forEach((p,i)=>g.append(svgEl('rect',{x:p.x-r*.9,y:p.y-r*.9,width:r*1.8,height:r*1.8,fill:'#eff8fb',stroke:'#25669c','stroke-width':r*.35,'data-transform-corner':signs[i].join(','),class:'wm-handle point-handle'})));
 }
 addJunctionHighlight(g,o,r);
 stage.append(g);
}
function placementTextStyle(){return {fontFamily:$('wm-text-font').value||'sans',fontSize:numberIn('wm-text-size',1,512,28),bold:$('wm-text-bold').checked,italic:$('wm-text-italic').checked,align:$('wm-text-align').value||'left',rotation:numberIn('wm-placement-rotation',-180,180,0),opacity:numberIn('wm-placement-opacity',0,100,100)/100,color:$('draw-color').value};}
const parkingAsset=()=>placementKind==='building'&&isParkingAsset(placementBuilding);
const parkingPlacementSizes=new Map();
function setParkingPlacementDimensions(w,h){
 parkingPlacementSizes.set(placementBuilding,[w,h]);
 $('wm-parking-width').value=String(w);$('wm-parking-height').value=String(h);$('wm-parking-scale').value=String(w/parkingDefaults(placementBuilding)[0]*100);
 for(const key of ['wm-parking-width','wm-parking-height','wm-parking-scale'])syncPair(key);
}
function loadParkingSize(){
 if(!parkingAsset())return;
 setParkingPlacementDimensions(...(parkingPlacementSizes.get(placementBuilding)||parkingDefaults(placementBuilding)));
 $('wm-parking-proportions').checked=true;
}
function updateParkingPlacement(key){
 if(!parkingAsset())return;
 const [w,h]=parkingPlacementSizes.get(placementBuilding)||parkingDefaults(placementBuilding);
 const val=Number($(key).value);if(!Number.isFinite(val)||val<=0)return;
 const next=resizeDimensions({w,h},key==='wm-parking-scale'?'sizeScale':key==='wm-parking-width'?'w':'h',val,parkingDefaults(placementBuilding)[0],$('wm-parking-proportions').checked);
 setParkingPlacementDimensions(next.w??w,next.h??h);
 renderBasicPreview();drawPlacementGhost();
}
function placementAssetObject(p,preview=false){
 const s=numberIn('wm-stamp-size',1,100000,150)/100,base={id:preview?'preview':id(),x:p.x,y:p.y,rotation:numberIn('wm-placement-rotation',-180,180,0),opacity:numberIn('wm-placement-opacity',0,100,100)/100,source:null};
 return placementKind==='building'?{...base,kind:'building',asset:placementBuilding,w:parkingAsset()?numberIn('wm-parking-width',.01,12000,parkingDefaults(placementBuilding)[0]):clamp((TRAFFIC_ASSETS.includes(placementBuilding)?trafficDefault(placementBuilding,20).w:60)*s,.01,12000),h:parkingAsset()?numberIn('wm-parking-height',.01,12000,parkingDefaults(placementBuilding)[1]):clamp((TRAFFIC_ASSETS.includes(placementBuilding)?trafficDefault(placementBuilding,20).h:ROUNDABOUTS.includes(placementBuilding)?60:45)*s,.01,12000),fill:$('draw-color').value,name:'',notes:''}:{...base,kind:'stamp',asset:$('stamp-kind').value||'tree',scale:s,color:$('draw-color').value};
}
function drawPlacementGhost(){
 const stage=$('stage');stage.querySelector('[data-placement-ghost]')?.remove();
 if(!current||!hoverPoint||gesture||inlineEdit)return;const p=hoverPoint,g=svgEl('g',{'data-placement-ghost':'true','pointer-events':'none'});
 if(p.x<0||p.y<0||p.x>current.canvas.width||p.y>current.canvas.height)return;
 if(tool==='stamp')return;
 else if(tool==='design'&&placementMode(designMode()))g.append(makeObject(placementObject(designMode(),p),true));
 else if(tool==='pencil'||tool==='erase'){const radius=tool==='erase'?numberIn('wm-erase-radius',3,40,10)*pointRadius()/5:numberIn('wm-pencil-width',1,1000,3)/2;g.append(svgEl('circle',{cx:p.x,cy:p.y,r:Math.max(radius,pointRadius()*.4),fill:'none',stroke:tool==='erase'?'#c75252':$('draw-color').value,'stroke-width':pointRadius()*.25}));}
 else return;stage.append(g);
}
const labelize=k=>k.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
function refreshGallerySelection(){
 $('wm-parking-size-controls').classList.toggle('hidden',!parkingAsset()||tool!=='stamp');$('wm-stamp-size-label').classList.toggle('hidden',parkingAsset()||tool!=='stamp');
 for(const tab of $('wm-asset-tabs').querySelectorAll('button'))tab.setAttribute('aria-pressed',String(tab.dataset.assetTab===assetTab));
 $('wm-symbol-grid').classList.toggle('hidden',assetTab!=='symbols');$('wm-building-grid').classList.toggle('hidden',assetTab!=='buildings');
 document.querySelectorAll('[data-asset-choice]').forEach(b=>{const active=b.dataset.assetKind===placementKind&&b.dataset.assetChoice===(placementKind==='stamp'?$('stamp-kind').value:placementBuilding);b.setAttribute('aria-pressed',String(active));b.classList.toggle('active',active);});
}
function chooseAssetTab(tab){assetTab=tab;placementKind=tab==='buildings'?'building':'stamp';loadParkingSize();$('draw-color').value=placementKind==='building'?buildingColor(placementBuilding):'#394c55';refreshGallerySelection();renderBasicPreview();drawPlacementGhost();}
function tile(container,label,node,attrs,handler,view='-90 -70 180 140'){
 const b=document.createElement('button');b.type='button';b.className='wm-asset-tile';b.title=label;b.setAttribute('aria-label',label);for(const [k,v] of Object.entries(attrs))b.dataset[k]=v;
 const icon=svgEl('svg',{viewBox:view,'aria-hidden':'true'});icon.append(node);const l=document.createElement('span');l.textContent=label;b.append(icon,l);b.onclick=()=>{handler();focusStage();};container.append(b);return b;
}
function placementPencilStyle(){return {color:$('draw-color').value,width:numberIn('wm-pencil-width',1,1000,3),opacity:numberIn('wm-placement-opacity',0,100,100)/100,lineStyle:$('wm-pencil-style').value||'solid',dashLength:numberIn('wm-pencil-dash',.1,1000,12),dashGap:numberIn('wm-pencil-gap',.1,1000,7),smoothing:numberIn('wm-pencil-smooth',0,100,0),lineCap:$('wm-pencil-cap').value||'round'};}
function renderBasicPreview(){
 const el=$('wm-preview-svg');el.replaceChildren();
 if(tool==='stamp'){const o=placementAssetObject({x:0,y:0},true);const extent=transformHalfSize(o);const r=Math.max(extent.hw,extent.hh,parkingAsset()?1:40)*1.65;el.setAttribute('viewBox',`${-r} ${-r*.72} ${2*r} ${1.44*r}`);const n=makeObject(o);n.removeAttribute('data-id');el.append(n);}
 else if(tool==='text'){const o=placementTextStyle();el.setAttribute('viewBox','-150 -45 300 90');const n=svgEl('text',{x:o.align==='center'?0:o.align==='right'?125:-125,y:0,'font-size':Math.min(o.fontSize,48),fill:o.color,opacity:o.opacity,...textAttributes(o),'dominant-baseline':'middle',transform:`rotate(${o.rotation})`},'Map label');el.append(n);}
 else if(tool==='pencil'){el.setAttribute('viewBox','-100 -45 200 90');const o=placementPencilStyle(),pts=[[-77,22],[-65,10],[-55,-10],[-37,-17],[-20,-9],[0,3],[15,13],[30,5],[45,2],[60,-8],[77,-15]];el.append(svgEl('polyline',{points:pencilPoints({...o,points:pts}).map(p=>p.join(',')).join(' '),stroke:o.color,fill:'none','stroke-width':Math.min(65,o.width),opacity:o.opacity,...pencilAttributes(o)}));$('wm-pencil-dash-controls').classList.toggle('hidden',o.lineStyle==='solid');}
}
function currentMeasurement(){return measurePath||(designPoints.length?{points:designPoints,smooth:false}:null);}
function drawMeasureOverlay(stage,r){
 const route=currentMeasurement();if(!route?.points.length)return;const g=svgEl('g',{'data-design-overlay':'true'}),pts=route.points;
 if(pts.length>1){g.append(svgEl('path',{d:roadCurvePath(route),fill:'none',stroke:'#e9f3ff','stroke-width':r*.9,'stroke-linecap':'round','pointer-events':'none'}),svgEl('path',{d:roadCurvePath(route),fill:'none',stroke:'#286bb9','stroke-width':r*.55,'stroke-dasharray':`${r*1.5} ${r*.8}`,'stroke-linecap':'round','pointer-events':'none'}));
 for(let i=0;i<pts.length-1;i++){const [x,y]=roadSegmentPoint(route,i);g.append(svgEl('circle',{cx:x,cy:y,r:r*1.25,fill:'#9fd5ed',stroke:'#244e85','stroke-width':r*.4,'data-measure-midpoint':i,class:'wm-midpoint point-handle'}));}
 const p=pts.at(-1);g.append(svgEl('text',{x:p[0],y:p[1]-r*2.6,'font-size':r*2.8,fill:'#173756',stroke:'#fff','stroke-width':r*.5,'paint-order':'stroke','pointer-events':'none'},formatMeasurement(measurementLength(route),current.canvas.calibration)));}
 pts.forEach((p,i)=>g.append(svgEl('circle',{cx:p[0],cy:p[1],r:r*.85,fill:'#f4f8ff',stroke:'#4777bd','stroke-width':r*.35,'data-measure-anchor':i,class:'point-handle','pointer-events':pts.length>1?'all':'none'})));stage.append(g);
}
function syncDesignControls(){
 const mode=designMode(),measure=['measure','calibrate'].includes(mode),cal=current?.canvas?.calibration,route=currentMeasurement();$('wm-measure-options').classList.toggle('hidden',!measure);$('wm-scale-readout').textContent=cal?'Map scale: '+Number(cal.unitsPerPixel.toPrecision(5))+' '+cal.unit+' / map unit':'No real-world scale set';$('wm-set-scale').setAttribute('aria-pressed',String(mode==='calibrate'));$('wm-measure-distance').setAttribute('aria-pressed',String(mode==='measure'));
 $('wm-distance-readout').textContent=mode==='measure'&&route?.points.length>1?formatMeasurement(measurementLength(route),cal):mode==='calibrate'&&scaleReference?'Reference: '+scaleReference.toFixed(2)+' map units':'Choose at least two points.';
 $('wm-scale-editor').classList.toggle('hidden',mode!=='calibrate'||!scaleReference);$('wm-clear-calibration').classList.toggle('hidden',!cal);$('wm-measure-actions').classList.toggle('hidden',mode!=='measure'||!route?.points.length);$('wm-measure-undo').disabled=!measureUndo.length&&!designPoints.length;$('wm-measure-straight').disabled=!measurePath?.curves?.some(Boolean);
 $('wm-design-palette').classList.toggle('hidden',mode==='road'||['measure','calibrate','building'].includes(mode)); $('wm-design-opacity-label').classList.toggle('hidden',['measure','calibrate'].includes(mode));
 document.querySelectorAll('[data-mode-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modeChoice===mode)));document.querySelectorAll('[data-road-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.roadChoice===$('road-style').value)));
 for(const key of ['road-width','terrain-width','terrain-height','building-width','building-height','wm-design-opacity'])syncPair(key);
}
function syncPair(key){const n=$(key),s=$(key+'-range');if(!n||!s)return;const v=Number(n.value);if(Number.isFinite(v)){if(v>Number(s.max))s.max=String(v);if(v<Number(s.min))s.min=String(v);s.value=n.value;}}
function bindPair(key,callback){const n=$(key),s=$(key+'-range');if(!n||!s)return;const change=()=>{syncPair(key);callback();};n.oninput=()=>{if(n.value!==''&&Number.isFinite(Number(n.value)))change();};n.onchange=()=>{n.value=String(numberIn(key,Number(n.min),Number(n.max),Number(s.value)));change();};s.oninput=()=>{n.value=s.value;callback();};syncPair(key);}
function syncFontPicker(input){
 if(!input._wmFontSummary)return;const key=Object.hasOwn(MAP_FONTS,input.value)?input.value:'sans';
 input._wmFontSummary.textContent=MAP_FONTS[key];input._wmFontSummary.style.fontFamily=FONT_STACKS[key];
 for(const [id,button] of Object.entries(input._wmFontButtons)){button.setAttribute('aria-pressed',String(id===key));}
}
function setupFontPicker(input,container){
 input.replaceChildren();input.classList.add('hidden');
 const details=document.createElement('details');details.className='menu wm-inspector-menu wm-font-picker';
 const summary=document.createElement('summary');summary.setAttribute('aria-label','Typeface');details.append(summary);
 const options=document.createElement('div');options.className='wm-inspector-options wm-font-options';
 const buttons={};
 for(const [group,keys] of Object.entries(FONT_GROUPS)){
  const heading=document.createElement('div');heading.className='wm-font-group';heading.textContent=group;options.append(heading);
  const optgroup=document.createElement('optgroup');optgroup.label=group;
  for(const key of keys){const opt=document.createElement('option');opt.value=key;opt.textContent=MAP_FONTS[key];optgroup.append(opt);
   const button=document.createElement('button');button.type='button';button.textContent=MAP_FONTS[key];button.dataset.wmFontChoice=key;button.style.fontFamily=FONT_STACKS[key];buttons[key]=button;button.onclick=()=>{input.value=key;details.open=false;syncFontPicker(input);input.oninput?.();input.onchange?.();summary.focus?.();};options.append(button);
  }input.append(optgroup);
 }
 details.append(options);container.append(details);input._wmFontSummary=summary;input._wmFontButtons=buttons;details.addEventListener('toggle',()=>{if(details.open)closeMapMenus(document,details);});syncFontPicker(input);
}
function initGallery(){
 for(const asset of STAMPS){const label=asset==='house'?'House symbol':labelize(asset);tile($('wm-symbol-grid'),label,makeStamp({asset,x:0,y:0,scale:1,color:'#344e59'}),{assetKind:'stamp',assetChoice:asset},()=>{placementKind='stamp';$('stamp-kind').value=asset;refreshGallerySelection();renderBasicPreview();drawPlacementGhost();});}
 for(const asset of Object.keys(BUILDINGS)){const label=asset==='house'?'House · overhead':BUILDING_NAMES[asset]||labelize(asset);tile($('wm-building-grid'),label,makeBuilding({asset,x:0,y:0,w:asset==='parking-space'?PARKING_BAY_WIDTH:asset==='parking'?90:125,h:asset==='parking-space'?PARKING_BAY_DEPTH:asset==='parking'?54:95,fill:buildingColor(asset)}),{assetKind:'building',assetChoice:asset},()=>{placementKind='building';placementBuilding=asset;if(TRAFFIC_ASSETS.includes(asset)){$('wm-stamp-size').value='100';$('wm-stamp-size-range').value='100';}loadParkingSize();$('draw-color').value=buildingColor(asset);refreshGallerySelection();renderBasicPreview();drawPlacementGhost();},asset==='parking-space'?'-12 -13 24 26':undefined);}
 tile($('wm-building-grid'),'Draw custom Lot',makeShape({template:'landmass',x:0,y:0,w:125,h:90,fill:buildingColor('parking-blank'),strokeWidth:2}),{modeChoice:'custom-parking'},()=>requestTool('design','custom-parking'));
 for(const tab of $('wm-asset-tabs').querySelectorAll('button'))tab.onclick=()=>chooseAssetTab(tab.dataset.assetTab);
 const modes={'landmass':'Landmass','islands':'Islands','circle':'Ellipse','rectangle':'Rectangle','triangle':'Triangle','custom-land':'Draw land','custom-water':'Draw water','custom-building':'Draw building','custom-parking':'Draw custom Lot'};
 for(const [mode,label] of Object.entries(modes)){const o={template:mode,x:0,y:0,w:125,h:90,fill:mode==='custom-water'?'#507f97':mode==='custom-parking'?'#929ba0':mode==='custom-building'?'#b7a18a':'#638a77',strokeWidth:2};if(['landmass','islands'].includes(mode))o.rings=generateRings({seed:141,count:mode==='islands'?3:1});if(customMode(mode))o.template='triangle';tile($('wm-design-palette'),label,makeShape(o),{modeChoice:mode},()=>requestTool('design',mode));}
 for(const [style,s] of Object.entries(ROAD_STYLES)){const o={kind:'road',style,points:[[-75,10],[-20,-8],[72,10]],width:Math.min(20,s.width),color:s.color,markings:s.markings,opacity:1};const g=svgEl('g');for(const layer of ['outline','surface','marking']){const n=roadStroke(o,layer);if(n)g.append(n);}tile($('wm-road-palette'),roadNames[style],g,{roadChoice:style},()=>{$('road-style').value=style;$('road-style').onchange();},'-90 -28 180 56');}
 for(const asset of ROUNDABOUTS)tile($('wm-road-palette'),BUILDING_NAMES[asset],makeBuilding({asset,x:0,y:0,w:48,h:48,fill:buildingColor(asset)}),{roundaboutChoice:asset},()=>{$('building-asset').value=asset;$('building-width').value='90';$('building-height').value='90';requestTool('design','building');},'-40 -34 80 68');
 for(const asset of TRAFFIC_ASSETS)tile($('wm-road-palette'),BUILDING_NAMES[asset],makeBuilding({asset,x:0,y:0,w:25,h:asset==='traffic-light'?35:25,fill:buildingColor(asset)}),{trafficChoice:asset},()=>{$('building-asset').value=asset;const size=trafficDefault(asset,numberIn('road-width',1,1000,20));$('building-width').value=size.w;$('building-height').value=size.h;requestTool('design','building');},'-40 -34 80 68');
 $('wm-back-roads').onclick=()=>requestTool('design','road');
 $('wm-text-font').value='sans';setupFontPicker($('wm-text-font'),$('wm-text-font-field'));$('wm-text-font').value='sans';syncFontPicker($('wm-text-font'));
 const basic=()=>{renderBasicPreview();drawPlacementGhost();},design=()=>{updateDesignUI();render();};
 for(const key of ['wm-pencil-width','wm-pencil-dash','wm-pencil-gap','wm-pencil-smooth','wm-stamp-size','wm-text-size','wm-placement-rotation','wm-placement-opacity','wm-erase-radius'])bindPair(key,basic);
 for(const key of ['wm-parking-width','wm-parking-height','wm-parking-scale'])bindPair(key,()=>updateParkingPlacement(key));
 $('wm-parking-reset').onclick=()=>{if(parkingAsset()){setParkingPlacementDimensions(...parkingDefaults(placementBuilding));basic();}};
 for(const key of ['road-width','terrain-width','terrain-height','building-width','building-height','wm-design-opacity'])bindPair(key,design);
 for(const key of ['draw-color','wm-text-font','wm-text-bold','wm-text-italic','wm-text-align','wm-pencil-style','wm-pencil-cap'])$(key).oninput=basic;
 $('wm-erase-undo').onclick=undo;$('wm-clear-calibration').onclick=()=>{if(current?.canvas.calibration){checkpoint();delete current.canvas.calibration;changed();}updateDesignUI();render();};$('wm-measure-clear').onclick=()=>{clearDesignDraft();updateDesignUI();render();focusStage();};$('wm-measure-undo').onclick=undo;$('wm-measure-straight').onclick=()=>{if(!measurePath?.curves)return;measureUndo.push(structuredClone(measurePath));measureRedo=[];delete measurePath.curves;syncDesignControls();render();};$('wm-set-scale').onclick=()=>requestTool('design','calibrate');$('wm-measure-distance').onclick=()=>requestTool('design','measure');
 for(const key of ['terrain-rough','terrain-count','road-markings','design-color','draw-smooth'])$(key).oninput=design;
 $('terrain-reroll').onclick=()=>{regenerateTerrain(true);render();};$('road-style').onchange=()=>{const s=ROAD_STYLES[$('road-style').value];$('road-width').value=s.width;$('road-markings').checked=s.markings;$('design-color').value=s.color;design();};
 $('building-asset').onchange=()=>{const a=$('building-asset').value;if(ROUNDABOUTS.includes(a)){$('building-width').value='90';$('building-height').value='90';}else if(TRAFFIC_ASSETS.includes(a)){const size=trafficDefault(a,numberIn('road-width',1,1000,20));$('building-width').value=size.w;$('building-height').value=size.h;}else if(isParkingAsset(a)){const [w,h]=parkingDefaults(a);$('building-width').value=w;$('building-height').value=h;}setDesignColorForMode();design();};
 refreshGallerySelection();syncDesignControls();
}
function inspectorField(container,key,label,value,type='number',extra={}){
 const l=document.createElement(key==='fontFamily'?'div':'label');l.textContent=label;if(key==='fontFamily')l.className='wm-font-field';const input=document.createElement(type==='select'?'select':type==='textarea'?'textarea':'input');if(type!=='select'&&type!=='textarea')input.type=type;input.name=key;input.dataset.liveKey=key;for(const [k,v] of Object.entries(extra))if(!['options','slider'].includes(k))input[k]=v;
 if(type==='select'&&key!=='fontFamily')for(const [v,name] of Object.entries(extra.options)){const opt=document.createElement('option');opt.value=v;opt.textContent=name;input.append(opt)}
 if(type==='checkbox')input.checked=Boolean(value);else input.value=value??'';
 const read=f=>f.type==='checkbox'?f.checked:f.type==='number'||f.type==='range'?Number(f.value):f.value;
 const preview=f=>{if((f.type==='number'||f.type==='range')&&(f.value===''||!Number.isFinite(read(f))||read(f)<Number(input.min)||read(f)>Number(input.max)))return;previewLiveProperty(key,read(f));};
 input.oninput=()=>preview(input);input.onchange=()=>{if(!liveEdit||liveEdit.key===key)preview(input);commitLiveEdit();};input.onblur=()=>{commitLiveEdit();syncSelectionFields(selectedObject());};
 if(type==='number'&&extra.slider){const row=document.createElement('div');row.className='wm-range-line';const range=document.createElement('input');range.type='range';range.name=key+'Range';range.dataset.liveKey=key;range.min=extra.slider[0];range.max=Math.max(extra.slider[1],Number(value));range.step=extra.slider[2]||'1';range.value=value;range.setAttribute('aria-label',label);range.oninput=()=>{input.value=range.value;preview(range);};range.onchange=()=>{preview(range);commitLiveEdit();};range.onblur=()=>commitLiveEdit();row.append(range,input);l.append(row);}else l.append(input);
 if(key==='fontFamily'){setupFontPicker(input,l);input.value=value||'sans';syncFontPicker(input);}
 container.append(l);return input;
}
let sizeContext=null;
function resizeContext(o){
 const key=current?.id+':'+o?.id;
 if(!sizeContext||sizeContext.key!==key)sizeContext={key,keep:true,referenceWidth:o?.asset==='parking-space'?PARKING_BAY_WIDTH:(o?.w||1)};
 return sizeContext;
}
function selectionValue(o,key){if(key==='cornerSmoothing')return o.cornerSmoothing??(o.smooth?60:0);if(key==='sizeScale')return o.w/resizeContext(o).referenceWidth*100;if(o.kind==='stroke'&&['lineStyle','dashLength','dashGap','smoothing','lineCap'].includes(key))return pencilValue(o,key);if(key==='bayWidth')return o.bayWidth??PARKING_BAY_WIDTH;if(key==='bayDepth')return o.bayDepth??PARKING_BAY_DEPTH;if(key==='scale')return (o.scale||1)*100;if(key==='opacity')return (o.opacity??1)*100;if(key==='rotation')return o.rotation||0;if(key==='rotateBy')return liveEdit?.key===key?liveEdit.value:0;if(key==='layer')return 'keep';if(key==='fontFamily')return o.fontFamily||'sans';if(key==='bold')return o.bold!==false;if(key==='align')return o.align||'left';return o[key]??'';}
function syncSelectionFields(o){if(!o)return;for(const f of $('wm-properties-fields').querySelectorAll('[data-live-key]')){if(document.activeElement===f)continue;const key=f.dataset.liveKey,v=selectionValue(o,key);if(f.type==='checkbox')f.checked=!!v;else if(f.type==='range'){if(Number(v)>Number(f.max))f.max=String(v);f.value=String(v);}else f.value=String(typeof v==='number'?+v.toFixed(3):v);if(key==='fontFamily')syncFontPicker(f);}}
function previewLiveProperty(key,value){
 if(inlineEdit&&inlineEdit.mapId!==current?.id)return;
 const o=selectedObject();if(!o||objectLocked(o)||gesture)return;
 if(liveEdit&&(liveEdit.mapId!==current.id||liveEdit.key!==key||liveEdit.id!==o.id))commitLiveEdit();
 if(!liveEdit){if(selectionValue(o,key)===value)return;liveEdit={id:o.id,mapId:current.id,key,before:structuredClone(current),original:structuredClone(o),value};}
 liveEdit.value=value;let next=key==='cornerSmoothing'&&o.kind==='road'?smoothRoad(liveEdit.original,value):key==='asset'&&isRoundabout(o)&&ROUNDABOUTS.includes(value)?{...o,asset:value}:key==='layer'?o:rectangularAsset(o)&&['w','h','sizeScale'].includes(key)?{...o,...resizeDimensions(liveEdit.original,key,value,resizeContext(o).referenceWidth,resizeContext(o).keep)}:applyLiveProperty(o,key,value,liveEdit.original);
 if(key==='smooth'&&isLot(o)&&value)delete next.lotCurves;
 if(key==='style'&&o.kind==='road'){next.color=ROAD_STYLES[value].color;next.markings=ROAD_STYLES[value].markings;}
 let objects=current.objects.map(x=>x.id===o.id?next:x);
 if(key==='layer'&&value!=='keep'){objects=objects.filter(x=>x.id!==o.id);value==='front'?objects.push(next):objects.unshift(next);}
 if(key==='text'&&!String(value).trim()&&!inlineEdit)return;
 if(inlineEdit?.id!==o.id||next.text){try{validate({...current,objects});}catch(e){notify(e.message);return;}}
 current.objects=objects;if(inlineEdit?.id===o.id&&key==='text')$('wm-inline-text').value=String(value);
 render();syncSelectionFields(next);
}
function resetSelectedParkingSize(){
 commitLiveEdit();const o=selectedObject();if(!o||o.kind!=='building'||o.asset!=='parking-space'||objectLocked(o)||gesture)return;
 const before=structuredClone(current),[w,h]=parkingDefaults(o.asset);o.w=w;o.h=h;commitGesture(before);inspectorSignature='';render();focusStage();
}
function commitLiveEdit(){
 if(!liveEdit)return;const edit=liveEdit;liveEdit=null;
 if(edit.mapId!==current?.id)return;
 if(edit.group||inlineEdit?.id!==edit.id)commitGesture(edit.before);
 inspectorSignature=JSON.stringify(selectedObject()||null);syncSelectionFields(selectedObject());if(edit.group)updateGroupInspector(selectedObjects());else if(selectedObject()?.kind==='road'||isRoundabout(selectedObject())){updateRoadInspector(selectedObjects(),selectedObject());drawSelectionOverlay();}
}
function cancelLiveEdit(){if(!liveEdit)return;if(liveEdit.mapId!==current?.id){liveEdit=null;return;}current=liveEdit.before;liveEdit=null;inspectorSignature='';if(inlineEdit)$('wm-inline-text').value=selectedObject()?.text||'';render();}
let groupReference=null,activeJunctions=[],junctionSignature='',junctionIndex=0;
function replaceGroup(next){const byId=new Map(next.map(o=>[o.id,o]));current.objects=current.objects.map(o=>byId.get(o.id)||o);}
function updateGroupInspector(group){
 const f=group.length>1?groupFrame(group):null,key=current?.id+':'+group.map(o=>o.id).join('|');
 $('wm-group-size').classList.toggle('hidden',!f);
 if(!f){groupReference=null;return;}
 if(groupReference?.key!==key){groupReference={key,w:f.w,h:f.h};$('wm-group-keep').checked=true;}
 const locked=group.some(objectLocked);$('wm-group-keep').disabled=locked||!f.independent;if(!f.independent)$('wm-group-keep').checked=true;
 for(const name of ['scale','width','height']){
  const field=$('wm-group-'+name),range=$('wm-group-'+name+'-range'),v=name==='scale'?f.w/groupReference.w*100:name==='width'?f.w:f.h;
  field.disabled=range.disabled=locked;
  if(document.activeElement!==field&&!(liveEdit?.group&&liveEdit.key===name))field.value=String(+v.toFixed(3));
  if(document.activeElement!==range&&!(liveEdit?.group&&liveEdit.key===name)){range.min=String(Math.min(+range.min||.01,v));range.max=String(Math.max(+range.max||500,v));range.value=String(v);}
 }
}
function previewGroupSize(key,value){
 const group=selectedObjects();if(group.length<2||group.some(objectLocked)||gesture||!Number.isFinite(value)||value<=0)return;
 if(liveEdit&&(!liveEdit.group||liveEdit.key!==key))commitLiveEdit();
 if(!groupReference)updateGroupInspector(group);
 if(!liveEdit)liveEdit={group:true,key,mapId:current.id,before:structuredClone(current),originals:structuredClone(group),frame:groupFrame(group)};
 const e=liveEdit,f=e.frame,keep=$('wm-group-keep').checked||!f.independent;let sx=1,sy=1;
 if(key==='scale')sx=sy=value*groupReference.w/(100*f.w);
 if(key==='width'){sx=value/f.w;sy=keep?sx:1;}
 if(key==='height'){sy=value/f.h;sx=keep?sy:1;}
 replaceGroup(groupScale(e.originals,f,sx,sy));render();
}
function renderedNetwork(){const objects=current?.objects||[],layout=pavementNetwork(objects),visible=[...layout.roads,...objects.filter(isRoundabout).map(roundaboutRoad)];return {roads:visible,index:roadIndex(visible),contacts:layout.contacts};}
function updateRoadInspector(group,o){
 const roads=group.filter(x=>x.kind==='road'),show=roads.length>0||isRoundabout(o);$('wm-road-network').classList.toggle('hidden',!show);
 if(!show){activeJunctions=[];junctionSignature='';return;}
 $('wm-link-selected').disabled=roads.length<2||roads.some(objectLocked);$('wm-link-connected').disabled=!roads.length||roads.some(objectLocked);$('wm-unlink-roads').disabled=!roads.some(x=>x.networkId)||roads.some(objectLocked);
 const linked=roads.filter(x=>x.networkId).length;$('wm-road-link-status').textContent=linked?linked+' selected linked road'+(linked===1?'':'s')+'.':'Link roads to move and resize them together in Select / move.';
 $('wm-junction-controls').classList.toggle('hidden',!o||!(o.kind==='road'||isRoundabout(o)));
 if(!o||!(o.kind==='road'||isRoundabout(o))){activeJunctions=[];junctionSignature='';return;}
 // Avoid expensive junction analysis on every pointer motion. The list refreshes on release.
 if(gesture||liveEdit)return;
 const {roads:network,index,contacts}=renderedNetwork(),road=network.find(x=>x.id===o.id);activeJunctions=road?pavementJunctions(road,index,contacts).slice(0,200):[];
 const sig=JSON.stringify([current.id,o.id,activeJunctions.map(j=>j.point.map(n=>+n.toFixed(3)))]);
 if(sig!==junctionSignature){junctionSignature=sig;junctionIndex=0;const select=$('wm-junction-select');select.replaceChildren();activeJunctions.forEach((j,i)=>{const op=document.createElement('option');op.value=String(i);op.textContent='Junction '+(i+1)+' · '+j.point.map(n=>Math.round(n)).join(', ');select.append(op);});select.value='0';}
 syncJunctionControls();
}
function junctionControlAt(j){return j&&current.objects.find(o=>isTrafficControl(o)&&o.junctionControl===true&&Math.hypot(o.x-j.point[0],o.y-j.point[1])<=Math.max(2,Math.min(j.width*.35,10)));}
function syncJunctionControls(){
 const j=activeJunctions[junctionIndex],control=junctionControlAt(j);$('wm-junction-select').disabled=!j;$('wm-junction-type').disabled=!j||objectLocked(control);$('wm-junction-type').value=control?.asset||'none';$('wm-junction-status').textContent=activeJunctions.length?activeJunctions.length+' detected junction'+(activeJunctions.length===1?'':'s')+(activeJunctions.length===200?' (first 200)':'')+'.':'No connected intersection detected.';$('wm-junction-locate').disabled=!j;$('wm-junction-edit').disabled=!control||objectLocked(control);
}
function setJunctionControl(asset){
 const j=activeJunctions[junctionIndex];if(!j||!current||gesture||!['none',...TRAFFIC_ASSETS].includes(asset))return;
 const existing=junctionControlAt(j);if(objectLocked(existing))return notify('Unlock the intersection control first.');
 const before=structuredClone(current);
 if(existing){if(asset==='none')current.objects=current.objects.filter(o=>o.id!==existing.id);else{if(existing.asset!==asset){existing.h=existing.w*(asset==='traffic-light'?1.4:1);existing.asset=asset;existing.fill=buildingColor(asset);}}}
 else if(asset!=='none'){if(current.objects.length>=15000)return notify('Map object safety limit reached.');const size=trafficDefault(asset,j.width);current.objects.push({id:id(),kind:'building',asset,x:j.point[0],y:j.point[1],...size,rotation:0,fill:buildingColor(asset),source:null,junctionControl:true});}
 commitGesture(before);render();focusStage();
}
function linkSelectedRoads(connected=false){
 finishInline(true);commitLiveEdit();if(!current||gesture)return;
 const seeds=selectedObjects().filter(o=>o.kind==='road');if(!seeds.length)return;
 let ids=seeds.map(o=>o.id);
 if(seeds.every(railRoad)){
  const tol=Math.max(.1,Math.min(12,pointRadius()*1.2));ids=linkedIds(current.objects,ids);if(connected)ids=[...railComponent(ids,current.objects,tol)];const all=[...railComponent(ids,current.objects,tol)];
  if(current.objects.filter(o=>all.includes(o.id)).some(objectLocked))return notify('Unlock all connected railways first.');
  if(all.length<2)return notify('No other railway endpoints connected. Ctrl-click tracks to link them.');
  const before=structuredClone(current),res=weldRailChains(current.objects,ids,tol,id);current.objects=res.objects;try{validate(current);}catch(e){current=before;notify(e.message);return;}
  commitGesture(before);setSelection(res.ids);clearCurveSelection();changeTool(res.ids.length===1?'edit-points':'navigate');notify(res.welded?res.welded+' rail join(s) welded into continuous track. Undo restores separate pieces.':'Railway tracks linked; shared junction anchors move together.');return;
 }
 if(connected){const {roads}=renderedNetwork();const style=seeds[0].style==='rail';const compatible=roads.filter(o=>!o.roundabout&&(o.style==='rail')===style);ids=[...new Set([...ids,...connectedRoadIds(ids,compatible)])];}
 const members=linkedIds(current.objects,ids),targets=current.objects.filter(o=>o.kind==='road'&&members.includes(o.id));
 if(targets.length<2)return notify('Select at least two roads or choose connected roads.');
 if(targets.some(objectLocked))return notify('Unlock all roads in this link first.');
 const before=structuredClone(current),networkId=targets.find(o=>o.networkId)?.networkId||id();for(const o of targets)o.networkId=networkId;
 commitGesture(before);setSelection(targets.map(o=>o.id));clearCurveSelection();changeTool('navigate');notify(targets.length+' roads linked. Double-click a member to edit its own points.');
}
function unlinkSelectedRoads(){finishInline(true);commitLiveEdit();const targets=selectedObjects().filter(o=>o.kind==='road'&&o.networkId);if(!targets.length||gesture)return;if(targets.some(objectLocked))return notify('Unlock selected roads first.');const before=structuredClone(current);for(const o of targets)delete o.networkId;commitGesture(before);render();}
function updateInspector(){
 const design=tool==='design',selecting=['navigate','edit-points'].includes(tool),o=selecting?selectedObject():null,group=selecting?selectedObjects():[],multi=group.length>1,basic=['pencil','text','stamp'].includes(tool);
 const headings={navigate:'Select / move','edit-points':'Edit',pencil:'Pencil',text:'Text',stamp:'Stamps & assets',erase:'Eraser'};
 $('wm-tool-heading').textContent=design?(designMode()==='road'?'Roads & paths':['building','custom-building','custom-parking'].includes(designMode())?'Buildings & lots':['measure','calibrate'].includes(designMode())?'Measure / scale':'Terrain'):headings[tool]||'Map tools';
 $('wm-idle').classList.add('hidden');$('wm-select-guide').classList.toggle('hidden',!selecting||group.length>0);$('wm-group-selection').classList.toggle('hidden',!multi);$('wm-group-count').textContent=group.length+' assets selected';$('wm-group-delete').disabled=group.some(objectLocked);$('wm-group-help').textContent=group.some(objectLocked)?'Unlock all selected assets before moving, resizing or deleting.':'Drag the group in Z or B to move it. In B, drag a corner or use live dimensions to resize.';$('wm-eraser-options').classList.toggle('hidden',tool!=='erase');
 $('wm-basic').classList.toggle('hidden',!basic);$('wm-asset-gallery').classList.toggle('hidden',tool!=='stamp');$('wm-pencil-label').classList.toggle('hidden',tool!=='pencil');$('wm-pencil-controls').classList.toggle('hidden',tool!=='pencil');$('wm-text-controls').classList.toggle('hidden',tool!=='text');$('wm-stamp-size-label').classList.toggle('hidden',tool!=='stamp');$('wm-placement-rotation-label').classList.toggle('hidden',tool==='pencil');$('wm-stamp-repeat-label').classList.toggle('hidden',tool!=='stamp');
 $('wm-placement-title').textContent=tool==='stamp'?'Placement':tool==='text'?'Text appearance':'Brush';$('wm-basic-help').textContent=tool==='stamp'?'Click to place anywhere, including over existing assets. Z selects; B edits.':tool==='text'?'Click the map to type. Enter finishes; Esc cancels.':'Drag on the map to draw.';
 if(basic){refreshGallerySelection();renderBasicPreview();}
 $('wm-properties').classList.toggle('hidden',!o);$('design-panel').classList.toggle('hidden',!design);updateRail();
 updateGroupInspector(group);updateRoadInspector(group,o);
 const locked=objectLocked(o),editing=tool==='edit-points';if(!o)sizeContext=null;else resizeContext(o);
 const total=current?.objects.length||0,lockedCount=current?.objects.filter(objectLocked).length||0;
 $('wm-object-lock').classList.toggle('hidden',!selecting||!current);if(!selecting||!current)$('wm-lock-menu').open=false;
 $('wm-lock-summary').textContent=`Lock options · ${lockedCount}/${total}`;refreshLockedList();
 const allSelectedLocked=group.length>0&&group.every(objectLocked);
 $('wm-lock-toggle').disabled=!group.length;$('wm-lock-toggle').setAttribute('aria-pressed',String(allSelectedLocked));$('wm-lock-toggle').textContent=(allSelectedLocked?'Unlock':'Lock')+' selected asset'+(multi?'s':'');
 $('wm-unlock-selection').classList.toggle('hidden',!multi||allSelectedLocked||!group.some(objectLocked));
 $('wm-lock-all').disabled=!total||lockedCount===total;$('wm-unlock-all').disabled=!lockedCount;
 $('wm-lock-status').textContent=multi?group.filter(objectLocked).length+' of '+group.length+' selected assets locked.':o?(locked?'Selected asset locked. Drag to pan.':'Selected asset unlocked.'):`${lockedCount} of ${total} assets locked.`;$('wm-lot-help').classList.toggle('hidden',!isLot(o)||!editing||locked);
 $('wm-properties-fields').classList.toggle('hidden',!editing||locked);
 const signature=JSON.stringify(o||null);if(!gesture&&!liveEdit&&signature!==inspectorSignature){inspectorSignature=signature;const f=$('wm-properties-fields');f.replaceChildren();if(o){
  $('wm-selection-title').textContent=o.kind==='stamp'?'Selected '+labelize(o.asset):o.kind==='building'?'Selected '+(BUILDING_NAMES[o.asset]||'building'):o.kind==='text'?'Selected text':o.kind==='road'?'Selected road':o.kind==='stroke'?'Selected stroke':'Selected terrain';
  const number=(k,label,v,min,max,step='any',slider=[min,Math.min(max,500),1])=>inspectorField(f,k,label,v,'number',{min,max,step,slider});
  const text=(k,label,v,maxLength)=>inspectorField(f,k,label,v,'text',{maxLength});
  const select=(k,label,v,options)=>inspectorField(f,k,label,v,'select',{options});
  if(o.kind==='text'){text('text','Label',o.text,180);select('fontFamily','Typeface',o.fontFamily||'sans',MAP_FONTS);number('fontSize','Font size',o.fontSize||30,1,512,'1');inspectorField(f,'bold','Bold',o.bold!==false,'checkbox');inspectorField(f,'italic','Italic',o.italic,'checkbox');select('align','Alignment',o.align||'left',{left:'Left',center:'Center',right:'Right'});}
  if(o.kind==='stamp')number('scale','Scale (%)',(o.scale||1)*100,1,100000,'any',[1,500,1]);
  if(rectangularAsset(o)){
   const ctx=resizeContext(o),scale=selectionValue(o,'sizeScale'),max=12000/ctx.referenceWidth*100,min=.01/ctx.referenceWidth*100;
   number('sizeScale','Scale (%)',scale,Math.min(min,scale),Math.max(max,scale),'any',[Math.min(1,scale),Math.min(Math.max(300,scale),Math.max(max,scale)),.1]);
   const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=ctx.keep;check.id='wm-keep-proportions';label.textContent='Keep proportions';label.prepend(check);check.onchange=()=>{commitLiveEdit();resizeContext(selectedObject()).keep=check.checked;};f.append(label);
   number('w','Width',o.w,.01,12000,'any',[.01,Math.min(12000,Math.max(1,o.w*3)),.01]);number('h',o.asset==='parking-space'?'Depth':'Height',o.h,.01,12000,'any',[.01,Math.min(12000,Math.max(1,o.h*3)),.01]);
   if(o.asset==='parking-space'){const reset=document.createElement('button');reset.type='button';reset.textContent='Reset to standard size';reset.id='wm-reset-space';reset.onclick=resetSelectedParkingSize;f.append(reset);}
  }
  if(isRoundabout(o))select('asset','Center island',o.asset,Object.fromEntries(ROUNDABOUTS.map(a=>[a,BUILDING_NAMES[a]])));
  if(o.kind==='building'&&o.asset==='parking'){number('bayWidth','Bay width (map units)',o.bayWidth??PARKING_BAY_WIDTH,.1,12000,'any',[1,100,1]);number('bayDepth','Bay depth (map units)',o.bayDepth??PARKING_BAY_DEPTH,.1,12000,'any',[1,200,1]);}
  if(o.kind==='road'||o.kind==='stroke')number('width','Stroke width',o.width||3,.1,10000,'any',[.1,150,.5]);
  if(o.kind==='stroke'){select('lineStyle','Line style',pencilValue(o,'lineStyle'),PENCIL_STYLES);number('dashLength','Dash length',pencilValue(o,'dashLength'),.1,1000,'any',[.1,100,.5]);number('dashGap','Gap',pencilValue(o,'dashGap'),.1,1000,'any',[.1,100,.5]);number('smoothing','Stroke smoothing (%)',pencilValue(o,'smoothing'),0,100,'any',[0,100,1]);select('lineCap','Line ends',pencilValue(o,'lineCap'),PENCIL_CAPS);}
  if(o.kind==='road'){select('style','Road style',o.style,roadNames);inspectorField(f,'markings','Road markings',o.markings,'checkbox');number('cornerSmoothing','Corner smoothing (%)',selectionValue(o,'cornerSmoothing'),0,100,1,[0,100,1]);}
  if(o.kind!=='stroke'&&o.kind!=='road')number('rotation','Rotation (°)',o.rotation||0,-360,360,'any',[-360,360,1]);else number('rotateBy','Rotate by (°)',0,-360,360,'any',[-360,360,1]);
  const k=['shape','building'].includes(o.kind)?'fill':'color';inspectorField(f,k,'Color',/^#[0-9a-f]{6}$/i.test(o[k]||'')?o[k]:'#394c55','color');
  number('opacity','Opacity (%)',(o.opacity??1)*100,0,100,'any',[0,100,1]);
  if(expandedObject(o)){text('name','Name',o.name||'',150);inspectorField(f,'notes','Notes',o.notes||'','textarea',{maxLength:2000});if(o.rings&&!o.lotCurves)inspectorField(f,'smooth','Automatic smoothing',o.smooth,'checkbox');select('layer','Layer','keep',{keep:'Keep position',front:'Bring to front',back:'Send to back'});}
 }}
 $('wm-edit-points').classList.toggle('hidden',!o);$('wm-edit-points').textContent=editing?'Done editing (Z)':'Edit (B)';
 const show=editing&&!locked&&(o?.kind==='road'||isLot(o));$('wm-curve-tools').classList.toggle('hidden',!show);$('wm-advanced-curve').classList.toggle('hidden',isLot(o));
 if(show){const lot=isLot(o),count=lot?lotRing(o).length:o.points.length,curves=lot?o.lotCurves:o.curves,segment=Number.isInteger(curveSegment)&&curveSegment<count-(lot?0:1),anchor=Number.isInteger(curveAnchor)&&curveAnchor<count;$('wm-curve-status').textContent=segment?'Drag the blue midpoint to bend edge '+(curveSegment+1)+'.':anchor?'Drag anchor '+(curveAnchor+1)+'.':'Drag a blue midpoint to curve; drag white anchors to reshape.';$('wm-curve').disabled=!segment||!!curves?.[curveSegment];$('wm-straight').disabled=!segment||(!curves?.[curveSegment]&&!o.smooth);$('wm-insert').disabled=!segment||count>=MAX_POINTS-(lot?1:0);$('wm-remove').disabled=!anchor||count<=(lot?3:2);$('wm-smooth-corner').classList.toggle('hidden',lot);$('wm-smooth-corner').disabled=!anchor;$('wm-simplify-road').classList.toggle('hidden',lot);$('wm-simplify-road').disabled=count<=2;}

}
function positionInline(){
 const input=$('wm-inline-text'),o=selectedObject();if(!inlineEdit||inlineEdit.mapId!==current?.id||!o||o.id!==inlineEdit.id){input.classList.add('hidden');return;}
 input.classList.remove('hidden');const ctm=$('stage').getScreenCTM?.();if(!ctm)return;const rect=$('stage-wrap').getBoundingClientRect(),scale=Math.hypot(ctm.a,ctm.b),x=ctm.a*o.x+ctm.c*o.y+ctm.e-rect.left,y=ctm.b*o.x+ctm.d*o.y+ctm.f-rect.top,size=Math.max(9,(o.fontSize||30)*scale);
 const node=Array.from($('stage').querySelectorAll('[data-id]')).find(n=>n.getAttribute('data-id')===o.id);node?.setAttribute('visibility','hidden');
 const fontFamily=FONT_STACKS[o.fontFamily]||'Arial, sans-serif',weight=o.bold===false?'400':'650',fontStyle=o.italic?'italic':'normal';
 const ctx=document.createElement('canvas').getContext?.('2d');let textWidth;if(ctx){ctx.font=`${fontStyle} ${weight} ${size}px ${fontFamily}`;textWidth=ctx.measureText(input.value||'').width;}else textWidth=Array.from(input.value||'').length*size*.55;
 const boxWidth=Math.min(Math.max(24,size*.7,textWidth+Math.max(8,size*.18)),Math.max(24,rect.width*.95));
 Object.assign(input.style,{left:x+'px',top:y+'px',fontFamily:FONT_STACKS[o.fontFamily]||'Arial, sans-serif',fontSize:size+'px',fontWeight:o.bold===false?'400':'650',fontStyle:o.italic?'italic':'normal',color:/^#[0-9a-f]{6}$/i.test(o.color||'')?o.color+Math.round((o.opacity??1)*255).toString(16).padStart(2,'0'):o.color,opacity:'1',caretColor:o.color||'#263f4b',textAlign:o.align||'left',width:boxWidth+'px',transformOrigin:({center:'50% 50%',right:'100% 50%'})[o.align]||'0 50%',transform:`translate(${({center:'-50%',right:'-100%'})[o.align]||'0'}, -50%) rotate(${o.rotation||0}deg)`});
}
function openInlineText(o,isNew=false,before=structuredClone(current)){
 if(objectLocked(o))return notify('Unlock this asset before editing text.');if(inlineEdit)finishInline(true);commitLiveEdit();inlineEdit={id:o.id,mapId:current.id,isNew,before};setSelection([o.id]);tool='edit-points';expandInspector();const input=$('wm-inline-text');input.value=o.text||'';inspectorSignature='';render();input.focus?.({preventScroll:true});if(!isNew)input.select?.();
}
function finishInline(commit){
 if(!inlineEdit)return;commitLiveEdit();const edit=inlineEdit,o=current?.objects.find(x=>x.id===edit.id);inlineEdit=null;$('wm-inline-text').classList.add('hidden');
 if(edit.mapId!==current?.id)return;
 if(!commit||!o?.text?.trim()){current=edit.before;if(edit.isNew)setSelection([]);}else commitGesture(edit.before);
 inspectorSignature='';render();
}
$('wm-inline-text').oninput=()=>{if(!inlineEdit||inlineEdit.mapId!==current?.id)return;const o=selectedObject();if(!o)return;o.text=$('wm-inline-text').value;positionInline();syncSelectionFields(o);};
$('wm-inspector-toggle').onclick=()=>{const c=document.querySelector('.wm-inspector').classList.toggle('collapsed');$('wm-inspector-toggle').textContent=c?'‹':'›';$('wm-inspector-toggle').setAttribute('aria-label',c?'Expand tool options':'Collapse tool options');render()};
$('wm-properties').onsubmit=e=>e.preventDefault();
$('wm-advanced-curve').ontoggle=()=>drawSelectionOverlay();
$('wm-lock-menu').ontoggle=()=>{if($('wm-lock-menu').open)refreshLockedList(true);};
 for(const key of ['wm-locked-search','wm-locked-kind'])$(key).oninput=()=>{lockedListLimit=100;refreshLockedList(true);};
 $('wm-locked-more').onclick=()=>{lockedListLimit+=100;refreshLockedList(true);};
 for(const key of ['scale','width','height']){const f=$('wm-group-'+key),range=$('wm-group-'+key+'-range');f.oninput=()=>{range.value=f.value;previewGroupSize(key,+f.value);};range.oninput=()=>{f.value=range.value;previewGroupSize(key,+range.value);};f.onchange=range.onchange=()=>{commitLiveEdit();updateGroupInspector(selectedObjects());};f.onblur=()=>commitLiveEdit();}
 $('wm-group-keep').onchange=()=>commitLiveEdit();
 $('wm-link-selected').onclick=()=>linkSelectedRoads(false);$('wm-link-connected').onclick=()=>linkSelectedRoads(true);$('wm-unlink-roads').onclick=unlinkSelectedRoads;
 $('wm-junction-select').onchange=()=>{junctionIndex=Number($('wm-junction-select').value)||0;syncJunctionControls();drawSelectionOverlay();};
 $('wm-junction-type').onchange=()=>setJunctionControl($('wm-junction-type').value);
 $('wm-junction-edit').onclick=()=>{const o=junctionControlAt(activeJunctions[junctionIndex]);if(o&&!objectLocked(o)){setSelection([o.id]);activateEdit();}};
 $('wm-junction-locate').onclick=()=>{const j=activeJunctions[junctionIndex];if(j){pan=focusAssetView({x:j.point[0],y:j.point[1],w:j.width*4,h:j.width*4},pan,current.canvas);render();}};
 $('wm-lock-toggle').onclick=toggleObjectLock;$('wm-unlock-selection').onclick=()=>setSelectedLocks(false);$('wm-clear-selection').onclick=()=>{setSelection([]);clearCurveSelection();render();focusStage();};$('wm-lock-all').onclick=()=>setAllObjectLocks(true);$('wm-unlock-all').onclick=()=>setAllObjectLocks(false);
// Re-measure inline text after a lazy-loaded font resolves. SVG text repaints automatically.
document.fonts?.addEventListener?.('loadingdone',()=>{if(inlineEdit)positionInline();});
$('wm-edit-points').onclick=()=>tool==='edit-points'?requestTool('navigate'):activateEdit();
function editCurve(action){commitLiveEdit();const original=selectedObject();if(!original||objectLocked(original)||gesture||!(original.kind==='road'||isLot(original)))return;let o=structuredClone(original);const before=structuredClone(current);let nextAnchor=curveAnchor;try{if(isLot(o)){o=updateLot(o,action,action==='remove'?curveAnchor:curveSegment);if(action==='insert')nextAnchor=curveSegment+1;if(action==='remove')nextAnchor=null;}else{if(action==='curve'||action==='straight')setRoadCurve(o,curveSegment,action==='curve');else if(action==='insert')nextAnchor=insertRoadAnchor(o,curveSegment);else if(action==='remove'){removeRoadAnchor(o,curveAnchor);nextAnchor=null;}}current.objects=current.objects.map(x=>x.id===o.id?o:x);if(['insert','remove'].includes(action)){curveAnchor=nextAnchor;curveSegment=null}commitGesture(before);render();}catch(err){current=before;notify(err.message)}}
$('wm-smooth-corner').onclick=()=>{commitLiveEdit();const o=selectedObject();if(o?.kind!=='road'||objectLocked(o)||!Number.isInteger(curveAnchor)||gesture)return;const before=structuredClone(current);current.objects=current.objects.map(x=>x.id===o.id?smoothRoad(o,80,curveAnchor):x);commitGesture(before);render();};
$('wm-simplify-road').onclick=()=>{commitLiveEdit();const o=selectedObject();if(o?.kind!=='road'||objectLocked(o)||gesture)return;const before=structuredClone(current),points=simplifyRoute(roadSamples(o),Math.max(.4,o.width*.15,pointRadius()*.4),180);if(points.length<2)return;const n={...o,points,smooth:false};delete n.curves;delete n.cornerSmoothing;current.objects=current.objects.map(x=>x.id===o.id?smoothRoad(n,55):x);clearCurveSelection();commitGesture(before);render();};
for(const action of ['curve','straight','insert','remove'])$('wm-'+action).onclick=()=>editCurve(action);
initGallery();

changeTool('navigate');
if(window.parent===window)$('back-to-bookshelf').classList.add('hidden');

const mapToolbarIds=['back-to-bookshelf','new-map','duplicate-map','export-map','import-saved-map','backup-full','import-recovery','emergency-save','undo'];
function mapModalOpen(){return !!document.querySelector('dialog[open]');}
function mapCanClose(){return !attachedLoading&&!dirty&&!busy&&!gesture&&!liveEdit&&!inlineEdit&&!designPoints.length&&!mapModalOpen();}
window.CBWorldMapsSession={handleKey:handleMapKey,focus:focusStage,dismissMenus:()=>closeMapMenus(document),canClose:mapCanClose,toolbarState:()=>{const modal=mapModalOpen(),actions={};for(const id of mapToolbarIds){const b=$(id);actions[id]={disabled:!b||b.disabled||attachedLoading||modal||!!busy||(['duplicate-map','export-map','undo'].includes(id)&&!current),hidden:!b};}return {mapId:current?.id||null,status:$('save-status').textContent,canClose:mapCanClose(),canUndo:!!current&&!attachedLoading&&!busy&&!modal&&!gesture&&(tool==='design'&&designMode()==='measure'?(measurePath?!!measureUndo.length:!!designPoints.length):pointDraftMode()&&(designPoints.length||designRedo.length)?!!designPoints.length:!!history.length),actions};},toolbarRun:id=>{if(!mapToolbarIds.includes(id))return false;finishInline(true);commitLiveEdit();const status=window.CBWorldMapsSession.toolbarState();if(status.actions[id]?.disabled||id==='undo'&&!status.canUndo)return false;$(id).click();return true;}};
if(window.parent!==window){
 $('choose-folder').classList.add('hidden');
 if(!window.parent.CBWorldMapsBridge){
  status('Bookshelf connection unavailable');
  $('maps-list').textContent='Could not connect to the active Character Bookshelf library. Return to Bookshelf and reopen World Maps; no map files were changed.';
  $('new-map').disabled=true;
 }else{
  attachedLoading=true;connectToBookshelf().catch(e=>{
   console.error('World Maps connection failure:',e);
   status('Bookshelf connection failed');
   $('maps-list').textContent='Could not load maps from your writer folder: '+e.message+'. Existing map files have not been erased.';
   notify('World Maps connection failed: '+e.message,30000);
   $('new-map').disabled=true;
  }).finally(()=>{attachedLoading=false;try{attachedBridge?.ready(attached?.context?.serial);}catch{}});
 }
}
// v4.7.2 menu dismissal: capture before canvas/editor actions, not after.
function closeMapMenus(doc,keep=null){
 let closed=false;
 for(const menu of doc.querySelectorAll('details.menu[open]'))if(menu!==keep){menu.open=false;closed=true;}
 return closed;
}
function installMapMenuDismissal(doc,dismissParent=()=>false){
 let suppressedPointer=null,dismissedClick=false;
 const consume=e=>{e.preventDefault();e.stopImmediatePropagation();};
 for(const menu of doc.querySelectorAll('details.menu')){
  menu.addEventListener('toggle',()=>{if(menu.open)closeMapMenus(doc,menu);});
  menu.querySelectorAll('button').forEach(button=>{if(button.id!=='wm-locked-more')button.addEventListener('click',()=>menu.open=false);});
 }
 doc.addEventListener('pointerdown',e=>{
  // A new gesture must never inherit click suppression from a canceled gesture.
  suppressedPointer=null;
  const menu=e.target.closest?.('details.menu')||null;
  const insideOpen=!!menu?.open;
  const switching=!!menu&&!!e.target.closest?.('summary');
  const localClosed=closeMapMenus(doc,insideOpen?menu:null);
  const parentClosed=!!dismissParent();
  // Selecting an item or switching directly to another dropdown remains one click.
  // Every other outside gesture is dismiss-only, including drawing/erasing.
  if((localClosed||parentClosed)&&!insideOpen&&!switching&&e.button===0){
   suppressedPointer=e.pointerId;consume(e);
  }
 },true);
 doc.addEventListener('click',e=>{
  if(e.detail===0)return; // Keyboard activation is not a pointer gesture.
  if(suppressedPointer!==null){
   suppressedPointer=null;dismissedClick=true;consume(e);return;
  }
  if(e.detail===1)dismissedClick=false;
 },true);
 doc.addEventListener('dblclick',e=>{if(dismissedClick){dismissedClick=false;consume(e);}},true);
 doc.addEventListener('pointercancel',e=>{if(suppressedPointer===e.pointerId)suppressedPointer=null;},true);
 doc.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const open=doc.querySelector('details.menu[open]');
  const parentClosed=!!dismissParent();
  if(open||parentClosed){closeMapMenus(doc);open?.querySelector('summary')?.focus();consume(e);}
 },true);
}
installMapMenuDismissal(document,()=>attachedBridge?.dismissMenus?.()||false);
