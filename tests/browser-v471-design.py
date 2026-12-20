"""v4.7 browser acceptance: writing workspace in production HTML with disposable fake writer storage.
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
  page.evaluate("async()=>{await chooseNovel('alpha');await showManuscript()}")
  page.wait_for_function("msUI.dir&& !msUI.loading")
  check('reader is default',page.locator('#msReaderPanel').is_visible() and page.locator('#msDesk').is_hidden())
  page.select_option('#ms47LayoutSelect','combined')
  page.wait_for_function("msUI.mode==='combined'")
  check('one actual reader and one actual draft editor',page.locator('#msReaderPanel').is_visible() and page.locator('#msDraftText').is_visible() and page.locator('#msDraftText').count()==1)
  page.fill('#msDraftText','An original draft for QA.')
  page.locator('#ms47Divider').focus();page.keyboard.press('ArrowRight')
  check('keyboard divider changes ratio',page.locator('#ms47Divider').get_attribute('aria-valuenow')=='55')
  page.set_viewport_size({'width':1000,'height':800})
  check('narrow combined mode stacks',page.locator('#ms47Divider').is_hidden() and page.locator('#msDraftText').is_visible())
  page.select_option('#ms47LayoutSelect','reader');page.wait_for_function("msUI.mode==='reader'")
  check('draft saved to original desk file',page.evaluate("async()=> (await msRead(state.novelDir,MS_DRAFT)).text")=='An original draft for QA.')
  page.evaluate("cb47SaveDevice({theme:'light'})")
  check('light theme applied',page.locator('html').get_attribute('data-cb-theme')=='light')
  page.evaluate("cb47OpenBinder()")
  check('draft unchecked by default',not page.locator('input[name=binderPart][value=draft]').is_checked())
  for selector in page.locator('input[name=binderPart]:checked').all(): selector.uncheck()
  page.check('input[name=binderPart][value=draft]')
  with page.expect_download() as dl: page.click('#cb47BinderGo')
  with zipfile.ZipFile(dl.value.path()) as z:
   xml=z.read('word/document.xml');ET.fromstring(xml);check('valid Word binder contains selected draft',b'An original draft for QA.' in xml)
  page.set_viewport_size({'width':1920,'height':1080})
  page.evaluate("async()=>{cbPrefs.layout='auto';cbApplyLayout();await showTree()}")
  page.wait_for_function("tree44Scene && document.querySelector('#treeNodes .treeNode')")
  page.wait_for_timeout(250)
  check('tree opens with every visible card inside viewport',page.evaluate("""()=>{const v=$('treeViewport').getBoundingClientRect();return [...$('treeNodes').querySelectorAll('.treeNode')].every(n=>{const r=n.getBoundingClientRect();return r.left>=v.left-1&&r.top>=v.top-1&&r.right<=v.right+1&&r.bottom<=v.bottom+1})}"""))
  check('tree opens connections at side in adaptive mode',page.locator('#treeAdaptiveArea').evaluate("e=>getComputedStyle(e).display")=='grid')
  page.evaluate("cbPrefs.layout='standard';cbApplyLayout()")
  check('standard tree retains stacked layout',page.locator('#treeAdaptiveArea').evaluate("e=>getComputedStyle(e).display")!='grid')
  check('Settings stays inside viewport',page.locator('#settingsBtn').evaluate("e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth&&r.left>=0}"))
  check('updated tutorial uses current version',page.request.get('http://127.0.0.1:'+str(server.server_port)+'/tutorial.html').text().find('Getting Started · v4.7.1')>=0)
  check('no JavaScript page errors',not errors)
  b.close()
finally:
 server.shutdown()
 print(f'Browser checks completed: {len(passed)}')
