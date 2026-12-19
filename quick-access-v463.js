/* v4.6.3: device-local options and writer-scoped navigation references only.
   No story data, file handles, copies, or automatic export writes in localStorage. */
const QA_PREF_KEY='character-bookshelf-options-v1';
const QA_TYPES={character:'Characters',novel:'Novels',series:'Series',note:'Novel notes',seriesNote:'Series notes',map:'World maps',manuscript:'Manuscripts',event:'Timeline events',desk:'Writing Desk',export:'Export shortcuts'};
const QA_EXPORTS={novel:'Novel ZIP / JSON',novelPdf:'Novel PDF',novelWord:'Novel Word',characterPdf:'Character PDF',characterWord:'Character Word',treePng:'Character tree PNG',treePdf:'Character tree PDF',timeline:'Chronology Map SVG',manuscript:'Manuscript download options',deskTxt:'Writing Desk TXT',deskWord:'Writing Desk Word',map:'Map export options',mapBackup:'Maps backup ZIP',writer:'Writer backup / full library backup',recovery:'Recovery exports'};
const QA_DEFAULT=Object.freeze({mode:'both',recentLimit:6,pinLimit:6,scope:'all',dates:true,types:['character'],sections:'open',sort:'name',minimap:true,legend:false,readerFont:16,mentions:true,reference:true,deskFont:16,deskFocus:false,eventDetails:true});
const QA_BOOL=['dates','minimap','legend','mentions','reference','deskFocus','eventDetails'];
function qaNormalizePrefs(raw){const p=raw&&typeof raw==='object'?raw:{},r={...QA_DEFAULT,types:[...QA_DEFAULT.types]};for(const [k,values] of Object.entries({mode:['both','recent','pins','none'],recentLimit:[3,6,12,24],pinLimit:[3,6,12,24],scope:['all','current'],sections:['open','closed'],sort:['name','newest','updated'],readerFont:[14,16,18,20,22],deskFont:[14,16,18,20,22]}))if(values.includes(p[k]))r[k]=p[k];for(const k of QA_BOOL)if(typeof p[k]==='boolean')r[k]=p[k];if(Array.isArray(p.types))r.types=[...new Set(p.types.filter(t=>Object.hasOwn(QA_TYPES,t)&&t!=='export'))];return r;}
function qaReadJSON(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}}
let qaPrefs=qaNormalizePrefs(qaReadJSON(QA_PREF_KEY,null)),qaPinSessions=new Map(),qaProfileStates=new Map(),qaRequest=0,qaManagerRequest=0,qaCatalog=[],qaNavigating=false,qaExportAction=null;
function qaSavePrefs(patch){qaPrefs=qaNormalizePrefs({...qaPrefs,...patch});try{localStorage.setItem(QA_PREF_KEY,JSON.stringify(qaPrefs));}catch{cbPrefStorageOk=false;}qaApplyVisual();}
function qaWriterKey(){const lib=state.manifest?.createdAt,writer=state.writer?.id;return typeof lib==='string'&&lib&&typeof writer==='string'&&writer?'character-bookshelf-pins-v1:'+JSON.stringify([lib,writer]):null;}
function qaReference(value){if(!value||!Object.hasOwn(QA_TYPES,value.type))return null;const out={type:value.type};for(const k of ['novelId','seriesId','itemId','scope','action'])if(typeof value[k]==='string'&&value[k]&&value[k].length<=300)out[k]=value[k];if(out.type==='export'){if(!Object.hasOwn(QA_EXPORTS,out.action))return null;if(['writer','recovery'].includes(out.action))return {type:'export',action:out.action};if(['map','mapBackup'].includes(out.action)){if(!['series','novel'].includes(out.scope)||!(out.scope==='series'?out.seriesId:out.novelId)||out.action==='map'&&!out.itemId)return null;}else if(!out.novelId||out.action.startsWith('character')&&!out.itemId)return null;}
 else if(out.type==='series'||out.type==='seriesNote'){if(!out.seriesId||out.type==='seriesNote'&&!out.itemId)return null;}
 else if(out.type==='map'){if(!out.itemId||!['novel','series'].includes(out.scope)||!(out.scope==='series'?out.seriesId:out.novelId))return null;}
 else if(!out.novelId||['character','note','event'].includes(out.type)&&!out.itemId)return null;return out;}
