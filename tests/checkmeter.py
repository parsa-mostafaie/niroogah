from playwright.sync_api import sync_playwright
from pathlib import Path
Path('review').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=1366,height=850))
 t.set_default_timeout(3000)
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.goto(Path('Niroogah.html').resolve().as_uri())
 t.click('#play')
 t.wait_for_timeout(570)
 print(t.locator('#meters').inner_text())
 t.locator('#meters').screenshot(path='review/read.jpg')
 t.click('#freeze')
 z=t.inner_text('#elapsed')
 t.wait_for_timeout(630)
 assert t.inner_text('#elapsed')==z and t.evaluate('s.t')>1
 t.click('#play')
 assert t.inner_text('#elapsed')!=z
 t.click('#reset')
 assert t.inner_text('#elapsed')=='۰٫۰۰'
 t.click('#build')
 t.click('#play');t.wait_for_timeout(550)
 t.locator('#meters').screenshot(path='review/read2.jpg')
 t.set_viewport_size(dict(width=390,height=844))
 t.locator('#meters').screenshot(path='review/read3.jpg')
 print(t.evaluate('document.body.scrollWidth'))
 t.click('#play')
 print(t.inner_text('#meters'))
 assert not errors,errors
 b.close()
