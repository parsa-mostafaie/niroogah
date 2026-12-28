"""Exercise the public standalone controls and verify SI quantities."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for lever in [False,True]:
        for width in [1366,390]:
            page=browser.new_page(viewport={'width':width,'height':850},offline=True)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(Path('Niroogah'+('-lever' if lever else '')+'.html').resolve().as_uri())
            js=page.evaluate
            page.click('#labSettings')
            page.click('[data-g="1.62"]')
            assert js('gravity===1.62 && Math.abs(mechanics(plan,s).raw+58.28)<1e-7' if lever else 'g===1.62 && Math.abs(model(m,n).up-8.1)<1e-7')
            page.select_option('#precision','4')
            page.fill('#delay','0.15')
            page.click('#until')
            page.wait_for_function('!running && Math.abs(s.t-.15)<1e-8',timeout=4000)
            page.click('#fineStep')
            assert js('Math.abs(s.t-.15-1/240)<1e-8 && !running && meterDigits===4')
            assert js('document.body.scrollWidth<=innerWidth')
            page.locator('#conditions').screenshot(path=f'review/settings-{lever}-{width}.png')
            page.fill('#customG','3.25');page.press('#customG','Enter');page.locator('#customG').blur()
            assert js('s.t===0 && '+('gravity' if lever else 'g')+'===3.25')
            page.click('#library');page.click('#sharePlan');page.goto(page.input_value('#shareLink'));page.reload()
            assert js(('gravity' if lever else 'g')+'===3.25')
            page.click('#game')
            assert js(('gravity' if lever else 'g')+'===9.8 && document.getElementById("labSettings").disabled')
            assert not errors,errors
            page.close();print(lever,width,'OK',flush=True)
    browser.close()
