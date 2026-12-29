import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as geometry from '../world-maps-geometry-v43.mjs';
import * as core from '../world-maps-core.mjs';
import * as interactions from '../world-maps-interactions-v423.mjs';
import * as imports from '../world-maps-import-v427.mjs';
import * as live from '../world-maps-live-v481.mjs';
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
 const ctx=vm.createContext({...geometry,...core,...interactions,...imports,...region,...live,window:win,document:doc,structuredClone,console,crypto:globalThis.crypto,TextEncoder,Blob,URL,setTimeout:()=>1,clearTimeout(){}});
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
test('keyboard routing uses established tools, typing remains untouched',()=>{const {run}=harness();for(const [key,expected] of Object.entries({a:'pencil',b:'design',d:'text',f:'stamp',q:'design',w:'erase',z:'navigate'})){assert.equal(run(`handleMapKey({key:'${key}'})`),true);assert.equal(run('tool'),expected);}assert.equal(run("handleMapKey({key:'b',target:{tagName:'INPUT',type:'text'}})"),false);assert.equal(run('tool'),'navigate')});
test('cancelled live rotation restores original relative road controls and does not record history',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[0,0],[100,0]];finishDesign();requestTool('navigate');selectedId=current.objects[0].id;previewLiveProperty('rotateBy',30);previewLiveProperty('rotateBy',60);cancelLiveEdit()");assert.equal(run('history.length'),1);assert.equal(run('current.objects[0].points[1][1]'),0)});
test('visual galleries use both formerly separate house styles, with explicit names',()=>{const {nodes}=harness();const symbols=nodes.get('wm-symbol-grid').children,buildings=nodes.get('wm-building-grid').children;assert.equal(symbols.length,core.STAMPS.length);assert.equal(buildings.length,Object.keys(geometry.BUILDINGS).length);assert.equal(symbols.find(b=>b.dataset.assetChoice==='house').title,'House symbol');assert.equal(buildings.find(b=>b.dataset.assetChoice==='house').title,'House · overhead')});
test('actual midpoint pointer handlers bend completed road and make a single undo checkpoint',()=>{const {run}=harness();run("requestTool('design','road');designPoints=[[100,100],[500,100]];finishDesign();pan={x:0,y:0,w:1000,h:800};const midTarget={closest:s=>s==='[data-road-midpoint]'?{dataset:{roadMidpoint:'0'}}:null};const evt=(x,y,target=midTarget)=>({button:0,pointerId:1,clientX:x,clientY:y,target,preventDefault(){}});pointerDown(evt(300,100));pointerMove(evt(300,150));pointerMove(evt(320,200));pointerUp(evt(320,200))");assert.equal(run('history.length'),2);assert.ok(Math.abs(run('roadSegmentPoint(current.objects[0],0)[1]')-200)<1e-7);assert.equal(run('current.objects[0].points[0][0]'),100);run('undo()');assert.equal(run('current.objects[0].curves'),undefined)});
test('actual corner pointer handlers resize a stamp and cancel cleanly',()=>{const {run}=harness();run("current.objects=[{id:'a',kind:'stamp',asset:'tree',x:100,y:100,scale:1,color:'#394c55'}];selectedId='a';pan={x:0,y:0,w:1000,h:800};const cornerTarget={closest:s=>s==='[data-transform-corner]'?{dataset:{transformCorner:'1,1'}}:null};const evt=(x,y)=>({button:0,pointerId:1,clientX:x,clientY:y,target:cornerTarget,preventDefault(){}});pointerDown(evt(136,140));pointerMove(evt(208,220));pointerUp(evt(208,220))");assert.equal(run('history.length'),1);assert.ok(Math.abs(run('current.objects[0].scale')-2)<1e-7);run("pointerDown(evt(208,220));pointerMove(evt(250,260));cancelGesture()");assert.ok(Math.abs(run('current.objects[0].scale')-2)<1e-7);assert.equal(run('history.length'),1)});
