"""Independent analytic checks plus repeatability under different rendering clocks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as pw:
    chrome=pw.chromium.launch(channel='chrome')
    page=chrome.new_page(offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(Path('index.html').resolve().as_uri())
    page.click('#build')
    results=page.evaluate("""()=>{
      function near(a,b,tol=.0001){if(!(Math.abs(a-b)<tol))throw Error(a+' vs '+b)}
      const checks=[]
      for(const [a,b,q] of [[5,8,1],[10,4,2],[2,7,.5],[3,3,3],[15,20,4]]){
        pulley=q;scenePlan('twins');bodies[0].kg=a;bodies[1].kg=b;configure()
        for(let j=0;j<20;j++)substep(stepSize)
        const expected=(b-a)*g/(a+b+q),acc=bodies[1].vy/(100*s.t)
        const t1=links[0].imp/(stepSize*100),t2=links.at(-1).imp/(stepSize*100)
        near(acc,expected,.003);near(t1,a*(g+expected),.025);near(t2,b*(g-expected),.025)
        checks.push({a,b,q,acc,expected,t1,t2})
      }
      pulley=1;breakaway=3;torque=.5;scenePlan('twins');bodies[1].kg=6;configure();stepFlex(.1)
      near(bodies[1].vy,0,.01)
      bodies[1].kg=8;configure();stepFlex(.1)
      near(bodies[1].vy/10,(3*g-2*torque/R)/14,.01)
      breakaway=torque=0;ropeMass=2;scenePlan('twins');stepFlex(.1);near(bodies[1].vy/10,3*g/16,.01)
      stretch=3;scenePlan('twins');stepFlex(.1)
      if(!(links.some(l=>l.slack<-.1)&&flexEnergy().spring>0))throw Error('elastic')
      extra=120;configure();stepFlex(.1);if(!links.every(l=>l.imp===0))throw Error('loose spring')
      ropeMass=stretch=0;pulley=1
      const results=[]
      for(const example of ['pend','impact','slack'])for(const hz of [120,240,480])for(const fps of [30,60,144]){
        scenePlan(example==='pend'?'pend':'twins')
        if(example==='slack'){extra=24;configure()}
        const z=bodies[1],history=[]
        let ticks=0,maxLength=0,maxError=0,peak=0,prior=0,loss=0,maxDrift=0
        const base=Math.hypot(z.x-bodies[0].x,z.y-bodies[0].y)
        for(let frame=1;frame<=2*fps;frame++){
          const end=Math.floor(frame*hz/fps+1e-7)
          while(ticks<end){
            substep(1/hz);ticks++
            const q=flexEnergy()
            maxLength=Math.max(maxLength,...links.map(l=>Math.max(0,-l.slack)/100))
            if(example==='pend')maxDrift=Math.max(maxDrift,Math.abs(Math.hypot(z.x-bodies[0].x,z.y-bodies[0].y)-base)/100)
            maxError=Math.max(maxError,Math.abs(q.kinetic+q.potential+s.impact))
            loss=Math.max(loss,s.impact)
            if(ticks%(hz/10)===0)history.push([z.x,z.y,q.kinetic+q.potential])
          }
          peak=Math.max(peak,Math.abs(z.vy-prior)*fps/100);prior=z.vy
        }
        if(!(maxLength<.005&&Number.isFinite(maxError)&&maxDrift<.005))throw Error('constraint '+JSON.stringify({example,hz,maxLength,maxError,maxDrift}))
        if(fps!==30&&JSON.stringify(history)!==JSON.stringify(results.at(-1).history))throw Error('clock drift')
        results.push({example,hz,fps,maxLength,maxDrift,maxError,loss,peak,history})
      }
      mode(false);breakaway=3;torque=1
      let z={v:0,t:0,work:0,y:1,loss:0}
      advance(z,.1,20,202,1);near(z.v,0)
      advance(z,.1,20,210,1);near(z.v,(210-196-1/R)/20*.1)
      return {checks,results}
    }""")
    page.goto(Path('lever.html').resolve().as_uri())
    results['lever']=page.evaluate("""()=>{
      const errors=[]
      for(const hz of [120,240,480])for(const direction of [-90,-45,0,28,90,'free','along']){
       const p=preset(),z=initial()
       if(direction==='free'){p.drive='mass';p.hinged=true;p.hanging=10}
       else if(direction==='along')p.parallel=true
       else p.direction=direction
       let err=0,maxSwing=0
       for(let i=0;i<2*hz;i++){
         step(p,z,null,1/hz);const q=mechanics(p,z)
         if(p.parallel&&(q.driveTorque!==0||z.work!==0))throw Error('collinear')
         maxSwing=Math.max(maxSwing,Math.abs(z.phi))
         err=Math.max(err,Math.abs(z.work-q.potential-q.motion-z.heat-z.impact))
       }
       if(!(err<(p.hinged?.001:1e-7))||p.hinged&&maxSwing<.01)throw Error(JSON.stringify({hz,direction,err,maxSwing}))
       errors.push({hz,direction,err,maxSwing})
      }
      return errors
    }""")
    chrome.close()
    assert not errors,errors
Path('review').mkdir(exist_ok=True)
Path('review/stability.json').write_text(json.dumps(results,indent=1),'utf8')
print('Atwood, slack, elastic stretch, friction, hinge and three clocks passed')
