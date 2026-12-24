from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome')
    errors=[]
    for source,width,height in [('index.html',1280,790),('Niroogah.html',1366,850),('Niroogah.html',390,844),('Niroogah.html',360,800)]:
        page=chrome.new_page(viewport=dict(width=width,height=height),offline=True)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(Path(source).resolve().as_uri())
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        page.click('#play')
        page.click('#watch')
        page.wait_for_function('lesson.currentTime > .2 && !lesson.paused && !running', timeout=12000)
        assert page.evaluate('lesson.videoWidth===1280 && Math.abs(lesson.duration-126.458)<.1 && !lesson.error')
        if source=='Niroogah.html':
            assert page.evaluate("lesson.src.startsWith('data:video/mp4;base64,')")
        page.evaluate('lesson.currentTime=56')
        page.wait_for_function('!lesson.seeking && lesson.currentTime>56.1')
        page.screenshot(path=f'review/film-{width}.jpg')
        if width==390:
            page.set_viewport_size(dict(width=844,height=390))
            assert page.evaluate('lesson.getBoundingClientRect().bottom<=innerHeight')
        if width>1000:page.keyboard.press('Escape')
        else:page.click('#exitFilm')
        page.wait_for_function('lesson.paused && !cinema.open')
        page.click('#watch')
        page.wait_for_function('lesson.currentTime>56 && !lesson.paused')
        page.evaluate('lesson.currentTime=123')
        page.wait_for_function('!lesson.seeking && lesson.currentTime>123.1 && !lesson.error')
        page.screenshot(path=f'review/finale-{width}.jpg')
        page.click('#exitFilm')
        page.close()
        print(source,width,'OK')
    assert not errors,errors
    chrome.close()
