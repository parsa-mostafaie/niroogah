const $=id=>document.getElementById(id)
const formatter=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:2})
const fa=x=>x==null?'—':formatter.format(Math.abs(x)<.005?0:x)
const unit=(x,u)=>'<bdi dir="ltr">'+fa(x)+' '+u+'</bdi>'
const mapN=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
let plan=preset(),s=initial(),mode='free',level=0,selected=0
let running=false,slow=false,frozen=false,vectors=true,measure=true
let target=null,drag=null,undo=[],last=0,carry=0,readout
const mystery=()=>mode==='game'&&level===0
const scale=320, origin=80, axis=219, X=x=>origin+scale*x
const ink='#193854',blue='#175bd3',orange='#c54908',green='#00776d'
const box=(x,y,w,h,fill,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const line=(d,c=ink,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
const label=(x,y,t,c=ink,size=17)=>`<text direction="ltr" x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="800" font-size="${size}">${t}</text>`
const group=(x,y,art,part='')=>`<g transform="translate(${x} ${y})" ${part?'data-part="'+part+'"':''}>${art}</g>`
function garden(){
  const cloud='<path fill="white" opacity=".74" d="M0 0a21 21 0 0 1 32-19a35 35 0 0 1 68 2a20 20 0 1 1 7 37H15Q0 20 0 0"/>'
  return `<defs><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#ffdc84"/><stop offset=".5" stop-color="#ffd681"/><stop offset=".9" stop-color="#edab52"/><stop offset="1" stop-color="#cb7233"/></linearGradient>
  <linearGradient id="bearing" x2=".35" y2="1"><stop stop-color="#f4ffff"/><stop offset=".52" stop-color="#658baa"/><stop offset="1" stop-color="#c9e5f8"/></linearGradient></defs>
  ${group(83,98,cloud)}${group(576,72,cloud)}
  <path fill="#bddfec" d="M-500 355Q10 155 297 327Q490 193 710 299Q840 177 1300 310V500H-500Z"/>
  <path fill="#a5d6c3" d="M-500 320Q180 258 414 373Q593 246 1300 299V500H-500Z"/>
  ${mapN(13,i=>group(i*91-130,386,line('M0 0v-52','#669c94',7)+`<ellipse cy="-57" rx="26" ry="${33+i%3*8}" fill="#80c2ab"/>`))}
  ${box(-500,369,1800,150,'#83bd98')}${box(-500,394,1800,130,'#bed6db')}${box(-500,394,1800,6,'#668b95')}
  ${mapN(15,i=>line('M'+(i*100-300)+' 402l'+(i-7)*13+' 60','#a4bec6',2))}
  <ellipse cx="400" cy="404" rx="320" ry="11" fill="#466a802d"/>`
}
$('scene').innerHTML=garden()+'<g id="rig"></g>'
function gauge(px){
  const side=px<400?1:-1
  return group(px,axis,`<g transform="scale(${side} 1)">
    <path d="M0 0L136 -79A157 157 0 0 1 136 79Z" fill="#ffffff99" stroke="#5286aa"/>
    ${mapN(13,i=>`<g transform="rotate(${i*5-30})">${line('M156 0h-'+(i%2?7:15),'#407099',2)}</g>`)}</g>`+
    [-20,0,20].map(d=>label(side*176*Math.cos(d*Math.PI/180),side*176*Math.sin(d*Math.PI/180)+6,fa(d)+'°',ink,15)).join(''))
}
function vector(x,y,F,color,hide=false){
  if(Math.abs(F)<.005)return ''
  const dir=Math.sign(F), len=dir*(28+Math.min(43,Math.abs(F)*.36))
  const offset=clamp(y+len+dir*23,18,420)-y
  return group(x,y,line('M0 0v'+len,color,5)+`<path d="M0 ${len+dir*7}l-9 ${-dir*14}h18Z" fill="${color}"/>`+
    (hide?'':box(-46,offset-15,92,29,'#ffffffed',9)+label(0,offset+6,fa(Math.abs(F))+' N',color,18)))
}
function heading(q){
  const octant=Math.round((q.tilt+(q.F<0?Math.PI:0))*4/Math.PI)
  return ['↓','↘','→','↗','↑','↖','←','↙'][(octant+8)%8]+' '
}
function effortVector(q,x,y,px){
  const u=Math.sin(q.tilt),v=Math.cos(q.tilt),d=scale*q.normal
  const hx=px+d*v,hy=axis-d*u
  const k=Math.sign(q.F)*(44+Math.min(Math.abs(q.F)*.35,50))
  let out=''
  if(measure&&q.F){
    out='<g pointer-events="none" stroke-dasharray="7 6">'+line('M'+(x-850*u)+' '+(y-850*v)+'l'+1700*u+' '+1700*v,orange,2)+line('M'+px+' '+axis+'L'+hx+' '+hy,blue,4)+'</g>'
    if(Math.abs(d)>22){const a=-16*Math.sign(d),b=Math.sign((x-hx)*u+(y-hy)*v||1)*16
      out+=line('M'+(hx+v*a)+' '+(hy-u*a)+'l'+b*u+' '+b*v+'l'+(-v*a)+' '+(u*a),blue,2)}
  }
  if(!q.F)return out
  const tx=clamp(x+(k+Math.sign(k)*23)*u,50,750),ty=clamp(y+(k+Math.sign(k)*23)*v,22,408)
  return out+'<g pointer-events="none" transform="translate('+x+' '+y+') rotate('+(-q.tilt*180/Math.PI)+')">'+line('M0 0V'+k,orange,6)+'<path fill="'+orange+'" d="M0 '+k+'l-10 '+(-Math.sign(k)*16)+'h20Z"/></g><g pointer-events="none" style="paint-order:stroke;stroke:white;stroke-width:5">'+label(tx,ty+5,fa(Math.abs(q.F))+' N',orange,18)+'</g>'
}
function torque(x,y,v){
  if(Math.abs(v)<.005)return ''
  const d=Math.sign(v)
  return group(x,y,`<g transform="scale(${d} 1)">${line('M-16 8A18 18 0 1 1 16 8',blue,4)}<path fill="${blue}" d="M11 16l1-15 12 7Z"/></g>`)
}
function draw(q){
  const p=plan,px=X(p.pivot),deg=s.angle*180/Math.PI
  const point=x=>[px+scale*(x-p.pivot)*Math.cos(s.angle),axis+scale*(x-p.pivot)*Math.sin(s.angle)]
  const [ex,ey]=point(p.effort), hanging=p.drive==='mass'
  const stand=group(px,axis,`<path d="M0 0L53 177H-53Z" fill="#26465e"/><path d="M0 44L30 164H-30Z" fill="#4a718b"/><path d="M-47 163L0 5L48 163" stroke="#85aabc" fill="none" stroke-width="3"/><circle cy="114" r="10" fill="url(#bearing)"/><circle cy="114" r="6" fill="#193854"/>
    ${box(-64,169,128,15,ink)}${box(-57,169,114,5,'#799cb4')}${label(0,149,'تکیه‌گاه','white',15)}`,'pivot')
  const board=box(-3,-18,646,42,'#79431c',9)+box(-2,-18,644,36,'url(#wood)',7)+box(0,-17,640,4,'#ffe6ac')+
    (measure?mapN(41,i=>line('M'+i*16+' -15v'+(i%5?7:13),'#805125',2)+(i%5?'':label(clamp(i*16,7,633),15,fa(i/20),ink,15))):'')
  let art=stand+(measure?gauge(px):'')+`<g transform="rotate(${deg} ${px} ${axis})">${group(origin,axis,board,'beam')}</g>`+
    group(px,axis,'<circle r="21" fill="#142e48"/><circle r="15" fill="url(#bearing)"/><circle r="9" fill="#193854"/><circle r="6" fill="url(#bearing)"/>','pivot')
  const sign=px<400?1:-1
  if(measure)art+=group(px,axis,`<g transform="rotate(${deg})">${line('M'+sign*23+' 0h'+sign*133,blue,3)}</g>`)
  if(vectors){
    art+=torque(px-45,axis+53,q.left)+torque(px+45,axis+53,q.right)
    if(!p.ideal&&p.beam){
      const [x,y]=point(1)
      art+=vector(x,y+21,p.beam*gravity,'#8543ae')
    }
  }
  p.loads.forEach(({x,m},i)=>{
    const [a,b]=point(x),color=i?'#5252a9':green
    art+=group(a,b,line('M-12 -64v-10q0-8 12-8t12 8v10',color,6)+
      box(-41,-67,82,50,color,9)+box(-35,-62,70,4,'#ffffff50')+box(-39,-26,78,7,'#102b443d')+
      label(0,-35,mystery()?'؟ kg':fa(m)+' kg','white',20)+
      (mode==='build'&&i===selected?'<rect x="-45" y="-71" width="90" height="58" rx="11" fill="none" stroke="#1961ed" stroke-dasharray="6 4" stroke-width="3"/>':''),'load'+i)
    if(vectors)art+=vector(a,b+23,m*gravity,color,mystery())
  })
  const ax=hanging&&p.hinged?scale*rod*Math.sin(s.phi):0,ay=hanging&&p.hinged?scale*rod*Math.cos(s.phi):62
  const grip=hanging?line('M0 0L'+ax+' '+ay,ink,6)+group(ax,ay,box(-39,-22,78,43,orange,9)+label(0,6,fa(p.hanging)+' kg','white',19)):
    '<circle r="36" fill="#ffffff88"/>'+box(-36,-17,72,38,'#a0390c',11)+box(-36,-18,72,32,'#ff8523',10)+
    box(-29,-14,58,5,'#ffc079')+mapN(5,i=>box(-22+i*10,-6,4,15,'#bc4e10'))
  art+=group(ex,ey,grip,'effort')
  if(vectors)art+=p.drive==='force'?effortVector(q,ex,ey,px):vector(ex+ax,ey+(hanging?ay+23:q.F<0?-24:24),q.F,orange)
  const shift=drag?.part==='beam'?(drag.start-p.pivot)*scale:0
  $('rig').innerHTML=shift?group(shift,0,art):art
  const kind=(p.effort-p.pivot)*(p.loads[0].x-p.pivot)<0?1:Math.abs(q.arm)>Math.abs(p.loads[0].x-p.pivot)?2:3
  $('kind').textContent='اهرم نوع '+fa(kind)+(p.loads.length>1?' • بار ۱':'')
  $('state').textContent=!running?(s.t?'مکث':'آمادهٔ اجرا'):q.blocked?'توقف در حد زاویه':q.held?'ساکن':s.w>0?'ساعت‌گرد':'پادساعت‌گرد'
}

const meters=['زمان','زاویه','گشتاور خالص','مزیت مکانیکی','نیروسنج','بالاروی بار ۱']
const units=['s','°','N·m','','N','m']
const energyNames=['کار ورودی','کار روی بارها','اتلاف','بازده']
$('meters').innerHTML=meters.map((name,i)=>`<div><span>${name}</span><strong><b id="m${i}"></b><small>${units[i]}</small></strong></div>`).join('')
$('readings').innerHTML=energyNames.map((name,i)=>`<div>${name}<b id="e${i}"></b></div>`).join('')
const readMeter=v=>v==null||meterDigits==null?fa(v):v.toLocaleString('fa-IR',{minimumFractionDigits:meterDigits,maximumFractionDigits:meterDigits})
function update(){
  const q=mechanics(plan,s,target)
  draw(q)
  const d=plan.loads[0].x-plan.pivot
  if(charts.due(s.t))charts.record(s.t,['بار ۱'],[-d*Math.cos(s.angle)*s.w],
    [-d*Math.sin(s.angle)],q.motion,q.potential)
  window.classFrame?.()
  if(frozen)return
  const values=[s.t,s.angle*180/Math.PI,q.net,q.ma,Math.abs(q.F),-d*Math.sin(s.angle)]
  const energies=[s.work,q.output,s.impact+s.heat,q.efficiency]
  values.forEach((v,i)=>$('m'+i).textContent=(i===4&&q.F?heading(q):'')+readMeter(v))
  energies.forEach((v,i)=>$('e'+i).innerHTML=readMeter(v)+' <small>'+(i===3?'٪':'J')+'</small>')
  $('arms').innerHTML=['بازوی محرک '+unit(Math.abs(q.normal),'m'),'بازوی بار ۱ '+unit(Math.abs(d*Math.cos(s.angle)),'m'),
    'گشتاور چپ '+unit(q.left,'N·m'),'گشتاور راست '+unit(q.right,'N·m')].map(t=>'<span>'+t+'</span>').join('')
  readout=[...values,...energies,q.potential,q.motion,s.heat,s.impact]
}
function playback(){
  LabIcons.set('play',running?'pause':'play',running?'مکث':s.t?'ادامه':'شروع آزمایش')
  $('slow').textContent=slow?'۰٫۲۵×':'۱×'
  $('slow').classList.toggle('active',slow)
  $('freeze').disabled=!running
  $('freeze').setAttribute('aria-pressed',frozen)
  $('freeze').textContent=frozen?'نمایش زنده':'تثبیت اعداد'
  update()
}
function run(on){
  running=on
  last=performance.now()
  frozen=false
  playback()
}
function frame(now){
  if(running){
    carry+=clamp((now-last)/1000,0,.15)*(slow?.25:1)
    last=now
    while(carry>=dt && s.t<stopTime-1e-9){step(plan,s,target);carry-=dt}
    update()
  }
  requestAnimationFrame(frame)
}
$('play').onclick=()=>run(!running)
$('slow').onclick=()=>{slow=!slow;playback()}
$('freeze').onclick=()=>{frozen=!frozen;playback();charts.draw()}
$('measure').onclick=()=>{measure=!measure;sync()}
$('vectors').onclick=()=>{vectors=!vectors;sync()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.addEventListener('visibilitychange',()=>{if(document.hidden)run(false)})
const sliders=[
  ['geometry','m','جرم بار',1,30,1,'kg'],
  ['geometry','x','جای بار',0,2,.05,'m'],
  ['geometry','pivot','جای تکیه‌گاه',.1,1.9,.05,'m'],
  ['geometry','effort','جای نیروی محرک',0,2,.05,'m'],
  ['efforts','force','نیروی محرک',-400,400,1,'N'],
  ['efforts','direction','زاویه از قائم به راست',-90,90,1,'°'],
  ['efforts','hanging','جرم آویز',1,30,.5,'kg'],
  ['axle','beam','جرم میله',0,10,.5,'kg'],
  ['axle','static','حد اصطکاک ایستایی',0,20,.5,'N·m'],
  ['axle','kinetic','اصطکاک جنبشی',0,20,.5,'N·m']
]
const load=()=>plan.loads[selected]
function valid(p){
  const points=[p.effort,...p.loads.map(l=>l.x)]
  return p.pivot>=.1&&p.pivot<=1.9&&points.every((x,i)=>x>=0&&x<=2&&Math.abs(x-p.pivot)>.149 &&
    points.slice(i+1).every(y=>Math.abs(x-y)>.299))
}
function snapshot(){
  if(mode==='build'){
    undo.push(structuredClone(plan))
    if(undo.length>60)undo.shift()
  }
}
function edit(id,v){
  const obj=id==='x'||id==='m'?load():plan
  const prev=obj[id]
  obj[id]=v
  if(!valid(plan))obj[id]=prev
  if(id==='kinetic')plan.static=Math.max(v,plan.static)
  if(id==='static')plan.kinetic=Math.min(v,plan.kinetic)
  reset()
}
for(const [parent,id,name,min,max,stepSize] of sliders){
  $(parent).insertAdjacentHTML('beforeend',`<div id="${id}Box"><label for="${id}">${name}<output id="${id}V"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${stepSize}"></div>`)
  const slider=$(id)
  slider.onpointerdown=snapshot
  slider.onkeydown=snapshot
  slider.oninput=()=>edit(id,id==='force'?Math.round(+slider.value):+slider.value)
}
function highlight(id,idx){
  Array.from($(id).children).forEach((el,i)=>el.classList.toggle('on',i===idx))
}
const drives=['force','mass','hand']
let chosen=0
function sync(){
  const game=mode==='game',build=mode==='build'
  for(const id of ['free','game','build'])$(id).classList.toggle('on',mode===id)
  $('mission').hidden=!game
  $('bench').hidden=!build
  $('types').hidden=mode!=='free'
  $('drives').hidden=game
  $('ideal').disabled=game
  $('ideal').classList.toggle('active',plan.ideal)
  $('ideal').setAttribute('aria-pressed',plan.ideal)
  $('handTip').hidden=plan.drive!=='hand'
  $('parallelBox').hidden=game||plan.drive!=='force'
  $('parallel').checked=!!plan.parallel
  $('hingedBox').hidden=game||plan.drive!=='mass'
  $('hinged').checked=!!plan.hinged
  $('undo').disabled=!undo.length
  $('remove').disabled=plan.loads.length===1
  $('add').disabled=plan.loads.length>=4
  $('loadTabs').innerHTML=build?plan.loads.map((l,i)=>`<button data-index="${i}">بار ${fa(i+1)}</button>`).join(''):''
  highlight('loadTabs',selected)
  highlight('types',chosen)
  highlight('drives',drives.indexOf(plan.drive))
  highlight('levels',level)
  $('vectors').setAttribute('aria-checked',vectors)
  $('measure').setAttribute('aria-checked',measure)
  for(const [parent,id,name,min,max,stepSize,u] of sliders){
    const slider=$(id),ideal=parent==='axle'&&plan.ideal
    slider.disabled=ideal||game&&![['hanging'],['effort','x'],['force']][level].includes(id)
    $(id+'Box').hidden=id==='direction'?(game||plan.drive!=='force'||plan.parallel):parent==='efforts'&&id!==(plan.drive==='mass'?'hanging':plan.drive==='force'?'force':'')||mystery()&&id==='m'
    slider.min=id==='force'&&game?0:min
    slider.max=id==='force'&&game?(level===1?40:80):max
    const v=ideal?0:id==='m'||id==='x'?load()[id]:plan[id]??0
    if(id==='force')slider.step=Number.isInteger(v)?1:'any'
    slider.value=v
    const fraction=(v-slider.min)/(slider.max-slider.min)*100
    slider.style.background='linear-gradient(to right,#2464ed '+fraction+'%,#dae4f1 0)'
    $(id+'V').textContent=(id==='force'&&v?heading(mechanics(plan,s)):'')+(id==='force'&&!Number.isInteger(v)?'≈ '+Math.abs(v).toLocaleString('fa-IR',{maximumFractionDigits:3}):fa(id==='force'?Math.abs(v):v))+' '+u
    slider.setAttribute('aria-valuetext',$(id+'V').textContent)
  }
  playback()
}
function reset(){
  s=initial();carry=0;running=frozen=false;target=null
  $('feedback').textContent=''
  $('next').hidden=true
  sync()
}
$('reset').onclick=reset
function switchMode(id,i=0){
  mode=id;selected=0;undo=[];drag=null
  if(id==='game'){
    gravity=9.8;stopTime=Infinity;meterDigits=null
    level=i
    plan=challenge(i)
    $('question').textContent=[
      'جرم مجهول را از برابری حاصل‌ضرب جرم در بازو پیدا کن. جرم آویز را تنظیم کن و دست‌کم نیم ثانیه تعادل را بیازما.',
      'با نیروی ثابت ۴۰ نیوتن، جای بار و نیرو را طوری انتخاب کن که بار ۱۰ کیلوگرمی دست‌کم ۰٫۱ متر بالا برود.',
      'کمترین نیروی صحیح رو به پایین را برای شروع حرکت پیدا کن. تا توقف در حد زاویه صبر کن و کار ورودی و بازده را تا یک رقم اعشار بنویس.'
    ][i]
    $('answerLabel').hidden=i===1
    $('answerLabel').firstElementChild.textContent=i?'کار ورودی (J)':'جرم مجهول (kg)'
    $('percentLabel').hidden=i!==2
    $('answer').value=$('percent').value=''
    $('next').textContent=i===2?'بازی دوباره':'مرحلهٔ بعد'
  }else{
    chosen=i;plan=preset(i)
  }
  reset()
}
for(const id of ['free','build','game'])$(id).onclick=()=>switchMode(id)
Array.from($('types').children).forEach((el,i)=>{
  const [a,b,c]=[[30,49,10],[9,27,51],[9,51,27]][i]
  el.insertAdjacentHTML('afterbegin',`<svg width="61" height="32" viewBox="0 0 60 32">${box(3,15,54,4,'currentColor',2)}<path fill="currentColor" d="M${a} 18l7 11h-14Z"/>${box(b-7,4,14,11,green,2)}${box(c-6,11,12,10,'#fa8529',3)}</svg>`)
  el.onclick=()=>switchMode('free',i)
})
Array.from($('drives').children).forEach((el,i)=>el.onclick=()=>{snapshot();plan.drive=drives[i];reset()})
Array.from($('levels').children).forEach((el,i)=>el.onclick=()=>switchMode('game',i))
for(const id of ['parallel','hinged'])$(id).onchange=()=>{snapshot();plan[id]=$(id).checked;reset()}
$('ideal').onclick=()=>{snapshot();plan.ideal=!plan.ideal;reset()}
$('next').onclick=()=>switchMode('game',(level+1)%3)
const latin=t=>t.replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace('٫','.')
for(const id of ['answer','percent'])$(id).oninput=e=>{
  e.target.value=e.target.value.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace('.','٫')
}
$('check').onclick=()=>{
  run(false)
  const answers=['answer','percent'].map(id=>$(id).value.trim()?Number(latin($(id).value)):NaN)
  const ok=solved(level,plan,s,answers)
  $('next').hidden=!ok
  $('feedback').textContent=ok?'آفرین! مرحله را حل کردی.':[
    'گشتاور دو طرف باید برابر باشد. جرم آویز و پاسخ را بررسی کن.',
    'بازوی نیرو را بلندتر و بازوی بار را کوتاه‌تر کن. شروع را بزن.',
    'برای شروع، گشتاور محرک باید از مجموع گشتاور بار و حد ایستایی بیشتر باشد. بازده برابر کار مفید تقسیم بر کار ورودی است.'
  ][level]
}

let timer
function notice(msg){
  $('notice').textContent=msg
  $('notice').classList.add('visible')
  clearTimeout(timer)
  timer=setTimeout(()=>$('notice').classList.remove('visible'),2400)
}
$('loadTabs').onclick=e=>{
  if(e.target.dataset.index!=null){selected=+e.target.dataset.index;sync()}
}
$('add').onclick=()=>{
  const next=structuredClone(plan)
  next.loads.push({x:0,m:5})
  for(let i=0;i<=40;i++){
    next.loads.at(-1).x=i/20
    if(valid(next)){snapshot();plan=next;selected=plan.loads.length-1;reset();return}
  }
  notice('برای بار تازه ۰٫۳ متر جا باز کن.')
}
$('remove').onclick=()=>{snapshot();plan.loads.splice(selected,1);selected=0;reset()}
$('sample').onclick=()=>{snapshot();selected=0;plan=preset();reset()}
$('undo').onclick=()=>{plan=undo.pop();selected=0;reset()}
$('keep').onclick=()=>{
  try{localStorage.leverPlan=JSON.stringify(plan);notice('طرح در این مرورگر ذخیره شد.')}
  catch{notice('ذخیره‌سازی در دسترس نیست.')}
}
$('restore').onclick=()=>{
  try{
    const p=JSON.parse(localStorage.leverPlan)
    if(!valid(p)||!p.loads.length||p.loads.length>4||!drives.includes(p.drive)||
      !p.loads.every(l=>l.m>=1&&l.m<=30)||!Number.isFinite(mechanics(p,initial()).net))throw Error()
    snapshot();plan={direction:0,parallel:false,hinged:false,...p};selected=0;reset()
  }catch{notice('طرح معتبر پیدا نشد.')}
}
const position=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform($('scene').getScreenCTM().inverse())
$('scene').onpointerdown=e=>{
  const part=e.target.closest('[data-part]')?.dataset.part
  if(!part||drag||mode==='game'||e.button!==0)return
  const hand=part==='effort'&&plan.drive==='hand'
  e.preventDefault()
  $('scene').setPointerCapture(e.pointerId)
  const {x,y}=position(e)
  if(part.startsWith('load'))selected=+part.slice(4)
  const field=part.startsWith('load')?'x':part==='beam'?'pivot':part
  drag={id:e.pointerId,x,y,part,field,hand,start:field==='x'?load().x:plan[field],angle:s.angle,force:plan.force}
  $('scene').dataset.dragging=part
  document.body.classList.add('grabbing')
  if(hand){
    target=drag.height=(plan.effort-plan.pivot)*Math.sin(s.angle)
    run(true)
  }else{snapshot();reset()}
}
$('scene').onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const {x,y}=position(e)
  if(drag.hand){target=drag.height+(y-drag.y)/scale;return}
  if(drag.part==='effort'&&plan.drive==='force'){
    const dx=x-drag.x,dy=y-drag.y
    if(!drag.intent&&Math.hypot(dx,dy)>6)drag.intent=Math.abs(dy)>Math.abs(dx)?'force':'position'
    if(drag.intent==='force'){edit('force',clamp(Math.round(drag.force+(y-drag.y)*2),-400,400));return}
    if(!drag.intent)return
  }
  const dx=((x-drag.x)*Math.cos(drag.angle)+(y-drag.y)*Math.sin(drag.angle))/scale*(drag.part==='beam'?-1:1)
  edit(drag.field,clamp(Math.round((drag.start+dx)*20)/20,0,2))
}
function release(e){
  if(e&&e.pointerId!==drag?.id)return
  delete $('scene').dataset.dragging
  document.body.classList.remove('grabbing')
  drag=null;target=null;update()
}
$('scene').onpointerup=e=>{if($('scene').hasPointerCapture(e.pointerId))$('scene').releasePointerCapture(e.pointerId)}
$('scene').onpointercancel=release
$('scene').onlostpointercapture=release
window.addEventListener('blur',()=>release())

function show(html){
  run(false)
  $('body').innerHTML=html
  $('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('help').onclick=()=>show(`<h2>از کجا شروع کنم؟</h2>جای بار و دستهٔ نارنجی را از سر چپ میله بخوان. بازو فاصله تا تکیه‌گاه است. برای نیروی رو به بالا، لغزندهٔ نیرو را به چپ ببر. در حالت دست، دسته را عمودی بکش. با رها کردن، نیروی دست صفر می‌شود.
<p>تغییر تنظیم‌ها آزمایش را از حالت افقی آغاز می‌کند. در ساخت آزاد، بارها را لمس کن تا جرمشان را تغییر بدهی. فاصلهٔ دو قطعه دست‌کم ۰٫۳ متر و فاصلهٔ آن‌ها تا محور دست‌کم ۰٫۱۵ متر است.</p>
«تثبیت اعداد» فقط خوانش‌ها را نگه می‌دارد. «ثبت داده» همان خوانش‌ها را به گزارش اضافه می‌کند. برای کندنمایی روی ۱× بزن.`)
$('theory').onclick=()=>show(`<h2>چرا میله می‌چرخد؟</h2>گشتاور برابر نیرو ضرب در فاصلهٔ عمود از محور تا خط اثر است. خط‌چین نارنجی امتداد نیرو و خط‌چین آبی این فاصله را نشان می‌دهد. در امتداد میله، این فاصله و گشتاور محرک صفر است. ساعت‌گرد مثبت است. پیکان بنفش وزن میله و پیکان‌های خمیده جهت گشتاور هر سمت را نشان می‌دهند.
<p>اگر تکیه‌گاه وسط باشد، اهرم نوع اول است. در نوع دوم بار و در نوع سوم نیرو بین دو نقطهٔ دیگر است. مزیت هندسی برای بار اول برابر نسبت طول بازوی نیرو به بازوی بار است.</p>
در مدل ایده‌آل میله بی‌جرم و محور بدون اصطکاک است. تا حد ایستایی، محور حرکت نمی‌کند. پس از شروع حرکت، اصطکاک جنبشی در خلاف جهت چرخش عمل می‌کند. در ۲۰ درجه میله بدون جهش می‌ایستد.
<p>نیروسنج اندازه و جهت نیروی اعمالی را نشان می‌دهد. برای آویز، این نیرو وزن آویز است و جرمش در لختی منظور می‌شود. کار ورودی از جابه‌جایی عمودی نقطهٔ نیرو و کار مفید از تغییر انرژی پتانسیل بارها به دست می‌آید. اگر میله خودش انرژی بدهد یا بارها پایین بروند، بازده ساده نمایش داده نمی‌شود.</p>
<div dir="ltr">τ = F d cos θ<br>I α = Στ − τ<sub>f</sub><br>η = W<sub>out</sub> / W<sub>in</sub> × ۱۰۰٪</div>`)
let rows=[]
try{rows=JSON.parse(localStorage.leverRows||'[]')}catch{}
function report(save){
  const values=[...readout,gravity]
  if(save){
    rows.push(values)
    try{localStorage.leverRows=JSON.stringify(rows)}catch{notice('گزارش فقط تا بستن صفحه می‌ماند.')}
  }
  const names=[...meters,...energyNames,'تغییر پتانسیل','انرژی جنبشی','اتلاف محور','اتلاف برخورد','شتاب گرانش']
  const allUnits=[...units,'J','J','J','٪','J','J','J','J','m/s²']
  show('<h2>گزارش آزمایش</h2>'+(save?'مشاهده ثبت شد. ':'')+
    'کار ورودی برابر مجموع تغییر انرژی پتانسیل، انرژی جنبشی و اتلاف است.'+
    '<table><tr><th>کمیت</th><th>اکنون</th>'+rows.map((r,i)=>'<th>ثبت '+fa(i+1)+'</th>').join('')+'</tr>'+
    names.map((name,i)=>'<tr><th>'+name+' '+allUnits[i]+'</th>'+[values,...rows].map(r=>'<td>'+fa(r[i])+'</td>').join('')+'</tr>').join('')+'</table>')
}
$('notes').onclick=()=>report(false)
$('save').onclick=()=>report(true)
$('watch').onclick=()=>{
  run(false)
  $('cinema').showModal()
  const film=$('lesson')
  film.hidden=false
  $('soon').hidden=true
  film.onerror=()=>{film.hidden=true;$('soon').hidden=false}
  if(film.error)film.load()
  film.play().catch(()=>{if(film.error)film.onerror()})
}
$('exitFilm').onclick=()=>$('cinema').close()
$('cinema').onclose=()=>$('lesson').pause()
reset()
requestAnimationFrame(frame)
