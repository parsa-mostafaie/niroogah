const $=id=>document.getElementById(id),fa=(x,k=2)=>(+x.toFixed(k)).toLocaleString('fa-IR',{maximumFractionDigits:k})
let m=20,F=55,n=4,s,running=false,playing=false,level=0,win=false,measureOn=true,vectorsOn=true,last=0
let direct=true,gripY=160,speed=1,dragging=null,blocks=[5,10],rows=[]
try{rows=JSON.parse(localStorage.pulleyRows||'[]')}catch{}
const tasks=[[10,110,1,1],[20,110,1.4,2],[40,102,1.7,4]],target=()=>tasks[level][2]
const names={0:'دست‌ساز',1:'ثابت',2:'متحرک',4:'مرکب'}
Array.from($('types').children).forEach((el,i)=>{
 const k=2**i
 el.innerHTML='<svg width="59" height="43" viewBox="0 0 60 46">'+rect(5,1,50,4,'currentColor',2)+path(['M21 35V15a9 9 0 0 1 18 0v25','M21 5V24a9 9 0 0 0 18 0V6','M12 5V28a6 6 0 0 0 12 0V13a6 6 0 0 1 12 0V28a6 6 0 0 0 12 0V5'][i],'currentColor',2)+[[[30,15]],[[30,24]],[[18,28],[30,13],[42,28]]][i].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${i===2?5:8}" fill="#ffb332" stroke="#92541b"/><circle cx="${x}" cy="${y}" r="2" fill="#573e28"/>`).join('')+rect(i?21:13,36,17,9,'currentColor',2)+'</svg>'+el.textContent
 el.onclick=()=>{if(k!==n){n=k;reset()}}
})
let frozen=false,lastMeter=-Infinity
const meterFormats=[0,1,2,3,4].map(d=>new Intl.NumberFormat('fa-IR',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false}))
function refreshMeters(force=false){
 const now=performance.now()
 if(!running)frozen=false
 if(!force&&running&&(frozen||now-lastMeter<500))return
 lastMeter=running?now:-Infinity
 const fmt=meterFormats[meterDigits??(running&&!frozen?1:2)]
 $('freeze').disabled=!running
 $('freeze').setAttribute('aria-pressed',String(frozen))
 $('freeze').textContent=frozen?'نمایش زنده':'تثبیت اعداد'
 $('secondMeter').hidden=!flex
 $('vLabel').textContent=flex?'سرعت سر اول':'سرعت بار'
 $('elapsed').textContent=fmt.format(s.t)
 if(flex){
  const speedOf=b=>fmt.format(Math.hypot(b.vx,b.vy)/100)
  $('va').textContent=speedOf(bodies[0])
  $('vb').textContent=speedOf(bodies[1])
 }else{
  const v=fmt.format(Math.abs(s.v))
  $('va').textContent=(Math.abs(s.v)>=(.5*10**-(meterDigits??(running&&!frozen?1:2)))?(s.v>0?'↑ ':'↓ '):'')+v
 }
}
$('freeze').onclick=()=>{frozen=!frozen;refreshMeters(true);recordMotion();charts.draw()}
function recordMotion(){
 if(!charts.due(s.t))return
 if(flex){
  const ends=bodies.slice(0,2)
  const {kinetic,potential}=flexEnergy()
  charts.record(s.t,['سر اول','سر دوم'],ends.map(b=>-b.vy/100),
   ends.map((b,i)=>(initial.bodies[i].y-b.y)/100),kinetic,potential)
 }else{
  const p=model(m,n)
  charts.record(s.t,['بار'],[s.v],[s.y-s.start],p.inertia*s.v*s.v/2,p.M*g*(s.y-s.start))
 }
}
function update(){
 recordMotion()
 window.classFrame?.()
 if(flex)return paintFlex()
 $('aim').hidden=!playing
 if(playing){
  $('aim').textContent=win?'✓ موفق شدی':(running?'Ⅱ مکث':'▶ شروع')+'  •  '+fa(s.y)+' متر'
  $('aim').classList.toggle('hit',Math.abs(s.y-target())<=.1)
  $('aim').disabled=win
 }
 $('state').textContent=dragging?.kind==='hand'?'کشش مستقیم':dragging?.kind==='pull'?'کشش دستی':running?(s.v>0?'صعود':s.v<0?'فرود':'ساکن'):s.t||s.y?'مکث':'آمادهٔ اجرا'
 refreshMeters()
 $('readings').innerHTML=[['مزیت ایده‌آل',building?mechanics(s.y).ratio:n,''],['آستانهٔ صعود',model(m,n).up,'N'],['ارتفاع بار',s.y,'m'],['طناب جمع‌شده',(building?takeup(s.y):s.y*n),'m']].map(([t,x,u])=>'<div>'+t+'<b>'+fa(x,meterDigits??3)+' <small>'+u+'</small></b></div>').join('')
 draw()
}
function controls(){
 if(running&&$('freeze').disabled)lastMeter=-Infinity
 $('mv').textContent=fa(m)+' kg';$('exact').value=+F.toFixed(3);$('exact').title=Math.abs(F-+$('exact').value)>1e-10?'مقدار نمایشی تقریبی است. محاسبه با نیروی دقیق انجام می‌شود.':'نیرو به نیوتن';$('exact').max=$('force').max;$('exact').disabled=win
 for(let el of [$('pm'),$('staticF'),$('friction'),$('force')]){
 el.value=el.id==='pm'?pulley:el.id==='staticF'?staticTorque():el.id==='friction'?torque:F
 let p=(el.value-el.min)/(el.max-el.min)*100
 el.style.background='linear-gradient(to right,#2464ed '+p+'%,#dae4f1 '+p+'%)'
 }
 Array.from($('types').children).forEach((el,i)=>{el.classList.toggle('on',2**i===n);el.disabled=win})
 syncLab();$('force').disabled=win
 $('free').classList.toggle('on',!playing&&!building);$('game').classList.toggle('on',playing)
 $('play').innerHTML=running?'Ⅱ　مکث':s.t?'▶　ادامه':'▶　شروع آزمایش'
 $('play').disabled=win||building&&!flex&&!ready()||flex&&wire;$('build').classList.toggle('on',building)
 $('vectors').setAttribute('aria-checked',vectorsOn);$('measure').setAttribute('aria-checked',measureOn)
 update()
}
function reset(height=0){
 frozen=false;lastMeter=-Infinity
 if(flex)return resetFlex()
 gripY=160
 running=win=false;gripY=height?240:160;s={y:height,start:height,v:0,t:0,loss:0,work:0}
 rig();controls();mission()
}
function mission(msg=''){
 $('mission').hidden=!playing
 if(!playing)return
 let [mass,max,h,k]=tasks[level]
 const feedback=n*max<=mass*g?'این آرایش کافی نیست. بیشترین نیروی بالابر '+fa(n*max)+' نیوتن و وزن '+fa(mass*g)+' نیوتن است.':n!==k?'این آرایش قوی‌تر از نیاز است. تعداد رشته‌ها را کم کن.':F<=mass*g/n?'برای شروع، کشش باید بیشتر از '+fa(mass*g/n)+' نیوتن باشد.':'آرایش و نیرو مناسب صعودند.'
 $('mission').innerHTML='<b>مرحلهٔ '+fa(level+1)+' از ۳　</b> بار '+fa(mass)+' کیلوگرمی را با کمترین تعداد رشته و حداکثر '+fa(max)+' نیوتن بالا ببر. در ارتفاع '+fa(h-.1)+' تا '+fa(h+.1)+' متر «مکث» را بزن.<br>'+(win?msg:feedback+' '+msg+' <button id="hint">راهنمای حل</button>')
 if(!win)$('hint').onclick=()=>show('<h2>راه‌حل مرحلهٔ '+fa(level+1)+'</h2>وزن بار '+fa(mass*g)+' نیوتن است. با '+fa(k)+' رشته، نیروی تعادل برابر '+fa(mass*g)+' ÷ '+fa(k)+' = ۹۸ نیوتن می‌شود.<p>۱. «'+names[k]+'» را انتخاب کن.<br>۲. نیروی کشش را ۱۰۰ نیوتن بگذار و شروع را بزن.<br>۳. وقتی ارتفاع به '+fa(h)+' متر رسید مکث کن. اگر رد شدی از دکمهٔ بازنشانی استفاده کن.</p>در سرعت ¼× فرصت بیشتری برای مکث داری.')
 if(win){
 $('mission').innerHTML+='<button id="next">'+(level===2?'بازی دوباره':'مرحلهٔ بعد')+'</button>'
 $('next').onclick=()=>{level=(level+1)%3;mode(true)}
 }
}
function mode(game){
 if(game){g=9.8;stopTime=Infinity;meterDigits=null}
 setBuilder(false);speed=game?.25:1;$('slow').textContent=game?'¼×':'۱×';$('slow').classList.toggle('active',game)
 pulley=torque=breakaway=0;blocks=game?[]:[5,10];direct=!game;playing=game;let [mass,max]=tasks[level];m=game?mass:20;n=game?1:4;F=game?0:55
 $('force').max=game?max:600;$('cap').textContent=fa(+$('force').max);reset()
}
$('game').onclick=()=>{if(!playing)mode(true)}
$('free').onclick=()=>{if(playing||building)mode(false)}
$('reset').onclick=()=>reset()

