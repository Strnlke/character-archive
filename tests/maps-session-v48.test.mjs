import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import * as network from '../world-maps-network-v49.mjs';
import * as paving from '../world-maps-paving-v492.mjs';
import * as refine491 from '../world-maps-refine-v491.mjs';
import * as selection from '../world-maps-selection-v486.mjs';
import * as assets from '../world-maps-assets-v485.mjs';
import * as geometry from '../world-maps-geometry-v43.mjs';
import * as core from '../world-maps-core.mjs';
import * as interactions from '../world-maps-interactions-v423.mjs';
import * as imports from '../world-maps-import-v427.mjs';
import * as refine from '../world-maps-refinement-v482.mjs';
import * as live from '../world-maps-live-v481.mjs';
import * as editor from '../world-maps-editor-v483.mjs';
import {FONT_GROUPS,fontExportData} from '../world-maps-fonts-v484.mjs';
import * as region from '../world-maps-region-v48.mjs';
const html=readFileSync(new URL('../world-maps.html',import.meta.url),'utf8');
const script=readFileSync(new URL('../world-maps.js',import.meta.url),'utf8').replace(/^import .*;\s*$/gm,'');
function harness(){
 class Node{
  constructor(tag='div'){this.tagName=tag;this.value='';this.checked=false;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.parentElement={classList:this.classList};}
  append(...nodes){this.children.push(...nodes);if(this.tagName==='select'&&!this.value&&nodes[0])this.value=nodes[0].value;}
  replaceChildren(...n){this.children=n;}
  prepend(...n){this.children.unshift(...n);}
  removeAttribute(k){delete this.attrs[k];}
  focus(){}
  getScreenCTM(){return null;}
  setPointerCapture(id){this.capture=id;}
  hasPointerCapture(id){return this.capture===id;}
  releasePointerCapture(){this.capture=null;}
  setAttribute(k,v){this.attrs[k]=v;}
  getAttribute(k){return this.attrs[k]}
  addEventListener(){}
  querySelectorAll(){return []}
  querySelector(){return null}
  getBoundingClientRect(){return {width:1000,height:800,left:0,top:0,right:1000,bottom:800}}
 }
 const nodes=new Map();
 for(const m of html.matchAll(/<([\w-]+)\b([^>]*?\bid="([^"]+)"[^>]*)>/g)){const n=new Node(m[1]);const val=m[2].match(/\bvalue="([^"]*)"/);n.value=val?.[1]||'';n.checked=/\bchecked\b/.test(m[2]);nodes.set(m[3],n);}
 for(const [id,v] of Object.entries({'design-tool':'landmass','draw-method':'points','road-style':'main','stamp-kind':'tree','new-background':'parchment'}))nodes.get(id).value=v;
 const doc={getElementById:id=>{assert.ok(nodes.has(id),'Missing HTML element: '+id);return nodes.get(id)},createElement:tag=>new Node(tag),createElementNS:(_,tag)=>new Node(tag),querySelectorAll:()=>[],querySelector:()=>null,addEventListener(){},body:new Node()};
 const win={addEventListener(){}};win.parent=win;
 const ctx=vm.createContext({...geometry,...core,...interactions,...imports,...region,...live,...refine,...editor,...assets,...selection,...network,...refine491,...paving,FONT_GROUPS,fontExportData,window:win,document:doc,structuredClone,console,crypto:globalThis.crypto,TextEncoder,Blob,URL,setTimeout:()=>1,clearTimeout(){}});
 vm.runInContext(script,ctx);
 const run=expr=>vm.runInContext(expr,ctx);
 // Startup ran the real no-map render. Use a controlled SVG stub for subsequent state tests.
 run("render=()=>{};current=newMap({title:'QA'});");
 return {run,win,nodes};
}
test('map module starts against actual control IDs without missing controls',()=>{const h=harness();assert.ok(h.win.CBWorldMapsSession);assert.equal(h.run('tool'),'navigate')});
test('tool switching commits valid point road exactly once; ordinary undo/redo never removes map',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[10,10],[100,60]];requestTool('pencil')");assert.equal(run('tool'),'pencil');assert.equal(run('current.objects.length'),1);assert.equal(run('history.length'),1);assert.equal(run('designPoints.length'),0);const id=run('current.id');run('undo()');assert.equal(run('current.objects.length'),0);assert.equal(run('current.id'),id);run('redo()');assert.equal(run('current.objects.length'),1);assert.equal(run('current.id'),id)});
test('incomplete road refuses tool switch; explicit cancellation leaves committed maps alone',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[10,10]];requestTool('pencil')");assert.equal(run('tool'),'design');assert.equal(run('designPoints.length'),1);assert.equal(run('history.length'),0);run("$('design-cancel').onclick()");assert.equal(run('tool'),'navigate');assert.equal(run('current.objects.length'),0)});
test('repeat placement remains active; finished items and duplicates have separate undo checkpoints',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[0,0],[100,0]];finishDesign()");assert.equal(run('tool'),'design');assert.equal(run('current.objects.length'),1);run("designPoints=[[0,50],[100,50]];finishDesign();requestTool('navigate');selectedId=current.objects[0].id;adjustSelected('duplicate');adjustSelected('enlarge')");assert.equal(run('current.objects.length'),3);assert.equal(run('current.objects[0].width'),20);assert.equal(run('current.objects[2].width'),24);run('undo()');assert.equal(run('current.objects[2].width'),20);run('undo()');assert.equal(run('current.objects.length'),2)});
test('manual curve, insertion and undo each preserve road identity and history',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[0,0],[100,0]];finishDesign();requestTool('navigate');selectedId=current.objects[0].id;changeTool('edit-points');curveSegment=0;editCurve('curve')");assert.equal(run('current.objects[0].curves.length'),1);assert.equal(run('history.length'),2);run("curveSegment=0;editCurve('insert')");assert.equal(run('current.objects[0].points.length'),3);run('undo()');assert.equal(run('current.objects[0].points.length'),2);assert.ok(run('current.objects[0].curves[0]!==null'));run('undo()');assert.equal(run('current.objects[0].curves'),undefined);assert.equal(run('current.objects.length'),1)});
test('live scale continuously changes the selected object and commits exactly one undo step',()=>{const {run}=harness();run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:10,y:20,scale:1,color:'#394c55'}];selectedId='a';previewLiveProperty('scale',120);previewLiveProperty('scale',200);previewLiveProperty('scale',75)");assert.equal(run('current.objects[0].scale'),.75);assert.equal(run('history.length'),0);run('commitLiveEdit()');assert.equal(run('history.length'),1);run('undo()');assert.equal(run('current.objects[0].scale'),1);run('redo()');assert.equal(run('current.objects[0].scale'),.75)});
test('inline label, font, opacity and color commit one step; cancel and unchanged edit do not checkpoint',()=>{const {run,nodes}=harness();run("current.objects=[{id:'a',kind:'text',text:'Main',x:10,y:20,fontSize:28,color:'#263f4b',rotation:17}];openInlineText(current.objects[0])");nodes.get('wm-inline-text').value='Elm Road';nodes.get('wm-inline-text').oninput();run("previewLiveProperty('fontSize',42);commitLiveEdit();previewLiveProperty('color','#123456');commitLiveEdit();previewLiveProperty('opacity',60);commitLiveEdit();previewLiveProperty('fontFamily','serif');commitLiveEdit();finishInline(true)");assert.equal(run('history.length'),1);assert.equal(run('current.objects[0].text'),'Elm Road');assert.equal(run('current.objects[0].fontSize'),42);assert.equal(run('current.objects[0].rotation'),17);assert.equal(run('current.objects[0].opacity'),.6);assert.equal(run('current.objects[0].fontFamily'),'serif');run('openInlineText(current.objects[0]);finishInline(true)');assert.equal(run('history.length'),1);run('openInlineText(current.objects[0])');nodes.get('wm-inline-text').value='Discard';nodes.get('wm-inline-text').oninput();run('finishInline(false)');assert.equal(run('current.objects[0].text'),'Elm Road');assert.equal(run('history.length'),1)});
test('inline editor cannot change a different map even when IDs coincide',()=>{const {run,nodes}=harness();run("current.objects=[{id:'a',kind:'text',text:'First',x:10,y:20}];openInlineText(current.objects[0]);current=newMap({title:'Another'});current.objects=[{id:'a',kind:'text',text:'Second',x:1,y:1}]");nodes.get('wm-inline-text').value='Wrong';nodes.get('wm-inline-text').oninput();run('finishInline(true)');assert.equal(run('current.objects[0].text'),'Second');assert.equal(run('history.length'),0)});
test('keyboard routing uses established tools, typing remains untouched',()=>{const {run}=harness();for(const [key,expected] of Object.entries({a:'pencil',b:'edit-points',r:'design',d:'text',f:'stamp',q:'design',w:'erase',z:'navigate'})){assert.equal(run(`handleMapKey({key:'${key}'})`),true);assert.equal(run('tool'),expected);}assert.equal(run("handleMapKey({key:'b',target:{tagName:'INPUT',type:'text'}})"),false);assert.equal(run('tool'),'navigate')});
test('cancelled live rotation restores original relative road controls and does not record history',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[0,0],[100,0]];finishDesign();requestTool('navigate');selectedId=current.objects[0].id;previewLiveProperty('rotateBy',30);previewLiveProperty('rotateBy',60);cancelLiveEdit()");assert.equal(run('history.length'),1);assert.equal(run('current.objects[0].points[1][1]'),0)});
test('visual galleries use both formerly separate house styles, with explicit names',()=>{const {nodes}=harness();const symbols=nodes.get('wm-symbol-grid').children,buildings=nodes.get('wm-building-grid').children;assert.equal(symbols.length,core.STAMPS.length);assert.equal(buildings.length,Object.keys(geometry.BUILDINGS).length+1);assert.equal(symbols.find(b=>b.dataset.assetChoice==='house').title,'House symbol');assert.equal(buildings.find(b=>b.dataset.assetChoice==='house').title,'House · overhead')});
test('actual midpoint pointer handlers bend completed road and make a single undo checkpoint',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[100,100],[500,100]];finishDesign();requestTool('edit-points');pan={x:0,y:0,w:1000,h:800};const midTarget={closest:s=>s==='[data-road-midpoint]'?{dataset:{roadMidpoint:'0'}}:null};const evt=(x,y,target=midTarget)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(evt(300,100));pointerMove(evt(300,150));pointerMove(evt(320,200));pointerUp(evt(320,200))");assert.equal(run('history.length'),2);assert.ok(Math.abs(run('roadSegmentPoint(current.objects[0],0)[1]')-200)<1e-7);assert.equal(run('current.objects[0].points[0][0]'),100);run('undo()');assert.equal(run('current.objects[0].curves'),undefined)});
test('actual corner pointer handlers resize a stamp and cancel cleanly',()=>{const {run}=harness();run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1,color:'#394c55'}];selectedId='a';requestTool('edit-points');pan={x:0,y:0,w:1000,h:800};const cornerTarget={closest:s=>s==='[data-transform-corner]'?{dataset:{transformCorner:'1,1'}}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:cornerTarget,preventDefault(){}});pointerDown(evt(136,140));pointerMove(evt(208,220));pointerUp(evt(208,220))");assert.equal(run('history.length'),1);assert.ok(Math.abs(run('current.objects[0].scale')-2)<1e-7);run("pointerDown(evt(208,220));pointerMove(evt(250,260));cancelGesture()");assert.ok(Math.abs(run('current.objects[0].scale')-2)<1e-7);assert.equal(run('history.length'),1)});
test('stamping over old annotations always places new and remains in stamp mode',()=>{const {run}=harness();run("requestTool('stamp');current.objects=[{id:'existing',kind:'stamp',asset:'house',x:100,y:100,scale:1}];pan={x:0,y:0,w:1000,h:800};const target={closest:s=>s==='[data-id]'?{getAttribute:()=> 'existing'}:null};clickStage({target,clientX:100,clientY:100});");assert.equal(run('current.objects.length'),2);assert.equal(run('tool'),'stamp');assert.equal(run('current.objects[0].id'),'existing');assert.equal(run('history.length'),1);assert.equal(run('hoverPoint'),null);});
test('drag locked land pans, explicit unlock persists and relock protects',()=>{const {run,nodes}=harness();run("current.objects=[{id:'land',kind:'shape',template:'rectangle',x:100,y:100,w:200,h:200}];pan={x:0,y:0,w:1000,h:800};const target={closest:s=>s==='[data-id]'?{getAttribute:()=> 'land'}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(evt(100,100));pointerMove(evt(150,120));pointerUp(evt(150,120))");assert.equal(run('current.objects[0].x'),100);assert.equal(run('pan.x'),-50);assert.equal(run('history.length'),0);run('pointerDown(evt(100,100));pointerUp(evt(100,100))');assert.equal(run('selectedId'),'land');nodes.get('wm-lock-toggle').onclick();assert.equal(run('objectLocked(current.objects[0])'),false);run('pointerDown(evt(100,100));pointerMove(evt(150,100));pointerUp(evt(150,100))');assert.equal(run('current.objects[0].x'),150);assert.equal(run('history.length'),2);run("requestTool('navigate')");assert.equal(run('objectLocked(current.objects[0])'),false);nodes.get('wm-lock-toggle').onclick();assert.equal(run('objectLocked(current.objects[0])'),true);});
test('measure midpoint before Finish bends live, updates calibrated readout, and has isolated undo/redo',()=>{const {run,nodes}=harness();run("requestTool('design','measure');current.canvas.calibration={unit:'m',unitsPerPixel:10};pan={x:0,y:0,w:1000,h:800};designPoints=[[0,100],[100,100]];const target={closest:s=>s==='[data-measure-midpoint]'?{dataset:{measureMidpoint:'0'}}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(evt(50,100));pointerMove(evt(50,160))");assert.ok(run('measurementLength(measurePath)')>100);assert.match(nodes.get('wm-distance-readout').textContent,/km/);run('pointerUp(evt(50,160))');assert.equal(run('history.length'),0);assert.equal(run('current.objects.length'),0);assert.equal(run('measureUndo.length'),1);run('undo()');assert.equal(run('measurementLength(measurePath)'),100);run('redo()');assert.ok(run('measurementLength(measurePath)')>100);run("requestTool('navigate')");assert.equal(run('measurePath'),null);});
test('measurement endpoint cancellation restores last committed transient route',()=>{const {run}=harness();run("requestTool('design','measure');designPoints=[[10,10],[110,10]];finishDesign();pan={x:0,y:0,w:1000,h:800};const target={closest:s=>s==='[data-measure-anchor]'?{dataset:{measureAnchor:'1'}}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(evt(110,10));pointerMove(evt(200,20));cancelGesture()");assert.equal(run('measurementLength(measurePath)'),100);assert.equal(run('current.objects.length'),0);});
test('scale reference stays in inspector and saves one explicit change',()=>{const {run,nodes}=harness();run("requestTool('design','calibrate');designPoints=[[0,100],[100,100]];finishDesign()");assert.equal(run('scaleReference'),100);assert.ok(!nodes.has('dlg-map-scale'));nodes.get('scale-distance').value='500';nodes.get('scale-units').value='m';run("setScale({preventDefault(){}})");assert.equal(run('current.canvas.calibration.unitsPerPixel'),5);assert.equal(run('history.length'),1);assert.equal(run('designMode()'),'measure');});
test('custom parking creates a blank polygon rather than a stretched marked lot',()=>{const {run}=harness();run("requestTool('design','custom-parking');designPoints=[[10,10],[110,10],[110,60],[10,60]];finishDesign()");assert.equal(run('current.objects[0].asset'),'parking-blank');assert.equal(run('current.objects[0].rings.length'),1);assert.equal(run('history.length'),1);});
test('locked stamp is selectable and protected against erase, transform and inspector edit; explicit unlock is one undo',()=>{const {run,nodes}=harness();run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1,locked:true}];selectedId='a';requestTool('edit-points');previewLiveProperty('scale',200);adjustSelected('delete');adjustSelected('rotate');");assert.equal(run('current.objects.length'),1);assert.equal(run('current.objects[0].scale'),1);assert.equal(run('history.length'),0);nodes.get('wm-lock-toggle').onclick();assert.equal(run('objectLocked(selectedObject())'),false);assert.equal(run('history.length'),1);run("undo()");assert.equal(run('objectLocked(selectedObject())'),true);run("redo()");assert.equal(run('objectLocked(selectedObject())'),false);});
test('B and Edit mode retain selection; dragging the object moves it without panning',()=>{const {run}=harness();run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1}];selectedId='a';handleMapKey({key:'B'});pan={x:0,y:0,w:1000,h:800};const t={closest:s=>s==='[data-id]'?{getAttribute:()=> 'a'}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:t,preventDefault(){}});pointerDown(evt(100,100));pointerMove(evt(150,120));pointerUp(evt(150,120))");assert.equal(run('tool'),'edit-points');assert.equal(run('current.objects[0].x'),150);assert.equal(run('history.length'),1);assert.equal(run('pan.x'),0);assert.equal(run('selectedId'),'a');});
test('actual Lot midpoint pointer gesture reshapes a blank rectangle and undo restores its original geometry',()=>{const {run}=harness();run("current.objects=[{id:'a',kind:'building',asset:'parking-blank',x:300,y:300,w:200,h:100}];selectedId='a';requestTool('edit-points');pan={x:0,y:0,w:1000,h:800};const t={closest:s=>s==='[data-road-midpoint]'?{dataset:{roadMidpoint:'0'}}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:t,preventDefault(){}});pointerDown(evt(300,250));pointerMove(evt(300,200));pointerUp(evt(300,200))");assert.equal(run('history.length'),1);assert.ok(Math.abs(run('lotMidpoint(selectedObject(),0)[1]')+1)<1e-7);assert.equal(run('selectedObject().asset'),'parking-blank');run('undo()');assert.equal(run('selectedObject().rings'),undefined);run('redo()');assert.ok(run('selectedObject().lotCurves.length===4'));});
test('Pencil freehand draws the configured dash style and edits live with one checkpoint',()=>{const {run,nodes}=harness();nodes.get('wm-pencil-style').value='dashdot';nodes.get('wm-pencil-dash').value='14';nodes.get('wm-pencil-gap').value='6';nodes.get('wm-pencil-smooth').value='45';nodes.get('wm-pencil-cap').value='square';run("requestTool('pencil');pan={x:0,y:0,w:1000,h:800};const t={closest:()=>null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:t,preventDefault(){}});pointerDown(evt(20,20));pointerMove(evt(40,30));pointerMove(evt(60,15));pointerUp(evt(80,30));");assert.equal(run('current.objects[0].lineStyle'),'dashdot');assert.equal(run('current.objects[0].dashGap'),6);assert.equal(run('current.objects[0].smoothing'),45);assert.equal(run('current.objects[0].lineCap'),'square');assert.equal(run('history.length'),1);run("requestTool('navigate');selectedId=current.objects[0].id;requestTool('edit-points');previewLiveProperty('dashGap',8);previewLiveProperty('dashGap',10);commitLiveEdit()");assert.equal(run('selectedObject().dashGap'),10);assert.equal(run('history.length'),2);run('undo()');assert.equal(run('selectedObject().dashGap'),6);});
test('double click switches to dedicated Edit for every asset, and locked text does not open inline editing',()=>{const {run}=harness();run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1},{id:'t',kind:'text',x:20,y:20,text:'Locked',locked:true}];const event=id=>({target:{closest:s=>s==='[data-id]'?{getAttribute:()=>id}:null},preventDefault(){}});doubleClickStage(event('a'))");assert.equal(run('tool'),'edit-points');assert.equal(run('selectedId'),'a');run("requestTool('navigate');doubleClickStage(event('t'))");assert.equal(run('tool'),'edit-points');assert.equal(run('selectedId'),'t');assert.equal(run('inlineEdit'),null);});
test('parking space placement has independent exact dimensions, unaffected by general stamp scale',()=>{const {run,nodes}=harness();run("requestTool('stamp');chooseAssetTab('buildings')");nodes.get('wm-stamp-size').value='320';const tile=nodes.get('wm-building-grid').children.find(b=>b.dataset.assetChoice==='parking-space');tile.onclick();assert.equal(run('placementAssetObject({x:0,y:0}).w'),9);assert.equal(run('placementAssetObject({x:0,y:0}).h'),18);nodes.get('wm-parking-width').value='10';nodes.get('wm-parking-width').oninput();assert.equal(run('placementAssetObject({x:0,y:0}).w'),10);});
test('bulk lock without a selection is one map-only undo checkpoint, retains implicit terrain semantics and preserves already locked assets',()=>{
 const {run,nodes}=harness();run("const other=newMap({title:'Other'});other.objects=[{id:'other',kind:'stamp',asset:'tree',x:0,y:0}];current.objects=[{id:'land',kind:'shape',template:'rectangle',x:10,y:10,w:50,h:50},{id:'stamp',kind:'stamp',asset:'tree',x:20,y:20},{id:'label',kind:'text',text:'Road',x:30,y:30,locked:true},{id:'road',kind:'road',style:'main',width:20,points:[[0,0],[20,20]],locked:false},{id:'stroke',kind:'stroke',points:[[0,0],[60,40]]},{id:'lot',kind:'building',asset:'parking-blank',x:100,y:100,w:90,h:54}];selectedId=null;markExpanded(current);validate(current);requestTool('edit-points');updateInspector()");
 assert.equal(nodes.get('wm-lock-toggle').disabled,true);assert.equal(nodes.get('wm-lock-all').disabled,false);assert.equal(nodes.get('wm-lock-summary').textContent,'Lock options · 2/6');
 nodes.get('wm-lock-all').onclick();assert.equal(run('current.objects.every(objectLocked)'),true);assert.equal(run('current.objects[0].locked'),undefined);assert.equal(run('history.length'),1);assert.equal(run('other.objects[0].locked'),undefined);
 nodes.get('wm-lock-all').onclick();assert.equal(run('history.length'),1);
 run('updateInspector()');assert.equal(nodes.get('wm-lock-all').disabled,true);assert.equal(nodes.get('wm-unlock-all').disabled,false);
 run('undo()');assert.equal(run('current.objects.filter(objectLocked).length'),2);run('redo()');assert.equal(run('current.objects.filter(objectLocked).length'),6);
 nodes.get('wm-unlock-all').onclick();assert.equal(run('current.objects.filter(objectLocked).length'),0);assert.equal(run('current.objects[0].locked'),false);assert.equal(run('history.length'),2);
 nodes.get('wm-unlock-all').onclick();assert.equal(run('history.length'),2);run('undo()');assert.equal(run('current.objects.every(objectLocked)'),true);
});
test('lock dropdown switches selected action and bulk controls disable for empty maps',()=>{
 const {run,nodes}=harness();run('updateInspector()');assert.equal(nodes.get('wm-lock-all').disabled,true);assert.equal(nodes.get('wm-unlock-all').disabled,true);
 run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:20,y:20}];selectedId='a';updateInspector()");assert.equal(nodes.get('wm-lock-toggle').textContent,'Lock selected asset');nodes.get('wm-lock-toggle').onclick();run('updateInspector()');assert.equal(nodes.get('wm-lock-toggle').textContent,'Unlock selected asset');assert.equal(nodes.get('wm-lock-summary').textContent,'Lock options · 1/1');
});
test('font picker previews all choices and routes placement and live text edits through the same font IDs',()=>{
 const {run,nodes}=harness();const placement=nodes.get('wm-text-font');assert.equal(Object.keys(placement._wmFontButtons).length,26);
 placement._wmFontButtons.inter.onclick();assert.equal(placement.value,'inter');assert.equal(placement._wmFontSummary.textContent,'Inter');assert.equal(placement._wmFontButtons.inter.attrs['aria-pressed'],'true');assert.equal(run('placementTextStyle().fontFamily'),'inter');
 run("current.objects=[{id:'label',kind:'text',x:10,y:10,text:'Elm Road',fontSize:28,fontFamily:'inter'}];selectedId='label';requestTool('edit-points');previewLiveProperty('fontFamily','lora');commitLiveEdit()");
 assert.equal(run('current.objects[0].fontFamily'),'lora');assert.equal(run('history.length'),1);run('undo()');assert.equal(run('current.objects[0].fontFamily'),'inter');
});

