"""Optional v4.8.2 real Chromium acceptance, using an isolated in-memory writer folder.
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
  def drag_handle(selector,dx,dy):
   box=page.locator(selector).first.bounding_box()
   x,y=box['x']+box['width']/2,box['y']+box['height']/2
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=10);page.mouse.up()
  page.keyboard.press('q');click(750,480);save()
  page.keyboard.press('z')
  old=record()['objects'][0].copy()
  click(750,480)
  page.wait_for_selector('#wm-terrain-guard:not(.hidden)')
  assert page.locator('[data-transform-corner]').count()==0
  cx,cy=world(750,480);page.mouse.move(cx,cy);page.mouse.down();page.mouse.move(cx+40,cy+20,steps=7);page.mouse.up()
  assert record()['objects'][0]==old
  page.click('#fit-map')
  page.keyboard.press('f')
  page.click('[data-asset-choice="house"][data-asset-kind="stamp"]');click(800,500);save()
  click(800,500);save();assert len(record()['objects'])==3
  assert page.locator('[data-placement-ghost]').count()==0
  page.keyboard.press('z')
  page.locator('[data-design="measure"]').click()
  page.click('#wm-set-scale');click(200,300);click(400,300)
  page.wait_for_selector('#wm-scale-editor:not(.hidden)')
  assert page.locator('dialog[open]').count()==0
  page.fill('#scale-distance','1000');page.select_option('#scale-units','m');page.click('#form-map-scale button[type="submit"]');save()
  click(200,300);click(400,300)
  straight=page.locator('#wm-distance-readout').inner_text()
  drag_handle('[data-measure-midpoint="0"]',0,-60)
  bent=page.locator('#wm-distance-readout').inner_text()
  assert straight!=bent
  assert len(record()['objects'])==3
  page.click('#wm-measure-undo')
  assert page.locator('#wm-distance-readout').inner_text()==straight
  page.keyboard.press('d');click(1000,700);page.keyboard.type('iiiiiiii')
  width1=page.locator('#wm-inline-text').bounding_box()['width']
  page.keyboard.press('Control+a');page.keyboard.type('WWWWWWWW')
  width2=page.locator('#wm-inline-text').bounding_box()['width']
  assert width2>width1
  page.keyboard.press('Enter');save()
  assert not errors,errors
  print('PASS terrain pan guard, overlap placement, inspector scale, live bent measurement, glyph-aware label width')
  browser.close()
finally:server.shutdown()
