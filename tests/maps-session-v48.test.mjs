import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as geometry from '../world-maps-geometry-v43.mjs';
import * as core from '../world-maps-core.mjs';
import * as interactions from '../world-maps-interactions-v423.mjs';
import * as imports from '../world-maps-import-v427.mjs';
import * as region from '../world-maps-region-v48.mjs';
const html=readFileSync(new URL('../world-maps.html',import.meta.url),'utf8');
const script=readFileSync(new URL('../world-maps.js',import.meta.url),'utf8').replace(/^import .*;\s*$/gm,'');
function harness(){
 class Node{
  constructor(tag='div'){this.tagName=tag;this.value='';this.checked=false;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.parentElement={classList:this.classList};}
  append(...nodes){this.children.push(...nodes);if(this.tagName==='select'&&!this.value&&nodes[0])this.value=nodes[0].value;}
  replaceChildren(...n){this.children=n;}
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
 const ctx=vm.createContext({...geometry,...core,...interactions,...imports,...region,window:win,document:doc,structuredClone,console,crypto:globalThis.crypto,TextEncoder,Blob,URL,setTimeout:()=>1,clearTimeout(){}});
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
