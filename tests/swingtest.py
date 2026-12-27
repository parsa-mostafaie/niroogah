from playwright.sync_api import sync_playwright
from pathlib import Path
Path('review').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=1366,height=850))
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.goto(Path('Niroogah.html').resolve().as_uri())
 t.set_default_timeout(2500);t.click('#build');t.wait_for_timeout(300)
 print(errors)
 t.screenshot(path='review/swing.jpg')
 print(t.evaluate("""()=>{stepFlex(.1);return [bodies.map(b=>[b.x,b.y,b.vy,b.w]),links.map(l=>[l.imp*2.4,l.slack])]}"""))
 assert t.evaluate('Math.abs(bodies[1].vy-21)<.001 && Math.abs(links[0].imp*2.4-59.5)<.01')
 t.click('#multi')
 t.click('#play');t.wait_for_timeout(420);t.click('#play')
 print(t.evaluate('[bodies.map(b=>[b.x,b.y,b.vx,b.vy]),links.map(l=>l.slack)]'))
 assert t.evaluate('bodies[3].vy>0 && bodies[5].vy<0')
 t.screenshot(path='review/multi.jpg')
 t.click('#pend')
 print(t.evaluate("""()=>{let p=bodies[1],x=p.x;for(let i=0;i<240;i++)substep(stepSize);return [x,p.x,p.y,links[0].slack]}"""))
 assert t.evaluate('bodies[1].x<378')
 t.click('#twins');t.locator('#extra').press('End')
 t.screenshot(path='review/loose.jpg')
 print(t.evaluate("""()=>{stepFlex(.1);return [bodies[0].vy,bodies[1].vy,links.map(l=>[l.slack,l.imp])]}"""))
 assert t.evaluate('links.every(l=>l.imp===0)&&Math.abs(bodies[0].vy-98)<.00001')
 t.click('#twins')
 def center(sel):
  a=t.locator(sel).bounding_box()
  return a['x']+a['width']/2,a['y']+a['height']/2
 def drag(sel,xy):
  t.mouse.move(*center(sel));t.mouse.down();t.mouse.move(*xy,steps=10);t.mouse.up()
 drag('[data-add="5"]',center('[data-ball="1"]'))
 print(t.evaluate('bodies[1].kg'))
 x,y=center('[data-ball="0"]')
 drag('[data-ball="0"]',(x-80,y-50));t.wait_for_timeout(100)
 print(t.evaluate('[running,bodies[0]]'))
 t.click('#reset')
 t.click('#empty')
 drag('[data-new="0"]', (485,340))
 drag('[data-new="0"]', (650,340))
 t.click('#thread')
 t.click('[data-ball="2"]');t.click('[data-ball="3"]');t.click('#thread')
 assert t.evaluate('order.length===2&&!wire')
 t.click('#play');t.wait_for_timeout(330);t.click('#play')
 assert t.evaluate('bodies.every(b=>Number.isFinite(b.x+b.y))')
 t.click('#railMode')
 print(t.evaluate('''()=>{
  sample();anchor.x=350;parts[1].x=625;pulley=2;torque=.5;m=20;F=160
  recalc();reset()
  let maxError=0,peak=0
  for(let i=0;i<300;i++){
   integrateBench(.01)
   const q=mechanics(s.y)
   const residual=s.work-s.loss-q.M*g*s.y-.5*q.inertia*s.v**2
   maxError=Math.max(maxError,Math.abs(residual))
   peak=Math.max(peak,s.y)
  }
  if(!(maxError<1e-7 && peak>1.99 && s.y<1.1 && s.v>0))throw Error('inclined energy '+maxError)
  return ['inclined energy OK',maxError]
 }'''))
 t.click('#free');t.click('#game')
 assert not errors,errors
 print('swing passed')
 b.close()
