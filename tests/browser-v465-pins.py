"""v4.6.5 browser acceptance: real quick-access UI with disposable fake writer storage.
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
  page.select_option('#qaBulkNovel','alpha');page.click('#qaBulkPinAll');page.wait_for_function('!qaDiskBusy()')
  check('bulk pin all adds 7 workspace shortcuts without duplicate legacy timeline',page.evaluate("qaPins().length")==9 and page.evaluate("qaGroups().length")==0)
  page.click('#qaBulkPinGroup');page.wait_for_function('!qaDiskBusy()')
  check('bulk group collects all workspaces, keeps unrelated pins',page.evaluate("qaGroups()[0].keys.length")==7 and page.evaluate("qaPins().length")==9)
  page.locator('.qaManagerGroupHeader button',has_text='Rename').click();page.locator('.qaGroupRename input').fill('Current novel');page.locator('.qaGroupRename button').click();page.wait_for_function('!qaDiskBusy()')
  check('group rename in manager',page.locator('.qaManagerGroupHeader').inner_text().find('Current novel')>=0)
  page.click('#qaPinClose');page.wait_for_selector('.qaGroupShortcut')
  check('bookshelf uses compact collapsed group',page.locator('.qaShelfGroup').count()==1 and page.locator('.qaGroupMembers').is_hidden())
  page.locator('.qaGroupShortcut').click()
  check('group expands to all seven direct pins',page.locator('.qaGroupMembers .qaPinShortcut').count()==7 and page.locator('.qaGroupMembers').is_visible())
  page.locator('.qaGroupMembers .qaShortcutOpen',has_text='Alpha · Timeline').click();page.wait_for_function("pageType()==='timeline' && state.novel.id==='alpha'")
  page.click('#qaPinsBtn');page.wait_for_selector('.qaMenuGroupToggle')
  page.locator('.qaMenuGroupToggle').click()
  check('matching toolbar group with seven direct member shortcuts',page.locator('.qaMenuGroupMembers .qaToolbarMenuItem').count()==7 and 'Current novel' in page.locator('.qaMenuGroupToggle').inner_text())
  page.locator('.qaMenuGroupMembers .qaToolbarMenuItem',has_text='Alpha · All Characters').click();page.wait_for_function("pageType()==='characters'")
  page.click('#qaPinsBtn');page.locator('#qaGlobalMenu button',has_text='Manage pins').click();page.wait_for_selector('.qaManagerGroupHeader')
  page.locator('.qaManagerGroupHeader button',has_text='Ungroup').click();page.wait_for_function('!qaDiskBusy()')
  check('ungroup preserves all nine references',page.evaluate("qaPins().length")==9 and page.evaluate("qaGroups().length")==0)
  page.locator('#qaGroupCreator summary').click();page.fill('#qaGroupName','Cross-novel work')
  page.locator('#qaGroupChoices input').first.check();page.locator('#qaGroupChoices input').nth(1).check();page.click('#qaCreateGroupBtn');page.wait_for_function('!qaDiskBusy()')
  check('custom group created from selected pins',page.evaluate("qaGroups()[0].keys.length")==2)
  page.evaluate("async()=>{await qaDiskFlush();await qaDiskLoadWriter()}")
  check('group data reload persists',page.evaluate("qaGroups()[0].name")=='Cross-novel work')
  page.click('#qaPinClose');page.evaluate("void showBookshelf()");page.wait_for_selector('.qaGroupShortcut')
  page.evaluate("""qaCards(document.getElementById('recentCharacters'),[qaItem({type:'character',novelId:'alpha',itemId:'alpha-c'},'First with an extremely long name','Alpha','2026-12-16T22:19:56Z'),qaItem({type:'character',novelId:'beta',itemId:'beta-c'},'Second','Beta','2026-12-16T14:54:22Z')]);""")
  cards=page.locator('#recentCharacters .recentCharacter')
  check('recent cards have matching heights',abs(cards.first.bounding_box()['height']-cards.last.bounding_box()['height'])<1)
  check('compact dates exclude seconds',all(':56' not in x and ':22' not in x for x in page.locator('.qaRecentDate').all_text_contents()))
  check('no page JS errors',not errors)
  b.close()
finally:
 server.shutdown()
 print(f'Browser checks completed: {len(passed)}')
