/* Writer-scoped, portable Quick Access. The folder, not the browser, owns this
   setup. Old browser records are read-only migration sources. */
const QA_SETUP_FILE='character-bookshelf-writer-setup.json';
const QA_SETUP_TYPE='character-bookshelf-writer-setup';
const QA_SETUP_MAX_BYTES=2*1024*1024;
const QA_DEVICE_KEY='character-bookshelf-device-options-v2';
const QA_DEVICE_FIELDS=['readerFont','deskFont'];
const QA_PORTABLE_FIELDS=Object.keys(QA_DEFAULT).filter(k=>!QA_DEVICE_FIELDS.includes(k));
let qaDiskContext=null,qaDiskDeviceSession=null;
function qaDiskTarget(){return !!state.root&&!!state.writerDir&&!!qaWriterKey();}
function qaDiskCurrent(ctx=qaDiskContext){return !!ctx&&ctx===qaDiskContext&&ctx.root===state.root&&ctx.dir===state.writerDir&&ctx.key===qaWriterKey();}
function qaDiskData(){return qaDiskCurrent()?qaDiskContext.data:null;}
function qaDiskDevice(){if(qaDiskDeviceSession)return {...qaDiskDeviceSession};const old=qaNormalizePrefs(qaReadJSON(QA_PREF_KEY,null)),raw=qaReadJSON(QA_DEVICE_KEY,{}),p=qaNormalizePrefs({...old,...raw});return Object.fromEntries(QA_DEVICE_FIELDS.map(k=>[k,p[k]]));}
function qaDiskPrefs(o){const p=qaNormalizePrefs(o);return Object.fromEntries(QA_PORTABLE_FIELDS.map(k=>[k,p[k]]));}
function qaDiskViewPrefs(raw){const p=cbNormalizePrefs(raw);return {calendar:p.calendar,interval:p.interval,shelf:p.shelf};}
function qaDiskNav(raw){return {override:QA_LANDING.includes(raw?.override)?raw.override:'',last:Object.hasOwn(QA_WORKSPACES,raw?.last)?raw.last:'',...(typeof raw?.calendar==='boolean'?{calendar:raw.calendar}:{})};}
function qaDiskDefault(){return {type:QA_SETUP_TYPE,version:1,pins:[],groups:[],preferences:qaDiskPrefs(null),view:qaDiskViewPrefs(null),novels:[],lastNovel:''};}
function qaDiskNormalize(value){if(!value||value.type!==QA_SETUP_TYPE||value.version!==1||!Array.isArray(value.pins)||!Array.isArray(value.groups)||!Array.isArray(value.novels)||!value.preferences||typeof value.preferences!=='object'||!value.view||typeof value.view!=='object')throw Error('Writer setup file has an unsupported format. It was not changed.');
 if(value.pins.length>QA_PIN_MAX||value.groups.length>QA_PIN_MAX||value.novels.length>10000)throw Error('Writer setup exceeds supported limits. It was not changed.');
 const pins=qaNormalizePins(value.pins);if(pins.length!==value.pins.length)throw Error('Writer setup contains invalid or duplicate pins. It was not changed.');
 const groups=qaNormalizeGroups(value.groups,pins);if(groups.length!==value.groups.length||groups.some((g,i)=>g.keys.length!==value.groups[i].keys.length))throw Error('Writer setup contains invalid groups. It was not changed.');
 const novels=[],seen=new Set();for(const n of value.novels){if(!n||typeof n.id!=='string'||!n.id||n.id.length>300||seen.has(n.id))throw Error('Writer setup contains invalid novel preferences. It was not changed.');seen.add(n.id);novels.push({id:n.id,...qaDiskNav(n)});}
 return {type:QA_SETUP_TYPE,version:1,pins,groups,preferences:qaDiskPrefs(value.preferences),view:qaDiskViewPrefs(value.view),novels,lastNovel:typeof value.lastNovel==='string'&&value.lastNovel.length<=300?value.lastNovel:''};}
