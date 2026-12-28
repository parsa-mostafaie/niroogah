"""Verify that a classroom session survives offline, on laptop and phone."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64


def slider(key,v):
    page.locator('#'+key).evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",v)


def trial(lever,width):
    src='Niroogah-lever.html' if lever else 'Niroogah.html'
    page.goto(Path(src).resolve().as_uri())
    page.evaluate('document.fonts.ready')
    click=page.click
    js=page.evaluate
    click('#predict');click('#guessUp')
    assert 'پیش‌بینی' in page.inner_text('#plotKey')
    click('#stepOnce')
    assert js('!running && Math.abs(s.t-1/240)<1e-8')
    click('#plotPlay');page.wait_for_function('s.t>.29');click('#plotPlay')
    slider('probe',0);click('#markA');slider('probe',999);click('#markB')
    assert 'جابه‌جایی' in page.inner_text('#statistics')
    click('#replay');page.wait_for_function('Number(probe.value)>0')
    click('#compare');click('#plotReset');slider('force',90)
    click('#plotPlay');page.wait_for_function('s.t>.23');click('#plotPlay')
    assert 'اجرای قبلی' in page.inner_text('#plotKey')
    for key in ['dataCSV','graphImage']:
        with page.expect_download() as result:click('#'+key)
        data=result.value.path().read_bytes()
        if key=='dataCSV':assert b'current,' in data and b'previous,' in data and b'kinetic_J' in data
        else:assert data.startswith(b'\x89PNG') and len(data)>5000
    click('#plotClose');click('#balanceSheet')
    assert 'NaN' not in page.inner_text('#energyBars') and page.locator('#energyBars .rail').count()==5
    click('#teacher');click('#projector');click('#conceal')
    page.wait_for_selector('#notes',state='hidden')
    assert js('document.body.scrollWidth<=innerWidth')
    click('#conceal');click('#projector');click('#autoStop')
    js('()=>{window.print=()=>window.testPaper=document.getElementById("paper").textContent}')
    click('#sheet');assert 'برگهٔ تمرین' in js('testPaper')
    click('#answers');assert 'پاسخ‌نامه' in js('testPaper')
    click('#reset');slider('force',69 if lever else 49);click('#play')
    page.wait_for_function('!running && s.t>=.08')
    click('#autoStop')
    if lever:
        slider('direction',60)
        assert js('Math.abs(mechanics(plan,s).normal+.425)<1e-8')
        click('#parallel');assert js('mechanics(plan,s).driveTorque===0')
        click('#drives button:nth-child(2)');click('#hinged');click('#stepOnce')
        assert js('plan.hinged && Number.isFinite(s.phi) && s.t>0')
        click('#bodyStudy')
        for i,positions in enumerate([[2,3,1],[3,2,1],[1,3,2]]):
            page.locator('#choices button').nth(i).click()
            for j in positions:
                if i==2 and j==1:
                    page.locator('#organs').scroll_into_view_if_needed()
                    pos=page.locator('#organs svg circle[fill="#506485"]').first.bounding_box()
                    page.mouse.click(pos['x']+pos['width']/2,pos['y']+pos['height']/2)
                else:click(f'#positions button:nth-child({j})')
            click('#judge');page.wait_for_selector('#same')
            assert page.locator('#organs svg>g').first.get_attribute('transform').endswith('scale(-1 1)')
            click('#flip');click('#same')
        fixed=page.locator('#armResult tr').nth(1).inner_text();slider('joint',8)
        assert fixed==page.locator('#armResult tr').nth(1).inner_text()
        assert '۸' in page.locator('#armResult tr').nth(2).inner_text()
        assert js('document.body.scrollWidth<=innerWidth')
        page.locator('#drawer').screenshot(path=f'review/body{width}.jpg')
        click('#real')
        for i,v in enumerate(['۲۰','۵','۴','۲۵','۱۹٫۵','۲۰','۲۰٫۵']):page.fill('#value'+str(i),v)
        click('#measureForm button')
        assert js('JSON.parse(localStorage.coinTests).at(-1).slice(-3).join()==="20,1,0"')
    else:
        click('#build');click('#twins');click('#ropeLab summary');slider('ropeMass',1.5);slider('stretch',2)
        click('#stepOnce');assert js('flex && s.t>0 && Number.isFinite(flexEnergy().potential)')
    click('#library');page.fill('#planName','کلاس آزمایشی');click('#storePlan');click('#sharePlan')
    url=page.input_value('#shareLink');raw=url.split('#lab=')[1]
    assert 'کلاس' not in base64.b64decode(raw+'===').decode()
    page.goto(url);page.reload()
    assert js('plan.hinged && plan.drive==="mass" && plan.direction===60' if lever else 'flex && ropeMass===1.5 && stretch===2')
    click('#library');assert 'کلاس آزمایشی' in page.inner_text('#savedPlans')
    click('#savedPlans button:last-child');assert page.inner_text('#savedPlans')==''
    print(src,width,'passed',flush=True)


with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    errors=[]
    for width in (1366,390):
        for lever in (True,False):
            page=browser.new_page(viewport={'width':width,'height':850},offline=True)
            page.set_default_timeout(6000)
            page.on('pageerror',lambda e:errors.append(str(e)))
            try:trial(lever,width)
            finally:
                if errors:print(errors)
                page.close()
    assert not errors,errors
    browser.close()
