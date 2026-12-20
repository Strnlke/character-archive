import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
const source=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const valid=JSON.stringify({type:'character-archive',writers:[]});
const failure=()=>new DOMException('Removed drive','NotFoundError');
function harness(){
 const nodes=new Map(), events={}, windows={}, intervals=[];
 const node=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',dataset:{},open:false,disabled:false,opens:0,classList:{add(){},remove(){},toggle(){}},replaceChildren(){},append(){},showModal(){this.open=true;this.opens++},close(){this.open=false}});return nodes.get(id)};
 const doc={hidden:false,getElementById:node,createElement:()=>node('created'),addEventListener:(name,fn)=>events[name]=fn,querySelectorAll:()=>[]};
 const ctx=vm.createContext({document:doc,window:{addEventListener:(name,fn)=>windows[name]=fn},console,TextEncoder,TextDecoder,Blob,structuredClone,DOMException,crypto:webcrypto,setTimeout,clearTimeout,setInterval:fn=>{intervals.push(fn)},clearInterval});
 vm.runInContext(source,ctx);
 const run=s=>vm.runInContext(s,ctx);
 run("renderStorageStatus=()=>{};toast=()=>{};storageWatchInstall()");
 function root(){let obj={name:'USB',dead:false,permission:'granted',reads:0,writes:0,requests:0,contents:valid,async queryPermission(){return this.permission},async requestPermission(){this.requests++;return this.permission},async getFileHandle(name,opts){assert.equal(name,'character-archive-manifest.json');assert.equal(opts,undefined);if(this.dead)throw failure();return {getFile:async()=>({arrayBuffer:async()=>{obj.reads++;if(obj.dead)throw failure();return new TextEncoder().encode(obj.contents).buffer;}}),createWritable:async()=>{obj.writes++;throw Error('watch must never write')}}}};return obj}
 function mount(r){ctx.r=r;run('state.root=r;memoryRecovery.active=true;storageWatchReset()');return r}
 return {node,doc,events,windows,intervals,run,ctx,mount,root};
}
const tick=()=>new Promise(r=>setImmediate(r));
test('healthy idle heartbeat reads only existing manifest bytes, without creating, writing or requesting permission',async()=>{
 const h=harness(),r=h.mount(h.root());h.intervals[0]();await tick();assert.equal(r.reads,1);assert.equal(r.writes,0);assert.equal(r.requests,0);assert.equal(h.node('recoveryDialog').open,false);
});
test('idle removal raises recovery and keeps RAM snapshot/pending writes, including persistent toolbar warning',async()=>{
 const h=harness(),r=h.mount(h.root());h.run("memoryRecovery.files.set('writer/story.json',new Uint8Array([1,2]));memoryRecovery.pending.set('writer/draft.json',{bytes:new Uint8Array([3])});");r.dead=true;h.intervals[0]();await tick();
 assert.equal(h.node('recoveryDialog').open,true);assert.equal(h.node('recoveryDialog').opens,1);assert.match(h.node('recoveryTechnical').textContent,/Reconnect your drive/);assert.equal(h.run('memoryRecovery.disconnected'),true);assert.equal(h.run('memoryRecovery.files.size'),1);assert.equal(h.run('memoryRecovery.pending.size'),1);
 h.run("status('Library ready')");assert.equal(h.node('saveStatus').textContent,'Storage unavailable — recovery needed');assert.equal(h.node('saveStatus').dataset.kind,'bad');
});
test('repeated ticks never reset the dialog or its saved recovery state; restored access alone does not clear latch',async()=>{
 const h=harness(),r=h.mount(h.root());r.dead=true;await h.run('storageWatchCheck()');h.node('recoverySaveStatus').textContent='Recovery verified';r.dead=false;h.intervals[0]();h.windows.focus();await tick();assert.equal(h.node('recoveryDialog').opens,1);assert.equal(h.node('recoverySaveStatus').textContent,'Recovery verified');assert.equal(h.run('storageWatchIncident()'),true);
});
test('optional missing file or non-storage save failure with readable manifest does not trigger disconnect modal',async()=>{
 const h=harness(),r=h.mount(h.root());h.ctx.err=failure();h.run('storageFailed(err)');await tick();assert.equal(r.reads,1);assert.equal(h.run('storageWatchIncident()'),false);assert.equal(h.node('recoveryDialog').open,false);
 h.run("storageFailed(Error('Disk full'))");await tick();assert.equal(h.run('storageWatchIncident()'),false);
});
test('manifest handle exists but reading its bytes fails',async()=>{
 const h=harness(),r=h.mount(h.root());r.getFileHandle=async()=>({getFile:async()=>({arrayBuffer:async()=>{throw failure()}})});assert.equal(await h.run('storageWatchCheck()'),false);assert.equal(h.node('recoveryDialog').open,true);
});
test('permission loss is detected without requesting permissions from an idle tab',async()=>{
 const h=harness(),r=h.mount(h.root());r.permission='denied';await h.run('storageWatchCheck()');assert.equal(r.requests,0);assert.equal(r.reads,0);assert.equal(h.run('storageWatchIncident()'),true);
});
test('malformed or missing required manifest is treated as inaccessible library, not automatic reconstruction',async()=>{
 const h=harness(),r=h.mount(h.root());r.contents='{}';assert.equal(await h.run('storageWatchCheck()'),false);assert.equal(h.node('recoveryDialog').open,true);assert.equal(r.writes,0);
});
test('hidden tab polling skips disk; visibility and focus request fresh checks',async()=>{
 const h=harness(),r=h.mount(h.root());h.doc.hidden=true;h.intervals[0]();await tick();assert.equal(r.reads,0);h.doc.hidden=false;h.events.visibilitychange();await tick();assert.equal(r.reads,1);h.windows.focus();await tick();assert.equal(r.reads,2);
});
test('overlapping checks coalesce and stale result from old drive cannot mark new root',async()=>{
 const h=harness(),old=h.mount(h.root());let reject;old.getFileHandle=()=>new Promise((_,r)=>{reject=r});const a=h.run('storageWatchCheck()'),b=h.run('storageWatchCheck()');assert.equal(a,b);await tick();const next=h.mount(h.root());reject(failure());await a;assert.equal(h.run('storageWatchIncident()'),false);assert.equal(h.node('recoveryDialog').open,false);assert.equal(await h.run('storageWatchCheck()'),true);assert.equal(next.reads,1);
});
test('stalled drive read has a bounded failure time; no concurrent second probe',async()=>{
 const h=harness(),r=h.mount(h.root());r.getFileHandle=()=>new Promise(()=>{});await assert.rejects(h.run('storageWatchRead(state.root, 15)'),/not responding/);
});
test('dismissed warning reopens on navigation or change folder without clearing RAM or launching picker',async()=>{
 const h=harness(),r=h.mount(h.root());r.dead=true;await h.run('storageWatchCheck()');h.node('recoveryDialog').close();assert.equal(await h.run('flush()'),false);assert.equal(h.node('recoveryDialog').opens,2);h.node('recoveryDialog').close();await h.run('selectFolder()');assert.equal(h.node('recoveryDialog').opens,3);assert.equal(h.run('state.root===r'),true);
});
test('explicit retry of still-missing drive keeps recovery open; reconnection needs successful refresh before closing',async()=>{
 const h=harness(),r=h.mount(h.root());r.dead=true;await h.run('storageWatchCheck()');
 h.run("refreshCurrentView=async()=>{globalThis.refreshCalled=true;return false}");
 await h.run('retryRecoveryOriginal()');assert.equal(h.run('typeof refreshCalled'), 'undefined');assert.equal(h.node('recoveryDialog').open,true);
 r.dead=false;await h.run('retryRecoveryOriginal()');assert.equal(h.run('refreshCalled'),true);assert.equal(h.node('recoveryDialog').open,true);assert.equal(h.run('storageWatchBlocked()'),true);
 h.run("refreshCurrentView=async()=>{if(!storageWatch.retry)throw Error('Retry guard missing');storageWatchReset();memoryRecovery.disconnected=false;return true}");
 await h.run('retryRecoveryOriginal()');assert.equal(h.node('recoveryDialog').open,false);assert.equal(h.run('storageWatchIncident()'),false);
});
test('novel open failure triggers a real manifest check rather than only a toast',async()=>{
 const h=harness(),r=h.mount(h.root());h.ctx.dir={getDirectoryHandle:async()=>{throw failure()}};h.run("state.writerDir=dir;state.writer={id:'w'};state.novels=[{id:'n',folder:'book',name:'Book'}];renderNovelSelect=()=>{};flush=async()=>true");r.dead=true;
 assert.equal(await h.run("chooseNovel('n')"),false);await tick();assert.equal(h.node('recoveryDialog').open,true);
});
test('confirmed outage prevents original file writes even if old handle still resolves',async()=>{
 const h=harness(),r=h.mount(h.root());r.dead=true;await h.run('storageWatchCheck()');h.ctx.handle={createWritable:async()=>{throw Error('MUST NOT WRITE')}};h.run("memoryRecovery.handles.set(handle,'writer/draft.json')");await assert.rejects(h.run("writeHandle(handle,'unsaved')"),/Storage unavailable/);assert.equal(h.run("memoryRecovery.pending.has('writer/draft.json')"),true);
});
test('real refresh and original retry clear the incident only after re-reading manifest and completing refresh',async()=>{
 const h=harness(),r=h.mount(h.root());r.dead=true;await h.run('storageWatchCheck()');
 h.run("pageType=()=> 'writers';pageUndoKey=()=> 'writers';renderWriterCards=()=>{};setStage=()=>{};updateUndoButton=()=>{};captureRecoverySnapshot=async()=>{};state.manifest={type:'character-archive',writers:[]}");
 assert.equal(await h.run('refreshCurrentView()'),false);
 r.dead=false;await h.run('retryRecoveryOriginal()');
 assert.equal(h.run('storageWatchIncident()'),false);assert.equal(h.run('memoryRecovery.disconnected'),false);assert.equal(h.node('recoveryDialog').open,false);assert.match(h.node('saveStatus').textContent,/refreshed/);assert.equal(r.reads,3);
});
