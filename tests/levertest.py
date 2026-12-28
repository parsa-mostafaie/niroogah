from pathlib import Path
from playwright.sync_api import sync_playwright

Path('review').mkdir(exist_ok=True)
numeric = """()=>{
  function near(x,y,tol=1e-8){
    if(!(Math.abs(x-y)<tol))throw Error(x+' != '+y)
  }
  // Start counterclockwise, brake, then reverse during a single step.
  let p=challenge(2), z=initial()
  p.force=0;z.w=-.02
  step(p,z)
  near(z.w,(dt-.02*2.5/52)*46/2.5,1e-8)
  near(.5*2.5*.02**2,mechanics(p,z).motion+mechanics(p,z).potential+z.heat)
  p=challenge(0);z=initial()
  p.hanging=6
  for(let i=0;i<240;i++)step(p,z)
  near(z.angle,0);near(z.t,1)
  near(mechanics(p,z).I,6+8*.75**2)
  near(mechanics(p,z).ma,4/3)
  p=challenge(2);z=initial();p.force=54
  step(p,z);near(z.w,0);near(mechanics(p,z).raw,-5)
  p.force=55;step(p,z)
  near(z.w,-3*dt/2.5,1e-6)
  for(let i=0;i<480;i++){
    step(p,z)
    const q=mechanics(p,z)
    near(z.work,q.potential+q.motion+z.heat+z.impact)
  }
  near(z.angle,-Math.PI/9);near(z.w,0)
  near(z.heat,3*Math.PI/9)
  near(z.work,55*Math.sin(Math.PI/9))
  near(z.impact,6*Math.sin(Math.PI/9)-z.heat)
  near(mechanics(p,z).efficiency,100*49/55)
  p.force=0
  for(let i=0;i<240;i++)step(p,z)
  near(z.angle,Math.PI/9);near(z.w,0)
  near(z.work,mechanics(p,z).potential+z.heat+z.impact)
  p=preset(1);z=initial()
  near(mechanics(p,z).I,2*(4/12+.85**2)+10*.6**2)
  near(mechanics(p,z).ma,1.7/.6)
  near(mechanics(p,z).raw,(10*.6+2*.85)*9.8-50*1.7)
  p.ideal=true
  near(mechanics(p,z).I,3.6)
  p.drive='hand'
  for(let i=0;i<960;i++){
    step(p,z,.4*Math.sin(i/43))
    const q=mechanics(p,z)
    near(z.work,q.potential+q.motion+z.impact,1e-5)
    near(z.heat,0)
  }
  return 'balance, MA, inertia, friction, energy, efficiency and stops OK'
}"""

def set_range(page, name, value):
    page.locator('#'+name).evaluate("""(el,v)=>{
      if(el.disabled)throw Error(el.id)
      el.value=v; el.dispatchEvent(new Event('input'))
    }""",value)

def drag(page, part, dx, dy):
    el=page.locator('[data-part="'+part+'"]').first
    el.scroll_into_view_if_needed()
    box=el.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    if part=='beam': x-=box['width']*.2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+dx,y+dy,steps=8)
    page.wait_for_timeout(120)
    page.mouse.up()

with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome')
    errors=[]
    for w in [1366,390]:
        page=chrome.new_page(viewport=dict(width=w,height=850),offline=True,has_touch=w<500)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(Path('Niroogah-lever.html').resolve().as_uri())
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        page.screenshot(path=f'review/lever{w}.jpg',full_page=True)
        print(page.evaluate(numeric))
        page.click('#slow')
        page.click('#play')
        page.wait_for_function('s.t>.06')
        page.click('#freeze')
        before=page.inner_text('#meters')
        now=page.evaluate('s.t')
        page.wait_for_function('v=>s.t>v+.03',arg=now)
        assert before==page.inner_text('#meters')
        page.click('#save')
        assert page.evaluate('!running && rows.length===1 && rows[0][0]<s.t')
        page.click('#close')
        page.click('#slow')
        page.click('#reset')
        page.click('#play')
        page.click('#watch')
        page.wait_for_function('!running && cinema.open && soon.hidden && !lesson.hidden && lesson.currentTime>0 && !lesson.error')
        page.click('#exitFilm')
        for i in [2,3,1]:
            page.click(f'#types button:nth-child({i})')
            assert page.evaluate('chosen')==i-1
        page.click('#drives button:nth-child(3)')
        drag(page,'effort',0,50)
        assert page.evaluate('running && s.t>0 && target===null && s.work>0')
        page.click('#build')
        page.click('#add')
        assert page.evaluate('plan.loads.length===2')
        page.click('#keep')
        page.click('#remove')
        page.click('#undo')
        assert page.evaluate('plan.loads.length===2')
        page.click('#sample')
        page.click('#restore')
        assert page.evaluate('plan.loads.length===2')
        page.click('#sample')
        drag(page,'load0',32,0)
        assert page.evaluate('plan.loads[0].x>1.6')
        drag(page,'effort',32,0)
        assert page.evaluate('plan.effort>.15')
        drag(page,'pivot',-28,0)
        assert page.evaluate('plan.pivot<1')
        page.click('#sample')
        drag(page,'beam',30,0)
        assert page.evaluate('plan.pivot<1')
        page.click('#game')
        page.click('#check')
        assert page.is_hidden('#next')
        set_range(page,'hanging',6)
        page.fill('#answer','۸')
        page.click('#play')
        page.wait_for_function('s.t>.5')
        page.click('#check')
        page.click('#next',timeout=3000)
        set_range(page,'effort',0)
        set_range(page,'x',1.35)
        page.click('#play')
        page.wait_for_function('s.angle===-limitAngle',timeout=5000)
        page.click('#check')
        page.click('#next',timeout=3000)
        set_range(page,'force',55)
        page.click('#play')
        page.wait_for_function('s.angle===-limitAngle',timeout=5000)
        page.fill('#answer','18.8')
        page.fill('#percent','89.1')
        page.click('#check')
        assert page.is_visible('#next'),page.inner_text('#feedback')
        page.screenshot(path=f'review/mission{w}.jpg',full_page=True)
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        print(w,'controls, builder and missions OK')
        page.close()
    chrome.close()
    assert not errors,errors
    print('lever passed')