function qaKey(value){const v=qaReference(value);return v?JSON.stringify([v.type,v.novelId||'',v.seriesId||'',v.itemId||'',v.scope||'',v.action||'']):'';}
function qaNormalizePins(raw){const a=Array.isArray(raw)?raw:[],seen=new Set(),result=[];for(const item of a){const ref=qaReference(item),key=qaKey(ref);if(ref&&key&&!seen.has(key)){seen.add(key);result.push(ref);if(result.length===100)break;}}return result;}
function qaPins(){const key=qaWriterKey();if(!key)return [];if(!qaPinSessions.has(key))qaPinSessions.set(key,qaNormalizePins(qaReadJSON(key,[])));return qaPinSessions.get(key).map(x=>({...x}));}
function qaSetPins(list){const key=qaWriterKey();if(!key)return false;const normalized=qaNormalizePins(list);qaPinSessions.set(key,normalized);try{localStorage.setItem(key,JSON.stringify(normalized));}catch{cbPrefStorageOk=false;toast('Pins will stay available for this session only.',true);}return true;}
function qaTogglePin(ref,on=true){const key=qaKey(ref),pins=qaPins();if(!key)return;if(on&&pins.length>=100&&!pins.some(p=>qaKey(p)===key)){toast('Pin limit reached. Remove a pin first.',true);return;}qaSetPins(on?[...pins,ref]:pins.filter(p=>qaKey(p)!==key));qaRenderManager();if(pageType()==='bookshelf')void qaRenderHome();}
function qaMovePin(index,delta){const list=qaPins(),target=index+delta;if(index<0||index>=list.length||target<0||target>=list.length)return false;[list[index],list[target]]=[list[target],list[index]];qaSetPins(list);qaRenderManager();if(pageType()==='bookshelf')void qaRenderHome();return true;}
function qaApplyVisual(){document.body.dataset.qaEventDetails=String(qaPrefs.eventDetails);document.body.dataset.qaMentions=String(qaPrefs.mentions);document.body.dataset.qaReference=String(qaPrefs.reference);const draft=$('msDraftText');if(draft?.style)draft.style.fontSize=qaPrefs.deskFont+'px';}
function qaApplyTree(){const mini=$('tree44Mini');mini.toggleAttribute('hidden',!qaPrefs.minimap);$('tree44MiniToggle').setAttribute('aria-pressed',String(qaPrefs.minimap));$('treeLegend').open=qaPrefs.legend;}
function qaApplyDesk(){qaApplyVisual();$('msDesk').classList.toggle('msFocus',qaPrefs.deskFocus);$('msFocus').textContent=qaPrefs.deskFocus?'Exit focus':'Focus mode';}
function qaProfileKey(c,section){return JSON.stringify([qaWriterKey(),state.novel?.id,c.id,section]);}
function qaProfileSectionOpen(c,section){return qaProfileStates.get(qaProfileKey(c,section))??qaPrefs.sections==='open';}
const QA_FIELDS={qaMode:'mode',qaRecentLimit:'recentLimit',qaPinLimit:'pinLimit',qaScope:'scope',qaDates:'dates',qaSections:'sections',qaSort:'sort',qaMinimap:'minimap',qaLegend:'legend',qaReaderFont:'readerFont',qaMentions:'mentions',qaReference:'reference',qaDeskFont:'deskFont',qaDeskFocus:'deskFocus',qaEventDetails:'eventDetails'};
const QA_GROUPS={quick:['mode','recentLimit','pinLimit','scope','dates','types'],timeline:['eventDetails'],profile:['sections','sort'],tree:['minimap','legend'],manuscript:['readerFont','mentions','reference'],desk:['deskFont','deskFocus']};
function qaRenderSettings(){for(const [id,k] of Object.entries(QA_FIELDS)){const node=$(id);if(!node)continue;if(QA_BOOL.includes(k))node.checked=qaPrefs[k];else node.value=String(qaPrefs[k]);}for(const input of $('qaTypes')?.querySelectorAll('input')||[])input.checked=qaPrefs.types.includes(input.value);if($('qaSettingsManage'))$('qaSettingsManage').disabled=!qaWriterKey();}
function qaRefreshPrefs(patch){qaSavePrefs(patch);if(Object.hasOwn(patch,'sections')){qaProfileStates.clear();if(pageType()==='editor')for(const d of $('sections').querySelectorAll('details.section'))d.open=qaPrefs.sections==='open';}if(Object.hasOwn(patch,'sort')){$('gallerySort').value=qaPrefs.sort;if(pageType()==='characters')void showCharacters();}if(pageType()==='tree'&&(Object.hasOwn(patch,'minimap')||Object.hasOwn(patch,'legend')))qaApplyTree();if(pageType()==='timeline'&&Object.hasOwn(patch,'eventDetails'))renderTimeline();if(pageType()==='manuscript'&&Object.hasOwn(patch,'readerFont')){manuscriptState.textSize=qaPrefs.readerFont;$('manuscriptText').style.fontSize=qaPrefs.readerFont+'px';}if(pageType()==='bookshelf')void qaRenderHome();qaRenderSettings();}
function qaResetGroup(group){if(QA_GROUPS[group])qaRefreshPrefs(Object.fromEntries(QA_GROUPS[group].map(k=>[k,QA_DEFAULT[k]])));}
function qaTime(value){return typeof value==='string'&&Number.isFinite(Date.parse(value))?value:'';}
function qaRememberNovel(id){const key=qaWriterKey();if(key)try{localStorage.setItem(key+':last-novel',JSON.stringify(id));}catch{cbPrefStorageOk=false;}}
function qaLastNovel(){const id=state.novel?.id||qaReadJSON(qaWriterKey()+':last-novel',null);return state.novels.some(n=>n.id===id)?id:null;}
function qaRecent(items,prefs=qaPrefs,currentId=qaLastNovel()){return items.filter(x=>x.ref.type!=='export'&&prefs.types.includes(x.ref.type)&&qaTime(x.updatedAt)&&(prefs.scope!=='current'||!!currentId&&x.ref.novelId===currentId)).sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt)||a.title.localeCompare(b.title)).slice(0,prefs.recentLimit);}
function qaItem(ref,title,context='',updatedAt=''){return {ref:qaReference(ref),title:String(title||'Untitled'),context:String(context||''),updatedAt:qaTime(updatedAt)};}
function qaExportItem(action,ref,context){return qaItem({type:'export',action,...ref},QA_EXPORTS[action],context);}
async function qaReadFile(dir,name){try{const h=await dir.getFileHandle(name);return {data:await readJSON(h),file:await h.getFile()};}catch(e){if(e.name==='NotFoundError')return null;throw e;}}
async function qaBuildCatalog({exports=true,types=null}={}){
 const key=qaWriterKey(),dir=state.writerDir,novels=[...state.novels],series=[...state.series],items=[],errors=[];
 if(!key||!dir)return {key,items,errors};
 const wanted=t=>types===null||types.includes(t)||exports;
 const safe=async(label,fn)=>{try{await fn();}catch(e){if(e.name!=='NotFoundError')errors.push(label+': '+e.message);}};
 const add=(ref,title,context,ts)=>{const item=qaItem(ref,title,context,ts);if(item.ref)items.push(item);};
 const exp=(action,ref,ctx)=>{if(exports)items.push(qaExportItem(action,ref,ctx));};
 if(exports){exp('writer',{},state.writer.name);exp('recovery',{},state.writer.name);}
 for(const s of series){if(qaWriterKey()!==key)return {key,items:[],errors:[]};if(wanted('series'))add({type:'series',seriesId:s.id},s.name,'Series',s.updatedAt||s.createdAt||'');if(wanted('seriesNote'))for(const n of s.notes||[])add({type:'seriesNote',seriesId:s.id,itemId:n.id},n.title,s.name,n.updatedAt||n.createdAt);}
 for(const n of novels){
  if(qaWriterKey()!==key)return {key,items:[],errors:[]};const ref={novelId:n.id};
  if(wanted('novel'))add({type:'novel',...ref},n.name,'Novel',n.updatedAt||n.createdAt);
  for(const a of ['novel','novelPdf','novelWord','treePng','treePdf','timeline'])exp(a,ref,n.name);
  if(wanted('manuscript')&&n.manuscriptFile){add({type:'manuscript',...ref},n.name+' · Manuscript',n.manuscriptOriginalName||n.name,n.manuscriptImportedAt||n.manuscriptUpdatedAt||'');exp('manuscript',ref,n.name);}
  const book=await (async()=>{try{return await dir.getDirectoryHandle(n.folder);}catch(e){errors.push(n.name+': '+e.message);return null;}})();if(!book)continue;
  if(wanted('character'))await safe(n.name+' characters',async()=>{const chars=await book.getDirectoryHandle('characters');for await(const [name,h] of chars.entries()){if(qaWriterKey()!==key)return;if(h.kind!=='file'||!name.toLowerCase().endsWith('.json'))continue;await safe(n.name+' character',async()=>{const c=await readJSON(h);if(typeof c.id!=='string'||typeof c.name!=='string')return;add({type:'character',...ref,itemId:c.id},c.name,n.name,c.updatedAt||c.createdAt);exp('characterPdf',{...ref,itemId:c.id},n.name+' · '+c.name);exp('characterWord',{...ref,itemId:c.id},n.name+' · '+c.name);});}});
  if(wanted('note'))await safe(n.name+' notes',async()=>{const r=await qaReadFile(book,'novel-notes.json');for(const note of r?.data?.type==='character-bookshelf-novel-notes'?r.data.notes||[]:[])if(typeof note.id==='string')add({type:'note',...ref,itemId:note.id},String(note.text||'Note').trim().slice(0,90)||'Note',n.name,note.updatedAt||note.createdAt);});
  if(wanted('event'))await safe(n.name+' timeline',async()=>{const r=await qaReadFile(book,'timeline.json');for(const e of r?.data?.type==='character-bookshelf-timeline'?r.data.events||[]:[])if(typeof e.id==='string')add({type:'event',...ref,itemId:e.id},e.title,n.name,e.updatedAt||e.createdAt);});
  if(wanted('desk'))await safe(n.name+' writing desk',async()=>{const r=await qaReadFile(book,'writing-desk.json');if(r?.data?.type==='character-bookshelf-writing-desk'){add({type:'desk',...ref},n.name+' · Writing Desk',n.name,r.data.updatedAt||(r.file.lastModified>0?new Date(r.file.lastModified).toISOString():''));}else add({type:'desk',...ref},n.name+' · Writing Desk',n.name);exp('deskTxt',ref,n.name);exp('deskWord',ref,n.name);});
 }
 if(wanted('map'))await safe('World maps',async()=>{const folder=await dir.getDirectoryHandle('world-maps'),r=await qaReadFile(folder,'world-maps-index.json');for(const m of r?.data?.maps||[]){const seriesScope=m.scope==='series',owner=seriesScope?series.find(s=>s.id===m.owner):novels.find(n=>n.id===m.owner);if(!owner||typeof m.id!=='string')continue;const ref={scope:m.scope,[seriesScope?'seriesId':'novelId']:m.owner,itemId:m.id};add({type:'map',...ref},m.title,owner.name,m.updatedAt);exp('map',ref,owner.name+' · '+m.title);}if(exports){const context=novels[0]?{scope:'novel',novelId:novels[0].id}:series[0]?{scope:'series',seriesId:series[0].id}:null;if(context)exp('mapBackup',context,state.writer.name);}});
 return {key,items,errors};
}
function qaCards(host,items,{pins=false}={}){host.replaceChildren();if(!items.length){host.append(el('p','muted',pins?'No pinned items. Select Manage pins to add one.':'No matching saved activity.'));return;}
 for(const item of items){const wrap=el('div','qaPinCard'),b=el('button','recentCharacter');b.type='button';b.append(el('strong','',item.title),el('span','muted',item.context||QA_TYPES[item.ref.type]),el('span','qaPinTag',QA_TYPES[item.ref.type]));if(qaPrefs.dates&&item.updatedAt)b.append(el('small','',formatMoment(item.updatedAt)));b.disabled=!!item.missing;b.onclick=()=>void qaOpen(item.ref);wrap.append(b);
 if(pins){const unpin=el('button','textButton qaUnpin','Unpin');unpin.type='button';unpin.onclick=()=>qaTogglePin(item.ref,false);wrap.append(unpin);}else{const pin=el('button','textButton qaUnpin','Pin');pin.type='button';pin.onclick=()=>qaTogglePin(item.ref,true);wrap.append(pin);}host.append(wrap);}
}
async function qaRenderHome(){const serial=++qaRequest,key=qaWriterKey(),showRecent=['both','recent'].includes(qaPrefs.mode),pins=qaPins(),showPins=qaPrefs.mode==='pins'||qaPrefs.mode==='both'&&pins.length>0;$('qaRecentBox').classList.toggle('hidden',!showRecent);$('qaPinnedBox').classList.toggle('hidden',!showPins);
 if(!key){$('recentCharacters').replaceChildren();$('qaPinnedList').replaceChildren();return;}if(!showRecent&&!showPins)return;
 if(showRecent)$('recentCharacters').replaceChildren(el('p','muted','Loading recent items…'));if(showPins)$('qaPinnedList').replaceChildren(el('p','muted','Loading pinned items…'));
 const types=[...new Set([...qaPrefs.types,...pins.map(p=>p.type)])],r=await qaBuildCatalog({exports:showPins&&pins.some(p=>p.type==='export'),types}).catch(e=>({items:[],errors:[e.message]}));
 if(serial!==qaRequest||key!==qaWriterKey()||pageType()!=='bookshelf')return;const by=new Map(r.items.map(x=>[qaKey(x.ref),x]));
 if(showRecent){qaCards($('recentCharacters'),qaRecent(r.items));if(r.errors.length)$('recentCharacters').append(el('p','muted','Some items could not be read.'));}
 if(showPins){qaCards($('qaPinnedList'),pins.slice(0,qaPrefs.pinLimit).map(p=>by.get(qaKey(p))||{ref:p,title:'Unavailable item',context:QA_TYPES[p.type],missing:true}),{pins:true});if(pins.length>qaPrefs.pinLimit)$('qaPinnedList').append(el('p','muted',pins.length-qaPrefs.pinLimit+' more pins in Manage pins.'));}
}
function qaRenderManager(){const dlg=$('qaPinDialog');if(!dlg?.open)return;const pins=qaPins(),keys=new Set(pins.map(qaKey)),by=new Map(qaCatalog.map(x=>[qaKey(x.ref),x])),host=$('qaManageList');host.replaceChildren();
 for(const [i,p] of pins.entries()){const item=by.get(qaKey(p)),row=el('div','qaManageRow'),title=el('div');title.append(el('strong','',item?.title||'Unavailable item'),el('p','muted',item?.context||QA_TYPES[p.type]));const up=tlButton('↑',()=>qaMovePin(i,-1)),down=tlButton('↓',()=>qaMovePin(i,1)),remove=tlButton('Unpin',()=>qaTogglePin(p,false));up.disabled=i===0;down.disabled=i===pins.length-1;up.setAttribute('aria-label','Move pin earlier');down.setAttribute('aria-label','Move pin later');row.append(title,up,down,remove);host.append(row);}
 if(!pins.length)host.append(el('p','muted','No pins yet.'));
 const query=$('qaPinSearch').value.trim().toLowerCase(),type=$('qaPinType').value,catalog=$('qaPinCatalog');catalog.replaceChildren();const filtered=qaCatalog.filter(i=>(!type||i.ref.type===type)&&(!query||(i.title+' '+i.context+' '+QA_TYPES[i.ref.type]).toLowerCase().includes(query))&&!keys.has(qaKey(i.ref)));
 for(const item of filtered.slice(0,200)){const row=el('div','qaCatalogRow'),label=el('div');label.append(el('strong','',item.title),el('p','muted',item.context+' · '+QA_TYPES[item.ref.type]));row.append(label,tlButton('Pin',()=>qaTogglePin(item.ref,true)));catalog.append(row);}
 if(!filtered.length)catalog.append(el('p','muted','No matching unpinned items.'));else if(filtered.length>200)catalog.append(el('p','muted','Showing 200 matches. Narrow your search for more.'));
}
async function qaOpenManager(){if(!qaWriterKey())return toast('Open a writer first.',true);const dlg=$('qaPinDialog'),serial=++qaManagerRequest,key=qaWriterKey();qaCatalog=[];$('qaPinSearch').value='';$('qaPinType').value='';$('qaManageList').replaceChildren();$('qaPinCatalog').replaceChildren(el('p','muted','Reading this writer’s library…'));dlg.showModal();const data=await qaBuildCatalog().catch(e=>({items:[],errors:[e.message]}));if(serial!==qaManagerRequest||key!==qaWriterKey()||!dlg.open)return;qaCatalog=data.items;qaRenderManager();if(data.errors.length)$('qaPinCatalog').append(el('p','muted','Some items could not be read. No files were changed.'));}
async function qaSelectNovel(id,key){if(!state.novels.some(n=>n.id===id))throw Error('This novel no longer exists.');await chooseNovel(id);if(qaWriterKey()!==key||state.novel?.id!==id||pageType()!=='characters')throw Error('Could not open the requested novel.');}
async function qaOpen(ref){if(qaNavigating)return;qaNavigating=true;try{const key=qaWriterKey();if(!key||!(await flush()))return;if(ref.type==='export')return await qaOpenExport(ref,key);
 if(ref.type==='series'||ref.type==='seriesNote'){const s=state.series.find(s=>s.id===ref.seriesId);if(!s)throw Error('Series is no longer available.');if(ref.type==='seriesNote'&&!s.notes?.some(n=>n.id===ref.itemId))throw Error('Note is no longer available.');state.activeSeries=s.id;await showSeries();if(ref.type==='seriesNote')for(const c of $('seriesDetails').querySelectorAll('[data-series-note-id]'))if(c.dataset.seriesNoteId===ref.itemId)c.scrollIntoView({block:'center'});return;}
 if(ref.type==='map'){await window.CBWorldMapsHost.open(ref.scope,ref.seriesId||ref.novelId,{mapId:ref.itemId});return;}
 await qaSelectNovel(ref.novelId,key);
 if(ref.type==='character'){if(!state.characters.some(c=>c.id===ref.itemId))throw Error('Character no longer exists.');await chooseCharacter(ref.itemId);}
 else if(ref.type==='note'){await showNovelNotes();if(!noteUI.notes.some(n=>n.id===ref.itemId))throw Error('Note no longer exists.');focusNovelNote(ref.itemId);}
 else if(ref.type==='event'){if(!state.timelineEvents.some(e=>e.id===ref.itemId))throw Error('Event no longer exists.');await showTimeline();if(cbExpanded()&&qaPrefs.eventDetails){tlView.previewId=ref.itemId;renderTimeline();}else openTimelineEventDialog(ref.itemId);}
 else if(ref.type==='manuscript'||ref.type==='desk'){await showManuscript();if(ref.type==='desk')await msSwitch('desk');}
 }catch(e){toast(e.message,true);}finally{qaNavigating=false;}}
