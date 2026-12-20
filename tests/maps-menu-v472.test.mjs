import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const maps=src('world-maps.js'),start=maps.indexOf('function closeMapMenus('),end=maps.indexOf('installMapMenuDismissal(document,',start);
function fixture(){
 let parentOpen=false, mapActions=0;const listeners={};
 function menu(){ const m={open:false,events:{},buttons:[],summary:{focused:false,focus(){this.focused=true;}},addEventListener(k,fn){this.events[k]=fn;},querySelectorAll(){return this.buttons;},querySelector(){return this.summary;}};m.buttons.push({addEventListener(k,fn){this[k]=fn;}});return m;}
 const menus=[menu(),menu()];
 const doc={querySelectorAll:sel=>sel.endsWith('[open]')?menus.filter(m=>m.open):menus,querySelector:sel=>menus.find(m=>m.open),addEventListener(k,fn,capture){assert.equal(capture,true);listeners[k]=fn;}};
 function target(m=null,summary=false){return {closest:s=>s==='details.menu'?m:s==='summary'&&summary?m?.summary:null};}
 const context={doc,dismissParent:()=>{const old=parentOpen;parentOpen=false;return old;}};
 vm.runInNewContext(maps.slice(start,end)+'\ninstallMapMenuDismissal(doc,dismissParent);',context);
 function dispatch(type,t=target(),options={}){
   const event={target:t,button:0,pointerId:1,detail:1,prevented:false,stopped:false,preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;},...options};
   listeners[type]?.(event);
   if(!event.stopped&&['pointerdown','click','dblclick'].includes(type))mapActions++;
   return event;
 }
 return {menus,dispatch,target,actions:()=>mapActions,parent:v=>parentOpen=v,parentOpen:()=>parentOpen,close:()=>vm.runInNewContext(maps.slice(start,end)+'\ncloseMapMenus(doc);',context)};
}
test('canvas dismissal consumes pointerdown and click; next gesture reaches the editor',()=>{const f=fixture();f.menus[0].open=true;assert.ok(f.dispatch('pointerdown').stopped);assert.equal(f.menus[0].open,false);assert.ok(f.dispatch('click').stopped);assert.equal(f.actions(),0);assert.ok(!f.dispatch('pointerdown').stopped);assert.ok(!f.dispatch('click').stopped);assert.equal(f.actions(),2);});
test('parent dropdown crossing iframe consumes the same gesture before map editing',()=>{const f=fixture();f.parent(true);assert.ok(f.dispatch('pointerdown').prevented);assert.equal(f.parentOpen(),false);assert.ok(f.dispatch('click').stopped);assert.equal(f.actions(),0);});
test('click in an open menu stays interactive, item selection closes it',()=>{const f=fixture(),m=f.menus[0];m.open=true;const t=f.target(m);assert.ok(!f.dispatch('pointerdown',t).stopped);assert.ok(!f.dispatch('click',t).stopped);assert.ok(m.open);m.buttons[0].click();assert.equal(m.open,false);});
test('another dropdown can be opened in one click and only one remains open',()=>{const f=fixture(),[a,b]=f.menus;a.open=true;const t=f.target(b,true);assert.ok(!f.dispatch('pointerdown',t).stopped);assert.equal(a.open,false);assert.ok(!f.dispatch('click',t).stopped);b.open=true;b.events.toggle();assert.ok(b.open&&!a.open);});
test('Escape closes the local dropdown and returns focus; external close does not change data',()=>{const f=fixture(),a=f.menus[0];a.open=true;assert.ok(f.dispatch('keydown',f.target(a),{key:'Escape'}).stopped);assert.ok(!a.open&&a.summary.focused);a.open=true;assert.equal(f.close(),true);assert.equal(f.close(),false);});
test('canceled pointer cannot affect next gesture; dismissal cannot trigger canvas double-click',()=>{const f=fixture();f.menus[0].open=true;f.dispatch('pointerdown');f.dispatch('pointercancel');assert.ok(!f.dispatch('pointerdown').stopped);assert.ok(!f.dispatch('click').stopped);f.menus[0].open=true;f.dispatch('pointerdown');f.dispatch('click');assert.ok(f.dispatch('dblclick',f.target(),{detail:2}).stopped);});
test('normal editor actions and keyboard activation are not intercepted',()=>{const f=fixture();assert.ok(!f.dispatch('pointerdown').stopped);assert.ok(!f.dispatch('click').stopped);assert.ok(!f.dispatch('keydown',f.target(),{key:'Enter'}).stopped);assert.ok(!f.dispatch('click',f.target(),{detail:0}).stopped);});
test('restored v4.7 navigation breakpoints, no v4.7.1 toolbar wrapping override',()=>{const js=src('navigation-v464.js'),css=src('design-v471.css');assert.match(js,/function qaDirectCount\(width=window.innerWidth\)\{return width>=2000\?4:width>=1560\?3:1;\}/);assert.doesNotMatch(css,/\.qa464-ready \.topactions\{/);assert.match(css,/treeConnectionsClosed/);assert.match(css,/ms471DraftSpacer/);});
test('host dismissal is wired across iframe in both directions',()=>{const host=src('maps-host-v420.js');assert.match(host,/dismissMenus:\(\)=>\{const open=typeof qaMenuKind/);assert.match(host,/if\(!page.hidden\)session\(\)\?\.dismissMenus\?\.\(\)/);assert.match(maps,/dismissMenus:\(\)=>closeMapMenus\(document\)/);});
