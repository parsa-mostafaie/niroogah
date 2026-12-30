let building=false,parts=[],route=[],anchor={x:430,y:65,mv:false},selected=-1,threading=false,limit=2,tool=null
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const pos=(p,h)=>({...p,y:p.y-(p.mv?100*h:0)})
// Common tangents between signed circles. Transport the tangential rope
// velocity across each moving contact, per unit upward carriage speed.
function geometry(h){
 const chain=[{...pos(anchor,h),side:0},...route.map(i=>pos(parts[i],h))]
 let lines=[],ratio=0,spin=[],d='',length=0
 for(let j=1;j<chain.length;j++){
  const a=chain[j-1],b=chain[j],dx=b.x-a.x,dy=b.y-a.y
  const phi=Math.atan2(dy,dx)-Math.asin(clamp(30*(b.side-a.side)/Math.max(.001,Math.hypot(dx,dy)),-1,1))
  const x=Math.cos(phi),y=Math.sin(phi)
  const u=a.x+30*a.side*y,v=a.y-30*a.side*x,X=b.x+30*b.side*y,Y=b.y-30*b.side*x
  lines.push({u,v,X,Y,x,y});length+=Math.hypot(X-u,Y-v)
 }
 if(lines.length){
  ratio=anchor.mv?-lines[0].y:0
  d='M'+anchor.x+' '+chain[0].y
  lines.forEach((l,i)=>{
   const p=chain[i+1],next=lines[i+1]||{x:0,y:1}
   const angle=((Math.atan2(next.y,next.x)-Math.atan2(l.y,l.x))*p.side+Math.PI*2)%(Math.PI*2)
   length+=angle*30
   d+='L'+l.X+' '+l.Y+' A30 30 0 '+(angle>Math.PI?1:0)+' '+(p.side>0?1:0)+' '+(p.x+30*p.side*next.y)+' '+(p.y-30*p.side*next.x)
   const k=(ratio+(p.mv?l.y:0))*p.side
   spin.push(k);ratio=k*p.side-(p.mv?next.y:0)
  })
 }
 return {ratio,spin,d,length:length/100,end:chain.at(-1),lines}
}
function mechanics(h){
 const {spin,ratio}=geometry(h),M=m+pulley*parts.filter(p=>p.mv).length
 const inertia=M+pulley*.5*spin.reduce((v,k)=>v+k*k,0)
 const factor=spin.reduce((v,k)=>v+Math.abs(k),0)/R
 const drag=torque*factor,threshold=staticTorque()*factor
 return {ratio,M,inertia,drag,threshold,up:ratio>.02?(M*g+threshold)/ratio:0,down:ratio>.02?Math.max(0,(M*g-threshold)/ratio):0}
}
function takeup(h){return geometry(0).length-geometry(h).length}
function invert(length){
 if(length<=0)return 0
 if(length>=takeup(limit))return limit
 let lo=0,hi=limit
 for(let i=0;i<22;i++){let mid=(lo+hi)/2;if(takeup(mid)<length)lo=mid;else hi=mid}
 return (lo+hi)/2
}
function ready(){return !threading&&route.length&&!parts[route.at(-1)].mv&&limit>0}
function recalc(){
 limit=0;let previous=null
 if(!route.length||parts[route.at(-1)].mv)return
 for(let i=0;i<=200;i++){
  const h=i/100,ps=parts.map(p=>pos(p,h)),geom=geometry(h)
  if(previous!==null&&Math.abs(geom.length-previous)>.3)break
  previous=geom.length
  if(geom.ratio<=.05||ps.some((p,j)=>p.y<35||ps.some((q,k)=>k!==j&&Math.hypot(q.x-p.x,q.y-p.y)<60-.001)))break
  if(ps.some(p=>Math.hypot(p.x-anchor.x,p.y-pos(anchor,h).y)<31))break
  if(ps.some(p=>!p.mv&&Math.abs(p.x-380)<138&&p.y>329-h*100))break
  if(geom.lines.some((l,j)=>ps.some((p,k)=>{
   if(k===route[j]||k===route[j-1])return false
   const t=clamp((p.x-l.u)*l.x+(p.y-l.v)*l.y,0,Math.hypot(l.X-l.u,l.Y-l.v))
   return Math.hypot(l.u+t*l.x-p.x,l.v+t*l.y-p.y)<29.9
  })))break
  limit=h
 }
}
// Generalized coordinate h. The kinetic energy is J(h)*v²/2.
function integrateBench(dt){
 if(!ready())return
 while(dt>1e-10){
  const step=Math.min(dt,1/360),p=mechanics(s.y),net=p.ratio*F-p.M*g
  if(!s.v&&(Math.abs(net)<=p.threshold+1e-11||s.y===0&&net<0||s.y===limit&&net>0)){s.t+=dt;return}
  const grad=(mechanics(s.y+.0001).inertia-mechanics(s.y-.0001).inertia)/.0002
  const dir=Math.sign(s.v)||Math.sign(net)
  const a=(net-dir*p.drag-.5*grad*s.v*s.v)/p.inertia

  // Stop before reversing so the friction direction can be re-evaluated.
  const stop=s.v*a<0?-s.v/a:Infinity
  let h=Math.min(step,stop)
  let y=clamp(s.y+h*(s.v+.5*a*h),0,limit)
  const K=.5*p.inertia*s.v*s.v
  const startLength=geometry(s.y).length
  function balance(end){
   const next=mechanics(end)
   const work=F*(startLength-geometry(end).length)
   const loss=.5*(p.drag+next.drag)*Math.abs(end-s.y)
   const energy=K+work-loss-p.M*g*(end-s.y)
   return {work,loss,energy,inertia:next.inertia}
  }
  // Correct the velocity using actual rope work and position-dependent inertia.
  let result=balance(y),rest=false
  if(h===stop&&Math.abs(result.energy)<1e-12)rest=true
  for(let i=0;i<5&&!rest&&result.energy>=0;i++){
   const speed=Math.sqrt(2*result.energy/result.inertia)
   const next=clamp(s.y+.5*step*(s.v+dir*speed),0,limit)
   if(Math.abs(next-y)<1e-13)break
   y=next;result=balance(y)
  }
  if(result.energy<0){
   let lo=s.y,hi=y
   for(let i=0;i<36;i++){
    const mid=(lo+hi)/2
    if(balance(mid).energy>=0)lo=mid
    else hi=mid
   }
   y=lo;result=balance(y);rest=true
  }
  s.work+=result.work;s.loss+=result.loss
  const impact=y===(dir>0?limit:0)
  // Only consume the time up to the event. Re-evaluate static friction after it.
  h=step
  const speedSum=Math.abs(s.v)+(rest?0:Math.sqrt(2*result.energy/result.inertia))
  if((impact||rest)&&speedSum>0)h=Math.min(step,2*Math.abs(y-s.y)/speedSum)
  if(impact){s.loss+=result.energy;s.impact=(s.impact||0)+result.energy}
  s.v=impact||rest||result.energy<1e-14?0:dir*Math.sqrt(2*result.energy/result.inertia)
  s.y=y;s.t+=h;dt-=h
 }
}
function setBuilder(on){
 if(!on&&flex)leaveFlex();building=on
 $('bench').hidden=$('inspector').hidden=!on;$('presets').hidden=on
 document.body.classList.toggle('building',on)
}
function sample(){
 anchor={x:430,y:64,mv:false}
 parts=[{x:460,y:280,mv:true,side:-1},{x:520,y:67,mv:false,side:1}]
 selected=0;route=[0,1];threading=false
}
function rebuild(){
 recalc();reset()
}
function benchHelp(){
 show(`<h2>ساخت دستگاه</h2>قرقره‌ها را از نوار ابزار به صحنه بکش. آبی‌ها به کفهٔ هدایت‌شده وصل‌اند و همراه هم بالا و پایین می‌روند. قرقرهٔ نارنجی روی پایهٔ ثابت می‌چرخد. محل گره سبز را جابه‌جا کن یا آن را به کفه ببند.
 <p>«عبور طناب» را بزن و از گره به ترتیب روی قرقره‌ها بکش یا یکی‌یکی انتخابشان کن. از قرقرهٔ ثابت خارج شو و «پایان مسیر» را بزن. برای عوض کردن سمت پیچش، قرقره را انتخاب کن و «تغییر جهت» را بزن.</p>
 مزیت لحظه‌ای از تغییر طول مسیر مماس بر قرقره‌ها نسبت به ارتفاع محاسبه می‌شود. در مسیرهای مورب با ارتفاع تغییر می‌کند. کفه فقط عمودی حرکت می‌کند. طناب بدون لغزش و بی‌جرم، قرقره‌ها دیسک یکنواخت و برخوردها ناکشسان‌اند. مسیر در اولین مانع یا از بین رفتن مزیت بالابر محدود می‌شود. هر قرقره یک بار در مسیر قرار می‌گیرد.`)
}
function renderBench(){
 const geo=geometry(s.y),p=mechanics(s.y),a=pos(anchor,s.y),y=301-s.y*100
 const end=geo.end,x=end.x+end.side*30,gy=Math.max(end.y+44,direct?gripY:190+178*Math.sqrt(F/600))
 let svg=background()
 if(!measureOn)svg+='<style>#ruler{display:none}</style>'
 const load=`<g transform="translate(0 ${y})"><g id="tray" data-grab="tray">${rect(268,106,224,38,steel,8)}${rect(270,106,220,32,'#057979',6)}${txt(380,131,fa(m)+' kg','white',20)}</g><g id="cargo">${cargo()}</g></g>`
 for(const pt of [...parts,anchor]){
  let q=pos(pt,s.y)
  if(q.mv)svg+=path('M'+q.x+' '+q.y+'L380 '+(y+117),'#36739d',6)
  else svg+=rect(q.x-5,q.y-5,10,10,steel)
 }
 svg+=load
 parts.forEach((pt,i)=>{
  const q=pos(pt,s.y),idx=route.indexOf(i)
  svg+=`<g data-node="${i}"><circle cx="${q.x}" cy="${q.y}" r="35" fill="${pt.mv?'#228afa':'#ffb024'}" stroke="${i===selected?'#164be3':'white'}" stroke-width="3"/>${wheel(q.x,q.y,0).replace('#ffb823',pt.mv?'#67cbff':'#ffb823').replace('class="spin"',`transform="rotate(${(geo.spin[idx]||0)*s.y*180/(R*Math.PI)})"`)}${txt(q.x,q.y+6,idx<0?'':fa(idx+1),'white',16).replace('<text','<text stroke="#152945" stroke-width="3" paint-order="stroke"')}</g>`
 })
 if(route.length)svg+=`<g pointer-events="none">${path(geo.d,steel,6)}${path(geo.d,'#e9f4f9',2).replace('<path','<path stroke-dasharray="4 5"')}</g>`
 svg+=`<g data-node="-1"><circle cx="${a.x}" cy="${a.y}" r="14" fill="#008565" stroke="white" stroke-width="4"/>${txt(a.x,a.y+5,'●','white',13)}</g>`
 if(ready()&&!threading){
  svg+=`<g data-grab="pull">${path('M'+x+' '+end.y+'V'+gy,steel,6)}${path('M'+x+' '+end.y+'V'+gy,'transparent',31)}<g id="grip" transform="translate(${x} ${gy})"><circle r="30" fill="#ffffff85"/>${rect(-33,-14,66,30,'#d45512',10)}${rect(-33,-16,66,26,'#ff912a',9)}${txt(0,5,'↓',steel,23)}</g></g>`
  if(vectorsOn)svg+=`<g pointer-events="none">${rect(111,y+57,143,67,'#ffffffea',10)}${txt(182,y+82,'↑ '+fa(p.M*g+p.M*(Math.abs(p.ratio*F-p.M*g)<=p.threshold&&!s.v?0:(p.ratio*F-p.M*g-(Math.sign(s.v)||Math.sign(p.ratio*F-p.M*g))*p.drag)/p.inertia))+' N','#185adb')}${txt(182,y+110,'↓ '+fa(p.M*g)+' N','#bf4022')}</g>`
 }
 $('scene').innerHTML=svg
 $('tip').textContent=threading?'از گره سبز شروع کن. قرقره‌ها را به ترتیب لمس کن و مسیر را روی یک قرقرهٔ ثابت تمام کن.':!route.length?'قرقره‌ها را به صحنه بکش. سپس «عبور طناب» را بزن.':parts[route.at(-1)].mv?'خروجی باید روی قرقرهٔ ثابت باشد. یک ثابت به مسیر اضافه کن.':!ready()?'مسیر قابل حرکت نیست. فاصله، جهت پیچش، محل گره و اتصال به بار را بررسی کن.':'دستهٔ نارنجی را بکش و رها کن. دامنهٔ صعود '+fa(limit)+' متر است. برای مسیر جدید «عبور طناب» را بزن.'
 $('thread').textContent=threading?'پایان مسیر':'عبور طناب'
 $('attach').textContent=anchor.mv?'گره روی پایه':'گره روی کفه'
 $('thread').classList.toggle('active',threading)
 const pt=parts[selected]
 const html=pt?`<b>قرقرهٔ ${pt.mv?'متحرک':'ثابت'}</b><div class="tools"><button id="flip">تغییر جهت</button><button id="swap">تبدیل به ${pt.mv?'ثابت':'متحرک'}</button><button id="remove">حذف</button></div>`:'گره سبز را جابه‌جا کن یا یک قرقره را انتخاب کن.'
 if($('inspector').innerHTML!==html)$('inspector').innerHTML=html
}

