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
  page.click('#choose-folder');page.click('#new-map');page.fill('#new-title','QA multi selection');page.fill('#new-owner','QA novel');page.click('#create-submit')
  page.wait_for_selector('#stage:not(.hidden)')
  def save():page.wait_for_function("document.querySelector('#save-status').textContent.startsWith('Saved')",timeout=12000)
  def world(x,y):return page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#stage").getScreenCTM());return [p.x,p.y]}',[x,y])
  def click(x,y):page.mouse.click(*world(x,y))
  def record():return next(m for m in page.evaluate('qaMaps()') if m['title']=='QA multi selection')
  def near(a,b):assert math.isclose(a,b,rel_tol=.015,abs_tol=.015),(a,b)
  save()
  page.keyboard.press('f');page.click('[data-asset-tab="buildings"]');page.click('[data-asset-choice="parking-space"]')
  click(600,300);save();first=record()['objects'][-1]
  page.keyboard.press('z');page.keyboard.press('Control+d');save();second=record()['objects'][-1]
  near(second['x']-first['x'],9.27);near(second['y'],first['y'])
  # Zoom in to make the small parking targets easily hittable.
  page.mouse.move(*world(605,300));
  for _ in range(10):page.mouse.wheel(0,-120);page.wait_for_timeout(35)
  page.keyboard.press('z')
  click(first['x'],first['y'])
  page.keyboard.down('Control');click(second['x'],second['y']);page.keyboard.up('Control')
  assert page.locator('[data-group-highlight]').count()==2
  page.click('#wm-lock-summary');page.click('#wm-lock-toggle');save()
  assert all(o.get('locked') for o in record()['objects'][-2:])
  page.click('#wm-lock-summary');page.click('#wm-lock-toggle');save()
  assert not any(o.get('locked') for o in record()['objects'][-2:])
  page.keyboard.press('Control+d');save();assert len(record()['objects'])==4
  assert page.locator('[data-group-highlight]').count()==2
  page.keyboard.press('Control+z');save();assert len(record()['objects'])==2
  assert not errors,errors
  browser.close();print('PASS Ctrl-click, parking placement, selected lock/unlock, group duplicate and undo')
finally:server.shutdown()