test('bulk lock rolls back invalid maps without reporting a successful lock',()=>{
 const {run,nodes}=harness();run("current.objects=[{id:'bad',kind:'road',style:'main',width:20,points:[[0,0]]}];selectedId=null;requestTool('edit-points')");
 nodes.get('wm-lock-all').onclick();assert.equal(run('current.objects[0].locked'),undefined);assert.equal(run('history.length'),0);assert.equal(nodes.get('message').textContent,'Invalid road geometry');
});
test('bulk lock persists explicit locks and unlocks alongside legacy defaults in validated serialized maps',()=>{
 const {run,nodes}=harness();run("current=newMap({title:'Persist',outline:'rectangle'});current.objects.push({id:'a',kind:'stamp',asset:'tree',x:20,y:20,scale:1});requestTool('navigate')");
 nodes.get('wm-lock-all').onclick();assert.equal(run('validate(JSON.parse(JSON.stringify(current)))'),true);assert.equal(run('JSON.parse(JSON.stringify(current)).objects[1].locked'),true);assert.equal(run('JSON.parse(JSON.stringify(current)).objects.every(objectLocked)'),true);
 nodes.get('wm-unlock-all').onclick();assert.equal(run('JSON.parse(JSON.stringify(current)).objects.every(o=>o.locked===false)'),true);assert.equal(run('validate(JSON.parse(JSON.stringify(current)))'),true);
});

