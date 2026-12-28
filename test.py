from playwright.sync_api import sync_playwright
from pathlib import Path
Path('review').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 t=b.new_page(viewport=dict(width=1366,height=850))
 errors=[]
 t.on('pageerror',lambda e: errors.append(str(e)))
 t.goto(Path('Niroogah.html').resolve().as_uri())
 t.wait_for_timeout(450)
 t.screenshot(path='review/ui.jpg')
 print(t.evaluate("""()=>{for(let k of [1,2,4]){
 let z={y:0,v:0,t:0,loss:0,work:0}
 advance(z,1,20,196/k,k);if(z.y!==0)throw Error('balance')
 advance(z,1,20,216/k,k);if(Math.abs(z.y-0.5)>1e-8)throw Error('rise '+z.y)
 for(let i=0;i<1000;i++){
 advance(z,.02,20,Math.random()*350,k)
 if(Math.abs(z.work-z.loss-196*z.y-10*z.v*z.v)>1e-6)throw Error('energy')
 }}return 'OK'}"""))
 t.click('#play');t.wait_for_timeout(700);t.click('#play');print(t.evaluate('s'))
 t.click('#save');t.click('#close');t.click('#game')
 t.set_viewport_size(dict(width=390,height=844));t.screenshot(path='review/mob.jpg',full_page=True)
 print(t.evaluate('''()=>{for(let i=0;i<3;i++){
 $('types').children[i].click()
 $('exact').value=tasks[i][1];$('exact').onchange({target:$('exact')})
 $('play').click()
 last-=1000/speed*Math.sqrt(2*target()/(n*F/m-g))
 $('play').click()
 if(!win)throw Error('mission '+i)
 $('next').click()
 }return 'missions OK'}'''))
 assert not errors,errors
 b.close()