function qaDiskLegacy(key,novels){const pins=qaNormalizePins(qaReadJSON(key,[])),groups=qaNormalizeGroups(qaReadJSON(key+':groups-v1',[]),pins),prefs=qaDiskPrefs(qaReadJSON(QA_PREF_KEY,null)),view=qaDiskViewPrefs(qaReadJSON(CB_PREF_KEY,null)),lastNovel=qaReadJSON(key+':last-novel','');const oldShelf=(()=>{try{return localStorage.getItem(BOOKSHELF_VIEW_PREF_PREFIX+state.writer.id);}catch{return null;}})();if(['covers','spines'].includes(oldShelf))view.shelf=oldShelf;
 const nav=novels.map(n=>({id:n.id,...qaDiskNav(qaReadJSON(key+':novel-nav:'+JSON.stringify(n.id),{}))})).filter(n=>n.override||n.last);
 const meaningful=!!pins.length||nav.some(n=>n.override)||JSON.stringify(prefs)!==JSON.stringify(qaDiskPrefs(null))||JSON.stringify(view)!==JSON.stringify(qaDiskViewPrefs(null));
 return {meaningful,data:{...qaDiskDefault(),pins,groups,preferences:prefs,view,novels:nav,lastNovel:typeof lastNovel==='string'?lastNovel:''}};}
function qaDiskMigrationKey(ctx){return ctx.key+':portable-setup-v1-migrated';}
function qaDiskMarkMigrated(ctx){try{localStorage.setItem(qaDiskMigrationKey(ctx),'1');ctx.migrated=true;}catch{ctx.migrated=true;/* Source is intentionally retained. */}}
async function qaDiskRead(ctx){let h;try{h=await ctx.dir.getFileHandle(QA_SETUP_FILE);}catch(e){if(e.name!=='NotFoundError')throw e;/* Confirm the directory itself is still accessible, not an ejected drive. */for await(const [name] of ctx.dir.entries())if(name===QA_SETUP_FILE)throw Error('Writer setup could not be opened.');return null;}const f=await h.getFile();if(f.size>QA_SETUP_MAX_BYTES)throw Error('Writer setup file is too large. It was not changed.');return {handle:h,bytes:new Uint8Array(await f.arrayBuffer())};}
function qaDiskDecode(bytes){try{return qaDiskNormalize(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));}catch(e){throw Error('Could not read writer setup: '+e.message);}}
function qaDiskSyncPrefs(ctx){if(!qaDiskCurrent(ctx))return;qaPrefs=qaNormalizePrefs({...ctx.data.preferences,...qaDiskDevice()});cbPrefs=cbNormalizePrefs({...cbPrefs,...ctx.data.view});qaApplyVisual();$('gallerySort').value=qaPrefs.sort;}
function qaDiskText(ctx=qaDiskContext){if(!qaDiskCurrent(ctx))return '';if(ctx.error)return 'Writer setup not saved / unavailable: '+ctx.error+' Refresh view before making changes. Browser migration data is preserved.';if(!ctx.ready)return 'Reading writer setup from your folder…';if(ctx.pending)return 'Saving writer setup to your folder…';if(ctx.raw)return 'Writer setup saved to your folder.';return 'Pins and workspace preferences will be saved to your writer folder.';}
function qaDiskCanImport(ctx=qaDiskContext){return qaDiskCurrent(ctx)&&ctx.ready&&!ctx.error&&!ctx.pending&&ctx.legacy.meaningful&&(!ctx.migrated||!ctx.raw);}
function qaDiskStatus(){const ctx=qaDiskContext;if(!qaDiskCurrent(ctx))return;const msg=qaDiskText(ctx),status=$('qaSetupStatus'),shelf=$('qaSetupShelfStatus'),importBox=$('qaLegacySetupImport');if(status){status.textContent=msg;status.dataset.kind=ctx.error?'bad':ctx.pending?'busy':'';}if(shelf){shelf.hidden=!ctx.error&&!qaDiskCanImport(ctx);shelf.textContent=ctx.error?msg:qaDiskCanImport(ctx)?'Previous browser setup is available in Settings > Quick Access > Manage pins.':'';}if(importBox)importBox.hidden=!qaDiskCanImport(ctx);const btn=$('qaLegacySetupBtn');if(btn)btn.disabled=!qaDiskCanImport(ctx);}
function qaDiskError(ctx,e){ctx.error=e.message||String(e);if(qaDiskCurrent(ctx)){if(memoryRecovery.active&&['NotFoundError','NotAllowedError','NotReadableError'].includes(e.name))storageFailed(e);qaDiskStatus();toast('Writer setup was not confirmed saved: '+ctx.error,true);}return false;}
async function qaDiskWrite(ctx,data){if(!qaDiskCurrent(ctx)||ctx.error)throw Error('The writer setup changed or requires refresh.');
 const original=ctx.raw,live=await qaDiskRead(ctx);if(!qaDiskCurrent(ctx))throw Error('Writer changed.');
 if(original?(!live||!sameBytes(original,live.bytes)):!!live)throw Error('Writer setup changed outside Character Bookshelf. Refresh before editing.');
 const next=qaDiskNormalize(data),bytes=encoder.encode(JSON.stringify(next,null,2)+'\n');if(bytes.byteLength>QA_SETUP_MAX_BYTES)throw Error('Writer setup exceeds the storage limit.');
 let handle=live?.handle,created=false,w=null;
 try{if(!handle){handle=await ctx.dir.getFileHandle(QA_SETUP_FILE,{create:true});created=true;const current=await handle.getFile();if(current.size!==0){created=false;throw Error('Writer setup appeared during saving. Refresh before editing.');}}
  if(!qaDiskCurrent(ctx))throw Error('Writer changed.');
  w=await handle.createWritable();await w.write(bytes);await w.close();w=null;
  const readback=new Uint8Array(await (await handle.getFile()).arrayBuffer());if(!sameBytes(readback,bytes))throw Error('Writer setup read-back verification failed.');
  ctx.raw=readback;ctx.data=next;
  // Participate in the app's full-library RAM recovery and normal backups.
  if(qaDiskCurrent(ctx)&&memoryRecovery.active)try{const path=await recoveryPath(handle);if(path!==null){recoveryStore(path,readback,++memoryRecovery.writeSerial);memoryRecovery.pending.delete(path);memoryRecovery.lastVerified=dateNow();renderStorageStatus();}}catch{memoryRecovery.complete=false;memoryRecovery.partialReason='Writer setup saved, but RAM snapshot update failed.';}
  return true;
 }catch(e){if(w)try{await w.abort();}catch{}if(created){try{const h=await ctx.dir.getFileHandle(QA_SETUP_FILE);if((await h.getFile()).size===0&&(!h.isSameEntry||await h.isSameEntry(handle)))await ctx.dir.removeEntry(QA_SETUP_FILE);}catch{/* Never remove a nonempty file. */}}throw e;}
}
async function qaDiskLoadWriter(){const key=qaWriterKey();if(!qaDiskTarget())return false;const ctx={key,root:state.root,dir:state.writerDir,data:qaDiskDefault(),raw:null,ready:false,pending:0,tail:Promise.resolve(true),error:'',legacy:qaDiskLegacy(key,state.novels),migrated:false};qaDiskContext=ctx;try{ctx.migrated=localStorage.getItem(qaDiskMigrationKey(ctx))==='1';}catch{}
 ctx.loading=(async()=>{try{const existing=await qaDiskRead(ctx);if(!qaDiskCurrent(ctx))return false;if(existing){ctx.data=qaDiskDecode(existing.bytes);ctx.raw=existing.bytes;if(memoryRecovery.active){const path=await recoveryPath(existing.handle);if(path!==null)recoveryStore(path,existing.bytes,++memoryRecovery.writeSerial);}}
  else if(ctx.legacy.meaningful&&!ctx.migrated){await qaDiskWrite(ctx,ctx.legacy.data);qaDiskMarkMigrated(ctx);toast('Your previous browser pins and workspace setup were saved to your writer folder.');}
  // No file is created by a fresh browser with no previous setup.
 }catch(e){qaDiskError(ctx,e);}finally{if(qaDiskCurrent(ctx)){ctx.ready=true;qaDiskSyncPrefs(ctx);qaDiskStatus();}}return !ctx.error;})();return ctx.loading;}
