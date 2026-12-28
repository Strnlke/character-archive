/* v4.7: one reader, one draft, several layouts.  No second editor or second write path. */
const MS47_PANEL_FIELDS={ms47Contents:'splitContents',ms47Mentions:'splitMentions',ms47Tools:'splitTools',ms47Notes:'splitNotes'};
function ms47ApplyPanels(){
 const view=$('manuscriptView');if(!view)return;
 for(const [id,k] of Object.entries(MS47_PANEL_FIELDS)){
  view.dataset[k]=String(qaPrefs[k]);const control=$(id);if(control)control.checked=qaPrefs[k];
 }
}
function ms47ApplyRatio(){
 const grid=$('ms47Layout'),divider=$('ms47Divider');if(!grid||!divider)return;
 const ratio=cb47Device.splitRatio;
 grid.style.setProperty('--ms47-reader',ratio+'fr');grid.style.setProperty('--ms47-draft',(100-ratio)+'fr');
 divider.setAttribute('aria-valuenow',String(ratio));divider.setAttribute('aria-valuetext',ratio+'% manuscript, '+(100-ratio)+'% writing desk');
}
function ms47ApplyMode(mode){
 const view=$('manuscriptView');if(!view)return;
 const on=mode==='combined';
 if(on)$('ms471CombinedTitle').textContent=(state.novel?.name||'Novel')+' · Writing workspace';
 view.classList.toggle('ms47Combined',on);
 $('ms47PanelControls').classList.toggle('hidden',!on);$('ms47Divider').classList.toggle('hidden',!on);
 if(!on)$('ms47Panels').open=false;
 ms47ApplyPanels();if(typeof cb47Device!=='undefined')ms47ApplyRatio();
 ms47SyncToolbar(mode);ms471ScheduleAlign();
}
function ms47SyncToolbar(mode=msUI.mode){
 const select=$('ms47LayoutSelect');if(!select)return;
 const route=typeof qaActiveRoute==='function'?qaActiveRoute():pageType();
 select.classList.toggle('hidden',!['manuscript','desk'].includes(route));
 select.value=mode;select.disabled=!!msUI.loading||!!msUI.busy||!!ms455Insertion||!!ms455Editing||!!msUI.pending;
}
function cb47RenderSettings(){
 $('cb47Theme').value=cb47Device.theme;
 $('cb47SettingsBinder').disabled=!state.novel||!state.novelDir;
 if(!cb47DeviceOK)$('cbSettingsStatus').textContent='Display preferences apply to this session only.';
}
let ms471AlignQueued=false;
function ms471ScheduleAlign(){
 if(ms471AlignQueued||typeof requestAnimationFrame!=='function')return;ms471AlignQueued=true;requestAnimationFrame(()=>{
  ms471AlignQueued=false;const desk=$('msDesk'),spacer=$('ms471DraftSpacer'),draft=$('msDraftText'),view=$('manuscriptView');
  if(!desk||!spacer||!view||!draft)return;
  if(!view.classList.contains('ms47Combined')||desk.classList.contains('msFocus')||window.innerWidth<1200||$('manuscriptReady').classList.contains('hidden')){spacer.style.setProperty('--ms471-align','0px');return;}
  const reader=$('manuscriptPdfLayout').classList.contains('hidden')?$('manuscriptText'):$('manuscriptPdfFrame');
  const current=spacer.getBoundingClientRect().height,delta=reader.getBoundingClientRect().top-draft.getBoundingClientRect().top+current;
  const next=Math.max(0,Math.min(270,Math.round(delta)));if(Math.abs(next-current)>1)spacer.style.setProperty('--ms471-align',next+'px');
 });
}
function ms47Install(){
 ms47ApplyMode(msUI.mode);
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(ms471ScheduleAlign);for(const n of [$('manuscriptView'),$('ms47Layout'),$('manuscriptReady'),$('msReaderPanel'),$('manuscriptTextLayout'),$('msQuickTools'),$('manuscriptPdfLayout'),$('msDesk')])if(n)ro.observe(n);}
 window.addEventListener('resize',ms471ScheduleAlign,{passive:true});
 const select=$('ms47LayoutSelect');
 select.onchange=async()=>{const mode=select.value;select.disabled=true;try{await msSwitch(mode);}finally{ms47SyncToolbar();}};
 for(const [id,k] of Object.entries(MS47_PANEL_FIELDS)){
  const control=$(id);control.onchange=async()=>{const value=control.checked;const owner=qaWriterKey();for(const key of Object.keys(MS47_PANEL_FIELDS))$(key).disabled=true;
   try{const ok=await qaRefreshPrefs({[k]:value});if(!ok&&owner===qaWriterKey())toast('Panel preference was not saved.',true);}
   finally{for(const key of Object.keys(MS47_PANEL_FIELDS))$(key).disabled=false;ms47ApplyPanels();}
  };
 }
 $('ms47FocusExit').onclick=()=>$('msFocus').click();
 $('ms47Equal').onclick=()=>cb47SaveDevice({splitRatio:50});
 const grip=$('ms47Divider'),grid=$('ms47Layout');let dragging=null;
 function preview(n){const next=cb47NormalizeDevice({...cb47Device,splitRatio:n});cb47Device=next;ms47ApplyRatio();}
 grip.onpointerdown=e=>{if(e.button!==0||msUI.mode!=='combined'||grip.getBoundingClientRect().width===0)return;
  const box=grid.getBoundingClientRect();if(box.width<1000)return;dragging={id:e.pointerId,initial:cb47Device.splitRatio,left:box.left,width:box.width};grip.setPointerCapture(e.pointerId);document.body.classList.add('ms47Resizing');e.preventDefault();};
 grip.onpointermove=e=>{if(!dragging||dragging.id!==e.pointerId)return;preview((e.clientX-dragging.left)/dragging.width*100);};
 function finish(cancel){if(!dragging)return;const initial=dragging.initial;dragging=null;document.body.classList.remove('ms47Resizing');cb47SaveDevice({splitRatio:cancel?initial:cb47Device.splitRatio});}
 grip.onpointerup=()=>finish(false);grip.onpointercancel=()=>finish(true);grip.onlostpointercapture=()=>finish(false);
 grip.onkeydown=e=>{let n=cb47Device.splitRatio;if(e.key==='ArrowLeft')n-=5;else if(e.key==='ArrowRight')n+=5;else if(e.key==='Home')n=35;else if(e.key==='End')n=65;else return;e.preventDefault();cb47SaveDevice({splitRatio:n});};
 $('cb47Theme').onchange=()=>{const ok=cb47SaveDevice({theme:$('cb47Theme').value});cb47RenderSettings();if(!ok)toast('Theme is active for this session only.',true);};
 // The existing callback updates the toolbar when source button states change.
 if(typeof MutationObserver!=='undefined')new MutationObserver(()=>ms47SyncToolbar()).observe($('msDraftSave'),{attributes:true,attributeFilter:['disabled']});
 $('cb47BinderBtn').onclick=cb47OpenBinder;
 $('cb47SettingsBinder').onclick=()=>{if(state.novel&&state.novelDir)cb47OpenBinder();};
 $('cb47BinderCancel').onclick=()=>{$('cb47BinderDialog').close();};
 $('cb47BinderDialog').addEventListener('cancel',e=>{if(cb47BinderBusy)e.preventDefault();});
 $('cb47BinderForm').onsubmit=e=>{e.preventDefault();void cb47ExportBinder();};
}
/* Binder export: independent reference snapshot. Explicitly selected prose sections only. */
const CB47_BINDER_SECTIONS=Object.freeze({
 characters:'Character profiles and relationships',timeline:'Timeline events',notes:'Novel notes',annotations:'Manuscript notes',
 markings:'Chapter markers and highlight notes',draft:'Writing Desk draft',additions:'Added manuscript passages'
});
const CB47_BINDER_LIMIT=2500000, CB47_BINDER_PDF_LIMIT=300000;
function cb47BinderSelection(raw){return Object.keys(CB47_BINDER_SECTIONS).filter(k=>Array.isArray(raw)&&raw.includes(k));}
function cb47BinderRows(snapshot,selected,breaks=true){
 const keys=cb47BinderSelection(selected);if(!keys.length)throw Error('Select at least one section.');
 const rows=[{text:snapshot.title+' · Novel Binder',heading:true,size:24},{text:[snapshot.writer,'Reference document'].filter(Boolean).join(' · '),ink:'#536479'},{text:'Contents',heading:true},...keys.map(k=>({text:CB47_BINDER_SECTIONS[k]}))];
 let total=rows.reduce((n,r)=>n+r.text.length,0);
 const push=(text,options={})=>{const value=String(text??'');total+=value.length;if(total>CB47_BINDER_LIMIT)throw Error('This binder exceeds the 2.5 million character limit. Select fewer sections.');rows.push({text:value,...options});};
 const head=t=>push(t,{heading:true});
 const detail=(name,text)=>{if(String(text??'').trim()){push(name,{heading:true,size:11,ink:'#536479'});push(text);}};
 for(const k of keys){
  push(CB47_BINDER_SECTIONS[k],{heading:true,size:21,breakBefore:!!breaks,binderRole:'section',binderKey:k});
  const entries=snapshot[k]||[];
  if(!entries.length){push('No saved entries in this section.');continue;}
  if(k==='characters')for(const c of entries){push(c.name,{heading:true,binderRole:'character',binderId:c.id});for(const sec of c.sections||[]){const filled=sec.entries.filter(r=>r.value);if(!filled.length)continue;head(sec.title);for(const r of filled)detail(r.label,r.value);}}
  else if(k==='timeline')for(const e of entries){head(e.title);detail('When',e.when||'Date unspecified');detail('Characters',e.characters);detail('Linked events',e.links);detail('Notes',e.notes);}
  else if(k==='notes')for(const [i,n] of entries.entries()){head(n.title||'Note '+(i+1));push(n.text);}
  else if(k==='annotations')for(const [i,n] of entries.entries()){head((n.type==='passage'?'Passage':'Chapter / page')+' note '+(i+1));detail('Saved reference',n.reference);push(n.text);}
  else if(k==='markings')for(const m of entries){head(m.kind==='chapter'?(m.title||'Chapter marker'):'Highlight · '+m.color);detail('Saved anchor',m.quote);detail('Note',m.note);}
  else if(k==='draft')push(entries[0].text||'No saved draft text.');
  else if(k==='additions')for(const [i,a] of entries.entries()){head(a.title||'Added passage '+(i+1));detail('Saved anchor',a.anchor);push(a.text);}
 }
 return rows;
}
function cb47BinderWord(rows){
 return msDocx(rows.map(r=>{
  const size=Math.round((r.size||(r.heading?16:11.5))*2),section=r.heading&&r.size===21;
  const ppr='<w:pPr>'+(section?'<w:pStyle w:val="Heading1"/>':'')+(r.heading?'<w:keepNext/>':'')+(r.breakBefore?'<w:pageBreakBefore/>':'')+'<w:spacing w:after="'+(r.heading?100:140)+'"/></w:pPr>';
  const props='<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'+(r.heading?'<w:b/>':'')+'<w:color w:val="'+(r.ink||'#253348').slice(1).toUpperCase()+'"/><w:sz w:val="'+size+'"/></w:rPr>';
  const text=String(r.text).split(/([\n\t])/).map(t=>t==='\n'?'<w:br/>':t==='\t'?'<w:tab/>':'<w:t xml:space="preserve">'+safeXml(t)+'</w:t>').join('');
  return '<w:p>'+ppr+'<w:r>'+props+text+'</w:r></w:p>';
 }));
}
let cb47BinderOwner=null,cb47BinderBusy=false;
function cb47BinderCurrent(owner){return !!owner&&owner.root===state.root&&owner.writerDir===state.writerDir&&owner.dir===state.novelDir&&owner.novelId===state.novel?.id&&owner.writerId===state.writer?.id;}
function cb47OpenBinder(){
 if(!state.novel||!state.novelDir||!state.writerDir||cb47BinderBusy){toast('Open a novel before exporting its binder.',true);return false;}
 cb47BinderOwner={root:state.root,writerDir:state.writerDir,dir:state.novelDir,writerId:state.writer.id,novelId:state.novel.id};
 $('cb47BinderNovel').textContent=state.novel.name;
 $('cb47BinderStatus').textContent='';
 const dlg=$('cb47BinderDialog');if(!dlg.open){for(const i of $('cb47BinderForm').querySelectorAll('input[name="binderPart"]'))i.checked=['characters','timeline','notes','annotations'].includes(i.value);$('cb471Cover').checked=false;$('cb471Portraits').checked=false;dlg.showModal();}return true;
}
function cb47BinderGuard(owner){if(!cb47BinderCurrent(owner))throw Error('The selected writer or novel changed. Reopen Binder Export.');}
async function cb47BinderRead(owner,selected){
 cb47BinderGuard(owner);
 const keys=cb47BinderSelection(selected),snapshot={title:state.novel.name,writer:state.writer.name};
 const chars=[...state.characters],charNames=new Map(chars.map(c=>[c.id,c.name]));
 if(keys.includes('characters'))snapshot.characters=chars.sort((a,b)=>a.name.localeCompare(b.name)).map(c=>({id:c.id,name:c.name,sections:exportSections(c)}));
 if(keys.includes('timeline')){
  const events=await loadTimelineEvents(owner.dir);cb47BinderGuard(owner);
  snapshot.timeline=sortedTimelineEvents(events).map(e=>({title:e.title,when:[tlEventLabel(e),e.year==null?'':String(e.year),e.dateText].filter((s,i,a)=>s&&a.indexOf(s)===i&&!(i===1&&a[0]?.startsWith(s+'-'))).join(' · '),characters:e.characterIds.map(id=>charNames.get(id)||'Unavailable character').join(', '),links:events.filter(link=>Array.isArray(e.linkedEventIds)&&e.linkedEventIds.includes(link.id)).map(link=>link.title).join('; '),notes:e.notes}));
 }
 if(keys.includes('notes')){const data=await readOptionalRecord(owner.dir,NOVEL_NOTES_FILE,'character-bookshelf-novel-notes');cb47BinderGuard(owner);snapshot.notes=[...data.notes].reverse().map(n=>{if(typeof n?.text!=='string')throw Error('A novel note is invalid. Refresh or repair before exporting.');return {title:n.subject||n.title,text:n.text};});}
 if(keys.includes('annotations')){const data=await readOptionalRecord(owner.dir,ANNOTATIONS_FILE,'character-bookshelf-annotations');cb47BinderGuard(owner);snapshot.annotations=data.notes.map(n=>{if(typeof n?.text!=='string')throw Error('A manuscript note is invalid. Refresh or repair before exporting.');const a=n.anchor||{};return {type:n.type,reference:a.selectedText||a.chapter||(a.page?'Page '+a.page:''),text:n.text};});}
 if(keys.includes('markings')||keys.includes('additions')){
  const data=await msRead(owner.dir,MS_MARKS);cb47BinderGuard(owner);
  if(keys.includes('markings'))snapshot.markings=(data?.items||[]).map(m=>({kind:m.kind,title:m.title,color:m.color,quote:m.kind==='highlight'?m.anchor.paragraphText.slice(m.anchor.start,m.anchor.end):m.anchor.paragraphText,note:m.note}));
  if(keys.includes('additions'))snapshot.additions=(data?.additions||[]).map(a=>({title:a.title,text:a.text,anchor:a.anchor?.paragraphText||''}));
 }
 if(keys.includes('draft')){const d=await msRead(owner.dir,MS_DRAFT);cb47BinderGuard(owner);snapshot.draft=d?[{text:d.text}]:[];}
 return snapshot;
}
async function cb47ExportBinder(){
 if(cb47BinderBusy)return;
 const owner=cb47BinderOwner,form=$('cb47BinderForm'),dialog=$('cb47BinderDialog');
 const selected=cb47BinderSelection([...form.querySelectorAll('input[name="binderPart"]:checked')].map(i=>i.value)),format=$('cb47BinderFormat').value,breaks=$('cb47BinderBreaks').checked,print=CB471Binder.options({paper:$('cb471Paper').value,gutter:Number($('cb471Gutter').value),duplex:$('cb471Duplex').value,ink:$('cb471Ink').value,dividers:breaks,cover:$('cb471Cover').checked,portraits:$('cb471Portraits').checked});
 const msg=$('cb47BinderStatus');if(!selected.length){msg.textContent='Select at least one section.';return;}
 if(!['pdf','docx'].includes(format))return;
 cb47BinderBusy=true;const controls=[...form.querySelectorAll('button,input,select')];controls.forEach(c=>c.disabled=true);msg.textContent='Saving pending changes and reading the selected sections…';
 try{
  cb47BinderGuard(owner);
  if(noteUI.busy||noteUI.annotationBusy||timelineWriteBusy)throw Error('Wait for current saves to finish, then try again.');
  if(!(await flush()))throw Error('Save or recover pending changes before exporting.');
  cb47BinderGuard(owner);
  const snapshot=await cb47BinderRead(owner,selected),rows=cb47BinderRows(snapshot,selected,breaks);
  msg.textContent='Preparing reference document…';
  if(format==='pdf'&&rows.reduce((n,r)=>n+r.text.length,0)>CB47_BINDER_PDF_LIMIT)throw Error('This PDF would exceed the 300,000 character limit. Select fewer sections or export Word.');
  const artwork=await cb471BinderArtwork(owner,snapshot,print);cb47BinderGuard(owner);
  const blob=format==='pdf'?await CBPDF.binderPdf(snapshot,rows,print,artwork):CB471Binder.word(snapshot,rows,print,artwork);
  cb47BinderGuard(owner);
  downloadBlob(blob,folderSafe(snapshot.title)+' - Binder.'+format);dialog.close();toast('Binder exported. Original files are unchanged.');
 }catch(e){msg.textContent='Export not prepared: '+e.message;toast(msg.textContent,true);}
 finally{controls.forEach(c=>c.disabled=false);cb47BinderBusy=false;}
}
document.addEventListener('DOMContentLoaded',ms47Install);