test('keyboard operation of the font menu does not prematurely finish or cancel inline text',()=>{
 const {run}=harness();run("current.objects=[{id:'t',kind:'text',x:20,y:20,text:'Map label'}];openInlineText(current.objects[0])");
 assert.equal(run("handleMapKey({key:'Enter',target:{tagName:'BUTTON',closest:()=>({})}})"),false);assert.equal(run('inlineEdit.id'),'t');
 run("const openMenu={open:true,querySelector:()=>({focus(){}})};document.querySelector=s=>s==='details.menu[open]'&&openMenu.open?openMenu:null;document.querySelectorAll=s=>s==='details.menu[open]'&&openMenu.open?[openMenu]:[]");
 assert.equal(run("handleMapKey({key:'Escape'})"),true);assert.equal(run('openMenu.open'),false);assert.equal(run('inlineEdit.id'),'t');
 assert.equal(run("handleMapKey({key:'Enter',target:{tagName:'INPUT',type:'text'}})"),true);assert.equal(run('inlineEdit'),null);
});
test('actual selected-label font picker buttons update the saved font, and undo restores the original',()=>{
 const {run}=harness();run("current.objects=[{id:'t',kind:'text',x:20,y:20,text:'Elm Road',fontFamily:'sans'}];selectedId='t';requestTool('edit-points');const field=inspectorField($('wm-properties-fields'),'fontFamily','Typeface','sans','select',{options:MAP_FONTS});field._wmFontButtons.lora.onclick()");
 assert.equal(run('current.objects[0].fontFamily'),'lora');assert.equal(run('history.length'),1);assert.equal(run('field._wmFontSummary.textContent'),'Lora');run('undo()');assert.equal(run('current.objects[0].fontFamily'),'sans');
});
test('locked asset browser filters, locates without saving and individually unlocks with undo',()=>{
 const {run,nodes}=harness();
 run("current.objects=[{id:'land',kind:'shape',template:'rectangle',x:100,y:100,w:200,h:120},{id:'label',kind:'text',text:'Elm Road',x:800,y:500,locked:true},{id:'space',kind:'building',asset:'parking-space',w:9,h:18,x:300,y:200,locked:true}];markExpanded(current);requestTool('navigate');updateInspector();$('wm-lock-menu').open=true;refreshLockedList(true)");
 assert.equal(nodes.get('wm-locked-list').children.length,3);
 nodes.get('wm-locked-search').value='elm';nodes.get('wm-locked-search').oninput();
 assert.equal(nodes.get('wm-locked-list').children.length,1);
 const locate=nodes.get('wm-locked-list').children[0].children[0];locate.onclick();
 assert.equal(run('selectedId'),'label');assert.equal(run('objectLocked(selectedObject())'),true);assert.equal(run('history.length'),0);assert.ok(run('pan.w<1600'));
 run("$('wm-lock-menu').open=true;refreshLockedList(true)");
 nodes.get('wm-locked-list').children[0].children[1].onclick();
 assert.equal(run('objectLocked(selectedObject())'),false);assert.equal(run('history.length'),1);assert.ok(run('objectLocked(current.objects[0])'));assert.ok(run('objectLocked(current.objects[2])'));
 run('undo()');assert.equal(run('objectLocked(selectedObject())'),true);
});
test('large locked lists paginate and stale map rows never mutate another map',()=>{
 const {run,nodes}=harness();
 run("current.objects=Array.from({length:205},(_,i)=>({id:'a'+i,kind:'stamp',asset:'tree',x:i,y:i,locked:true}));requestTool('navigate');updateInspector();$('wm-lock-menu').open=true;refreshLockedList(true)");
 assert.equal(nodes.get('wm-locked-list').children.length,100);
 nodes.get('wm-locked-more').onclick();assert.equal(nodes.get('wm-locked-list').children.length,200);
 nodes.get('wm-locked-more').onclick();assert.equal(nodes.get('wm-locked-list').children.length,205);
 const oldButton=nodes.get('wm-locked-list').children[0].children[1];
 run("current=newMap();current.objects=[{id:'a0',kind:'stamp',asset:'tree',locked:true,x:10,y:10}];updateInspector()");oldButton.onclick();
 assert.equal(run('objectLocked(current.objects[0])'),true);assert.equal(run('history.length'),0);
});
test('parking placement defaults match in both tools, live scale and reset maintain dimensions',()=>{
 const {run,nodes}=harness();run("requestTool('stamp');chooseAssetTab('buildings')");
 nodes.get('wm-building-grid').children.find(b=>b.dataset.assetChoice==='parking-space').onclick();
 assert.equal(run('placementAssetObject({x:10,y:10}).h'),18);
 nodes.get('wm-parking-scale').value='50';nodes.get('wm-parking-scale').oninput();
 assert.equal(run('placementAssetObject({x:10,y:10}).w'),4.5);assert.equal(run('placementAssetObject({x:10,y:10}).h'),9);
 nodes.get('wm-parking-proportions').checked=false;nodes.get('wm-parking-height').value='30';nodes.get('wm-parking-height').oninput();assert.equal(run('placementAssetObject({x:10,y:10}).w'),4.5);
 nodes.get('wm-parking-reset').onclick();assert.equal(run('placementAssetObject({x:10,y:10}).w'),9);assert.equal(run('placementAssetObject({x:10,y:10}).h'),18);
 run("requestTool('design','building');$('building-asset').value='parking-space';$('building-asset').onchange()");
 assert.equal(run("placementObject('building',{x:10,y:10}).w"),9);assert.equal(run("placementObject('building',{x:10,y:10}).h"),18);
});
test('selected space slider edits live, with single undo, free dimensions opt-in and exact reset',()=>{
 const {run}=harness();
 run("current.objects=[{id:'p',kind:'building',asset:'parking-space',x:300,y:200,w:9,h:18,rotation:20}];markExpanded(current);selectedId='p';requestTool('edit-points');updateInspector();previewLiveProperty('sizeScale',75);previewLiveProperty('sizeScale',50)");
 assert.equal(run('selectedObject().w'),4.5);assert.equal(run('selectedObject().h'),9);assert.equal(run('history.length'),0);
 run('commitLiveEdit()');assert.equal(run('history.length'),1);
 run('undo()');assert.equal(run('selectedObject().w'),9);assert.equal(run('selectedObject().h'),18);
 run("resizeContext(selectedObject()).keep=false;previewLiveProperty('h',5);commitLiveEdit()");assert.equal(run('selectedObject().w'),9);assert.equal(run('selectedObject().h'),5);
 run('resetSelectedParkingSize()');assert.equal(run('selectedObject().h'),18);assert.equal(run('selectedObject().rotation'),20);
 run('undo()');assert.equal(run('selectedObject().h'),5);
});
test('parking corner gestures preserve proportions by default and free-resize only on opt-in',()=>{
 const {run}=harness();
 run("current.objects=[{id:'p',kind:'building',asset:'parking-space',x:100,y:100,w:20,h:40}];markExpanded(current);selectedId='p';requestTool('edit-points');pan={x:0,y:0,w:1000,h:800};const target={closest:s=>s==='[data-transform-corner]'?{dataset:{transformCorner:'1,1'}}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(evt(110,120));pointerMove(evt(100,100));pointerUp(evt(100,100))");
 assert.equal(run('selectedObject().w'),10);assert.equal(run('selectedObject().h'),20);assert.equal(run('history.length'),1);
 run("resizeContext(selectedObject()).keep=false;pointerDown(evt(100,100));pointerMove(evt(120,90));pointerUp(evt(120,90))");
 assert.equal(run('selectedObject().w'),30);assert.equal(run('selectedObject().h'),10);assert.equal(run('history.length'),2);
 run('undo()');assert.equal(run('selectedObject().h'),20);
});