function qaDiskBusy(){return qaDiskCurrent()&&(!qaDiskContext.ready||qaDiskContext.pending>0);}
async function qaDiskFlush(){const ctx=qaDiskContext;if(!qaDiskCurrent(ctx))return true;if(!ctx.ready&&ctx.loading)await ctx.loading;while(ctx.pending){await ctx.tail;}return true;}
function qaDiskEnqueue(update,{kind='settings',owner=qaWriterKey(),automatic=false,after=null}={}){
 const ctx=qaDiskContext;if(!qaDiskCurrent(ctx)||!ctx.ready||ctx.error||owner!==ctx.key){if(!automatic)toast('Writer setup is unavailable. Open the writer or refresh the view first.',true);return Promise.resolve(false);}
 // Pin operations compute their layout from the last confirmed file. Reject a
 // second click during a write, rather than accepting a stale snapshot.
 if(kind==='pins'&&ctx.pending){toast('Wait for the writer setup save to finish.',true);return Promise.resolve(false);}
 ctx.pending++;qaDiskStatus();
 const job=async()=>{if(!qaDiskCurrent(ctx)||ctx.error)return false;try{const next=qaDiskNormalize(update(structuredClone(ctx.data)));if(JSON.stringify(next)===JSON.stringify(ctx.data)&&(ctx.raw||kind!=='pins'))return true;
   if(automatic&&!ctx.raw){ctx.data=next;return true;} // Never create an empty setup just by browsing.
   await qaDiskWrite(ctx,next);if(qaDiskCurrent(ctx))try{qaDiskSyncPrefs(ctx);after?.(ctx);}catch(e){toast('Setup saved, but the view needs refresh: '+e.message,true);}return true;
  }catch(e){return qaDiskError(ctx,e);}finally{}};const result=ctx.tail.then(job,job).finally(()=>{ctx.pending--;if(qaDiskCurrent(ctx))qaDiskStatus();});ctx.tail=result;return result;}
