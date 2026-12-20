"""v4.6.6 browser acceptance: portable writer setup in production HTML with disposable fake writer storage.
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
  page.click('#qaManage');page.wait_for_selector('#qaPinCatalog .qaCatalogRow')
  page.select_option('#qaBulkNovel','alpha');page.click('#qaBulkPinGroup');page.wait_for_function('!qaDiskBusy()')
  check('writer folder saved grouped setup',page.evaluate("qaDiskData().groups[0].keys.length")==7 and page.evaluate("!!qaDiskContext.raw"))
  page.click('#qaPinClose');page.wait_for_selector('.qaGroupShortcut')
  page.evaluate("""async()=>{await qaDiskSavePrefs({landing:'timeline',pinLimit:24});await qaSetNovelNav('beta',{override:'tree'});await qaDiskFlush();globalThis.savedSetup=await (await (await state.writerDir.getFileHandle(QA_SETUP_FILE)).getFile()).text();localStorage.clear();qaDiskDeviceSession=null;qaDiskContext=null;cbPrefs=cbReadPrefs();await qaDiskLoadWriter();await qaRenderHome()}""")
  check('fresh browser state reloads writer pins and group from folder',page.evaluate("qaPins().length")==9 and page.locator('.qaGroupShortcut').is_visible())
  check('writer workspace preference reloads',page.evaluate("qaPrefs.pinLimit")==24 and page.evaluate("qaResolveLanding('beta')")=='tree')
  check('readback exact original file, no implicit write on new browser',page.evaluate("""async()=>savedSetup===await (await (await state.writerDir.getFileHandle(QA_SETUP_FILE)).getFile()).text()"""))
  page.locator('.qaGroupShortcut').click();page.locator('.qaGroupMembers .qaShortcutOpen',has_text='Alpha · Timeline').click()
  page.wait_for_function("pageType()==='timeline' && state.novel.id==='alpha'")
  check('portable group member routes directly',page.locator('#timelineView').is_visible())
  page.click('#qaPinsBtn');page.wait_for_selector('.qaMenuGroupToggle');page.locator('.qaMenuGroupToggle').click()
  check('toolbar reloads same group',page.locator('.qaMenuGroupMembers .qaToolbarMenuItem').count()==7)
  check('no page JS errors',not errors)
  b.close()
finally:
 server.shutdown()
 print(f'Browser checks completed: {len(passed)}')