test('Ctrl-click toggles mixed assets, marks each, does not edit data, and ignores modifier double-click',()=>{
 const {run,nodes}=harness();
 run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1},{id:'b',kind:'text',text:'Locked',x:200,y:200,locked:true}];const ev=(id,ctrl=false,x=100,y=100)=>({button:0,ctrlKey:ctrl,pointerId:1,clientX:x,clientY:y,target:{closest:s=>s==='[data-id]'&&id?{getAttribute:()=>id}:null},preventDefault(){}});const click=(id,ctrl)=>{pointerDown(ev(id,ctrl));pointerUp(ev(id,ctrl))};click('a',false);click('b',true)");
 assert.equal(run('selectedObjects().length'),2);assert.equal(run('selectedObject()'),undefined);assert.equal(run('history.length'),0);assert.equal(nodes.get('wm-group-count').textContent,'2 assets selected');
 assert.equal(nodes.get('wm-group-delete').disabled,true);assert.equal(run("doubleClickStage(ev('b',true));tool"),'navigate');
 run("click('b',true)");assert.equal(run('selectedObject().id'),'a');run("click(null,false)");assert.equal(run('selectedObjects().length'),0);
});
test('group movement preserves relative positions and road control vectors, can cancel, and undoes atomically',()=>{
 const {run}=harness();
 run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1},{id:'r',kind:'road',style:'main',width:10,points:[[200,200],[300,250]],curves:[{out:[20,10],in:[-20,-5]}]}];markExpanded(current);setSelection(['a','r']);pan={x:0,y:0,w:1000,h:800};const ev=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:{closest:s=>s==='[data-id]'?{getAttribute:()=> 'a'}:null},preventDefault(){}});pointerDown(ev(100,100));pointerMove(ev(140,125));pointerUp(ev(140,125))");
 assert.equal(run('current.objects[0].x'),140);assert.equal(run('current.objects[1].points[0][0]'),240);assert.equal(run('current.objects[1].curves[0].out[0]'),20);assert.equal(run('history.length'),1);
 run('undo()');assert.equal(run('current.objects[0].x'),100);assert.equal(run('selectedObjects().length'),2);run('redo()');assert.equal(run('current.objects[0].x'),140);
 run('pointerDown(ev(140,125));pointerMove(ev(180,150));cancelGesture()');assert.equal(run('current.objects[0].x'),140);assert.equal(run('history.length'),1);
});
test('selected lock/unlock acts on selection only, is atomic, and prevents mixed group movement and deletion',()=>{
 const {run,nodes}=harness();
 run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100},{id:'b',kind:'stamp',asset:'tree',x:200,y:200,locked:true},{id:'c',kind:'stamp',asset:'tree',x:300,y:300}];setSelection(['a','b']);updateInspector()");
 assert.equal(nodes.get('wm-lock-toggle').textContent,'Lock selected assets');assert.equal(nodes.get('wm-lock-status').textContent,'1 of 2 selected assets locked.');
 run("adjustSelected('delete')");assert.equal(run('current.objects.length'),3);assert.equal(run('history.length'),0);
 run("pan={x:0,y:0,w:1000,h:800};const ev=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:{closest:s=>s==='[data-id]'?{getAttribute:()=> 'a'}:null},preventDefault(){}});pointerDown(ev(100,100));pointerMove(ev(140,125));pointerUp(ev(140,125))");
 assert.equal(run('current.objects[0].x'),100);assert.equal(run('history.length'),0);assert.equal(run('selectedObjects().length'),2);
 nodes.get('wm-lock-toggle').onclick();assert.equal(run('current.objects.filter(objectLocked).length'),2);assert.equal(run('history.length'),1);
 nodes.get('wm-lock-toggle').onclick();assert.equal(run('current.objects.filter(objectLocked).length'),0);assert.equal(run('history.length'),2);
 run('undo()');assert.equal(run('current.objects.filter(objectLocked).length'),2);run('undo()');assert.equal(run('current.objects.filter(objectLocked).length'),1);nodes.get('wm-unlock-selection').onclick();assert.equal(run('current.objects.filter(objectLocked).length'),0);
 run("adjustSelected('delete')");assert.equal(run('current.objects.length'),1);assert.equal(run('current.objects[0].id'),'c');run('undo()');assert.equal(run('current.objects.length'),3);
});
test('group duplicate and clipboard preserve properties/order/offset, select copies, and create single undo steps',()=>{
 const {run}=harness();
 run("current.objects=[{id:'a',kind:'building',asset:'parking-space',x:100,y:100,w:9,h:18,rotation:30,locked:true},{id:'b',kind:'building',asset:'parking-space',x:120,y:110,w:9,h:18,rotation:30}];markExpanded(current);setSelection(['a','b']);adjustSelected('duplicate')");
 assert.equal(run('current.objects.length'),4);assert.equal(run('history.length'),1);assert.equal(run('selectedObjects().length'),2);
 assert.equal(run('current.objects[2].locked'),true);assert.equal(run('current.objects[2].rotation'),30);assert.equal(run('current.objects[2].w'),9);assert.ok(Math.abs(run('current.objects[3].x-current.objects[2].x')-20)<1e-8);assert.ok(Math.abs(run('current.objects[3].y-current.objects[2].y')-10)<1e-8);
 assert.equal(run('new Set(current.objects.map(o=>o.id)).size'),4);assert.equal(run('current.objects[2].source'),null);
 run("adjustSelected('copy');adjustSelected('paste')");assert.equal(run('current.objects.length'),6);assert.equal(run('history.length'),2);run('undo()');assert.equal(run('current.objects.length'),4);assert.equal(run('selectedObjects().length'),0);run('undo()');assert.equal(run('current.objects.length'),2);run('redo()');assert.equal(run('current.objects.length'),4);
});
test('parking duplicates progress along rotated width at actual scale, including repeated Ctrl+D',()=>{
 const {run}=harness();
 run("current.objects=[{id:'a',kind:'building',asset:'parking-space',x:100,y:100,w:4.5,h:9,rotation:60}];markExpanded(current);setSelection(['a']);handleMapKey({key:'d',ctrlKey:true});handleMapKey({key:'d',ctrlKey:true})");
 assert.equal(run('current.objects.length'),3);assert.ok(Math.abs(run('current.objects[1].x-current.objects[0].x')-4.635*.5)<1e-8);
 assert.ok(Math.abs(run('current.objects[2].y-current.objects[1].y')-4.635*Math.sin(Math.PI/3))<1e-8);assert.equal(run('history.length'),2);
});

