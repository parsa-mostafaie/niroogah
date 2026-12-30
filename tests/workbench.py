"""Check applied equilibrium, mobile access and events within one carriage step."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    for lever in (False,True):
        page=browser.new_page(offline=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(4500)
        page.goto(Path('Niroogah'+('-lever' if lever else '')+'.html').resolve().as_uri())
        js=page.evaluate
        js('document.fonts.ready')
        for width in (320,360,390,768,1024,1366,1440):
            page.set_viewport_size(dict(width=width,height=810))
            page.wait_for_timeout(100)
            assert js('document.body.scrollWidth<=innerWidth'),(lever,width,js('document.body.scrollWidth'))
            assert js("$('play').closest('article') && $('stepOnce').closest('article')")
            if width==390:
                js("$('measure').scrollIntoView({block:'center'})")
                page.click('#returnScene')
                assert js("$('field').getBoundingClientRect().top>=0")
            if width in (390,1366):
                page.screenshot(path=f'review/deck-{lever}-{width}.png',full_page=True)
        if lever:
            page.click('#ideal')
        else:
            page.locator('#force').evaluate("e=>{e.value=49.001;e.dispatchEvent(new Event('input'))}")
            assert js('F===49.001')
        page.click('#balanceForce');page.click('#stepOnce')
        assert js('s.angle===0 && s.w===0 && Math.abs(plan.force-58.8/.85)<1e-10' if lever else 'F===49 && s.y===0 && s.v===0')
        page.click('#labSettings');page.fill('#customG','0');page.locator('#customG').blur()
        page.click('#balanceForce');page.click('#stepOnce')
        assert js('plan.force===0 && s.angle===0' if lever else 'F===0 && s.y===0')
        page.click('#game');assert page.locator('#equilibrium').is_hidden()
        if lever:
            page.click('#free');page.click('#parallel');assert page.is_disabled('#balanceForce')
        else:
            page.click('#build');page.click('#railMode')
            js('''()=>{
              sample();recalc();pulley=breakaway=torque=F=0;g=9.8;m=20
              function near(a,b,tol=1e-8){if(!(Math.abs(a-b)<tol))throw Error(a+' vs '+b)}
              const h=1/420
              for(const [y,v] of [[limit-.001,1],[.6,.01],[.6,0]]){
                s={y,v,work:0,loss:0,t:0}
                integrateBench(h);near(s.t,h)
                const t=y>.9?(v-Math.sqrt(v*v-2*g*(limit-y)))/g:0
                near(s.v,(t?0:v)-g*(h-t))
                near(.5*m*v*v,.5*m*s.v*s.v+s.loss+m*g*(s.y-y))
              }
            }''')
        assert not errors,errors
        page.close()
    browser.close()
    print('workbench passed')
