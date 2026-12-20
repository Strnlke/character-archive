/* Print-first binder: pure pagination shared by the PDF renderer and tests.
   Story files are read by the existing owner-guarded snapshot; no writes here. */
(function(root){
'use strict';
const PAPER={letter:[612,792],a4:[595.28,841.89]};
function options(raw={}){
 return {paper:Object.hasOwn(PAPER,raw.paper)?raw.paper:'letter',gutter:[0,.75,1,1.25].includes(raw.gutter)?raw.gutter:1,duplex:raw.duplex==='double'?'double':'single',ink:raw.ink==='mono'?'mono':'color',dividers:raw.dividers!==false,cover:raw.cover===true,portraits:raw.portraits===true};
}
function geometry(raw,number=1){
 const p=options(raw),[w,h]=PAPER[p.paper],g=p.gutter?Math.max(44,72*p.gutter):44,outer=44,even=p.duplex==='double'&&number%2===0;
 return {w,h,left:even?outer:g,right:even?g:outer,width:w-g-outer,top:68,bottom:h-56};
}
const palette=p=>p.ink==='mono'?{main:'#212121',accent:'#303030',muted:'#4b4b4b',rule:'#989898'}:{main:'#24354a',accent:'#315d83',muted:'#53677f',rule:'#9aafc4'};
function groups(rows){
 const result=[];let s=null,person=null;
 for(const r of rows){
  if(r.binderRole==='section'){s={title:r.text,key:r.binderKey,parts:[],rows:[]};result.push(s);person=null;}
  else if(s&&r.binderRole==='character'){person={title:r.text,id:r.binderId,rows:[]};s.parts.push(person);}
  else if(s)(person?.rows||s.rows).push(r);
 }
 return result;
}
function wrap(text,max,size,bold,measure){
 const out=[];const width=t=>measure(t,size,bold);let current='';
 const emit=()=>{out.push(current.trimEnd());current='';};
 for(const raw of String(text??'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ').split(/(\n|[^\S\n]+|[^\s]+)/u).filter(Boolean)){
  if(raw==='\n'){emit();continue;}
  if(width(current+raw)<=max){current+=raw;continue;}
  if(current.trim()){emit();if(/^\s+$/u.test(raw))continue;}
  if(width(raw)<=max){current=raw;continue;}
  // Split unbroken strings without cutting UTF-16 surrogate pairs.
  for(const c of raw){if(current&&width(current+c)>max)emit();current+=c;}
 }
 emit();return out;
}
function short(text,width,size,bold,measure){let a=Array.from(String(text??''));if(measure(a.join(''),size,bold)<=width)return a.join('');while(a.length&&measure(a.join('')+'…',size,bold)>width)a.pop();return a.join('')+'…';}
function imageFit(asset,maxW,maxH){if(!asset||!asset.width||!asset.height)return null;const scale=Math.min(maxW/asset.width,maxH/asset.height,1);return {w:asset.width*scale,h:asset.height*scale};}
function plan(snapshot,rows,raw,measure,art={}){
 const opts=options(raw),g=geometry(opts),colors=palette(opts),body=groups(rows);if(!body.length)throw Error('Select at least one binder section.');
 const pages=[],index=[];let page=null,y=0,section='',person='';
 const pushPage=(kind,context='')=>{if(pages.length>=2000)throw Error('Binder exceeds 2,000 pages. Choose fewer sections.');page={kind,context,items:[]};pages.push(page);y=g.top;return page;};
 const text=(v,x,baseline,size=11,bold=false,ink=colors.main)=>page.items.push({kind:'text',text:String(v),x,y:baseline,size,bold,ink});
 const rule=(y,x=0,w=g.width)=>page.items.push({kind:'line',x,y,w,ink:colors.rule});
 const image=(asset,x,y,w,h)=>page.items.push({kind:'image',asset,x,y,w,h});
 const newBody=()=>pushPage('body',person?section+' / '+person:section);
 const ensure=h=>{if(y+h>g.bottom&&y>g.top)newBody();};
 function paragraph(value,{size=11.2,bold=false,ink=colors.main,gap=7,keep=0}={}){
  const lines=wrap(value,g.width-6,size,bold,measure),lead=size*1.43;
  ensure(Math.min(g.bottom-g.top,(bold?lines.length:Math.min(2,lines.length))*lead+gap+keep));
  for(const line of lines){ensure(lead);text(line,0,y+size,size,bold,ink);y+=lead;}
  y+=gap;
 }
 function runRows(rs){
  for(let i=0;i<rs.length;i++){
   const r=rs[i],heading=!!r.heading,small=heading&&r.size===11;
   paragraph(r.text,{size:heading?(small?10:14):11.2,bold:heading,ink:heading?colors.accent:colors.main,gap:heading?(small?3:5):8,keep:heading&&i<rs.length-1?32:0});
  }
 }
 function heading(v){paragraph(v,{size:23,bold:true,ink:colors.main,gap:8,keep:36});rule(y);y+=15;}
 function addEntry(name,depth,localPage=pages.length){index.push({name,depth,localPage});}
 function titleCard(label){
  pushPage('divider',label);
  y=Math.round(g.h*.31);rule(y,0,Math.min(110,g.width));y+=27;
  paragraphOnCard(label,28,true,colors.main);
 }
 function paragraphOnCard(value,size,bold,ink){
  const ls=wrap(value,g.width-8,size,bold,measure);if(y+ls.length*size*1.35>g.bottom)throw Error('A title is too long for this page size. Choose a larger page or shorten the title.');
  for(const l of ls){text(l,0,y+size,size,bold,ink);y+=size*1.35;}y+=12;
 }
 for(const s of body){
  section=s.title;person='';
  if(opts.dividers){titleCard(section);addEntry(section,0);}
  newBody();if(!opts.dividers)addEntry(section,0);
  if(!s.parts.length||s.rows.length){heading(section);runRows(s.rows);}
  // If characters have no preamble, reuse the just-opened first page.
  for(const [i,c] of s.parts.entries()){
   person=c.title;if(i>0||s.rows.length)newBody();else page.context=section+' / '+person;
   addEntry(c.title,1);if(!opts.dividers&&i===0&&!s.rows.length){paragraph(section,{size:11,bold:true,ink:colors.accent,gap:5});}
   heading(c.title);
   const portrait=opts.portraits&&art.portraits?.[c.id],fit=imageFit(portrait,110,122);
   if(fit){ensure(fit.h+20);image(portrait,0,y,fit.w,fit.h);y+=fit.h+12;}
   runRows(c.rows);
  }
 }
 // Lay out contents using exactly the same text metrics and printable width;
 // the number column is reserved before wrapping, independent of page digits.
 const contentPages=pages.slice();pages.length=0;
 pushPage('cover');y=opts.cover&&art.cover?86:Math.round(g.h*.29);rule(y,0,Math.min(125,g.width));y+=26;
 paragraphOnCard('Novel Binder',14,true,colors.accent);
 paragraphOnCard(snapshot.title||'Untitled novel',36,true,colors.main);
 if(snapshot.writer)paragraphOnCard(snapshot.writer,15,false,colors.muted);
 const cover=opts.cover&&art.cover,coverSize=imageFit(cover,Math.min(330,g.width),Math.min(390,g.bottom-y-20));
 if(coverSize&&coverSize.h>15){image(cover,(g.width-coverSize.w)/2,y,coverSize.w,coverSize.h);}
 function contentsPage(){pushPage('contents','Contents');y=g.top;heading(pages.length===2?'Contents':'Contents (continued)');}
 contentsPage();const references=[];
 for(const entry of index){
  const size=entry.depth?11.2:13,step=size*1.42,indent=entry.depth?20:0;
  const ls=wrap(entry.name,g.width-indent-65,size,!entry.depth,measure);
  if(y+ls.length*step+8>g.bottom&&y>g.top+70)contentsPage();
  for(let i=0;i<ls.length;i++){
   if(y+step+8>g.bottom)contentsPage();
   text(ls[i],indent,y+size,size,!entry.depth,entry.depth?colors.main:colors.accent);
   if(i===ls.length-1)references.push({page,entry,y:y+size,size});
   y+=step;
  }
  y+=entry.depth?5:10;
 }
 const front=pages.length;
 for(const ref of references){const num=String(ref.entry.localPage+front),size=ref.size;ref.page.items.push({kind:'text',text:num,x:g.width-measure(num,size,true)-2,y:ref.y,size,bold:true,ink:colors.main});}
 pages.push(...contentPages);
 for(const [i,p] of pages.entries()){
  p.number=i+1;p.geometry=geometry(opts,p.number);
  if(p.kind==='cover')continue;
  if(p.kind==='body'||p.kind==='contents'){
   const header=short(p.kind==='contents'?(snapshot.title||'Novel Binder'):p.context,g.width-4,9,false,measure);
   p.items.push({kind:'text',text:header,x:0,y:33,size:9,bold:false,ink:colors.muted},{kind:'line',x:0,y:42,w:g.width,ink:colors.rule});
  }
  const number=String(p.number),footer=short(snapshot.title||'Novel Binder',g.width-70,9,false,measure);
  p.items.push({kind:'line',x:0,y:g.h-42,w:g.width,ink:colors.rule},{kind:'text',text:footer,x:0,y:g.h-27,size:9,bold:false,ink:colors.muted},{kind:'text',text:number,x:g.width-measure(number,10,true)-2,y:g.h-27,size:10,bold:true,ink:colors.main});
 }
 return {pages,index:index.map(e=>({...e,page:e.localPage+front})),options:opts};
}
const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main',rels='http://schemas.openxmlformats.org/package/2006/relationships',office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function word(snapshot,rows,raw,art={}){
 const p=options(raw),g=geometry(p),c=palette(p),body=groups(rows);if(!body.length)throw Error('Select at least one section.');
 const prefix='<w:document xmlns:w="'+ns+'" xmlns:r="'+office+'" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">';
 const media=[],relationship=[],content=[],index=[];let id=0;
 const rel=(name,type,target)=>'<Relationship Id="'+name+'" Type="'+office+'/'+type+'" Target="'+target+'"/>';
 function run(v,sz=22,b=false,color=c.main){return '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/>'+(b?'<w:b/>':'')+'<w:color w:val="'+color.slice(1)+'"/><w:sz w:val="'+sz+'"/></w:rPr>'+String(v??'').split(/(\n|\t)/).map(s=>s==='\n'?'<w:br/>':s==='\t'?'<w:tab/>':'<w:t xml:space="preserve">'+esc(s)+'</w:t>').join('')+'</w:r>'}
 const field=(cmd,cache)=>'<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> '+esc(cmd)+' </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>'+run(cache,20,false,c.muted)+'<w:r><w:fldChar w:fldCharType="end"/></w:r>';
 function para(r,{style='',breakBefore=false,keep=false,space=140,before=0,center=false,tabs='',bookmark=null,indent=0}={}){
  let props=(style?'<w:pStyle w:val="'+style+'"/>':'')+(keep?'<w:keepNext/><w:keepLines/>':'')+(breakBefore?'<w:pageBreakBefore/>':'')+tabs+'<w:spacing w:before="'+before+'" w:after="'+space+'"/>'+(indent?'<w:ind w:left="'+indent+'"/>':'')+(center?'<w:jc w:val="center"/>':'');
  return '<w:p><w:pPr>'+props+'</w:pPr>'+(bookmark?'<w:bookmarkStart w:id="'+bookmark.id+'" w:name="'+bookmark.name+'"/>':'')+r+(bookmark?'<w:bookmarkEnd w:id="'+bookmark.id+'"/>':'')+'</w:p>';
 }
 const bookmark=(name,depth)=>{const b={id:++id,name:'CB471_'+id};index.push({title:name,depth,...b});return b;};
 function addImage(asset,maxW,maxH){const fit=imageFit(asset,maxW,maxH);if(!fit||!asset.png)return;const idx=media.length+1,rid='rImage'+idx,nm='image'+idx+'.png',cx=Math.round(fit.w*12700),cy=Math.round(fit.h*12700);media.push(['word/media/'+nm,asset.png]);relationship.push(rel(rid,'image','media/'+nm));content.push(para('<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+idx+'" name="Binder artwork"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="'+nm+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>',{space:200}));}
 function emitRows(rs,firstBreak=false){
  if(!rs.length&&firstBreak)content.push(para(run('No saved entries.'),{breakBefore:true}));
  rs.forEach((r,i)=>content.push(para(run(r.text,r.heading?(r.size===11?20:28):22,!!r.heading,r.heading?c.accent:c.main),{keep:!!r.heading,space:r.heading?70:145,breakBefore:firstBreak&&i===0})));
 }
 content.push(para(run('Novel Binder',28,true,c.accent),{before:1000,space:340}),para(run(snapshot.title,68,true),{space:300}),para(run(snapshot.writer,30,false,c.muted),{space:280}));
 if(p.cover)addImage(art.cover,320,340);
 const coverEnd=content.length;
 for(const s of body){
  const b=bookmark(s.title,0);
  content.push(para(run(s.title,p.dividers?56:36,true,c.accent),{style:'Heading1',breakBefore:true,before:p.dividers?3000:0,space:250,keep:!p.dividers,bookmark:b}));
  if(s.rows.length||!s.parts.length)emitRows(s.rows,p.dividers);
  for(const [i,k] of s.parts.entries()){
   const b=bookmark(k.title,1);
   content.push(para(run(k.title,44,true),{style:'Heading2',breakBefore:p.dividers||i>0||s.rows.length>0,keep:true,space:200,bookmark:b}));
   if(p.portraits)addImage(art.portraits?.[k.id],110,120);
   emitRows(k.rows);
  }
 }
 const toc=[para(run('Contents',48,true,c.accent),{breakBefore:true,space:320})];
 for(const e of index){
  const tab='<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="'+Math.round(g.width*20-40)+'"/></w:tabs>';
  toc.push(para('<w:hyperlink w:anchor="'+e.name+'">'+run(e.title,e.depth?22:25,!e.depth,c.accent)+'</w:hyperlink><w:r><w:tab/></w:r>'+field('PAGEREF '+e.name+' \\h','—'),{tabs:tab,indent:e.depth?420:0,space:110}));
 }
 content.splice(coverEnd,0,...toc);
 const m=g.left*20,r=g.right*20,sect='<w:sectPr><w:headerReference w:type="default" r:id="rHeader"/><w:footerReference w:type="default" r:id="rFooter"/><w:pgSz w:w="'+Math.round(g.w*20)+'" w:h="'+Math.round(g.h*20)+'"/><w:pgMar w:top="1360" w:right="'+Math.round(r)+'" w:bottom="1120" w:left="'+Math.round(m)+'" w:header="420" w:footer="420" w:gutter="0"/><w:titlePg/></w:sectPr>';
 const wordXml='<?xml version="1.0" encoding="UTF-8"?>'+prefix+'<w:body>'+content.join('')+sect+'</w:body></w:document>';
 const styles='<?xml version="1.0"?><w:styles xmlns:w="'+ns+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:line="280" w:lineRule="auto"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr></w:style></w:styles>';
 const ct='<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'+[['document','document.main'],['styles','styles'],['settings','settings'],['header1','header'],['footer1','footer']].map(([f,t])=>'<Override PartName="/word/'+f+'.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.'+t+'+xml"/>').join('')+'</Types>';
 const header='<w:hdr xmlns:w="'+ns+'">'+para(run(snapshot.title+' · Novel Binder',18,false,c.muted),{space:0})+'</w:hdr>';
 const footer='<w:ftr xmlns:w="'+ns+'">'+para(run(snapshot.title,18,false,c.muted)+'<w:r><w:tab/></w:r>'+field('PAGE','1'),{tabs:'<w:tabs><w:tab w:val="right" w:pos="'+Math.round(g.width*20-20)+'"/></w:tabs>',space:0})+'</w:ftr>';
 const settings='<w:settings xmlns:w="'+ns+'">'+(p.duplex==='double'?'<w:mirrorMargins/>':'')+'<w:updateFields w:val="true"/></w:settings>';
 const relFile=x=>'<Relationships xmlns="'+rels+'">'+x+'</Relationships>';
 return zipBytes([['[Content_Types].xml',ct],['_rels/.rels',relFile(rel('rId1','officeDocument','word/document.xml'))],['word/document.xml',wordXml],['word/styles.xml',styles],['word/settings.xml',settings],['word/header1.xml',header],['word/footer1.xml',footer],['word/_rels/document.xml.rels',relFile(rel('rStyles','styles','styles.xml')+rel('rSettings','settings','settings.xml')+rel('rHeader','header','header1.xml')+rel('rFooter','footer','footer1.xml')+relationship.join(''))],...media]);
}
root.CB471Binder=Object.freeze({options,geometry,groups,wrap,plan,word});
})(globalThis);

