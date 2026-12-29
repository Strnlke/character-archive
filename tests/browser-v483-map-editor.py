"""Optional live browser acceptance. Run with a working CHROMIUM_PATH.
Uses only an isolated, in-memory writer folder; no actual user data."""
import os,pathlib,threading,functools,http.server,re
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
  def double(x,y):page.mouse.dblclick(*world(x,y))
  def record():return next(m for m in page.evaluate('qaMaps()') if m['title']=='QA town')
  def drag(x,y,dx,dy):
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=9);page.mouse.up()
  def drag_handle(selector,dx,dy):
   box=page.locator(selector).first.bounding_box()
   drag(box['x']+box['width']/2,box['y']+box['height']/2,dx,dy)
  save()
  page.keyboard.press('q');click(400,400);save()
  page.keyboard.press('z');click(400,400)
  assert page.locator('#wm-lock-toggle').get_attribute('aria-pressed')=='true'
  old=record()['objects'][0];drag(*world(400,400),30,20)
  assert record()['objects'][0]==old
  page.click('#fit-map')
  page.keyboard.press('f');page.click('[data-asset-choice="tree"]');click(850,350);save()
  page.keyboard.press('z');double(850,350)
  assert page.locator('[data-tool="edit-points"]').get_attribute('aria-pressed')=='true'
  page.click('#wm-lock-summary');page.click('#wm-lock-toggle');save();assert record()['objects'][1]['locked'] is True
  page.keyboard.press('x');assert len(record()['objects'])==2
  page.click('#wm-lock-summary');page.click('#wm-lock-toggle');save();assert record()['objects'][1]['locked'] is False
  page.keyboard.press('f');page.click('[data-asset-tab="buildings"]');page.click('[data-asset-choice="parking-blank"]')
  page.fill('#wm-parking-width','200');page.fill('#wm-parking-height','100');click(1000,550);save()
  page.keyboard.press('z');double(1000,550)
  page.wait_for_selector('[data-road-midpoint="0"]')
  drag_handle('[data-road-midpoint="0"]',0,-40);save()
  lot=record()['objects'][2];assert lot['asset']=='parking-blank' and len(lot['lotCurves'])==4
  page.keyboard.press('f');page.click('[data-asset-choice="parking-space"]')
  assert page.input_value('#wm-parking-width')=='9'
  assert page.input_value('#wm-parking-height')=='18'
  click(1050,560);save()
  page.keyboard.press('a');page.select_option('#wm-pencil-style','dashed');page.fill('#wm-pencil-dash','14');page.fill('#wm-pencil-gap','8');page.locator('#stage').focus()
  drag(*world(300,800),180,-25);save()
  stroke=record()['objects'][-1];assert stroke['lineStyle']=='dashed' and stroke['dashLength']==14 and stroke['dashGap']==8
  page.keyboard.press('r');click(400,700);click(650,700);page.keyboard.press('Enter');save();page.keyboard.press('b')
  assert page.locator('[data-tool="edit-points"]').get_attribute('aria-pressed')=='true'
  drag_handle('[data-road-midpoint="0"]',0,-30);save()
  assert record()['objects'][-1]['curves'][0]
  assert not errors,errors
  print('PASS locks, Edit mode and road shortcut, Lot morph, independent parking dimensions, pencil styles')
  browser.close()
finally:server.shutdown()