function initBench(){
 sample()
 $('keep').onclick=()=>{
  try{localStorage.niroogahPlan=JSON.stringify({parts,route,anchor,blocks,pulley,torque,breakaway});notice('طرح روی این مرورگر ذخیره شد')}
  catch{notice('ذخیره‌سازی در این مرورگر فعال نیست')}
 }
 $('restore').onclick=()=>{
  try{
   const plan=JSON.parse(localStorage.niroogahPlan)
   parts=plan.parts;route=plan.route;anchor=plan.anchor;blocks=plan.blocks
   pulley=plan.pulley;torque=plan.torque;breakaway=plan.breakaway??torque;m=blocks.reduce((a,b)=>a+b,5)
   selected=-1;threading=false;rebuild()
  }catch{notice('طرح ذخیره‌شده‌ای پیدا نشد')}
 }
 $('build').onclick=()=>{
  if(building)return
  mode(false);setBuilder(true);n=0;F=105;enterFlex()
 }
 $('sample').onclick=()=>{sample();rebuild()}
 $('empty').onclick=()=>{parts=[];route=[];selected=-1;anchor={x:300,y:80,mv:false};threading=false;rebuild()}
 $('undo').onclick=()=>{route.pop();rebuild()}
 $('attach').onclick=()=>{anchor=anchor.mv?{x:300,y:80,mv:false}:{x:380,y:298,mv:true};rebuild()}
 $('thread').onclick=()=>{threading=!threading;if(threading)route=[];rebuild()}
 $('inspector').onclick=e=>{
  const pt=parts[selected]
  if(!pt)return
  if(e.target.id==='flip')pt.side*=-1
  else if(e.target.id==='swap'){pt.mv=!pt.mv;pt.side*=-1}
  else if(e.target.id==='remove'){
   parts.splice(selected,1);route=route.filter(i=>i!==selected).map(i=>i>selected?i-1:i);selected=-1
  }else return
  rebuild()
 }
 function connect(i){
  if(i<0||route.includes(i))return
  route.push(i);selected=i
 }
 document.addEventListener('pointerdown',e=>{
  if(flex||!building||tool||dragging||e.button!==0)return
  const el=e.target.closest('[data-node],[data-new]')
  if(!el)return
  e.preventDefault()
  const fresh='new' in el.dataset
  if(fresh){
   if(parts.length>=12)return notice('تا ۱۲ قرقره جا می‌گیرد')
   const mv=!!+el.dataset.new
   parts.push({x:170+parts.length%6*82,y:mv?264:92,mv,side:mv?-1:1})
  }
  selected=fresh?parts.length-1:+el.dataset.node
  const pt=parts[selected]||anchor,q=point(e)
  tool={id:e.pointerId,x:q.x,y:q.y,px:pt.x,py:pt.y,fresh,wire:threading&&!fresh,origin:selected}
  if(tool.wire){
   if(selected<0)route=[]
   else connect(selected)
  }
  document.body.setPointerCapture(e.pointerId)
  rebuild()
 })
 document.addEventListener('pointermove',e=>{
  if(!tool||tool.id!==e.pointerId)return
  const q=point(e),dx=q.x-tool.x,dy=q.y-tool.y
  if(Math.abs(dx)+Math.abs(dy)<3)return
  if(tool.wire){
   parts.forEach((p,i)=>{if(Math.hypot(p.x-q.x,p.y-q.y)<37)connect(i)})
   renderBench()
   const last=parts[route.at(-1)]||anchor
   $('scene').insertAdjacentHTML('beforeend',path('M'+last.x+' '+last.y+'L'+q.x+' '+q.y,'#087f61',4).replace('<path','<path stroke-dasharray="7 5"'))
  }else{
   const p=parts[tool.origin]||anchor
   p.x=clamp(tool.fresh?q.x:tool.px+dx,63,737)
   p.y=clamp(tool.fresh?q.y:tool.py+dy,43,401)
   recalc();update()
  }
 })
 function done(e){
  if(!tool||tool.id!==e.pointerId)return
  if(tool.wire&&route.length&&tool.origin<0&&!parts[route.at(-1)].mv)threading=false
  tool=null;rebuild()
 }
 document.addEventListener('pointerup',done)
 document.addEventListener('pointercancel',done)
}