// Read only artwork selected for this export. Never use a different writer or novel after an await.
async function cb471BinderArtwork(owner,snapshot,opts){
 const result={cover:null,portraits:Object.create(null)};let total=0,count=0;
 async function asset(dir,name,max){
  cb47BinderGuard(owner);const file=await (await dir.getFileHandle(name)).getFile();cb47BinderGuard(owner);
  if(file.size>30*1024*1024)throw Error('An artwork file exceeds 30 MiB. Export without artwork or use a smaller file.');
  const bitmap=await createImageBitmap(file);
  try{
   cb47BinderGuard(owner);const ratio=Math.min(1,max/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
   const g=canvas.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(bitmap,0,0,canvas.width,canvas.height);
   if(opts.ink==='mono'){const pix=g.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<pix.data.length;i+=4){const v=Math.round(.2126*pix.data[i]+.7152*pix.data[i+1]+.0722*pix.data[i+2]);pix.data[i]=pix.data[i+1]=pix.data[i+2]=v;}g.putImageData(pix,0,0);}
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Could not prepare binder artwork.');const png=new Uint8Array(await blob.arrayBuffer());cb47BinderGuard(owner);
   total+=png.length;if(++count>150||total>25*1024*1024)throw Error('Binder artwork exceeds the safe export limit. Select fewer sections or turn artwork off.');
   return {canvas,png,width:canvas.width,height:canvas.height};
  }finally{bitmap.close();}
 }
 if(opts.cover&&state.novel.coverFile)result.cover=await asset(owner.dir,state.novel.coverFile,720);
 if(opts.portraits&&snapshot.characters&&state.portraitsDir){const dir=state.portraitsDir;for(const c of snapshot.characters){cb47BinderGuard(owner);const source=state.characters.find(x=>x.id===c.id);if(source?.portraitFile)result.portraits[c.id]=await asset(dir,source.portraitFile,360);}}
 return result;
}