function qaConfirmExport(title,key,action){qaExportAction={key,action};$('qaExportName').textContent=title;$('qaExportDialog').showModal();}
async function qaOpenExport(ref,key){
 const a=ref.action;if(a==='writer'){ $('backupDialog').showModal();return;}if(a==='recovery'){renderStorageStatus();renderReminderSettings();$('storageStatusDialog').showModal();return;}
 if(a==='map'||a==='mapBackup'){await window.CBWorldMapsHost.open(ref.scope,ref.seriesId||ref.novelId,{mapId:ref.itemId,exportMap:a==='map',backup:a==='mapBackup'});return;}
 await qaSelectNovel(ref.novelId,key);
 const n=state.novel.name, target=state.novel.id;
 if(a==='novel'){$('exportNovelZipBtn').click();return;}
 if(a==='characterPdf'||a==='characterWord'){if(!state.characters.some(c=>c.id===ref.itemId))throw Error('Character is no longer available.');await chooseCharacter(ref.itemId);if(state.active?.id!==ref.itemId||pageType()!=='editor')throw Error('Could not open character.');}
 if(a==='treePng'||a==='treePdf')await showTree();
 if(a==='timeline'){await showTimeline();tlChangeMode('graph');}
 if(a==='manuscript'||a==='deskTxt'||a==='deskWord'){await showManuscript();if(a==='manuscript'){$('msDownloadMenu').click();return;}await msSwitch('desk');if(!msUI.draft||msUI.mode!=='desk')throw Error('Draft is unavailable.');}
 const buttons={novelPdf:'exportPdfNovelBtn',novelWord:'exportDocxNovelBtn',characterPdf:'exportPdfCharacterBtn',characterWord:'exportDocxCharacterBtn',treePng:'exportTreePngBtn',treePdf:'exportTreePdfBtn',deskTxt:'msDraftTxt',deskWord:'msDraftDocx'};
 const route=pageType(),character=state.active?.id;
 qaConfirmExport(QA_EXPORTS[a]+' · '+n+(a.startsWith('character')?' · '+state.active.name:''),key,()=>{if(qaWriterKey()!==key||state.novel?.id!==target||pageType()!==route||a.startsWith('character')&&state.active?.id!==character)throw Error('The selected export target changed.');if(a==='timeline')tlExport();else if(buttons[a]&&!$(buttons[a]).disabled)$(buttons[a]).click();else throw Error('This export is unavailable.');});
}
function qaInstall(){
 qaApplyVisual();$('gallerySort').value=qaPrefs.sort;
 for(const [id,k] of Object.entries(QA_FIELDS)){const node=$(id);node.onchange=()=>qaRefreshPrefs({[k]:QA_BOOL.includes(k)?node.checked:['recentLimit','pinLimit','readerFont','deskFont'].includes(k)?Number(node.value):node.value});}
 for(const [type,label] of Object.entries(QA_TYPES)){if(type==='export')continue;const l=el('label'),i=el('input');i.type='checkbox';i.value=type;i.onchange=()=>qaRefreshPrefs({types:i.checked?[...qaPrefs.types,type]:qaPrefs.types.filter(x=>x!==type)});l.append(i,el('span','',label));$('qaTypes').append(l);}
 $('qaPinType').replaceChildren(new Option('All item types',''),...Object.entries(QA_TYPES).map(([v,l])=>new Option(l,v)));
 for(const id of ['qaManage','qaRecentManage','qaSettingsManage'])$(id).onclick=()=>void qaOpenManager();
 $('qaPinClose').onclick=()=>$('qaPinDialog').close();$('qaPinSearch').oninput=qaRenderManager;$('qaPinType').onchange=qaRenderManager;$('qaPinDialog').addEventListener('close',()=>{qaManagerRequest++;qaCatalog=[];});
 $('qaExportCancel').onclick=()=>$('qaExportDialog').close();$('qaExportDialog').addEventListener('close',()=>{qaExportAction=null;});$('qaExportGo').onclick=()=>{const pending=qaExportAction;$('qaExportDialog').close();if(!pending||pending.key!==qaWriterKey())return;try{pending.action();}catch(e){toast(e.message,true);}};
 $('sections').addEventListener('toggle',e=>{if(state.active&&e.target.matches('details.section'))qaProfileStates.set(qaProfileKey(state.active,e.target.id.slice(8)),e.target.open);},true);
 qaRenderSettings();
}
