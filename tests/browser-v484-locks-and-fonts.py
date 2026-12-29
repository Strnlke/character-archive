"""Desktop acceptance with an isolated in-memory writer folder. CHROMIUM_PATH optional."""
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
  page.click('#choose-folder');page.click('#new-map');page.fill('#new-title','QA locks and fonts');page.fill('#new-owner','QA novel');page.click('#create-submit')
  page.wait_for_selector('#stage:not(.hidden)')
  def save():page.wait_for_function("document.querySelector('#save-status').textContent.startsWith('Saved')",timeout=12000)
  def world(x,y):return page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#stage").getScreenCTM());return [p.x,p.y]}',[x,y])
  def click(x,y):page.mouse.click(*world(x,y))
  def record():return next(m for m in page.evaluate('qaMaps()') if m['title']=='QA locks and fonts')
  def lock_button(selector):
   page.click('#wm-lock-summary');page.click(selector);save()
  save()
  page.keyboard.press('q');click(400,400);save()
  page.keyboard.press('f');page.click('[data-asset-choice="tree"]');click(900,300);save()
  page.keyboard.press('b');click(1400,900)
  page.click('#wm-lock-summary')
  assert page.locator('#wm-lock-toggle').is_disabled()
  page.click('#wm-lock-all');save()
  assert all(o.get('locked',o['kind']=='shape') for o in record()['objects'])
  page.click('#undo');save();assert [o.get('locked',o['kind']=='shape') for o in record()['objects']]==[True,False]
  page.click('#redo');save()
  lock_button('#wm-unlock-all');assert all(o['locked'] is False for o in record()['objects'])
  page.keyboard.press('d')
  picker=page.locator('#wm-text-font-field .wm-font-picker')
  picker.locator('summary').click();assert picker.locator('[data-wm-font-choice]').count()==26
  picker.locator('[data-wm-font-choice="inter"]').click()
  assert picker.locator('summary').inner_text()=='Inter'
  assert page.evaluate('async()=>{await document.fonts.load("700 24px Inter");return [...document.fonts].some(f=>f.family.replaceAll(\'"\',\'\')==="Inter"&&f.status==="loaded")}')
  click(650,700);page.fill('#wm-inline-text','Elm Road')
  edit=page.locator('#wm-properties-fields .wm-font-picker')
  edit.locator('summary').click();edit.locator('[data-wm-font-choice="lora"]').click()
  assert page.locator('#wm-inline-text').is_visible()
  assert 'Lora' in page.locator('#wm-inline-text').evaluate('(n)=>getComputedStyle(n).fontFamily')
  page.locator('#wm-inline-text').press('Enter');save()
  assert record()['objects'][-1]['fontFamily']=='lora'
  page.click('#export-map');page.select_option('#export-format','svg')
  with page.expect_download() as event:page.click('#form-export button[value="export"]')
  svg=pathlib.Path(event.value.path()).read_text()
  assert 'data:font/ttf;base64,' in svg and 'SIL OPEN FONT LICENSE' in svg and 'Lora' in svg
  assert not errors,errors
  print('PASS bulk lock and undo/redo, 26 options, bundled fonts, inline edit, SVG export')
  browser.close()
finally:server.shutdown()
