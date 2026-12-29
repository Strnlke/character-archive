/* World Maps -> existing Bookshelf writer (no second folder picker, no cloud account).
   The map editor is same-origin and receives an in-memory File System Access handle.
   This script reads legacy state but never rewrites legacy novel/series metadata. */
(function(){'use strict';
 const page=document.getElementById('worldMapsHostPage');
 const frame=document.getElementById('worldMapsHostFrame');
 const novelBtn=document.getElementById('novelWorldMapsBtn');
 let context=null,openSerial=0,loadingTimer=null;
 const session=()=>{try{return frame.contentWindow?.CBWorldMapsSession||null;}catch{return null;}};
 const loader=document.getElementById('worldMapsLoading');
 // Use the live header edge rather than a cached estimate; opaque map layer
 // covers underlying workspace content even when the topbar wraps/resizes.
 function syncMapHostBounds(){
   if(page.hidden)return;
   const topbar=document.querySelector?.('.topbar'),rect=topbar?.getBoundingClientRect?.();
   if(!rect||!page.style)return;
   const top=Math.max(0,Math.floor(rect.bottom));
   page.style.top=top+'px';page.style.bottom='0';page.style.height='auto';page.style.zIndex='250';
 }
 const topbar=document.querySelector?.('.topbar');
 if(topbar&&typeof ResizeObserver!=='undefined')new ResizeObserver(syncMapHostBounds).observe(topbar);
 window.addEventListener?.('resize',syncMapHostBounds);

 function reveal(serial){if(serial!==openSerial||page.hidden)return;clearTimeout(loadingTimer);syncMapHostBounds();frame.dataset.loading='false';if(loader)loader.hidden=true;}
 const getContext=()=>{
   if(!state.writerDir||!state.writer)throw Error('Open a writer profile first.');
   return {writerDir:state.writerDir,writerId:state.writer.id,writerName:state.writer.name,
     novels:state.novels.map(n=>({id:n.id,name:n.name,seriesId:state.series.find(s=>s.bookIds.includes(n.id))?.id||null})),
     series:state.series.map(s=>({id:s.id,name:s.name,bookIds:[...s.bookIds]})),
     context};
 };
 window.CBWorldMapsBridge={
   getContext,
   ready:serial=>{reveal(serial);if(typeof qaNavSync==='function')qaNavSync();},
   globalToolbar:true,
   dismissMenus:()=>{const open=typeof qaMenuKind!=='undefined'&&!!qaMenuKind;if(open&&typeof qaCloseMenu==='function')qaCloseMenu();return open;},
   close:()=>attemptClose(),
   async registerPendingMap(map){
     // Unsaved map annotations are part of the emergency writer snapshot.
     const maps=await (await state.writerDir.getDirectoryHandle('world-maps')).getDirectoryHandle('maps');
     const base=await recoveryPath(maps);if(!base)return;
     const path=base+'/'+map.id+'.json';
     const payload=JSON.stringify(map,null,2)+'\n';
     memoryRecovery.pending.set(path,{bytes:await contentBytes(payload),reason:'Unsaved World Maps annotations'});
     renderStorageStatus();
   },
   async registerMapDeletion(dir,name){
     const path=await recoveryPath(dir);
     if(path)recoveryRemove(path+'/'+name);
     updateRecoveryMeter();renderStorageStatus();
   },
   async registerVerifiedMapFile(dir,name,content){
     // Preserve maps metadata and annotations in Bookshelf's existing RAM snapshot.
     const file=await dir.getFileHandle(name);const path=await recoveryPath(file);
     if(!path||isManuscriptReferencePath(path))return;
     const bytes=await contentBytes(content);
     recoveryStore(path,bytes,++memoryRecovery.writeSerial);
     memoryRecovery.pending.delete(path);
     updateRecoveryMeter();renderStorageStatus();
   }
 };
 // Pointer events in the parent do not bubble through the map iframe.
 document.addEventListener?.('pointerdown',()=>{if(!page.hidden)session()?.dismissMenus?.();},true);
 // Keys originating in the global toolbar belong to the map only while it is open.
 document.addEventListener?.('keydown',e=>{
   if(page.hidden||frame.dataset.loading==='true'||document.querySelector('dialog[open]')||(typeof qaMenuKind!=='undefined'&&qaMenuKind))return;
   const t=e.target;if(t?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(t?.tagName))return;
   if(session()?.handleKey?.({key:e.key,ctrlKey:e.ctrlKey,metaKey:e.metaKey,altKey:e.altKey,shiftKey:e.shiftKey,repeat:e.repeat,isComposing:e.isComposing})){
     e.preventDefault();e.stopImmediatePropagation();session()?.focus?.();
   }
 },true);

 const open=async(scope,id,options={})=>{
   if(!page.hidden&&!attemptClose())return false;
   if(!state.writerDir){toast('Select a writer first.',true);return;}
   if(scope==='novel'&&!state.novels.some(n=>n.id===id)){toast('Open a novel to edit its maps.',true);return;}
   if(scope==='series'&&!state.series.some(s=>s.id===id)){toast('Select a series to edit its maps.',true);return;}
   if(!(await flush())){toast('Save your existing changes before opening World Maps.',true);return;}
   const serial=++openSerial;context={scope,id,serial,mapId:typeof options.mapId==='string'?options.mapId:null,exportMap:options.exportMap===true,backup:options.backup===true};frame.dataset.loading='true';if(loader)loader.hidden=false;page.hidden=false;document.body.classList.add('cb-maps-page-open');
   frame.src='world-maps.html?v=4.8.4&session='+Date.now();clearTimeout(loadingTimer);loadingTimer=setTimeout(()=>reveal(serial),8000);if(typeof qaMapsOpened==='function')qaMapsOpened(context);syncMapHostBounds();if(typeof requestAnimationFrame==='function')requestAnimationFrame(syncMapHostBounds);return true;
 };
 const attemptClose=()=>{
   // iframe guard is synchronous: a failed write or unsaved edit blocks closing.
   if(page.hidden)return true;const mayClose=session()?.canClose;
   if(frame.dataset.loading==='true'||(mayClose&&mayClose()===false)){toast('Wait for World Maps to finish loading or saving, and finish or cancel any open map tool or dialog before leaving.',true);return false;}
   ++openSerial;clearTimeout(loadingTimer);frame.dataset.loading='true';page.hidden=true;document.body.classList.remove('cb-maps-page-open');frame.src='about:blank';context=null;if(typeof qaMapsClosed==='function')qaMapsClosed();return true;
 };
 // The editor provides its own Back button. Escape is intentionally not an exit: it may close menus or editor dialogs.
 window.CBWorldMapsPageClose=attemptClose;
 if(novelBtn)novelBtn.onclick=()=>void open('novel',state.novel?.id);
 window.CBWorldMapsHost={open,context:()=>page.hidden?null:context,toolbarState:()=>page.hidden?null:session()?.toolbarState?.(),toolbarRun:id=>!page.hidden&&session()?.toolbarRun?.(id),async refresh(){if(page.hidden||!context)return false;const old={...context},mapId=session()?.toolbarState?.()?.mapId||null;if(!attemptClose())return false;return open(old.scope,old.id,{mapId});}};
})();
