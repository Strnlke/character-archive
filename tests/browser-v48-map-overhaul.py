"""Optional real Chromium acceptance, using an isolated in-memory writer folder.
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
  page.keyboard.press('b');click(400,400);click(800,400);page.keyboard.press('z');save()
  assert len(record()['objects'])==1
  assert page.locator('#stage-wrap').bounding_box()==before
  page.mouse.dblclick(*world(600,400))
  page.wait_for_selector('#wm-curve-tools:not(.hidden)')
  page.locator('[data-segment="0"]').click();page.click('#wm-curve');save()
  assert record()['objects'][0]['curves'][0]
  assert page.locator('[data-curve-handle]').count()==2
  handle=page.locator('[data-curve-handle="out"]').bounding_box()
  page.mouse.move(handle['x']+handle['width']/2,handle['y']+handle['height']/2)
  page.mouse.down();page.mouse.move(handle['x']+45,handle['y']+30,steps=5);page.mouse.up();save()
  page.keyboard.press('Control+z');save()
  assert record()['objects'][0]['curves'][0]
  page.keyboard.press('z');page.keyboard.press('f');click(1000,500);click(1100,500);save()
  assert len(record()['objects'])==3
  assert page.locator('#stage-wrap').bounding_box()==before
  page.keyboard.press('z');click(1000,500)
  page.click('[data-adjust="duplicate"]:visible');save()
  page.fill('#wm-properties input[name="scale"]','200');page.click('#wm-properties button[type="submit"]');save()
  assert len(record()['objects'])==4
  assert record()['objects'][-1]['scale']==2
  page.mouse.move(*world(650,450));page.mouse.wheel(0,-500)
  page.locator('details.menu').filter(has_text='Maps').locator('summary').click()
  page.once('dialog',lambda d:d.accept('QA detail'));page.click('#crop-map');save()
  detail=record('QA detail');original=record()
  assert detail['id']!=original['id'] and detail['familyId']!=original['familyId']
  assert detail['canvas']['width']<original['canvas']['width']
  assert len(original['objects'])==4
  assert not errors,errors
  print('PASS map rail, stable viewport, commit-on-switch, curves, drag/undo, repeat stamps, duplicate transform, independent region map')
  browser.close()
finally:server.shutdown()
