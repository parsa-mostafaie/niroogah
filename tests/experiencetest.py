"""Exercise direct manipulation, modal scroll isolation and the shared lesson player."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    errors = []
    for lever in (False, True):
        for width in (390, 1366):
            page = browser.new_page(viewport=dict(width=width, height=844), offline=True)
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(Path('lever.html' if lever else 'index.html').resolve().as_uri())
            page.evaluate('document.fonts.ready')
            assert page.evaluate('document.body.scrollWidth <= innerWidth')
            nav = page.locator('nav').bounding_box()
            brand = page.locator('header strong').bounding_box()
            assert nav['y'] >= brand['y'] + brand['height'] or nav['x'] + nav['width'] <= brand['x']
            page.evaluate('scrollTo(0, 140)')
            page.locator('#help').evaluate('e=>e.click()')
            page.wait_for_function('document.documentElement.classList.contains("modalOpen")')
            top = page.evaluate('document.body.getBoundingClientRect().top')
            page.mouse.move(3, 400)
            page.mouse.wheel(0, 600)
            page.wait_for_timeout(150)
            assert page.evaluate('document.body.getBoundingClientRect().top') == top
            page.keyboard.press('Escape')
            page.wait_for_function('!document.documentElement.classList.contains("modalOpen")')
            assert abs(page.evaluate('scrollY') - 140) < 2
            page.evaluate('scrollTo(0,0)')
            if lever:
                before = page.evaluate('plan.loads[0].x')
                part = page.locator('[data-part="load0"]')
                part.scroll_into_view_if_needed()
                r = part.bounding_box()
                # Move away from the pivot, within the valid travel range.
                page.mouse.move(r['x']+r['width']/2, r['y']+r['height']/2)
                page.mouse.down()
                page.mouse.move(r['x']+r['width']/2-35, r['y']+r['height']/2, steps=8)
                page.mouse.up()
                assert page.evaluate('plan.loads[0].x') < before
                assert page.evaluate('drag===null && !scene.dataset.dragging')
                force = page.evaluate('plan.force')
                r = page.locator('[data-part="effort"]').bounding_box()
                page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
                page.mouse.down()
                page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2-25,steps=6)
                page.mouse.up()
                assert page.evaluate('plan.force') < force
                page.locator('#scene').click(position=dict(x=5,y=5))
                assert page.locator('#scene').evaluate('e=>getComputedStyle(e).outlineStyle') == 'none'
            else:
                piece = page.locator('[data-piece]').first
                piece.scroll_into_view_if_needed()
                r = piece.bounding_box()
                page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
                page.mouse.down()
                page.mouse.move(r['x']+r['width']/2+20,r['y']+r['height']/2-25,steps=5)
                assert page.locator('#ghost svg path').count() > 0
                assert page.locator('#ghost svg rect').count() >= 3
                page.screenshot(path=f'review/weight-drag-{width}.png')
                page.keyboard.press('Escape')
                page.mouse.up()
            page.locator('#watch').click()
            page.wait_for_function('lesson.currentTime>.1 && !lesson.paused')
            assert page.evaluate('!lesson.controls && filmPlayer.contains(filmPrompt)')
            page.click('#filmPlay')
            page.wait_for_function('lesson.paused')
            page.select_option('#filmRate', '1.5')
            assert page.evaluate('lesson.playbackRate') == 1.5
            page.select_option('#filmRate', '1')
            page.click('#filmMute')
            assert page.evaluate('lesson.muted')
            page.click('#filmMute')
            page.click('#filmFull')
            page.wait_for_function('document.fullscreenElement===filmPlayer')
            page.click('#filmFull')
            page.wait_for_function('!document.fullscreenElement')
            page.evaluate('lesson.currentTime=40')
            page.wait_for_function('!lesson.seeking && document.querySelector("#transcript [aria-current]")')
            line, row = page.evaluate('[filmLine.textContent,document.querySelector("#transcript [aria-current] span").textContent]')
            assert line == row, (lever, width, line, row)
            page.click('#transcript summary')
            page.locator('#transcript button').nth(5).click()
            page.wait_for_function('!lesson.paused && !lesson.seeking')
            assert page.locator('#transcript').evaluate('e=>e.open')
            page.check('#pauseQuestions')
            cue = 12 if lever else 8
            page.evaluate('i=>{lesson.currentTime=transcripts[Number(document.body.classList.contains("lever"))][i][0]-1;lesson.play()}',cue)
            page.wait_for_function('lesson.paused && !filmPrompt.hidden', timeout=8000)
            page.wait_for_timeout(300)
            page.screenshot(path=f'review/player-question-{lever}-{width}.png')
            page.click('#choice1' if lever else '#choice0')
            assert page.locator('[data-result="correct"]').count() == 1
            page.click('#resumeLesson')
            page.wait_for_function('!lesson.paused && filmPrompt.hidden')
            page.click('#exitFilm')
            page.wait_for_function('!cinema.open && lesson.paused && !document.documentElement.classList.contains("modalOpen")')
            assert page.evaluate('document.activeElement.id') == 'watch'
            page.click('#soundToggle')
            assert page.locator('#soundToggle').get_attribute('aria-pressed') == 'true'
            page.click('#soundToggle')
            page.screenshot(path=f'review/experience-{lever}-{width}.png',full_page=True)
            page.close()
    assert not errors, errors
    browser.close()
    print('experience passed')
