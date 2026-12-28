// SI, x measured from the left end. Positive rotation is clockwise.
let gravity=9.8, meterDigits=null, stopTime=Infinity
const lengthM=2, limitAngle=Math.PI/9, dt=1/240
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
function preset(i=0){
  return {
    pivot:[1,.15,.15][i], effort:[.15,1.85,.75][i],
    loads:[{x:[1.6,.75,1.85][i],m:[10,10,3][i]}],
    direction:0, parallel:false, hinged:false, beam:2, static:4, kinetic:2, ideal:false,
    drive:'force', force:[80,-50,-130][i], hanging:7
  }
}
function initial(){
  return {angle:0,w:0,phi:0,spin:0,t:0,work:0,heat:0,impact:0}
}
function mechanics(p,s,target=null){
  const c=Math.cos(s.angle), arm=p.effort-p.pivot, r=lengthM/2-p.pivot
  const beam=p.ideal?0:p.beam, mass=p.drive==='mass'?p.hanging:0
  let I=beam*(lengthM**2/12+r*r)+mass*arm*arm, left=0,right=0
  function add(d,f){
    if(d<0)left+=d*f*c
    else right+=d*f*c
  }
  for(const {m,x} of p.loads){
    const d=x-p.pivot
    I+=m*d*d
    add(d,m*gravity)
  }
  const loadMoment=(left+right)/c
  add(r,beam*gravity)
  let F=p.force
  if(p.drive==='mass')F=mass*gravity
  if(p.drive==='hand'){
    // Bounded vertical velocity servo with a finite force ceiling.
    const v=clamp(16*(target-arm*Math.sin(s.angle)),-1.5,1.5)
    F=target===null?0:clamp((v-arm*c*s.w)*Math.min(350,.3*I/(dt*(arm*c)**2)),-500,500)
  }
  const along=p.drive==='force'&&p.parallel
  const tilt=p.drive==='force'?(along?Math.PI/2-s.angle:(p.direction||0)*Math.PI/180):0
  const projected=along?0:Math.cos(s.angle+tilt)
  const driveTorque=arm*F*projected
  if(arm<0)left+=driveTorque
  else right+=driveTorque
  const raw=left+right, k=p.ideal?0:p.kinetic, threshold=p.ideal?0:p.static
  const held=!s.w && Math.abs(raw)<=threshold+1e-10
  let net=held?0:raw-k*(Math.sign(s.w)||Math.sign(raw))
  const blocked=!s.w && s.angle*Math.sign(net)>=limitAngle
  if(blocked)net=0
  const sine=Math.sin(s.angle), output=-loadMoment*sine, potential=output-beam*gravity*r*sine
  // A falling beam is also an energy source. Suppress the simple efficiency
  // ratio when it would attribute stored energy to the effort.
  const efficiency=s.work>1e-8 && output>=0 && potential>=output-1e-9 ? 100*output/s.work : null
  const normal=arm*projected
  const base={I,F,left,right,raw,net,held,blocked,k,arm,output,potential,efficiency,tilt,normal,along,driveTorque,
    ma:Math.abs(normal/((p.loads[0].x-p.pivot)*c)),motion:.5*I*s.w*s.w}
  if(mass&&p.hinged)return coupled(base,s,mass,threshold)
  return base
}
function step(p,s,target=null,hStep=dt){
  if(p.drive==='mass'&&p.hinged){
    // Resolve the short pendulum and impact impulses inside the 240 Hz clock.
    const end=s.t+hStep
    for(let i=0;i<4;i++)jointStep(p,s,hStep/4)
    s.t=end
    return
  }
  s.t+=hStep
  // Split the fixed step at a reversal or an impact. For each monotone
  // segment, average torque over the swept angle so work equals ΔK.
  let remaining=hStep
  while(remaining>1e-12){
    const q=mechanics(p,s,target)
    if(!s.w&&!q.net)return
    const dir=Math.sign(s.w)||Math.sign(q.net), start=s.angle
    const moment=(q.raw-q.driveTorque)/Math.cos(start)
    const bound=dir*limitAngle-start
    let a=q.net/q.I, h, travel, rest, impact
    for(let i=0;i<6;i++){
      const stop=s.w*a<0?-s.w/a:Infinity
      h=Math.min(remaining,stop)
      rest=stop<=remaining
      travel=h*(s.w+.5*h*a)
      impact=dir*(travel-bound)>=0
      if(impact)travel=bound
      // sin(end) - sin(start) divided by the angular displacement.
      const half=travel/2
      const avg=Math.cos(start+half)*(half?Math.sin(half)/half:1)
      const effort=q.along?0:q.F*q.arm*Math.cos(start+half+q.tilt)*(half?Math.sin(half)/half:1)
      a=(moment*avg+effort-dir*q.k)/q.I
    }
    const dy=2*Math.sin(travel/2)*Math.cos(start+travel/2)
    const heat=q.k*Math.abs(travel)
    const input=q.along?0:q.F*q.arm*2*Math.sin(travel/2)*Math.cos(start+travel/2+q.tilt)
    const K=Math.max(0,q.motion+moment*dy+input-heat)
    const speed=Math.sqrt(2*K/q.I)
    s.work+=input
    s.heat+=heat
    s.angle=impact?dir*limitAngle:start+travel
    if(impact){
      if(travel)h=2*Math.abs(travel)/(Math.abs(s.w)+speed)
      s.impact+=K
    }
    s.w=rest||impact?0:dir*speed
    remaining-=h
  }
}
// Freely hinged driver. phi is measured from downward vertical towards +x.
// Eliminate the pendulum acceleration from the symmetric 2 × 2 mass matrix.
const rod=.25
function coupled(q,s,m,threshold){
  const B=-m*q.arm*rod*Math.sin(s.angle+s.phi),J=m*rod**2
  const cross=m*q.arm*rod*Math.cos(s.angle+s.phi)
  const rhs=cross*s.w**2-m*gravity*rod*Math.sin(s.phi)
  const effective=q.I-B**2/J
  const raw=q.raw+cross*s.spin**2-B*rhs/J
  const held=!s.w&&Math.abs(raw)<=threshold+1e-10
  const free=held?0:raw-q.k*(Math.sign(s.w)||Math.sign(raw))
  const blocked=!s.w&&s.angle*Math.sign(free)>=limitAngle
  const net=blocked?0:free,alpha=net/effective
  const motion=q.motion+B*s.w*s.spin+.5*J*s.spin**2
  return {...q,B,J,net,held,blocked,motion,alpha,beta:(rhs-B*alpha)/J}
}
function jointStep(p,s,h){
  const height=z=>(p.effort-p.pivot)*Math.sin(z.angle)+rod*Math.cos(z.phi)
  const y0=height(s)
  let left=h
  while(left>1e-10){
    const q=mechanics(p,s)
    const stop=s.w*q.alpha<0?-s.w/q.alpha:Infinity
    let tick=Math.min(left,stop),delta
    const atMid=t=>mechanics(p,{...s,angle:s.angle+s.w*t/2,phi:s.phi+s.spin*t/2,
      w:s.w+q.alpha*t/2,spin:s.spin+q.beta*t/2})
    let mid=atMid(tick)
    delta=tick*(s.w+mid.alpha*tick/2)
    const hit=Math.abs(s.angle+delta)>=limitAngle&&delta!==0
    if(hit){
      const bound=Math.sign(delta)*limitAngle-s.angle
      let lo=0,hi=tick
      for(let j=0;j<24;j++){
        const t=(lo+hi)/2
        if(Math.abs(t*(s.w+atMid(t).alpha*t/2))<Math.abs(bound))lo=t
        else hi=t
      }
      tick=hi;mid=atMid(tick);delta=bound
    }
    s.angle+=delta;s.phi+=tick*(s.spin+mid.beta*tick/2)
    s.w+=tick*mid.alpha;s.spin+=tick*mid.beta
    s.heat+=Math.abs(delta)*q.k
    if(hit){
      const end=mechanics(p,s)
      s.spin+=end.B*s.w/end.J
      s.impact+=.5*(end.I-end.B**2/end.J)*s.w**2
      s.w=0
    }else if(tick===stop)s.w=0
    left-=tick
  }
  s.work+=p.hanging*gravity*(height(s)-y0)
  s.t+=h
}
function challenge(i){
  const p=preset()
  Object.assign(p,{beam:0,static:0,kinetic:0,effort:0})
  if(i===0)Object.assign(p,{drive:'mass',hanging:3,loads:[{x:1.75,m:8}]})
  if(i===1)Object.assign(p,{force:40,effort:.35,loads:[{x:1.8,m:10}]})
  if(i===2)Object.assign(p,{force:49,static:5,kinetic:3,loads:[{x:1.5,m:10}]})
  return p
}
function solved(i,p,s,answers){
  const q=mechanics(p,s)
  if(i===0)return s.t>=.5 && !s.w && !s.angle && q.held && answers[0]===p.loads[0].m
  if(i===1)return p.force<=40 && -(p.loads[0].x-p.pivot)*Math.sin(s.angle)>=.1
  const minimum=Math.floor((p.loads[0].m*gravity*(p.loads[0].x-p.pivot)+p.static)/Math.abs(q.arm))+1
  return s.angle===-limitAngle && p.force===minimum && Math.abs(answers[0]-s.work)<.051 &&
    Math.abs(answers[1]-q.efficiency)<.051
}
