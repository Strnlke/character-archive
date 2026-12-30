"""Desktop acceptance fixture. Simulated storage only; does not touch writer data."""
import os,pathlib,threading,functools,http.server,re,math
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
init=re.search(r"init='''(.*?)'''",(ROOT/'tests/browser-v472-map-menus.py').read_text(),re.S).group(1)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
  context=browser.new_context(viewport={'width':1366,'height':600},accept_downloads=True)
  context.add_init_script(init)
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/world-maps.html')
  page.wait_for_function('!!window.CBWorldMapsSession')
  page.click('#choose-folder');page.click('#new-map');page.fill('#new-title','QA asset tools');page.fill('#new-owner','QA novel');page.click('#create-submit')
  page.wait_for_selector('#stage:not(.hidden)')
  def save():page.wait_for_function("document.querySelector('#save-status').textContent.startsWith('Saved')",timeout=12000)
  def world(x,y):return page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#stage").getScreenCTM());return [p.x,p.y]}',[x,y])
  def click(x,y):page.mouse.click(*world(x,y))
  def record():return next(m for m in page.evaluate('qaMaps()') if m['title']=='QA asset tools')
  def near(a,b):assert math.isclose(a,b,rel_tol=.015,abs_tol=.015),(a,b)
  save()
  assert page.locator('.wm-rail').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
  assert page.locator('.wm-rail').evaluate('(e)=>getComputedStyle(e).scrollbarWidth')=='thin'
  page.keyboard.press('q');click(400,400);save()
  page.keyboard.press('f');page.click('[data-asset-tab="buildings"]');page.click('[data-asset-choice="parking-space"]')
  near(float(page.input_value('#wm-parking-width')),9);near(float(page.input_value('#wm-parking-height')),18)
  page.fill('#wm-parking-scale','50');page.locator('#wm-parking-scale').press('Tab')
  near(float(page.input_value('#wm-parking-width')),4.5);near(float(page.input_value('#wm-parking-height')),9)
  click(900,300);save()
  obj=record()['objects'][-1];oid=obj['id'];near(obj['w'],4.5);near(obj['h'],9)
  page.keyboard.press('b');page.click('#wm-lock-summary');page.click('#wm-lock-all');save()
  page.click('#wm-lock-summary');page.fill('#wm-locked-search','parking');page.select_option('#wm-locked-kind','building')
  assert page.locator('[data-locate-locked]').count()==1
  page.locator('[data-locate-locked]').click()
  assert page.locator('[data-locked-highlight]').count()==1
  assert next(o for o in record()['objects'] if o['id']==oid)['locked']
  page.click('#wm-lock-summary');page.locator('[data-unlock-locked]').click();save()
  assert not next(o for o in record()['objects'] if o['id']==oid)['locked']
  scale=page.locator('#wm-properties-fields input[name="sizeScale"]')
  scale.fill('25');scale.press('Tab');save()
  obj=next(o for o in record()['objects'] if o['id']==oid);near(obj['w'],2.25);near(obj['h'],4.5)
  page.click('#wm-reset-space');save()
  obj=next(o for o in record()['objects'] if o['id']==oid);near(obj['w'],9);near(obj['h'],18)
  page.keyboard.press('Control+z');save()
  obj=next(o for o in record()['objects'] if o['id']==oid);near(obj['w'],2.25);near(obj['h'],4.5)
  assert not errors,errors
  browser.close();print('PASS compact rail, placement scaling, filtered locate/unlock, selected scaling, reset and undo')
finally:server.shutdown()
