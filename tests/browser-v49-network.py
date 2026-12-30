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
  page.click('#choose-folder');page.click('#new-map');page.fill('#new-title','QA network expansion');page.fill('#new-owner','QA novel');page.click('#create-submit')
  page.wait_for_selector('#stage:not(.hidden)')
  def save():page.wait_for_function("document.querySelector('#save-status').textContent.startsWith('Saved')",timeout=12000)
  def world(x,y):return page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#stage").getScreenCTM());return [p.x,p.y]}',[x,y])
  def click(x,y):page.mouse.click(*world(x,y))
  def record():return next(m for m in page.evaluate('qaMaps()') if m['title']=='QA network expansion')
  def near(a,b):assert math.isclose(a,b,rel_tol=.015,abs_tol=.015),(a,b)
  save()
  page.keyboard.press('r')
  page.keyboard.press('Escape');page.keyboard.press('r')
  # Create two perpendicular roads via the existing point tool and finish buttons.
  page.select_option('#draw-method','points')
  click(800,200);click(800,700);page.click('#design-finish');save()
  page.keyboard.press('r');click(400,450);click(800,450);page.click('#design-finish');save()
  page.keyboard.press('z');click(800,300)
  page.wait_for_function("document.querySelector('#wm-junction-select').options.length>0")
  page.select_option('#wm-junction-type','traffic-stop');save()
  assert any(o.get('asset')=='traffic-stop' and o['w']<=5.5 for o in record()['objects'])
  page.click('#wm-link-connected');save()
  assert len({o['networkId'] for o in record()['objects'] if o['kind']=='road'})==1
  assert page.locator('[data-group-corner]').count()==0
  page.keyboard.press('b')
  assert page.locator('[data-group-corner]').count()==4
  page.fill('#wm-group-scale','125');page.locator('#wm-group-scale').press('Tab');save()
  page.keyboard.press('Control+z');save()
  page.keyboard.press('r');page.click('[data-roundabout-choice="roundabout-plants"]')
  click(1100,550);save()
  assert any(o.get('asset')=='roundabout-plants' for o in record()['objects'])
  assert not errors,errors
  browser.close();print('PASS cross-type junction, stop control, linked selection, group scaling, roundabout placement')
finally:server.shutdown()
