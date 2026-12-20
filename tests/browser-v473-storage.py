"""v4.7.3 acceptance: unplug while idle at the bookshelf, using disposable simulated handles."""
import pathlib,re,os,zipfile,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
passed=[]; errors=[]
def check(n,c):
 assert c,n
 passed.append(n);print('PASS',n,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1400,'height':1000},accept_downloads=True);page.set_default_timeout(8000);page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 html=(ROOT/'index.html').read_text();html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S);html=re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*">',lambda m:'<style>'+(ROOT/m[1]).read_text()+'</style>',html);page.set_content(html)
 page.evaluate("if(!crypto.randomUUID)Object.defineProperty(crypto,'randomUUID',{value:()=> 'qa-'+Math.random().toString(36).slice(2)})")
 for f in ['tree-v44.js','app.js','series-v41.js','manuscript-v41.js','features-v412.js','mobile-v413.js','ui-v414.js','manuscript-v453.js']:page.add_script_tag(content=(ROOT/f).read_text())
 page.evaluate('init()')
 page.evaluate('''async()=>{
 const nf=()=>new DOMException('Not found','NotFoundError');
 class F{constructor(n){this.name=n;this.kind='file';this.data=new Blob([])}async getFile(){return new File([this.data],this.name)}async createWritable(){let v;return {write:async x=>{if(window.qaFault==='write')throw Error('Disk full');v=x},close:async()=>{this.data=new Blob([window.qaFault==='corrupt'?'bad':v])},abort:async()=>{}}}}
 class D{constructor(n){this.name=n;this.kind='directory';this.files=new Map()}async getDirectoryHandle(n,o={}){if(this.dead)throw nf();if(!this.files.has(n)){if(!o.create)throw nf();this.files.set(n,new D(n))}let f=this.files.get(n);if(f.kind!=='directory')throw new DOMException('wrong kind','TypeMismatchError');return f}async getFileHandle(n,o={}){if(this.dead)throw nf();if(!this.files.has(n)){if(!o.create)throw nf();this.files.set(n,new F(n))}let f=this.files.get(n);if(f.kind!=='file')throw new DOMException('wrong kind','TypeMismatchError');return f}async *entries(){if(this.dead)throw nf();yield* this.files.entries()}async *values(){yield* this.files.values()}async isSameEntry(x){return x===this}async resolve(x){if(x===this)return [];for(const [k,v] of this.files){if(v===x)return [k];if(v.kind==='directory'){let a=await v.resolve(x);if(a!==null)return [k,...a]}}return null}async queryPermission(){return this.denied?'denied':'granted'}async requestPermission(){return this.denied?'denied':'granted'}}
 window.qaTarget=new D('Character Bookshelf Back-up');window.qaOriginal=new D('USB');window.qaFault='';window.qaMode='ok';
 window.showDirectoryPicker=async opts=>{window.qaPickerOptions=opts;if(qaMode==='cancel')throw new DOMException('Cancelled','AbortError');if(qaMode==='reject')throw new DOMException('Protected folder','NotAllowedError');if(qaMode==='same')return state.root;if(qaMode==='inside')return state.writerDir;return qaTarget};
 const manifest={type:'character-archive',schema:1,createdAt:'2026-12-06',writers:[{id:'w',name:'QA Writer',folder:'writer'}]};
 state.root=qaOriginal;state.manifest=manifest;state.selectedLocation=qaOriginal;
 const writer=await qaOriginal.getDirectoryHandle('writer',{create:true});const novelDir=await writer.getDirectoryHandle('book',{create:true});const chars=await novelDir.getDirectoryHandle('characters',{create:true});await novelDir.getDirectoryHandle('portraits',{create:true});
 await putJSON(qaOriginal,'character-archive-manifest.json',manifest);await putJSON(novelDir,'novel.json',{type:'character-archive-novel',id:'n',name:'QA Book',folder:'book'});
 const c=blankCharacter('Sample Character');c.basic.yearBorn='1954';c.background.history='Original text';await putJSON(chars,'sample.json',c);await putJSON(writer,'extra.json',{keep:true});
 beginVolatileRecovery();while(memoryRecovery.scanning)await new Promise(r=>setTimeout(r,5));await chooseWriter('w');await chooseNovel('n');await chooseCharacter(c.id);
 window.qaRead=async root=>JSON.parse(await (await (await (await (await root.getDirectoryHandle('writer')).getDirectoryHandle('book')).getDirectoryHandle('characters')).getFileHandle('sample.json')).getFile().then(f=>f.text()));
 await showBookshelf();qaOriginal.dead=true;
 }''')

 page.locator('#recoveryDialog').wait_for(state='visible',timeout=14000)
 check('idle disconnect automatically opens recovery',page.locator('#recoveryDialog').is_visible())
 check('persistent status warns that storage is unavailable','Storage unavailable' in page.locator('#saveStatus').inner_text())
 check('recovery asks for new location and original retry',page.locator('#saveRecoveryElsewhereBtn').is_visible() and page.locator('#retryRecoveryOriginalBtn').is_visible())
 page.locator('#closeRecoveryDialogBtn').click()
 page.evaluate("chooseNovel('n')")
 page.locator('#recoveryDialog').wait_for(state='visible')
 check('novel navigation reopens dismissed warning',page.locator('#recoveryDialog').is_visible())
 page.locator('#retryRecoveryOriginalBtn').click();page.wait_for_function('!recoveryBusy')
 check('failed reconnect keeps recovery open',page.locator('#recoveryDialog').is_visible())
 page.evaluate('qaOriginal.dead=false')
 page.locator('#retryRecoveryOriginalBtn').click();page.wait_for_function('!recoveryBusy')
 check('verified reconnect restores normal status',page.locator('#recoveryDialog').is_hidden() and page.evaluate('!storageWatchIncident()&&!memoryRecovery.disconnected'))
 check('no uncaught browser errors',not errors)
 b.close()
 print(f'{len(passed)} browser checks passed')