function qaDiskCommitPins(pins,groups,owner){return qaDiskEnqueue(d=>({...d,pins,groups}),{kind:'pins',owner,after:()=>qaRefreshPins()}).then(ok=>{if(!ok&&qaDiskCurrent())qaRenderManager();return ok;});}
function qaDiskSavePrefs(patch){const local=Object.fromEntries(Object.entries(patch).filter(([k])=>QA_DEVICE_FIELDS.includes(k))),portable=Object.fromEntries(Object.entries(patch).filter(([k])=>QA_PORTABLE_FIELDS.includes(k)));if(Object.keys(local).length){const value=qaNormalizePrefs({...qaDiskDevice(),...local}),device=Object.fromEntries(QA_DEVICE_FIELDS.map(k=>[k,value[k]]));qaDiskDeviceSession=device;try{localStorage.setItem(QA_DEVICE_KEY,JSON.stringify(device));}catch{cbPrefStorageOk=false;}qaPrefs=qaNormalizePrefs({...qaPrefs,...device});}
 if(!Object.keys(portable).length)return Promise.resolve(true);return qaDiskEnqueue(d=>({...d,preferences:qaDiskPrefs({...d.preferences,...portable})}));}
function qaDiskSaveView(patch){return qaDiskEnqueue(d=>({...d,view:qaDiskViewPrefs({...d.view,...patch})}));}
function qaDiskNovelNav(id){const d=qaDiskData();return qaDiskNav(d?.novels.find(n=>n.id===id));}
function qaDiskSetNovelNav(id,patch){if(!state.novels.some(n=>n.id===id))return Promise.resolve(false);return qaDiskEnqueue(d=>{const i=d.novels.findIndex(n=>n.id===id),value={id,...qaDiskNav({...d.novels[i],...patch})};if(i<0)d.novels.push(value);else d.novels[i]=value;return d;},{automatic:!Object.hasOwn(patch,'override')&&!Object.hasOwn(patch,'calendar')});}
function qaDiskRememberNovel(id){if(qaDiskData()?.lastNovel===id)return;void qaDiskEnqueue(d=>({...d,lastNovel:id}),{automatic:true});}
function qaDiskMergeLegacy(current,legacy,restoreSettings=false){const known=new Set(current.pins.map(qaKey)),missing=legacy.pins.filter(p=>!known.has(qaKey(p)));if(current.pins.length+missing.length>QA_PIN_MAX)throw Error('Not enough room to import previous pins. Remove some pins and try again.');
 const newKeys=new Set(missing.map(qaKey)),ids=new Set(current.groups.map(g=>g.id)),groups=current.groups.map(g=>({...g,keys:[...g.keys]}));for(const g of legacy.groups){const keys=g.keys.filter(k=>newKeys.has(k));if(!keys.length)continue;let id=g.id;while(ids.has(id))id=qaGroupId();ids.add(id);groups.push({id,name:g.name,keys});}
 return qaDiskNormalize({...current,pins:[...current.pins,...missing],groups,preferences:restoreSettings?legacy.preferences:current.preferences,view:restoreSettings?legacy.view:current.view,novels:restoreSettings?[...current.novels.filter(n=>!legacy.novels.some(l=>l.id===n.id)),...legacy.novels]:current.novels,lastNovel:restoreSettings&&legacy.lastNovel?legacy.lastNovel:current.lastNovel});}
async function qaDiskImportLegacy(restoreSettings=false){const ctx=qaDiskContext;if(!qaDiskCanImport(ctx))return false;try{const merged=qaDiskMergeLegacy(ctx.data,ctx.legacy.data,restoreSettings);const ok=await qaDiskEnqueue(()=>merged,{kind:'pins',after:()=>{qaRefreshPins();if(pageType()==='bookshelf')renderBookshelfCards();}});if(ok&&qaDiskCurrent(ctx)&&ctx.raw){qaDiskMarkMigrated(ctx);qaDiskStatus();qaRenderSettings();toast('Previous browser setup imported into your writer folder.');}return ok;}catch(e){toast(e.message,true);return false;}}
