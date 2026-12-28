"""v4.7.6 browser acceptance: gallery and manuscript Find in production HTML with disposable fake writer storage.
Run with CHROMIUM_PATH pointing at a working Chromium / Chrome executable."""
import os, pathlib, threading, functools, http.server, zipfile, xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
passed=[]
def check(label,ok):
 assert ok,label
 passed.append(label);print('PASS',label,flush=True)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':1920,'height':1080});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:'+str(server.server_port)+'/index.html');page.wait_for_function('typeof qaNavReady!=="undefined" && qaNavReady')
  page.evaluate("""async()=>{const nf=()=>new DOMException('Not found','NotFoundError');class F{constructor(name){this.name=name;this.kind='file';this.data=new Blob([])}async getFile(){return new File([this.data],this.name)}async createWritable(){let v;return {write:async x=>{v=x},close:async()=>{this.data=new Blob([v])},abort:async()=>{}}}}class D{constructor(name){this.name=name;this.kind='directory';this.files=new Map()}async getDirectoryHandle(n,o={}){if(!this.files.has(n)){if(!o.create)throw nf();this.files.set(n,new D(n))}return this.files.get(n)}async getFileHandle(n,o={}){if(!this.files.has(n)){if(!o.create)throw nf();this.files.set(n,new F(n))}return this.files.get(n)}async *entries(){yield* this.files.entries()}async resolve(h){if(h===this)return [];for(const [name,v] of this.files){if(v===h)return [name];if(v.kind==='directory'){const x=await v.resolve(h);if(x)return [name,...x]}}return null}async queryPermission(){return 'granted'}}const root=new D('QA library'),writerDir=await root.getDirectoryHandle('Writer',{create:true});state.root=root;state.writerDir=writerDir;state.writer={id:'qa-writer',name:'QA writer',folder:'Writer'};state.manifest={createdAt:'2026-12-19T12:00:00Z',writers:[state.writer]};state.novels=[{id:'alpha',name:'Alpha',folder:'Alpha'},{id:'beta',name:'Beta',folder:'Beta'}];state.series=[];for(const n of state.novels){const dir=await writerDir.getDirectoryHandle(n.folder,{create:true});const chars=await dir.getDirectoryHandle('characters',{create:true});await dir.getDirectoryHandle('portraits',{create:true});const c=blankCharacter(n.name+' author');c.id=n.id+'-c';await putJSON(chars,'character.json',c);}await qaDiskLoadWriter();await qaSetPins([{type:'workspace',novelId:'alpha',action:'timeline'},{type:'workspace',novelId:'beta',action:'desk'},{type:'character',novelId:'alpha',itemId:'alpha-c'}]);setStage('workspace');await showBookshelf()}""")
  # Check the actual overlay geometry on covers, spines and character cards.
  def icon_centered(selector):
   return page.locator(selector).first.evaluate("""b=>{const r=b.getBoundingClientRect(),icon=b.querySelector('.cardDeleteIcon');if(!icon)return false;const i=icon.getBoundingClientRect(),s=getComputedStyle(icon),a=getComputedStyle(b,'::before'),z=getComputedStyle(b,'::after');return b.getAttribute('aria-label').startsWith('Delete')&&b.querySelectorAll('svg').length===1&&s.width==='14px'&&s.height==='14px'&&Math.abs((i.left+i.right-r.left-r.right)/2)<.5&&Math.abs((i.top+i.bottom-r.top-r.bottom)/2)<.5&&a.content==='none'&&z.content==='none'&&icon.getAttribute('aria-hidden')==='true'}""")
  check('centered cover delete glyph with accessible label',icon_centered('.bookDeleteBtn'))
  page.evaluate("renderBookshelfCards('spines')")
  page.locator('.bookTile').first.hover()
  check('centered spine delete glyph with accessible label',icon_centered('.bookDeleteBtn'))
  page.evaluate("renderBookshelfCards('covers')")
  page.evaluate("state.novels.find(n=>n.id==='alpha').name='Stern Lake'")
  page.evaluate("async()=>{await chooseNovel('alpha');await showCharacters()}")
  page.wait_for_selector('.characterDeleteBtn',state='visible')
  check('gallery title is Stern Lake',page.locator('#novelViewTitle').inner_text()=='Stern Lake')
  for width in [1920,1172,850,390]:
   page.set_viewport_size({'width':width,'height':900})
   page.wait_for_timeout(100)
   geo=page.evaluate("""()=>{const box=id=>document.getElementById(id).getBoundingClientRect(),t=$('novelViewTitle'),r=document.createRange();r.selectNodeContents(t);const sort=box('gallerySort'),filter=box('galleryTagFilter'),cards=box('characterGallery'),row=document.querySelector('#novelView .collectionHeading').getBoundingClientRect(),back=box('novelBackToShelfBtn');return {lines:r.getClientRects().length,delta:Math.abs((sort.top+sort.bottom)/2-(filter.top+filter.bottom)/2),gap:cards.top-row.bottom,heading:cards.top-back.top,overflow:document.documentElement.scrollWidth>innerWidth+1}}""")
   check(f'{width}px title fits on one line',geo['lines']==1)
   check(f'{width}px card grid follows controls closely',0<=geo['gap']<=14)
   if width>750:check(f'{width}px desktop controls share a row',geo['delta']<3)
   check(f'{width}px character delete glyph centered',icon_centered('.characterDeleteBtn'))
   check(f'{width}px no horizontal page overflow',not geo['overflow'])
  page.set_viewport_size({'width':1172,'height':900})
  # Real reader DOM, with the same visible phrase under varied whitespace.
  sample='Before. MOM! I found the\u00a0flower! After.\nMOM! I found the\tflower!\nMOM! I found the \ufb02ower!'
  page.evaluate("""async text=>{const handle=await state.novelDir.getFileHandle('qa-find.txt',{create:true});const w=await handle.createWritable();await w.write(new Blob([text],{type:'text/plain'}));await w.close();state.novel.manuscriptFile='qa-find.txt';state.novel.manuscriptOriginalName='qa-find.txt';await showManuscript()}""",sample)
  page.wait_for_selector('#manuscriptSearchInput',state='visible')
  page.fill('#manuscriptSearchInput','Mom! I found the flower')
  page.wait_for_function("msFind.matches.length===3")
  check('full phrase finds all formatting and ligature variants',page.evaluate("msFind.matches.map(r=>r.toString()).join('|')==='MOM! I found the\u00a0flower|MOM! I found the\tflower|MOM! I found the \ufb02ower'"))
  page.click('#manuscriptSearchNext');check('next match navigates',page.evaluate('msFind.index===1'))
  page.click('#manuscriptSearchPrevious');check('previous match navigates',page.evaluate('msFind.index===0'))
  check('search does not change source paragraphs',page.evaluate("document.querySelector('#manuscriptText [data-paragraph-index]').textContent==='Before. MOM! I found the\u00a0flower! After.'"))
  check('no JavaScript page errors',not errors)
  b.close()
finally:
 server.shutdown()
 print(f'Browser checks completed: {len(passed)}')