$('force').oninput=e=>{direct=false;tick();F=+e.target.value;mission();controls()}
$('exact').onchange=e=>{
 if(!e.target.value||!e.target.validity.valid){
  e.target.value=+F.toFixed(3)
  return notice('نیرو را در بازهٔ مشخص‌شده با حداکثر سه رقم اعشار وارد کن.')
 }
 const force=e.target.valueAsNumber
 direct=false;tick();F=force;mission();controls()
}
$('measure').onclick=()=>{measureOn=!measureOn;controls()}
$('vectors').onclick=()=>{vectorsOn=!vectorsOn;controls()}
function tick(){
 if(!running)return
 let now=performance.now(),dt=speed*(now-last)/1000;last=now
 dt=Math.min(dt,Math.max(0,stopTime-s.t-(flex?carry:0)))
 const was=s.y
 if(flex){stepFlex(dt);update();return}
 if(building)integrateBench(dt);else advance(s,dt,m,F,n)
 if(direct&&F===0){
  const delta=building?takeup(s.y)-takeup(was):(s.y-was)*n*(n===4?1:Math.sqrt(.75))
  gripY=clamp(gripY+delta*100,105,390)
  if(!s.y&&!s.v)gripY=160
 }
 update()
}
function pause(){
 tick();running=false;controls()
}
$('aim').onclick=()=>$('play').click()
$('play').onclick=()=>{
 if(running){
 pause()
 if(playing){
 win=Math.abs(s.y-target())<=.10000001&&n===tasks[level][3]
 mission(win?'آفرین! '+fa((level+1)*100)+' امتیاز گرفتی.':n!==tasks[level][3]?'تعداد رشته‌های لازم را از روی وزن و سقف نیرو پیدا کن.':s.y<target()?'هنوز پایین هستی. کشش را کمی بیشتر از آستانهٔ صعود بگذار.':'از هدف گذشتی. کشش را کم کن یا حرکت را از نو شروع کن.')
 controls()
 }
 }else{direct=false;running=true;last=performance.now();mission();controls()}
}
function frame(){if(running)tick();requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function show(html){pause();$('body').innerHTML=html;$('modal').showModal()}
$('watch').onclick=()=>{
 pause()
 $('cinema').showModal()
 const film=$('lesson')
 if(film.ended)film.currentTime=0
 film.play().catch(()=>{ /* Native controls remain available if playback requires a tap. */ })
}
$('exitFilm').onclick=()=>$('cinema').close()
$('cinema').onclose=()=>$('lesson').pause()
$('close').onclick=()=>$('modal').close()
$('help').onclick=()=>building?benchHelp():show(`<h2>آزمایش با دست</h2>در کشش مستقیم دسته را عمودی بکش. با رها کردن، کشش صفر می‌شود و بار آزادانه حرکت می‌کند. در این حالت جابه‌جایی را تعیین می‌کنی و نیروی لازم برای حرکت بسیار آرام محاسبه می‌شود. زمان شبیه‌سازی پیش نمی‌رود. برای پایین آوردن بار، دسته را بالا ببر. اگر اصطکاک از وزن مؤثر بیشتر باشد، پایین آمدن با طناب شل ممکن نیست.<p>با شروع آزمایش، تنظیم نیروی کشش یا انتخاب وینچ، حرکت زمان‌دار فعال می‌شود. دستهٔ نارنجی یا قسمت آزاد طناب را پایین بکش. هرچه بیشتر بکشی، وینچ نیروی بیشتری وارد می‌کند. جابه‌جایی دسته تنظیم‌کنندهٔ نیرو است. طول واقعی طناب جمع‌شده را زیر صحنه بخوان. با رها کردن، حرکت با سرعت فعلی و کشش صفر ادامه دارد. برای حفظ نیرو از کنترل عددی و دکمهٔ شروع استفاده کن.</p>
<p>کفهٔ خالی ۵ کیلوگرم است. وزنه‌ها را از سینی روی کفه بکش یا رویشان بزن. وزنه‌های هم‌جرم به صورت گروهی با علامت ضرب دیده می‌شوند. برای عوض کردن جای دو گروه، یکی را روی دیگری بکش. برای برداشتن یک وزنه، وزنهٔ روی کفه را بیرون بکش یا لمس کن. برای تعیین ارتفاع شروع، بدنهٔ کفه را بالا بکش. تغییر بار، آرایش یا مشخصات قرقره آزمایش تازه‌ای آغاز می‌کند.</p>دکمهٔ ۱× سرعت پخش را به یک‌چهارم می‌رساند. در مأموریت‌ها جرم و اصطکاک قفل‌اند. با کمترین تعداد رشتهٔ ممکن بار را به نوار سبز برسان و دکمهٔ مکث را بزن. هر مرحله ۱۰۰ امتیاز دارد.`)
$('theory').onclick=()=>{if(building)return benchHelp();let p=model(m,n);show(`<h2>از کشش تا حرکت</h2>وزن بار و قرقره‌های متحرک با هم ${fa(p.M*g)} نیوتن است. در حالت ایده‌آل هر یک از n رشته با نیروی F می‌کشد. قرقرهٔ بالایی در آرایش متحرک فقط جهت کشش را عوض می‌کند و در مدل غیرایده‌آل لختی و اصطکاک هم دارد.
<p>در ارتفاع میانی، بار ساکن با کشش بین ${fa(p.down,3)} و ${fa(p.up,3)} نیوتن ساکن می‌ماند. برای صعود از سکون از حد بالا عبور کن. آبی برآیند کشش‌های بالابر و قرمز وزن کل متحرک است.</p>
<details><summary>معادلات و فرض‌های مدل</summary>طناب بی‌جرم، بدون لغزش و کش‌نیامدنی است. هر قرقره دیسک یکنواختی با شعاع ۰٫۳ متر و جرم q است. سرعت زاویه‌ای قرقرهٔ شمارهٔ k از سمت تکیه‌گاه، k برابر سرعت بار تقسیم بر شعاع است. M جرم متحرک و τ گشتاور مقاوم هر محور است. برای آغاز حرکت از حد ایستایی استفاده می‌کنیم. پس از حرکت، گشتاور جنبشی مانع چرخش است.
<p dir="ltr">I = qR²/2<br>Mᵉ = M + (q/2) Σk²<br>D = (τ/R) Σk<br>Mᵉ a = nF − Mg − D sign(v)<br>ΔL = n Δh</p>جمع از ۱ تا n است. برخورد با دو انتهای مسیر کاملاً ناکشسان است. کار ورودی برابر تغییر انرژی پتانسیل و جنبشی به‌علاوهٔ اتلاف است. ابعاد و مسیر خروجی وینچ شماتیک‌اند.</details>`)}
function report(saved=false){
 const p=model(m,n)
 const energy=[['کار ورودی',s.work],['تغییر پتانسیل',p.M*g*(s.y-s.start)],['جنبشی',.5*p.inertia*s.v*s.v],['اتلاف',s.loss]]
 const balance='<div class="energies">'+energy.map(([k,v])=>'<div>'+k+'<b dir="ltr">'+fa(v,3)+' J</b></div>').join('')+'</div>'
 show('<h2>گزارش آزمایش</h2>'+balance+(saved?'مشاهده ثبت شد. ':'')+'برای یک جرم ثابت، آستانهٔ صعود و طول طناب لازم برای یک متر صعود را مقایسه کن.'+(rows.length?'<table><tr>'+['نوع','بار kg','کشش N','آستانه N','ارتفاع m','طناب m','قرقره kg','محور N·m','g m/s²'].map(t=>'<th>'+t+'</th>').join('')+'</tr>'+rows.map(r=>'<tr><td>'+names[r[0]]+'</td>'+[...r.slice(1,6),r[12]||0,r[13]||0,r[16]??9.8].map(x=>'<td>'+fa(x,3)+'</td>').join('')+'</tr>').join('')+'</table><br><button id="csv">دریافت جدول کامل CSV</button>':'<p>هنوز داده‌ای ثبت نکردی.</p>'))
 if(rows.length)$('csv').onclick=()=>{
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeffمزیت,جرم kg,کشش N,آستانه N,ارتفاع m,طناب m,زمان s,سرعت m/s,کار ورودی J,پتانسیل J,جنبشی J,اتلاف J,جرم هر قرقره kg,جنبشی Nm,ارتفاع اولیه m,ایستایی Nm,g m/s²\n'+rows.map(r=>r.map(x=>+x.toFixed(6)).join(',')).join('\n')],{type:'text/csv'}));a.download='pulley.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
$('save').onclick=()=>{pause();rows.push([n,m,F,model(m,n).up,s.y,(building?takeup(s.y):s.y*n),s.t,s.v,s.work,model(m,n).M*g*(s.y-s.start),model(m,n).inertia*s.v*s.v/2,s.loss,pulley,torque,s.start,staticTorque(),g]);try{localStorage.pulleyRows=JSON.stringify(rows)}catch{}report(true)}
$('notes').onclick=()=>report()

const palette={1:'#69778f',5:'#7254cf',10:'#1764c5',20:'#bd4b36'}
let timer
function notice(msg){
 $('notice').textContent=msg;$('notice').classList.add('visible')
 clearTimeout(timer);timer=setTimeout(()=>$('notice').classList.remove('visible'),2300)
}
function syncLab(){
 $('hand').classList.toggle('active',direct)
 $('motor').classList.toggle('active',!direct)
 $('hand').disabled=playing
 $('method').hidden=playing||flex
 $('pmv').textContent=fa(pulley)+' kg';$('frv').textContent=fa(torque)+' N·m'
  $('staticF').value=staticTorque();$('staticFV').textContent=fa(staticTorque())+' N·m'
 for(const [id,unit] of [['staticF','نیوتن متر'],['friction','نیوتن متر'],['pm','کیلوگرم'],['force','نیوتن']])$(id).setAttribute('aria-valuetext',fa(+$(id).value,3)+' '+unit)
 for(let id of ['pm','friction','staticF','ideal'])$(id).disabled=playing
 $('ideal').classList.toggle('active',!pulley&&!staticTorque())
 $('summary').textContent=staticTorque()||pulley?'قرقرهٔ دیسکی با شعاع ۳۰ سانتی‌متر':'مدل ایده‌آل'
 $('dock').classList.toggle('locked',playing)
 $('less').disabled=playing||m<=5;$('more').disabled=playing||m>=50
 $('scene').classList.toggle('locked',playing)
 $('bins').querySelectorAll('button').forEach(el=>el.disabled=!flex&&(playing||m+(+el.dataset.add)>50))
}
$('pm').oninput=e=>{pulley=+e.target.value;reset()}
$('friction').oninput=e=>{torque=+e.target.value;breakaway=staticTorque();reset()}
$('staticF').oninput=e=>{breakaway=+e.target.value;torque=Math.min(torque,breakaway);flex?configure():reset()}
$('ideal').onclick=()=>{pulley=torque=breakaway=0;reset()}
$('slow').onclick=()=>{tick();speed=speed===1?.25:1;$('slow').textContent=speed===1?'۱×':'¼×';$('slow').classList.toggle('active',speed!==1)}
function setCargo(list){
 if(playing)return
 const total=list.reduce((a,b)=>a+b,5)
 if(total>50)return notice('حداکثر جرم بار ۵۰ کیلوگرم است')
 blocks=list.filter(Boolean)
 
 m=total;reset()
}
$('more').onclick=()=>setCargo([...blocks,1])
$('less').onclick=()=>{let a=blocks.slice(),left=a.pop()-1;for(let v of [10,5,1])while(left>=v){a.push(v);left-=v}setCargo(a)}
$('bins').innerHTML=Object.entries(palette).map(([v,c])=>`<button style="--c:${c}" data-add="${v}" aria-label="وزنهٔ ${v} کیلوگرمی">${fa(+v)}</button>`).join('')
const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform($('scene').getScreenCTM().inverse())
function overTray(e){
 const p=point(e)
 return Math.abs(p.x-380)<141&&Math.abs(p.y-(390-s.y*100))<80
}
$('hand').onclick=()=>{pause();direct=true;gripY=s.y?240:160;controls()}
$('motor').onclick=()=>{direct=false;controls()}
function startDrag(e){
 if(flex||dragging||tool||e.button!==0||win)return
 const el=e.target.closest('[data-grab],[data-piece],[data-add]')
 if(!el||el.disabled)return
 if(building&&el.dataset.grab==='pull'&&!ready())return
 const kind=(el.dataset.grab==='pull'&&direct?'hand':el.dataset.grab)||('piece' in el.dataset?'piece':'add')
 if(playing&&kind!=='pull')return
 e.preventDefault()
 pause()
 const idx=+el.dataset.piece,value=kind==='piece'?blocks[idx]:+el.dataset.add
 dragging={kind,id:e.pointerId,x:e.clientX,y:e.clientY,start:point(e).y,initial:s.y,idx,value,moved:false}
 document.body.setPointerCapture(e.pointerId)
 document.body.classList.add('grabbing')
 if(kind==='hand'){
  dragging.origin=gripY;dragging.at=performance.now();dragging.speed=0
  
  const hit=model(m,n).inertia*s.v*s.v/2;s.impact=(s.impact||0)+hit;s.loss+=hit;s.v=0
  F=+model(m,n).up.toFixed(3);controls()
 }else if(kind==='pull'){
  dragging.offset=178*Math.sqrt(F/+$('force').max)
  last=performance.now();running=true;controls()
 }else if(kind!=='tray'){
  $('ghost').textContent=fa(value)+' kg';$('ghost').style.background=palette[value]||'#23578d'
  $('field').classList.add('dropping')
 }
}
function moveDrag(e){
 const d=dragging
 if(!d||d.id!==e.pointerId)return
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>4)d.moved=true
 const dy=point(e).y-d.start
 if(d.kind==='hand'){
  const c=building||n===4?1:Math.sqrt(.75),p=model(m,n)
  const displacement=(Math.min(392,Math.max(107,d.origin+dy))-d.origin)/c
  const next=building?invert(takeup(d.initial)+displacement/100):Math.max(0,Math.min(H,d.initial+displacement/(100*n)))
  const dh=next-s.y
  if(!dh)return
  if(dh<0&&p.M*g<=p.drag)return notice("اصطکاک مانع پایین آمدن بار است")
  const now=performance.now()
  d.speed=.55*d.speed+.45*Math.max(-3,Math.min(3,dh*1000/Math.max(8,now-d.at)))
  d.at=now
  const applied=(p.M*g+Math.sign(dh)*p.drag)/(building?p.ratio:n)
  F=+applied.toFixed(3);s.work+=p.M*g*dh+Math.abs(dh)*p.drag;s.loss+=Math.abs(dh)*p.drag
  s.y=next;gripY=d.origin+(building?takeup(next)-takeup(d.initial):(next-d.initial)*n)*100*c
  controls()
 }else if(d.kind==='pull'){
  tick()
  const cap=+$('force').max
  F=Math.round(cap*(Math.max(0,Math.min(1,(d.offset+dy)/178))**2)*10)/10
  controls()
 }else if(d.kind==='tray'){
  let height=Math.max(0,Math.min(building?limit:2,d.initial-dy/100))
  gripY=height?240:160;s={y:height,start:height,v:0,t:0,loss:0,work:0};update()
 }else if(d.moved){
  $('ghost').style.cssText+=';display:block;left:'+e.clientX+'px;top:'+e.clientY+'px'
  $('field').classList.toggle('over',overTray(e))
 }
}
function release(){
 F=0;last=performance.now();running=true
 if(playing)mission('طناب را رها کردی. برای ثبت ارتفاع روی «مکث» بزن.')
}
function finishDrag(e,cancel=false){
 const d=dragging
 if(!d||e.pointerId!==d.id)return
 dragging=null
 document.body.classList.remove('grabbing')
 $('field').classList.remove('dropping','over');$('ghost').style.display='none'
 if(d.kind==='hand'){
  if(d.moved&&performance.now()-d.at<90&&s.y>0&&s.y<(building?limit:H)){
   s.v=d.speed;s.work+=.5*model(m,n).inertia*s.v*s.v
  }
  release()
 }else if(d.kind==='pull'){
  tick();release()
 }else if(!cancel){
  if(d.kind==='tray'&&d.moved&&(!building||ready()))release()
  if(d.kind==='add'){
   if(!d.moved||overTray(e))setCargo([...blocks,d.value])
   else notice('وزنه را روی کفهٔ سبز رها کن')
  }
  if(d.kind==='piece'){
   if(!d.moved||!overTray(e))setCargo(blocks.filter((_,i)=>i!==d.idx))
   else{
    let nearest=[...document.querySelectorAll('[data-piece]')].sort((a,b)=>distance(a)-distance(b))[0]
    function distance(el){const r=el.getBoundingClientRect();return Math.abs(r.x+r.width/2-e.clientX)}
    const i=+nearest.dataset.piece
    const a=blocks[d.idx],b=blocks[i]
    blocks=blocks.map(v=>v===a?b:v===b?a:v)
    $('cargo').innerHTML=cargo()
   }
  }
 }
 controls()
}
document.addEventListener('pointerdown',startDrag)
document.addEventListener('pointermove',moveDrag)
document.addEventListener('pointerup',e=>finishDrag(e))
document.addEventListener('pointercancel',e=>finishDrag(e,true))
window.addEventListener('blur',()=>{if(dragging)finishDrag({pointerId:dragging.id},true)})
$('bins').onclick=e=>{if(e.detail===0&&e.target.dataset.add)setCargo([...blocks,+e.target.dataset.add])}
initBench();initFlex();reset();frame()