test('v4.9 rotated parking selection follows footprint and live group size commits one history step',()=>{
 const {run,nodes}=harness();run("render=()=>updateInspector();current.objects=[{id:'a',kind:'building',asset:'parking-space',x:100,y:100,w:9,h:18,rotation:45},{id:'b',kind:'building',asset:'parking-space',x:120,y:120,w:9,h:18,rotation:45}];markExpanded(current);setSelection(['a','b']);render()");
 const overlay=run("assetSelectionShape(current.objects[0],1,null)");assert.equal(overlay.children[0].tagName,'path');assert.match(overlay.children[0].attrs.transform,/rotate\(45\)/);
 run("previewGroupSize('scale',150);previewGroupSize('scale',200)");assert.equal(run('current.objects[0].w'),18);assert.equal(run('current.objects[1].h'),36);assert.equal(run('history.length'),0);
 run('commitLiveEdit()');assert.equal(run('history.length'),1);run('undo()');assert.equal(run('current.objects[0].w'),9);run('redo()');assert.equal(run('current.objects[0].w'),18);
});
test('v4.9 actual corner gesture transforms whole group and cancellation restores geometry',()=>{
 const {run}=harness();run("current.objects=[{id:'a',kind:'building',asset:'parking-space',x:100,y:100,w:10,h:20},{id:'b',kind:'building',asset:'parking-space',x:120,y:100,w:10,h:20}];markExpanded(current);setSelection(['a','b']);requestTool('edit-points');render();pan={x:0,y:0,w:1000,h:800};const target={closest:s=>s==='[data-group-corner]'?{dataset:{groupCorner:'1,1'}}:null};const ev=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(ev(125,110));pointerMove(ev(155,130));pointerUp(ev(155,130))");assert.equal(run('current.objects[0].w'),20);assert.equal(run('current.objects[1].x-current.objects[0].x'),40);assert.equal(run('history.length'),1);
 run('pointerDown(ev(155,130));pointerMove(ev(185,150));cancelGesture()');assert.equal(run('current.objects[0].w'),20);assert.equal(run('history.length'),1);
});
test('v4.9 linked roads select as group in Z, edit individual via double click, and unlink atomically',()=>{
 const {run}=harness();run("current.objects=[{id:'a',kind:'road',style:'main',points:[[0,100],[100,100]],width:20},{id:'b',kind:'road',style:'residential',points:[[100,100],[200,100]],width:12}];markExpanded(current);setSelection(['a']);render();linkSelectedRoads(true)");
 assert.equal(run('selectedObjects().length'),2);assert.equal(run('current.objects[0].networkId===current.objects[1].networkId'),true);assert.equal(run('history.length'),1);
 run("doubleClickStage({target:{closest:()=>({getAttribute:()=> 'a'})},preventDefault(){}})");assert.equal(run('selectedObject().id'),'a');assert.equal(run('tool'),'edit-points');run("requestTool('navigate')");assert.equal(run('selectedObjects().length'),2);run('unlinkSelectedRoads()');assert.equal(run('current.objects[0].networkId'),undefined);assert.equal(run('history.length'),2);run('undo()');assert.ok(run('current.objects[0].networkId'));
});
test('v4.9 intersection controls are independent saved assets, replace and remove through inspector with undo',()=>{
 const {run,nodes}=harness();run("render=()=>updateInspector();current.objects=[{id:'a',kind:'road',style:'main',points:[[100,0],[100,300]],width:20},{id:'b',kind:'road',style:'path',points:[[20,150],[100,150]],width:5}];markExpanded(current);setSelection(['a']);render()");assert.equal(run('activeJunctions.length'),1);
 nodes.get('wm-junction-type').value='traffic-stop';nodes.get('wm-junction-type').onchange();assert.equal(run('current.objects.at(-1).asset'),'traffic-stop');assert.equal(run('current.objects.at(-1).x'),100);assert.equal(run('history.length'),1);
 run("setJunctionControl('traffic-light')");assert.equal(run('current.objects.at(-1).asset'),'traffic-light');assert.equal(run('current.objects.length'),3);run("setJunctionControl('none')");assert.equal(run('current.objects.length'),2);run('undo()');assert.equal(run('current.objects.at(-1).asset'),'traffic-light');
});
test('v4.9 actual SVG road rendering includes generic masks and roundabout island, but exports no edit overlays',()=>{
 const {run}=harness();run("current.objects=[{id:'a',kind:'road',style:'main',points:[[100,0],[100,300]],width:20,markings:true},{id:'b',kind:'road',style:'residential',points:[[20,150],[91,150]],width:9},{id:'r',kind:'building',asset:'roundabout-plants',x:200,y:150,w:100,h:100,fill:'#929ba0'},{id:'s',kind:'building',asset:'traffic-stop',x:100,y:150,w:10,h:10}];markExpanded(current);setSelection(['a','b']);const ex=makeCanvas({editorGrid:false}),ed=makeCanvas({editorGrid:true}),walk=n=>[n,...n.children.flatMap(walk)]");
 assert.ok(run("walk(ex).some(n=>n.tagName==='mask')"));assert.ok(run("walk(ex).some(n=>n.tagName==='ellipse')"));assert.ok(run("walk(ex).some(n=>n.textContent==='STOP')"));assert.equal(run("walk(ex).filter(n=>n.attrs['data-id']).length"),0);assert.ok(run("walk(ed).some(n=>n.attrs['data-id']==='r')"));assert.equal(run("walk(ex).filter(n=>n.attrs['data-group-corner']).length"),0);
});
test('v4.9 road palette roundabout tile opens dedicated placement settings and creates independent editable asset',()=>{
 const {run,nodes}=harness();nodes.get('wm-road-palette').children.find(b=>b.dataset.roundaboutChoice==='roundabout-concrete').onclick();assert.equal(run('designMode()'),'building');assert.equal(nodes.get('building-asset').value,'roundabout-concrete');assert.equal(nodes.get('building-width').value,'90');const o=run('placementObject(designMode(),{x:200,y:200})');assert.equal(o.asset,'roundabout-concrete');assert.equal(o.w,o.h);assert.equal(run('addDesignObject(placementObject(designMode(),{x:200,y:200}))'),true);assert.equal(run('current.objects.length'),1);
});
test('v4.9.1 edit body move keeps view fixed; blank edit drag does not pan; Space and middle button pan without moving assets',()=>{
 const {run}=harness();run("current.objects=[{id:'p',kind:'building',asset:'parking-space',x:100,y:100,w:10,h:20}];markExpanded(current);setSelection(['p']);requestTool('edit-points');pan={x:0,y:0,w:1000,h:800};const ev=(x,y,id='p',button=0)=>({button,pointerId:1,clientX:x,clientY:y,target:{closest:s=>s==='[data-id]'&&id?{getAttribute:()=>id}:null},preventDefault(){}});pointerDown(ev(100,100));pointerMove(ev(130,120));pointerUp(ev(130,120));pointerDown(ev(400,400,null));pointerMove(ev(450,450,null));pointerUp(ev(450,450,null))");assert.equal(run('current.objects[0].x'),130);assert.equal(run('pan.x'),0);assert.equal(run('history.length'),1);
 run("handleMapKey({key:' ',code:'Space'});pointerDown(ev(130,120));pointerMove(ev(160,150));pointerUp(ev(160,150));panHeld=false;pointerDown(ev(300,300,null,1));pointerMove(ev(320,310,null,1));pointerUp(ev(320,310,null,1))");assert.equal(run('current.objects[0].x'),130);assert.equal(run('pan.x'),-50);assert.equal(run('history.length'),1);
});
test('v4.9.1 modifier clicks resolve actual parking bay footprints and tolerate slight pointer jitter',()=>{
 const {run}=harness();run("current.objects=[{id:'a',kind:'building',asset:'parking-space',x:100,y:100,w:10,h:20,rotation:45},{id:'b',kind:'building',asset:'parking-space',x:110,y:110,w:10,h:20,rotation:45}];markExpanded(current);setSelection(['a']);pan={x:0,y:0,w:1000,h:800};const ev=(x,y)=>({button:0,ctrlKey:true,pointerId:1,clientX:x,clientY:y,target:{closest:s=>s==='[data-id]'?{getAttribute:()=> 'a'}:null},preventDefault(){}});pointerDown(ev(110,110));pointerMove(ev(116,110));pointerUp(ev(116,110))");assert.equal(run('selectedObjects().length'),2);assert.equal(run('history.length'),0);
});
test('v4.9.1 railway drawing welds connected pieces and undo restores previous independent geometry',()=>{
 const {run,nodes}=harness();run("requestTool('design','road');$('road-style').value='rail';$('road-snap').checked=true;designPoints=[[100,100],[200,100]];finishDesign();const firstId=current.objects[0].id;requestTool('design','road');designPoints=[[200,100],[300,200]];finishDesign()");assert.equal(run('current.objects.length'),1);assert.equal(run('current.objects[0].points.length'),3);assert.equal(run('current.objects[0].id'),run('firstId'));assert.equal(run('history.length'),2);run('undo()');assert.equal(run('current.objects[0].points.length'),2);
});
test('v4.9.1 smooth slider is live and creates one undo transaction; road anchor count remains unchanged',()=>{
 const {run}=harness();run("current.objects=[{id:'r',kind:'road',style:'rail',width:10,points:[[100,100],[200,100],[200,200]]}];markExpanded(current);setSelection(['r']);requestTool('edit-points');previewLiveProperty('cornerSmoothing',20);previewLiveProperty('cornerSmoothing',90)");assert.equal(run('selectedObject().cornerSmoothing'),90);assert.equal(run('selectedObject().points.length'),3);assert.equal(run('history.length'),0);run('commitLiveEdit();undo()');assert.equal(run('selectedObject().curves'),undefined);
});
test('v4.9.1 Road gallery offers small standalone traffic assets, including light aspect ratio',()=>{
 const {run,nodes}=harness();nodes.get('wm-road-palette').children.find(b=>b.dataset.trafficChoice==='traffic-light').onclick();const o=run('placementObject(designMode(),{x:200,y:200})');assert.equal(o.asset,'traffic-light');assert.ok(o.w<=5.5);assert.ok(o.h>o.w);
});

