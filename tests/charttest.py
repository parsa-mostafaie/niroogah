from pathlib import Path
from playwright.sync_api import sync_playwright

Path('review').mkdir(exist_ok=True)
with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome')
    errors=[]
    for lever in (False,True):
        for width in (1366,390):
            name='lever' if lever else 'pulley'
            page=chrome.new_page(viewport=dict(width=width,height=850),offline=True)
            page.set_default_timeout(5000)
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(Path('Niroogah'+('-lever' if lever else '')+'.html').resolve().as_uri(),timeout=30000)
            page.evaluate('document.fonts.ready')
            page.click('#openPlot')
            assert page.is_visible('#plot')
            assert page.evaluate('document.body.scrollWidth<=innerWidth')
            page.click('#plotPlay')
            page.wait_for_function('s.t>.25')
            page.click('#freeze')
            shown=page.inner_text('#probeTime')
            now=page.evaluate('s.t')
            page.wait_for_function('t=>s.t>t+.1',arg=now)
            assert page.inner_text('#probeTime')==shown
            page.click('#plotLive')
            page.click('#curve',position={'x':90,'y':66})
            assert page.evaluate('frozen && running')
            page.click('#plotLive')
            page.click('#plotPlay')
            assert not page.evaluate('running')
            assert page.inner_text('#probeTime')!=shown
            def values():
                return page.locator('#plotValues bdi').evaluate_all(
                    """els=>els.map(e=>Number(e.textContent.split(' ')[0].replace(/[۰-۹]/g,
                    d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace('٫','.').replace('−','-').replace(/‎/g,'')))""")
            def tab(i):
                page.click(f'#quantities button:nth-child({i})')
            v=page.evaluate('-s.w*Math.cos(s.angle)*(plan.loads[0].x-plan.pivot)' if lever else 's.v')
            assert abs(values()[0]-v)<.001
            page.locator('#plot').screenshot(path=f'review/chart-{name}-{width}.jpg')
            tab(2)
            if not lever:
                assert abs(values()[0]-1.2)<.001,values()
            tab(3)
            h=page.evaluate('-(plan.loads[0].x-plan.pivot)*Math.sin(s.angle)' if lever else 's.y')
            assert abs(values()[0]-h)<.001
            tab(4)
            assert abs(sum(values())-page.evaluate('s.work-s.heat-s.impact' if lever else 's.work-s.loss'))<.002
            page.locator('#probe').press('Home')
            assert values()==[0,0]
            page.click('#plotReset')
            assert page.inner_text('#probeTime')=='۰ s'
            assert page.locator('#probe').is_disabled()
            tab(1)
            if not lever:
                page.click('#build')
                page.click('#plotPlay')
                page.wait_for_function('s.t>.2')
                page.click('#plotPlay')
                a,b=values()
                assert a>0 and b<0 and abs(a+b)<.005,(a,b)
                page.locator('#plot').screenshot(path=f'review/chart-twins-{width}.jpg')
                page.click('#railMode')
                assert page.inner_text('#probeTime')=='۰ s'
                page.click('#plotPlay')
                page.wait_for_function('s.t>.1')
                page.click('#plotPlay')
                assert len(values())==1
            page.click('#plotClose')
            assert page.is_hidden('#plot')
            print(name,width,'OK')
            page.close()
    assert not errors,errors
    chrome.close()
