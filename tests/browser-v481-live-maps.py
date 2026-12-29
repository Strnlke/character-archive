"""Optional v4.8.1 real Chromium acceptance, using an isolated in-memory writer folder.
CHROMIUM_PATH must point to a working Chromium/Chrome executable.
No actual writer folder is accessed."""
import os, pathlib, threading, functools, http.server, re
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
init=re.search(r"init='''(.*?)'''",(ROOT/'tests/browser-v472-map-menus.py').read_text(),re.S).group(1)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
  context=browser.new_context(viewport={'width':1600,'height':950},accept_downloads=True)
  context.add_init_script(init)
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/world-maps.html')
  page.wait_for_function('!!window.CBWorldMapsSession')
  page.click('#choose-folder');page.click('#new-map');page.fill('#new-title','QA town');page.fill('#new-owner','QA book');page.click('#create-submit')
  page.wait_for_selector('#stage:not(.hidden)')
  def save():page.wait_for_function("document.querySelector('#save-status').textContent.startsWith('Saved')",timeout=12000)
  def world(x,y):return page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#stage").getScreenCTM());return [p.x,p.y]}',[x,y])
  def click(x,y):page.mouse.click(*world(x,y))
  def record(name='QA town'):return next(m for m in page.evaluate('qaMaps()') if m['title']==name)
  save()
  before=page.locator('#stage-wrap').bounding_box()
  page.keyboard.press('b');click(400,400);click(800,400);page.keyboard.press('Enter');save()
  assert len(record()['objects'])==1
  mid=page.locator('[data-road-midpoint="0"]').bounding_box()
  x,y=mid['x']+mid['width']/2,mid['y']+mid['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y-50,steps=8)
  assert page.locator('[data-road-midpoint="0"]').bounding_box()['y']<mid['y']-30
  page.mouse.up();save();assert record()['objects'][0]['curves'][0]
  original=record()['objects'][0]['points'];assert original==[[400,400],[800,400]] or all(abs(a-b)<2 for p,q in zip(original,[[400,400],[800,400]]) for a,b in zip(p,q))
  page.keyboard.press('Control+z');save();assert not record()['objects'][0].get('curves')
  page.keyboard.press('Control+y');save();assert record()['objects'][0]['curves'][0]
  page.keyboard.press('f');assert page.locator('#wm-symbol-grid .wm-asset-tile').count()>10
  page.click('[data-asset-choice="house"][data-asset-kind="stamp"]');click(1050,550);save()
  page.keyboard.press('z');click(1050,550);page.wait_for_selector('[data-transform-corner]')
  corner=page.locator('[data-transform-corner="1,1"]').bounding_box()
  x,y=corner['x']+corner['width']/2,corner['y']+corner['height']/2
  old=float(page.locator('#wm-properties input[name="scale"]').input_value())
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+35,y+35,steps=8)
  assert float(page.locator('#wm-properties input[name="scale"]').input_value())>old
  page.mouse.up();save()
  page.locator('#wm-properties input[name="scaleRange"]').focus()
  page.keyboard.press('ArrowRight');page.locator('#wm-properties input[name="scale"]').focus()
  save();assert record()['objects'][-1]['scale']>old/100
  page.keyboard.press('Tab');page.locator('#stage').focus();page.keyboard.press('d');click(500,650)
  page.wait_for_selector('#wm-inline-text:not(.hidden)');page.keyboard.type('Elm Road')
  assert page.locator('#wm-inline-text').input_value()=='Elm Road'
  page.keyboard.press('Enter');save();assert record()['objects'][-1]['text']=='Elm Road'
  page.locator('#wm-properties select[name="fontFamily"]').select_option('serif');save()
  assert record()['objects'][-1]['fontFamily']=='serif'
  assert page.locator('#wm-properties button[type="submit"]').count()==0
  assert page.locator('#stage-wrap').bounding_box()==before
  assert not errors,errors
  print('PASS direct road midpoint, undo/redo, visible asset gallery, corner resize, live slider, inline text and typography')
  browser.close()
finally:server.shutdown()