test('v4.9.2 pavement SVG fixture renders actual geometry for T, X, roundabout, side contact, and connected lots',()=>{
 const {run}=harness();const r=(id,points,width=20,style='main',color)=>({id,kind:'road',style,width,points,markings:style==='main',...(color?{color}:{})}),round=(id,x,y,w=76,asset='roundabout-grass')=>({id,kind:'building',asset,x,y,w,h:w}),lot=(id,x,y,w,h,asset='parking-blank',rotation=0)=>({id,kind:'building',asset,x,y,w,h,rotation});
 const cases={
  't-junction':[r('main',[[115,14],[115,196]],28),r('side',[[20,105],[115,105]],18,'residential')],
  'crossing':[r('main',[[115,14],[115,196]],28),r('side',[[16,105],[215,105]],18,'residential')],
  'roundabout-multi':[round('ring',112,106,90),r('north',[[82,12],[103,48],[112,74]],22),r('east',[[235,123],[168,111],[145,106]],23),r('south',[[139,202],[117,154],[112,139]],18,'residential')],
  'roundabout-side':[r('old',[[171,92],[180,128],[205,197]],27),round('new',119,94,78,'roundabout-plants')],
  'roundabout-midroad':[r('old',[[163,12],[163,199]],18),round('new',112,104,86,'roundabout-concrete')],
  'lot-touching':[r('entry',[[16,105],[80,105]],20),lot('blank',126,105,72,82),lot('parking',198,105,72,82,'parking')],
  'road-lots':[r('main',[[40,15],[40,196]],26),r('entry',[[40,100],[100,100]],14,'residential'),lot('blank',120,100,62,85),lot('parking',183,100,64,85,'parking')],
  'rotated-lot':[r('entry',[[18,165],[92,105]],22),{...lot('curved',120,100,85,68,'parking-blank',-27),rings:[[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]],lotCurves:[null,{out:[.3,0],in:[.3,0]},null,null]},lot('parking',181,64,56,58,'parking',-27)],
  'different-material':[r('main',[[115,14],[115,196]],28),r('path',[[20,105],[115,105]],10,'path')],
  'railway':[r('rail',[[20,30],[112,150],[220,45]],12,'rail'),r('main',[[20,110],[215,110]],25)]
 };
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const serialize=n=>'<'+n.tagName+Object.entries(n.attrs).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('')+'>'+escape(n.textContent||'')+n.children.map(serialize).join('')+'</'+n.tagName+'>';
 for(const [name,objects] of Object.entries(cases)){
  run("current.canvas.width=240;current.canvas.height=210;current.canvas.grid=false;current.objects="+JSON.stringify([{id:'land',kind:'shape',template:'rectangle',x:120,y:105,w:240,h:210,fill:'#648b7b',stroke:'#648b7b'},...objects]));
  const svg=run('makeCanvas({editorGrid:false})'),text=serialize(svg);assert.ok(text.includes('data-pavement-shell'));assert.ok(!text.includes('wm-flare-'));
  if(name==='road-lots')assert.ok(text.includes('data-pavement-parking-marks'));
  if(name==='roundabout-side')assert.ok(text.includes('ellipse'));
  if(process.env.CB_PAVING_VISUAL_DIR){mkdirSync(process.env.CB_PAVING_VISUAL_DIR,{recursive:true});writeFileSync(process.env.CB_PAVING_VISUAL_DIR+'/'+name+'.svg',text);}
 }
});

