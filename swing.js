// Planar cable solver. Distances are in display units (100 per metre).
let flex=false,wire=false,bodies=[],order=[],links=[],picked=0,hold=null,initial=null,carry=0,extra=0
const stepSize=1/240
let ropeMass=0,stretch=0
function flexEnergy(){
 let kinetic=0,potential=0,spring=0
 bodies.forEach((b,i)=>{
  const mass=Math.max(.1,massOf(b))
  kinetic+=(mass*(b.vx**2+b.vy**2)/2+(b.side?pulley*b.w**2/4:0))/10000
  potential+=mass*g*(initial.bodies[i].y-b.y)/100
 })
 if(stretch)links.forEach((l,i)=>{spring+=.5*links.length*(Math.min(0,l.slack)**2-Math.min(0,initial.slack[i])**2)/stretch})
 return {kinetic,potential:potential+spring,spring}
}
function body(x,y,kg,side=0,fixed=false){
 return {x,y,kg,side,fixed,vx:0,vy:0,w:0,angle:0}
}
function scenePlan(kind){
 const fixed=(x,y)=>body(x,y,0,1,true)
 bodies=[body(230,260,5),body(570,260,8),fixed(260,90),fixed(540,90)]
 if(kind==='multi')bodies=[body(160,220,4),body(640,220,6),fixed(190,93),body(295,302,9,-1),fixed(400,85),body(505,263,7,-1),fixed(610,93)]
 if(kind==='pend')bodies=[body(378,75,0,0,true),body(560,284,10)]
 if(kind==='empty')bodies=[body(212,253,5),body(588,253,5)]
 picked=kind==='pend'?1:0;extra=0;wire=false
 order=bodies.slice(2).map((_,i)=>i+2)
 configure()
}
const massOf=b=>b.kg+(b.side?pulley:0)+(b===bodies[0]||b===bodies[1]?ropeMass/2:0)
function tangent(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=30*(b.side-a.side)
 const phi=Math.atan2(dy,dx)-Math.asin(clamp(d/Math.max(.0001,Math.hypot(dx,dy)),-1,1))
 const u=Math.cos(phi),v=Math.sin(phi)
 return {u,v,phi,d,len:Math.max(0,dx*u+dy*v),x:a.x+30*a.side*v,y:a.y-30*a.side*u,X:b.x+30*b.side*v,Y:b.y-30*b.side*u}
}
function cable(){
 const chain=[0,...order,1]
 links=chain.slice(1).map((k,i)=>({a:bodies[chain[i]],b:bodies[k],slack:extra/(chain.length-1),imp:0}))
}
function snapshot(){
 return structuredClone({bodies,order,extra,pulley,torque,breakaway,ropeMass,stretch,picked,slack:links.map(l=>l.slack)})
}
function configure(plan){
 running=false;carry=0
 if(plan){
  const copy=structuredClone(plan)
  bodies=copy.bodies;order=copy.order;extra=copy.extra;pulley=copy.pulley;torque=copy.torque;breakaway=copy.breakaway??torque;picked=copy.picked
  ropeMass=copy.ropeMass??0;stretch=copy.stretch??0
 }
 for(const b of bodies)b.vx=b.vy=b.w=b.angle=0
 cable()
 if(plan?.slack?.length===links.length)links.forEach((l,i)=>l.slack=plan.slack[i])
 initial=snapshot();s={t:0,heat:0,impact:0,work:0,projection:0}
 for(const [id,value,unit,name] of [['ropeMass',ropeMass,'kg','ropeKG'],['stretch',stretch,'cm','stretchV']]){
  $(id).value=value;$(name).textContent=fa(value)+' '+unit;$(id).setAttribute('aria-valuetext',$(name).textContent)
 }
 controls()
}
function resetFlex(){wire=false;hold=null;configure(initial)}
function impulse(l,d){
 const {a,b,t}=l
 a.vx+=t.u*d*a.inv;a.vy+=t.v*d*a.inv;a.w+=d*a.rot
 b.vx-=t.u*d*b.inv;b.vy-=t.v*d*b.inv;b.w-=d*b.rot
}
function substep(dt){
 const contacts=[]
 const before=flexEnergy(),loss0=s.heat,work0=s.work
 let contact=false
 for(const b of bodies){
  const hand=hold?.moving&&hold.body===b&&!hold.add&&!hold.wire
  b.inv=b.fixed?0:1/Math.max(.1,massOf(b))
  b.rot=b.side?2/pulley:0 // w is surface speed along the routed rope
  b.brake=0;b.oldW=b.w;b.sliding=Math.abs(b.w)>1e-6
  b.r=b.side?30:b.fixed?11:25
  b.bottom=b.side&&b.kg?68:b.r
  const oldV=b.vx**2+b.vy**2
  if(hand){
   // A finite mouse servo lets the rope and contacts resist the hand.
   b.vx+=.32*(clamp((hold.x-b.x)*42,-540,540)-b.vx)
   b.vy+=.32*(clamp((hold.y-b.y)*42,-540,540)-b.vy)
   if(b.inv)s.work+=((b.vx**2+b.vy**2-oldV)/2-g*100*b.vy*dt)/(b.inv*10000)
  }else if(!b.inv)b.vx=b.vy=0
  else b.vy+=g*100*dt
 }
 for(let i=0;i<bodies.length;i++){
  const a=bodies[i]
  for(let j=0;j<i;j++){
   const b=bodies[j],dx=b.x-a.x,dy=b.y-a.y,D=Math.hypot(dx,dy),gap=D-a.r-b.r
   if(gap<7&&a.inv+b.inv>0)contacts.push({a,b,u:D?dx/D:1,v:D?dy/D:0,bias:Math.max(-120,gap/dt),imp:0})
  }
 }
 for(const l of links){
  const {a,b}=l
  l.t=tangent(a,b);l.den=a.inv+b.inv+a.rot+b.rot
  // Implicit Hooke law per span. Series compliance is the selected total.
  l.soft=stretch/(10000*links.length*dt*dt)
  l.bias=stretch?l.slack/dt:Math.max(-120,l.slack/dt)
  l.imp=l.slack>.01?0:l.imp*.9
  impulse(l,l.imp)
 }
 // Unilateral impulses. A slack span cannot push. Axle friction is bounded
 // by its torque, including the static case at zero angular speed.
 const cap=torque*100/R*dt,holdCap=staticTorque()*100/R*dt
 // Resolve sticking first. Only switch to kinetic friction if the fully
 // coupled sticking solution still has nonzero rim speed at the static limit.
 const iterations=holdCap>cap?144:48
 for(let k=0;k<iterations;k++){
  if(k===96)for(const b of bodies)if(b.rot&&Math.abs(b.w)>.00001)b.sliding=true
  for(const l of links){
   const {a,b,t,den}=l
   if(!den)continue
   const rate=(b.vx-a.vx)*t.u+(b.vy-a.vy)*t.v+b.w-a.w
   const old=l.imp
   l.imp=clamp(old+(rate-l.bias-l.soft*old)/(den+l.soft),0,20000)
   impulse(l,l.imp-old)
  }
  for(const b of bodies){
   if(b.rot&&holdCap){
    const was=b.brake,required=was-b.w/b.rot
    const bound=b.sliding?cap:holdCap
    b.brake=clamp(required,-bound,bound);b.w+=b.rot*(b.brake-was)
   }
   if(!b.inv)continue
   const vx=b.vx,vy=b.vy
   b.vy=clamp(b.vy,(b.r+5-b.y)/dt,(445-b.bottom-b.y)/dt)
   b.vx=clamp(b.vx,(b.r-b.x)/dt,(800-b.r-b.x)/dt)
   if(vx!==b.vx||vy!==b.vy)contact=true
  }
  for(const c of contacts){
   const {a,b,u,v}=c
   const old=c.imp
   c.imp=Math.max(0,old-((b.vx-a.vx)*u+(b.vy-a.vy)*v+c.bias)/(a.inv+b.inv))
   const d=c.imp-old
   a.vx-=d*u*a.inv;a.vy-=d*v*a.inv;b.vx+=d*u*b.inv;b.vy+=d*v*b.inv
  }
 }
 for(const b of bodies){
  s.heat+=Math.max(0,-b.brake*(b.oldW+b.w)/20000)
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.side*b.w*dt/30
  if(b.y>=445-b.bottom-.001)b.vx*=Math.exp(-5*dt)
 }
 for(const l of links){
  const {a,b,t}=l,q=tangent(a,b)
  const turn=Math.atan2(Math.sin(q.phi-t.phi),Math.cos(q.phi-t.phi))
  l.slack-=q.len-t.len-t.d*turn+(b.w-a.w)*dt
 }
 const after=flexEnergy()
 const lost=s.work-work0+before.kinetic+before.potential-after.kinetic-after.potential-(s.heat-loss0)
 if((contact||contacts.some(c=>c.imp))&&lost>0)s.impact+=lost
 else s.projection+=lost
 s.t+=dt
}
function stepFlex(dt){
 carry+=Math.min(.15,dt)
 while(carry+1e-12>=stepSize){substep(stepSize);carry=Math.max(0,carry-stepSize)}
}
function ropePath(l,t){
 const {x,y,X,Y}=t
 if(l.slack<.15)return 'L'+X+' '+Y
 // Fit a hanging curve to this span's available length.
 const dx=X-x,dy=Y-y
 let lo=0,hi=t.len+l.slack,side=Math.abs(dy)/(t.len||1)
 side=side**5*(x>400?1.5:-1.5)
 for(let i=0;i<11;i++){
  let h=(lo+hi)/2,L=0
  for(let j=0;j<12;j++){
   const v=4*h*(1-(2*j+1)/12)
   L+=Math.hypot(dx+v*side,dy+v)/12
  }
  if(L<t.len+l.slack)lo=h;else hi=h
 }
 return 'Q'+((x+X)/2+2*hi*side)+' '+((y+Y)/2+2*hi)+' '+X+' '+Y
}
function lineArt(){
 let d='',prev
 links.forEach((l,i)=>{
  const t=tangent(l.a,l.b)
  if(i){
   const side=l.a.side
   const turn=((t.phi-prev.phi)*side+Math.PI*2)%(Math.PI*2)
   d+=' A30 30 0 '+(turn>Math.PI?1:0)+' '+(side>0?1:0)+' '+t.x+' '+t.y
  }else d='M'+t.x+' '+t.y
  d+=' '+ropePath(l,t);prev=t
 })
 return '<g pointer-events="none">'+path(d,'#132b44',6)+path(d,'#bed1de',2).replace('<path','<path stroke-dasharray="4 6"')+'</g>'
}
const bodyName=i=>i===0?'سر اول':i===1?'سر دوم':(bodies[i].fixed?'ثابت ':'متحرک ')+fa(i-1)
function itemArt(b,i){
 const color=i===0?'#087e73':i===1?'#7047bc':'#135ba5'
 let art=''
 if(b.side){
  if(b.fixed)art+=rect(-6,-45,12,30,steel,4)
  art+=wheel(0,0,0).replace('#ffb823',b.fixed?'#ffb823':'#55baff').replace('class="spin"',`transform="rotate(${b.angle*180/Math.PI})"`)
  if(order.includes(i))art+=txt(0,5,fa(order.indexOf(i)+1),'white',14)
  if(b.kg)art+=rect(-4,28,8,14,steel)+rect(-27,37,54,31,color,7)+txt(0,58,fa(b.kg)+' kg','white',14)
 }else if(b.fixed)art+='<circle r="13" fill="#087e73" stroke="white" stroke-width="4"/>'
 else art+=rect(-30,-24,60,49,color,10)+rect(-26,-21,52,5,'#ffffff38',2)+txt(0,8,b.kg?fa(b.kg)+' kg':'＋','white',17)
 if(!b.side)art+=txt(b.x<400? -65:65,5,bodyName(i),steel,15)
 if(i===picked||i===hold?.target)art+='<circle r="37" fill="none" stroke="#1461d9" stroke-width="3" stroke-dasharray="6 4"/>'
 return `<g transform="translate(${b.x} ${b.y})" data-ball="${i}">${art}</g>`
}
function paintFlex(){
 const b=bodies[picked],A=bodies[0],B=bodies[1]
 const gap=links.reduce((a,l)=>a+Math.max(0,l.slack),0)
 const stats=[['ارتفاع سر اول',(445-A.y)/100,'m'],['ارتفاع سر دوم',(445-B.y)/100,'m'],['کشش سر اول',links[0].imp/(stepSize*100),'N'],['کشش سر دوم',links.at(-1).imp/(stepSize*100),'N']]
 $('readings').innerHTML=stats.map(([k,v,u])=>'<div>'+k+'<b>'+fa(v,meterDigits??2)+' <small>'+u+'</small></b></div>').join('')
 $('aim').hidden=true
 $('state').textContent=wire?'مسیر طناب':gap>1?'شل · '+fa(gap,0)+' cm':running?'در حرکت':s.t?'مکث':'آمادهٔ اجرا'
 refreshMeters()
 let art=''
 if(vectorsOn&&!wire){
  for(const l of links){
   const t=tangent(l.a,l.b)
   for(const [b,k] of [[l.a,1],[l.b,-1]]){
    if(b.fixed||l.imp<.001)continue
    const L=clamp(l.imp/stepSize/100,0,75)+26
    art+=`<g transform="translate(${b.x} ${b.y}) rotate(${Math.atan2(k*t.v,k*t.u)*180/Math.PI})">${path('M0 0H'+L,'#216af2',4)}<path d="M${L} 0l-10 6v-12Z" fill="#216af2"/></g>`
   }
  }
 }
 if(!document.getElementById('liveRig'))$('scene').innerHTML=background()+'<g id="liveRig"></g>'
 $('ruler').style.display=measureOn?'':'none'
 $('liveRig').innerHTML=art+bodies.map((b,i)=>i>1?itemArt(b,i):'').join('')+(wire?path('M'+[0,...order].map(i=>bodies[i].x+' '+bodies[i].y).join(' L')+(hold?.wire?' L'+hold.x+' '+hold.y:''),'#08775e',5).replace('<path','<path pointer-events="none"') :lineArt())+itemArt(A,0)+itemArt(B,1)
 $('tip').textContent=wire?'از سر اول به ترتیب روی قرقره‌ها بکش و در سر دوم رها کن، یا قرقره‌ها را یکی‌یکی انتخاب کن و پایان مسیر را بزن.':'وزنه را روی هر سر طناب یا قرقرهٔ آبی بینداز. برای تاب دادن، جسم را به کنار بکش و رها کن.'
 $('thread').textContent=wire?'پایان مسیر':'عبور طناب'
 $('thread').classList.toggle('active',wire)
 $('which').textContent='وزنهٔ '+bodyName(picked)
 $('kg').textContent=fa(b.kg)+' kg';$('bodyMass').value=b.kg
 $('bodyMass').disabled=b.fixed&&!!b.side
 for(const slider of [$('bodyMass'),$('extra')])slider.style.background='linear-gradient(to right,#2464ed '+slider.value/slider.max*100+'%,#dae4f1 0)'
 $('extra').value=extra;$('cm').textContent=fa(extra)+' cm'
 for(const [id,out] of [['extra','cm'],['bodyMass','kg']])$(id).setAttribute('aria-valuetext',$(out).textContent)
 $('mv').textContent=fa(b.kg)+' kg'
 $('less').disabled=!b.kg;$('more').disabled=b.kg>=50||b.fixed&&!!b.side
 $('attach').textContent=b.fixed?'آزاد کردن':'ثابت کردن'
 $('summary').textContent='حرکت دوبعدی • ارتفاع از مرکز وزنه • پیکان آبی نشان‌دهندهٔ کشش'
 const inspector=b.side?'<div class="tools"><button id="reverse">تغییر جهت</button><button id="cut">حذف قرقره</button></div>':''
 if($('inspector').innerHTML!==inspector)$('inspector').innerHTML=inspector
}
function flexMass(v,i=picked){
 const b=bodies[i]
 if(b.fixed&&b.side)return notice('برای افزودن بار، اول قرقره را آزاد کن')
 if(v>50)return notice('حداکثر ۵۰ کیلوگرم')
 picked=i;b.kg=clamp(v,0,50);b.fixed=false;configure()
}
function flexHelp(){
 show(`<h2>حرکت مستقل</h2>هر جسم جایگاه و سرعت خودش را دارد. سر سبز و سر بنفش را انتخاب کن و برای هرکدام جرم متفاوت بگذار. می‌توانی از سینی هم وزنه اضافه کنی. برای ساخت آونگ یکی از سرها را ثابت کن.
 <p>با دکمهٔ «دو متحرک» یک نمونهٔ آماده را امتحان کن. قرقره‌های آبی هرکدام بار جدا دارند و آزادانه حرکت می‌کنند. برای تغییر مسیر، «عبور طناب» را بزن و از سر اول تا سر دوم روی چرخ‌ها بکش. ترتیب و جهت پیچش حفظ می‌شوند.</p>
 «طناب اضافه» به طول مسیر فعلی اضافه می‌شود. در قسمت شل، کشش صفر است. در حالت مکث، تغییر جرم یا چیدمان آزمایش تازه‌ای از همان وضعیت می‌سازد. بازنشانی به ابتدای آزمایش برمی‌گردد.
 <p>مدل دوبعدی با گام ۱/۲۴۰ ثانیه و اصطکاک محورها حل می‌شود. جرم درج‌شده روی هر قرقرهٔ آبی، جرم بار اضافی است. قرقره دیسکی با شعاع ۳۰ سانتی‌متر است. گیرهٔ خالی ۱۰۰ گرم است. افتادگی طناب به‌صورت منحنی تقریبی نمایش داده می‌شود. در حالت پیش‌فرض طناب جرم ندارد، در شیار می‌ماند و گره نمی‌خورد. برخوردها تقریبی‌اند.</p>`)
}
function enterFlex(){
 flex=true;wire=false;pulley=1;breakaway=torque=ropeMass=stretch=0
 document.body.classList.add('swing');$('swingPanel').hidden=false
 $('pm').min='.5';$('pm').step='.5'
 $('scene').innerHTML=''
 scenePlan('twins')
}
function leaveFlex(){
 flex=false;hold=null;wire=false;running=false
 document.body.classList.remove('swing');$('swingPanel').hidden=true
 $('pm').min=0;$('pm').step=.1
}
function flexReport(save){
 pause()
 const key='swingReadings'
 let data=[]
 try{data=JSON.parse(localStorage[key]||'[]')}catch{}
 if(save){
  data.push([s.t,...bodies.slice(0,2).flatMap((b,i)=>[b.kg,(445-b.y)/100,Math.hypot(b.vx,b.vy)/100,links[i?links.length-1:0].imp/stepSize/100])])
  try{localStorage[key]=JSON.stringify(data)}catch{notice('ذخیره در این مرورگر ممکن نشد')}
 }
 const columns=['زمان','جرم ۱','ارتفاع ۱','سرعت ۱','کشش ۱','جرم ۲','ارتفاع ۲','سرعت ۲','کشش ۲']
 show('<h2>حرکت مستقل</h2>زمان برحسب ثانیه، جرم برحسب کیلوگرم، ارتفاع برحسب متر، سرعت برحسب متر بر ثانیه و کشش برحسب نیوتن است.'+(data.length?'<table><tr>'+columns.map(k=>'<th>'+k+'</th>').join('')+'</tr>'+data.map(row=>'<tr>'+row.map(v=>'<td>'+fa(v)+'</td>').join('')+'</tr>').join('')+'</table><button id="out">دریافت CSV</button>':'<p>با «ثبت داده» اولین مشاهده را ثبت کن.</p>'))
 if(data.length)$('out').onclick=()=>{const a=document.createElement('a');a.download='swing.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+columns.join(',')+'\n'+data.map(row=>row.join(',')).join('\n')]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
function initFlex(){
 $('swingMode').onclick=()=>{if(!flex)enterFlex()}
 $('railMode').onclick=()=>{if(flex){leaveFlex();F=105;direct=true;rebuild()}}
 $('bodyMass').oninput=e=>flexMass(+e.target.value)
 $('ropeMass').oninput=e=>{ropeMass=+e.target.value;configure()}
 $('stretch').oninput=e=>{stretch=+e.target.value;configure()}
 $('extra').oninput=e=>{extra=+e.target.value;configure()}
 const actions={
  twins:()=>scenePlan('twins'),multi:()=>scenePlan('multi'),pend:()=>scenePlan('pend'),empty:()=>scenePlan('empty'),
  sample:()=>scenePlan('multi'),ideal:()=>{pulley=.5;breakaway=torque=ropeMass=stretch=0;configure()},
  help:flexHelp,theory:flexHelp,save:()=>flexReport(true),notes:()=>flexReport(false),
  less:()=>flexMass(bodies[picked].kg-1),more:()=>flexMass(bodies[picked].kg+1),
  attach:()=>{const b=bodies[picked];b.fixed=!b.fixed;if(b.fixed)b.kg=0;configure()},
  thread:()=>{wire=!wire;if(wire)order=[];configure()},
  undo:()=>{order.pop();configure()},
  reverse:()=>{bodies[picked].side*=-1;configure()},
  cut:()=>{bodies.splice(picked,1);order=order.filter(i=>i!==picked).map(i=>i>picked?i-1:i);picked=0;configure()},
  keep:()=>{try{localStorage.swingPlan=JSON.stringify(snapshot());notice('طرح ذخیره شد')}catch{notice('ذخیره ممکن نشد')}},
  restore:()=>{try{const plan=JSON.parse(localStorage.swingPlan);wire=false;configure(plan)}catch{notice('هنوز طرحی ذخیره نشده است')}}
 }
 document.addEventListener('click',e=>{
  if(!flex)return
  const el=e.target.closest('button')
  if(!el)return
  if('add' in el.dataset){e.stopImmediatePropagation();if(e.detail===0)flexMass(bodies[picked].kg+(+el.dataset.add));return}
  if(Object.hasOwn(actions,el.id)){e.stopImmediatePropagation();actions[el.id]()}
 },true)
 for(const id of ['pm','friction'])$(id).addEventListener('input',e=>{
  if(!flex)return
  e.stopImmediatePropagation()
  if(id==='pm')pulley=+e.target.value;else {torque=+e.target.value;breakaway=staticTorque()}
  configure()
 },true)
 function near(q,r=48){
  let best=-1
  bodies.forEach((b,i)=>{const d=Math.hypot(b.x-q.x,b.y-q.y);if(d<r){r=d;best=i}})
  return best
 }
 function addNode(i){if(i>1&&!order.includes(i))order.push(i)}
 document.addEventListener('pointerdown',e=>{
  if(!flex||hold||e.button!==0)return
  const el=e.target.closest('[data-new],[data-ball],[data-add]')
  if(!el)return
  e.preventDefault();pause()
  const fresh='new' in el.dataset,add=+el.dataset.add,q=point(e)
  if(fresh){
   if(bodies.length>=14)return notice('تا ۱۲ قرقره جا می‌گیرد')
   const moving=+el.dataset.new
   bodies.push(body(125+42*bodies.length,moving?220:95,0,moving?-1:1,!moving))
   picked=bodies.length-1
  }else if(!add)picked=+el.dataset.ball
  const b=bodies[picked]
  hold={id:e.pointerId,x:b.x,y:b.y,from:q,px:b.x,py:b.y,body:b,add,fresh,wire:wire&&!fresh&&!add,target:-1}
  if(hold.wire){if(picked===0)order=[];addNode(picked)}
  document.body.setPointerCapture(e.pointerId)
  if(fresh)cable()
  paintFlex()
 })
 document.addEventListener('pointermove',e=>{
  if(!hold||e.pointerId!==hold.id)return
  const q=point(e),h=hold,dx=q.x-h.from.x,dy=q.y-h.from.y,b=h.body
  if(!h.moving&&Math.hypot(dx,dy)<4)return
  h.moving=true
  h.x=clamp(h.fresh||h.wire?q.x:h.px+dx,35,765)
  h.y=clamp(h.fresh||h.wire?q.y:h.py+dy,43,b.side&&b.kg?377:412)
  if(h.add){
   h.target=near(q,68)
   Object.assign($('ghost').style,{background:palette[h.add],display:'block',left:e.clientX+'px',top:e.clientY+'px'})
   $('ghost').textContent=fa(h.add)+' kg'
  }else if(h.wire)addNode(near(q,38))
  else if(b.fixed||h.fresh||wire){b.x=h.x;b.y=h.y;cable()}
  else if(!running){last=performance.now();running=true;controls()}
  paintFlex()
 })
 function finish(e){
  if(!hold||hold.id!==e.pointerId)return
  const h=hold
  if(running)tick()
  hold=null;$('ghost').style.display='none'
  if(h.add){
   const i=h.moving?h.target:picked
   if(i>=0)flexMass(bodies[i].kg+h.add,i);else notice('وزنه را روی سر طناب یا قرقرهٔ آبی رها کن')
  }else if(h.wire){
   if(picked===1||h.moving&&near(h)===1)wire=false
   configure()
  }else if(h.fresh||h.moving&&(h.body.fixed||wire))configure()
  else if(h.moving){
   const b=h.body,f=Math.max(1,Math.hypot(b.vx,b.vy)/360)
   b.vx/=f;b.vy/=f
  }
  controls()
 }
 document.addEventListener('pointerup',finish)
 document.addEventListener('pointercancel',finish)
 window.addEventListener('blur',()=>{if(hold)finish({pointerId:hold.id})})
}
