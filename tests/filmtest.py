from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome')
    errors=[]
    for source,width,height in [('index.html',1280,790),('Niroogah.html',1366,850),('Niroogah.html',390,844),('Niroogah.html',360,800),
                                ('lever.html',1280,790),('Niroogah-lever.html',1366,850),('Niroogah-lever.html',390,844),('Niroogah-lever.html',360,800)]:
        lever='lever' in source
        prefix='lever-' if lever else ''
        duration=3577/24 if lever else 3081/24
        page=chrome.new_page(viewport=dict(width=width,height=height),offline=True)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(Path(source).resolve().as_uri())
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        page.click('#play')
        page.click('#watch')
        page.wait_for_function('lesson.currentTime > .2 && !lesson.paused && !running', timeout=12000)
        assert page.evaluate('d=>lesson.videoWidth===1280 && lesson.videoHeight===720 && Math.abs(lesson.duration-d)<.1 && !lesson.error', duration)
        if source.startswith('Niroogah'):
            assert page.evaluate("lesson.src.startsWith('data:video/mp4;base64,')")
        if width==390:
            assert page.locator('#transcript button').count()==(55 if lever else 36)
            page.click('#transcript summary')
            page.locator('#transcript button').nth(13).click()
            page.wait_for_function('lesson.currentTime>24 && !lesson.seeking && !lesson.paused')
        if lever and width in (390,1366):
            page.check('#pauseQuestions')
            for cue,right in [(12,1),(22,0),(31,1)]:
                page.evaluate('i=>{lesson.currentTime=transcripts[1][i][0]-1;lesson.play()}',cue)
                page.wait_for_function('lesson.paused && !filmPrompt.hidden',timeout=5000)
                page.click('#choice'+str(1-right));page.click('#choice'+str(right))
                assert 'درست' in page.inner_text('#filmPrompt')
                page.click('#resumeLesson')
                page.wait_for_function('!lesson.paused && filmPrompt.hidden')
            page.uncheck('#pauseQuestions')
        page.evaluate('lesson.currentTime=56')
        page.wait_for_function('!lesson.seeking && lesson.currentTime>56.1')
        page.screenshot(path=f'review/{prefix}film-{width}.jpg')
        if width==390:
            page.set_viewport_size(dict(width=844,height=390))
            assert page.evaluate('lesson.getBoundingClientRect().bottom<=innerHeight')
        if width>1000:page.keyboard.press('Escape')
        else:page.click('#exitFilm')
        page.wait_for_function('lesson.paused && !cinema.open')
        page.click('#watch')
        page.wait_for_function('lesson.currentTime>56 && !lesson.paused')
        page.evaluate('d=>lesson.currentTime=d-3',duration)
        page.wait_for_function('!lesson.seeking && lesson.currentTime>lesson.duration-2.95 && !lesson.error')
        page.screenshot(path=f'review/{prefix}finale-{width}.jpg')
        page.click('#exitFilm')
        page.close()
        print(source,width,'OK')
    assert not errors,errors
    chrome.close()
