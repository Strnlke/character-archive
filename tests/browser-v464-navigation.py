"""Browser acceptance: real release HTML/CSS/scripts and disposable fake writer storage.
Run with CHROMIUM_PATH pointing at a working Chromium / Chrome executable."""
import os, pathlib, threading, functools, http.server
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
  page.wait_for_selector('.qaPinShortcut')
  check('single manage control and no redundant global pins on bookshelf',page.locator('#qaManage').count()==1 and page.locator('#qaPinsBtn').is_hidden() and page.locator('.qaPinShortcut').count()==3)
  first=page.locator('.qaPinShortcut').first;last=page.locator('.qaPinShortcut').last;first.drag_to(last,target_position={'x':last.bounding_box()['width']-3,'y':12})
  page.wait_for_function("qaPins().at(-1).action==='timeline'")
  check('drag changes underlying order',page.evaluate("qaPins().map(p=>p.action||p.type)")==['desk','character','timeline'])
  page.evaluate("async()=>{await qaRefreshPrefs({landing:'timeline'});await qaSetNovelNav('beta',{override:'tree'})}")
  page.locator('.bookCover').filter(has_text='Beta').click();page.wait_for_function("pageType()==='tree'")
  check('per-novel default opens tree',page.locator('#treeView').is_visible())
  check('original heading action hidden, toolbar proxy visible',page.locator('#exportTreePngBtn').is_hidden() and page.locator('[data-qa-action=exportTreePngBtn]').first.is_visible())
  page.click('#qaPinsBtn');page.wait_for_function("document.querySelector('#qaGlobalMenu').textContent.includes('Alpha · Timeline')")
  labels=page.locator('#qaGlobalMenu .qaToolbarMenuItem').all_text_contents()
  check('dropdown follows drag order',labels[0].find('Beta')>=0 and labels[1].find('Alpha author')>=0 and labels[2].find('Alpha · Timeline')>=0)
  page.locator('#qaGlobalMenu .qaToolbarMenuItem').filter(has_text='Alpha · Timeline').click();page.wait_for_function("pageType()==='timeline' && state.novel.id==='alpha'")
  check('cross-novel pin opens explicit timeline',page.locator('#timelineView').is_visible())
  page.set_viewport_size({'width':800,'height':1000})
  page.wait_for_timeout(300)
  check('primary action retained on narrow screens',page.locator('[data-qa-action=addTimelineEventBtn]').is_visible())
  page.locator('[data-qa-action=addTimelineEventBtn]').click();page.wait_for_selector('#timelineEventDialog[open]');page.click('#cancelEventBtn')
  check('toolbar action opens existing modal',page.locator('#timelineEventDialog').is_hidden())
  page.click('#qaWorkspaceBtn');page.locator('#qaGlobalMenu .qaToolbarMenuItem').filter(has_text='Writing Desk').click();page.wait_for_function("pageType()==='manuscript' && msUI.mode==='desk'")
  check('workspace switch opens writing desk',page.locator('#msDesk').is_visible())
  page.evaluate("async()=>await qaRefreshPrefs({toolbarPins:false})")
  check('optional global pins visibility',page.locator('#qaPinsBtn').is_hidden())
  check('no page JS errors',not errors)
  b.close()
finally:
 server.shutdown()
 print(f'Browser checks completed: {len(passed)}')
