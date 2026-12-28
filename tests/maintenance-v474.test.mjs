import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.textContent='';this.events={};}
 append(...nodes){this.children.push(...nodes)} replaceChildren(){this.children=[]}
 focus(){} showModal(){this.open=true} close(){this.open=false;this.events.close?.()} addEventListener(k,cb){this.events[k]=cb}
 setAttribute(){} prepend(n){this.children.unshift(n)}
 querySelectorAll(sel){const out=[];const match=n=>sel==='[data-note-id]'?n.dataset.noteId:sel==='[data-new-note-draft]'?n.dataset.newNoteDraft:sel.startsWith('.')?n.className===sel.slice(1):n.tagName===sel;
 const walk=n=>{for(const v of n.children){if(match(v))out.push(v);walk(v)}};walk(this);return out}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
}
function ctx(extra={}){const nodes=new Map();const $=id=>{if(!nodes.has(id))nodes.set(id,new Node('div'));return nodes.get(id)};
 const c=vm.createContext({$,document:{createElement:t=>new Node(t)},console,structuredClone,...extra});return {run:s=>vm.runInContext(s,c),$};}
const maps=src('world-maps.js');
test('map label text size color saved together with exactly one checkpoint; cancel and unchanged edit do not checkpoint',()=>{
 const {run,$}=ctx();run("let current={id:'map',objects:[{id:'label',kind:'text',text:'Main',fontSize:28,color:'#263f4b',x:10,y:20,rotation:17}]},saved=0,history=[],renders=0;const checkpoint=()=>history.push(structuredClone(current)),changed=()=>saved++,render=()=>renders++,notify=()=>{};");
 run(slice(maps,'let mapTextTarget=null;',"$('draw-color').addEventListener"));
 run('openMapTextEditor(current.objects[0])');assert.equal($('map-text-size').value,28);
 $('map-text-value').value='Elm Road';$('map-text-size').value='42';$('map-text-color').value='#123456';$('form-map-text').onsubmit({preventDefault(){}});
 assert.equal(run('saved'),1);assert.equal(run('history.length'),1);assert.equal(run('current.objects[0].fontSize'),42);assert.equal(run('current.objects[0].rotation'),17);assert.equal(run('current.objects[0].x'),10);
 run('openMapTextEditor(current.objects[0])');$('form-map-text').onsubmit({preventDefault(){}});assert.equal(run('history.length'),1);
 run('openMapTextEditor(current.objects[0])');$('map-text-value').value='discard';$('map-text-cancel').onclick();assert.equal(run('current.objects[0].text'),'Elm Road');
});
test('map label stale dialog cannot modify another map',()=>{
 const {run,$}=ctx();run("let current={id:'a',objects:[{id:'same',kind:'text',text:'First',fontSize:28}]},saved=0;const checkpoint=()=>{},changed=()=>saved++,render=()=>{},notify=()=>{};");run(slice(maps,'let mapTextTarget=null;',"$('draw-color').addEventListener"));
 run("openMapTextEditor(current.objects[0]);current={id:'b',objects:[{id:'same',kind:'text',text:'Second'}]}");$('map-text-value').value='Wrong';$('form-map-text').onsubmit({preventDefault(){}});assert.equal(run('current.objects[0].text'),'Second');assert.equal(run('saved'),0);
});
test('map list groups different families by owner and scope, while retaining independent copy labels',()=>{
 const {run,$}=ctx();$('filter-scope').value='all';run("let current=null,records=[{id:'a',scope:'novel',owner:'one',familyId:'x',title:'Town'},{id:'b',scope:'novel',owner:'one',familyId:'y',title:'House'},{id:'c',scope:'novel',owner:'one',familyId:'x',title:'Town copy',originId:'a'},{id:'d',scope:'series',owner:'one',familyId:'z',title:'Series map'}];const shownOwners=()=>null,readableOwner=(s,id)=>s+' '+id,selectMap=()=>{};");
 run(slice(maps,'function renderList(){','async function refreshList'));run('renderList()');
 const groups=$('maps-list').children;assert.equal(groups.length,2);assert.equal(groups[0].children.length,4);assert.equal(groups[0].children[0].textContent,'novel one');assert.equal(groups[0].children[2].children[1].textContent,'Independent copy');
});
test('manuscript Find matches literal syntax and text split across markup without changing it',()=>{
 const nodes=[{data:'One [Road] and ma',length:17},{data:'p. MAP.',length:7}];nodes[0].length=nodes[0].data.length;
 const doc={createTreeWalker:block=>{let i=0;return {nextNode:()=>block[i++]||null}},createRange:()=>({setStart(node,i){this.start=[node,i]},setEnd(node,i){this.end=[node,i]}})};
 const {run}=ctx({document:doc,NodeFilter:{SHOW_TEXT:4},fixture:nodes});run('const MS_FIND_LIMIT=10000;'+slice(src('app.js'),'function msFindNormalize(','function msFindPaint'));
 let m=run("msFindRanges(fixture,'map')");assert.equal(m.length,2);assert.deepEqual(m[0].start,[nodes[0],nodes[0].data.length-2]);assert.deepEqual(m[0].end,[nodes[1],1]);assert.equal(run("msFindRanges(fixture,'[Road]').length"),1);assert.equal(run("msFindRanges(fixture,'map',1).length"),1);assert.equal(nodes[0].data,'One [Road] and ma');
});
test('novel notes preserve manual order, subject and other unsaved drafts on verified writes',async()=>{
 const document={type:'character-bookshelf-novel-notes',version:1,notes:[{id:'a',text:'First'},{id:'b',text:'Second',subject:'Theme'}]};
 let disk=structuredClone(document),writes=0;
 const {run,$}=ctx({el:(tag,cls,text)=>{let n=new Node(tag);n.className=cls||'';n.textContent=text||'';return n;},state:{novel:{id:'n'},novelDir:{}},readJSON:async()=>structuredClone(disk),putJSON:async(dir,file,d)=>{writes++;disk=structuredClone(d)},invalidateSearchIndex(){},status(){},toast(){},formatMoment:()=>'',dateNow:()=> 'now',confirm:()=>true});
 run(slice(src('features-v412.js'),'const NOVEL_NOTES_FILE=','function renderCharacterTagEditor('));
 run('state.novelDir.getFileHandle=async()=>({});');await run('openNovelNoteData()');run('renderNovelNotes()');
 let cards=$('novelNotesList').children;assert.equal(cards[0].dataset.noteId,'b');cards[1].querySelector('textarea').value='Unsaved First';
 await cards[0].children.at(-1).children[1].onclick();assert.equal(writes,1);assert.deepEqual(disk.notes.map(n=>n.id),['b','a']);cards=$('novelNotesList').children;
 assert.equal(cards[0].querySelector('textarea').value,'Unsaved First');assert.equal(disk.notes[1].text,'First');
 cards[0].querySelector('.novelNoteSubject').value='New subject';await cards[0].children.at(-1).children[2].onclick();assert.equal(disk.notes[1].subject,'New subject');assert.equal(disk.notes[1].text,'Unsaved First');assert.equal(disk.notes[0].subject,'Theme');
 disk.notes[0].text='External edit';const before=writes;await assert.rejects(run('saveNovelNoteData(noteUI.notes)'),/changed outside/);assert.equal(writes,before);
});