test('v4.9.2 inspector detects a roundabout placed beside an older road, then removes junction when moved',()=>{
 const {run,nodes}=harness();run("render=()=>updateInspector();current.objects=[{id:'old',kind:'road',style:'main',points:[[171,92],[180,128],[205,197]],width:27},{id:'new',kind:'building',asset:'roundabout-plants',x:119,y:94,w:78,h:78}];markExpanded(current);setSelection(['new']);render()");
 assert.equal(run('activeJunctions.length'),1);assert.equal(nodes.get('wm-junction-select').disabled,false);
 run("setSelection(['old']);render()");assert.equal(run('activeJunctions.length'),1);
 run("current.objects[1].x=20;render()");assert.equal(run('activeJunctions.length'),0);assert.equal(nodes.get('wm-junction-select').disabled,true);assert.equal(run('current.objects[0].points.length'),3);
});
test('v4.9.2 production SVG keeps independent editor hit targets and excludes them from export',()=>{
 const {run}=harness();run("current.objects=[{id:'road',kind:'road',style:'main',width:20,points:[[10,100],[90,100]]},{id:'lot',kind:'building',asset:'parking',x:120,y:100,w:60,h:70}]");
 const all=n=>[n,...n.children.flatMap(all)],ids=n=>all(n).filter(n=>n.attrs['data-id']).map(n=>n.attrs['data-id']);
 assert.deepEqual(ids(run('makeCanvas({editorGrid:true})')).sort(),['lot','road']);assert.deepEqual(ids(run('makeCanvas({editorGrid:false})')),[]);
});
