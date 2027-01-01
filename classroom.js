// Shared laboratory tools. The controllers own time, configuration and SI state.
;(()=>{
 const lever=document.body.classList.contains('lever'),game=()=>lever?mode==='game':playing
 const pauseTrial=()=>{if(running)lever?run(false):pause()}
 const fmt=v=>v==null?'—':v.toLocaleString('fa-IR',{maximumFractionDigits:3})
 const unit=(v,u)=>'<bdi dir="ltr">'+fmt(v)+' '+u+'</bdi>'
 const button=LabIcons.button
 const check=(id,title)=>'<label class="checkLine"><input id="'+id+'" type="checkbox">'+title+'</label>'
 const bar=document.createElement('div')
 bar.className='classTools tools'
 bar.innerHTML=button('predict','اول حدس بزن')+button('stepOnce','یک گام')+button('balanceSheet','تراز انرژی')+(lever?button('bodyStudy','بدن من، اهرم من')+button('real','خط‌کش و سکه'):'')+button('library','طرح‌های من')+button('teacher','کلاس درس')
 $('plot').before(bar)
 const panel=document.createElement('div')
 panel.id='drawer';panel.hidden=true
 bar.after(panel)
 function toggle(id,title,content){
   const close=!panel.hidden&&panel.dataset.for===id
   bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',!close&&b.id===id))
   panel.hidden=close
   if(close)return false
   panel.dataset.for=id
   panel.innerHTML='<div class="row"><h2>'+title+'</h2><button id="shutDrawer" aria-label="بستن ابزار">'+LabIcons.svg('x')+'</button></div>'+content
   $('shutDrawer').onclick=()=>{$(id).click();$(id).focus()}
   return true
 }
 function openPanel(){panel.scrollIntoView({block:'nearest'})}
 const fieldStrength=()=>lever?gravity:g
 function setGravity(v){if(lever)gravity=v;else g=v}
 const settings=document.createElement('section')
 settings.id='conditions';settings.hidden=true
 const actions=$('play').parentElement
 if(!lever){
  $('readings').before(actions)
  $('drive').prepend($('method'))
 }
 $('play').after($('stepOnce'))
 const insight=document.createElement('div')
 insight.id='insight'
 insight.innerHTML='<span id="trend" aria-hidden="true"></span><b id="cause"></b><span id="detail"></span>'
 actions.before(insight)
 const mobile=matchMedia('(max-width:760px)')
 function positionSettings(){
  const place=mobile.matches?document.querySelector('aside'):bar
  place.before($('labSettings'),settings)
 }
 positionSettings();mobile.addEventListener('change',positionSettings)
 $('labSettings').setAttribute('aria-controls','conditions')
 $('labSettings').insertAdjacentHTML('beforeend','<span aria-hidden="true">'+LabIcons.svg('chevron-down')+'</span>')
 const quantity=(v,u)=>'\u2066'+fmt(v)+' '+u+'\u2069'
 const put=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
 function explain(){
  insight.hidden=game()||(!lever&&building&&!flex&&!ready())
  if(insight.hidden||frozen)return
  let icon,title,line
  if(lever){
   const q=mechanics(plan,s,target),a=q.alpha??q.net/q.I
   icon=a>0?'↻':a<0?'↺':'•'
   title=q.blocked?'حد چرخش':q.held&&Math.abs(q.raw)>1e-9&&!(plan.drive==='mass'&&plan.hinged)?'اصطکاک ایستایی':a>0?'شتاب ساعت‌گرد':a<0?'شتاب پادساعت‌گرد':'شتاب زاویه‌ای صفر'
   line='شتاب زاویه‌ای '+quantity(Math.abs(a),'rad/s²')
  }else if(flex){
   const slack=links.filter(l=>l.slack>.1).length
   icon='∿';title=wire?'مسیر طناب را کامل کن':slack?fmt(slack)+' بخش شل':'طناب بدون لقی'
   line=wire?'':('تندی سر اول '+quantity(Math.hypot(bodies[0].vx,bodies[0].vy)/100,'m/s'))
  }else{
   const q=model(m,n),pull=(building?q.ratio:n)*F,weight=q.M*g,d=pull-weight
   const held=!s.v&&Math.abs(d)<=q.threshold+1e-11
   const blocked=!s.v&&!held&&(s.y===0&&d<0||s.y===(building?limit:H)&&d>0)
   const net=held||blocked?0:d-(Math.sign(s.v)||Math.sign(d))*q.drag
   icon=net>0?'↑':net<0?'↓':'•'
   title=blocked?'انتهای مسیر':held&&Math.abs(d)>1e-9?'اصطکاک ایستایی':net>0?'برآیند رو به بالا':net<0?'برآیند رو به پایین':'برآیند صفر'
   line='کشش مؤثر '+quantity(pull,'N')+'　وزن '+quantity(weight,'N')
  }
  LabIcons.set('trend',({'↻':'rotate-ccw','↺':'rotate-ccw','•':'minus','∿':'move-horizontal','↑':'arrow-up','↓':'arrow-down'})[icon]);$('trend').classList.toggle('clockwise',icon==='↻');put('cause',title);put('detail',line)
 }
 // Static equilibrium at the start of the trial, before any contact reaction.
 const guide=document.createElement('div')
 guide.id='equilibrium'
 guide.innerHTML='<div><b>تعادل در شروع</b><span id="equilibriumValue"></span></div><button id="balanceForce">اعمال و بازنشانی</button>'
 $(lever?'efforts':'drive').after(guide)
 function balancePoint(){
  if(lever){
   const q=mechanics(plan,initial())
   if(Math.abs(q.normal)<1e-10)return null
   return {center:-(q.raw-q.driveTorque)/q.normal,radius:(plan.ideal?0:plan.static)/Math.abs(q.normal)}
  }
  const q=building?mechanics(0):model(m,n),ratio=building?q.ratio:n
  return {center:q.M*g/ratio,radius:q.threshold/ratio}
 }
 function guideForce(){
  guide.hidden=game()||(lever?plan.drive!=='force':flex||building&&!ready())
  if(guide.hidden)return
  const point=balancePoint(),btn=$('balanceForce')
  if(!point){btn.disabled=true;put('balanceForce','غیرفعال');put('equilibriumValue','بازوی نیرو صفر است');return}
  const {center,radius}=point
  const signed=x=>(Math.abs(x*1000-Math.round(x*1000))>1e-8?'≈ ':'')+(lever&&Math.abs(x)>1e-9?(x<0?'↑ ':'↓ '):'')+quantity(Math.abs(x),'N')
  const label=radius>1e-9?signed(Math.max(lever?-Infinity:0,center-radius))+' تا '+signed(center+radius):signed(center)
  put('equilibriumValue',label)
  const low=lever?-400:0,high=lever?400:600
  const v=Math.max(low,Math.min(high,center))
  btn.disabled=Math.abs(v-center)>radius+1e-10
  put('balanceForce',btn.disabled?'خارج از بازه':'اعمال و بازنشانی')
  btn.value=v
 }
 $('balanceForce').onclick=()=>{
  if(guide.hidden||$('balanceForce').disabled)return
  const v=+$('balanceForce').value
  if(lever){snapshot();edit('force',v)}else{direct=false;F=v;reset()}
  $('meters').scrollIntoView({block:'start'})
 }
 const jump=document.createElement('button')
 jump.id='returnScene';jump.innerHTML=LabIcons.svg('arrow-up')+'بازگشت به آزمایش';jump.hidden=true
 document.querySelector('aside').append(jump)
 const field=$('field')
 new IntersectionObserver(()=>{jump.hidden=field.getBoundingClientRect().bottom>0},{threshold:0}).observe(field)
 jump.onclick=()=>{$('meters').scrollIntoView({block:'start'});$('play').focus({preventScroll:true})}
 const navButtons=document.querySelectorAll('nav button, #types button, #drives button')
 function syncDeck(){
  explain()
  if(!running)guideForce()
  const active=String(running)
  if(actions.dataset.running!==active)actions.dataset.running=active
  for(const b of navButtons){
   const pressed=String(b.classList.contains('on'))
   if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed)
  }
 }
 settings.innerHTML=`<div class="worlds"><strong>شتاب گرانش</strong>
  <div class="choices"><button data-g="1.62">ماه</button><button data-g="3.71">مریخ</button><button data-g="9.8">زمین</button><button data-g="10">تقریبی</button></div>
  <label>دلخواه <input id="customG" type="number" dir="ltr" min="0" max="30" step="0.01" value="9.8"> <bdi dir="ltr">m/s²</bdi></label>
  <small>از ۰ تا ۳۰ • تغییر گرانش آزمایش را از نو آماده می‌کند.</small></div>
  <div><strong>اثر دقت اندازه‌گیری</strong><label>رقم اعشار <select id="precision"><option value="">خودکار</option><option value="0">۰</option><option value="1">۱</option><option value="2">۲</option><option value="3">۳</option><option value="4">۴</option></select></label>
  <div id="rounding"></div><small>فقط نمایش گرد می‌شود. محاسبات با دقت کامل ادامه دارند.</small></div>
  <div><strong>مکث تعاملی</strong><label>پس از <input type="number" dir="ltr" min="0.05" step="0.05" max="60" value="0.5" id="delay"> ثانیه</label>
  <div class="choices"><button id="until">اجرا تا مکث</button><button id="fineStep">یک گام</button></div><small role="status" id="timerInfo">هر گام یک دویست‌وچهلُم ثانیه است.</small></div>`
 $('labSettings').onclick=()=>{
  settings.hidden=!settings.hidden
  $('labSettings').setAttribute('aria-expanded',!settings.hidden)
  if(!settings.hidden){syncConditions();settings.scrollIntoView({block:'nearest'})}
 }
 function changeGravity(v){
  if(game())return
  if(!Number.isFinite(v)||v<0||v>30||Math.abs(v*100-Math.round(v*100))>1e-8){$('customG').value=fieldStrength();return notice('عددی بین صفر و ۳۰ با حداکثر دو رقم اعشار وارد کن.')}
  if(v===fieldStrength())return
  pauseTrial();stopTime=Infinity;setGravity(v)
  if(lever||flex)reset();else reset(s.start)
  if(panel.dataset.for==='bodyStudy'&&!panel.hidden){$('bodyStudy').click();$('bodyStudy').click()}
 }
 $('customG').onchange=e=>changeGravity(e.target.valueAsNumber)
 settings.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>changeGravity(+b.dataset.g))
 $('precision').onchange=e=>{meterDigits=e.target.value===''?null:+e.target.value;update()}
 $('fineStep').onclick=()=>$('stepOnce').click()
 $('until').onclick=()=>{
  if(running){stopTime=Infinity;pauseTrial();return}
  if(!$('delay').checkValidity()||!$('delay').value)return notice('زمانی بین ۰٫۰۵ و ۶۰ با گام ۰٫۰۵ انتخاب کن.')
  if($('play').disabled||game())return notice('ابتدا دستگاه را در آزمایشگاه آماده کن.')
  stopTime=s.t+Number($('delay').value)
  $('play').click()
 }
 function syncConditions(){
  const value=fieldStrength(),b=$('labSettings')
  if(b.dataset.value!==String(value)){b.dataset.value=value;b.querySelector('bdi').textContent='g = '+fmt(value)+' m/s²'}
  b.disabled=game()
  if(game()){settings.hidden=true;b.setAttribute('aria-expanded','false')}
  if(!running)stopTime=Infinity
  if(settings.hidden)return
  if(document.activeElement!==$('customG'))$('customG').value=value
  settings.querySelectorAll('[data-g]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.g===value))
  $('precision').value=meterDigits??''
  $('until').textContent=running?'مکث اکنون':'اجرا تا مکث'
  $('timerInfo').textContent=Number.isFinite(stopTime)?'مکث در ثانیهٔ '+fmt(stopTime):'زمان آزمایش '+fmt(s.t)+' ثانیه • هر گام ۱/۲۴۰ ثانیه'
  const x=lever?s.angle*180/Math.PI:flex?(445-bodies[0].y)/100:s.y
  const d=meterDigits??(lever||flex?2:3),rounded=lever?Math.sign(x)*Math.round(Math.abs(x)*10**d)/10**d:+x.toFixed(d)
  const number=v=>v.toLocaleString('fa-IR',{maximumFractionDigits:6})
  $('rounding').textContent=(lever?'زاویه':flex?'ارتفاع سر اول':'ارتفاع بار')+' ≈ '+number(rounded)+(lever?' درجه':' متر')+' • اختلاف با مقدار محاسبه‌شده '+number(Math.abs(x-rounded))
 }
 syncConditions();syncDeck()
 const description=()=> 'گرانش '+fmt(fieldStrength())+' • '+describeRig()
 const describeRig=()=>lever?'اهرم، نیروی '+fmt(mechanics(plan,s,target).F)+' نیوتن، بار '+fmt(plan.loads[0].m)+' کیلوگرم':flex?'دو سر طناب، جرم‌های '+fmt(bodies[0].kg)+' و '+fmt(bodies[1].kg)+' کیلوگرم':'قرقرهٔ '+names[n]+'، '+fmt(F)+' نیوتن، '+fmt(m)+' کیلوگرم'
 const assumptions=()=>description()+' • '+(lever?'زاویهٔ نیرو '+fmt(mechanics(plan,s,target).tilt*180/Math.PI)+' درجه، جرم میله '+fmt(plan.ideal?0:plan.beam)+' کیلوگرم، بازوی محرک '+fmt(Math.abs(mechanics(plan,s,target).normal))+' متر':('جرم قرقره '+fmt(pulley)+' کیلوگرم، گشتاور ایستایی و جنبشی '+fmt(staticTorque())+' و '+fmt(torque)+' نیوتن متر'))
 $('predict').onclick=()=>{
  if(!toggle('predict','اول حدس بزن، بعد آزمایش کن',
   '<p>در یک ثانیهٔ اول، سرعت عمودی '+(lever?'بار اول':flex?'سر اول طناب':'بار')+' چه تغییری می‌کند؟ خط‌چین حدس تو را نشان می‌دهد. آیا سرعت صفر همیشه یعنی شتاب صفر؟</p><div class="tools">'+button('guessUp','رو به بالا')+button('guessStill','ساکن')+button('guessDown','رو به پایین')+button('guessClear','پاک کردن حدس')+'</div><small>شیب فرضی خط برابر یک متر بر مجذور ثانیه است. برای مقایسه، «شروع» را در نمودار بزن.</small>'))return
  pauseTrial()
  ;['guessUp','guessStill','guessDown','guessClear'].forEach((id,i)=>$(id).onclick=()=>{
   if(i!==3&&s.t)$('reset').click()
   charts.predict([1,0,-1,null][i]);$('openPlot').click()
  });openPanel()
 }
 $('stepOnce').onclick=()=>{
  if($('play').disabled)return notice('ابتدا دستگاه را آماده کن.')
  pauseTrial()
  if(lever){step(plan,s,target);playback()}
  else {direct=false;if(flex)substep(stepSize);else if(building)integrateBench(stepSize);else advance(s,stepSize,m,F,n);controls()}
  if(settings.hidden)notice('یک گام • زمان '+fmt(s.t)+' ثانیه')
 }
 $('plot').insertAdjacentHTML('beforeend','<div class="plotExtras"><div id="plotKey"></div><div class="tools">'+button('markA','ثبت الف')+button('markB','ثبت ب')+button('replay','بازپخش نمودار ¼×')+button('compare','نگه‌داشتن این اجرا')+button('clearCompare','حذف مقایسه')+button('dataCSV','نمونه‌ها CSV')+button('graphImage','تصویر نمودار')+'</div><div role="status" id="statistics"></div></div>')
 $('markA').onclick=()=>charts.mark(0);$('markB').onclick=()=>charts.mark(1)
 $('replay').onclick=charts.replay
 $('compare').onclick=()=>{
  pauseTrial()
  notice(charts.saveRun(description())?'یک متغیر را عوض کن و از نو اجرا کن.':'اول آزمایش را اجرا کن.')
 }
 $('clearCompare').onclick=charts.clearRun
 function save(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 $('dataCSV').onclick=()=>{
  const {rows,compare}=charts.state()
  const content=['run,time_s,v1_m_s,v2_m_s,a1_m_s2,a2_m_s2,h1_m,h2_m,kinetic_J,delta_potential_J']
  for(const [label,series] of [['current',rows],['previous',compare?.data||[]]])for(const {t,values:[v,a,h,e]} of series)content.push([label,t,v[0],v[1],a[0],a[1],h[0],h[1],...e].join(','))
  save(new Blob([content.join('\r\n')],{type:'text/csv'}),'niroogah.csv')
 }
 $('graphImage').onclick=async()=>{
  const {title,unit,compare}=charts.state(),svg=$('curve').cloneNode(true),w=$('curve').clientWidth,h=$('curve').clientHeight
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width',w);svg.setAttribute('height',h);svg.style.fontFamily='Tahoma, sans-serif';svg.setAttribute('direction','ltr')
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML)
  const lines=[title+' ⁦('+unit+')⁩ برحسب زمان ⁦(s)⁩',assumptions(),'شتاب گرانش '+fmt(fieldStrength())+' متر بر مجذور ثانیه • بالا مثبت است',$('plotValues').innerText.replace(/\n/g,' • '),$('plotKey').textContent].filter(Boolean)
  await img.decode()
  const cv=document.createElement('canvas');cv.width=Math.max(w,720)*2;cv.height=2*(h+lines.length*34+40)
  const c=cv.getContext('2d');c.scale(2,2);c.fillStyle='white';c.fillRect(0,0,cv.width,cv.height);c.direction='rtl';c.textAlign='center';c.fillStyle='#12345a'
  lines.forEach((t,i)=>{c.font=i?'16px v':'bold 22px v';c.fillText(t,cv.width/4,30+i*34,cv.width/2-32)})
  c.drawImage(img,(cv.width/2-w)/2,lines.length*34+14)
  cv.toBlob(b=>save(b,'niroogah.png'))
 }
 function energy(){
  let potential,kinetic,heat,impact=s.impact||0,efficiency,reason='',residual=0
  if(lever){
   const q=mechanics(plan,s,target);potential=q.potential;kinetic=q.motion;heat=s.heat;efficiency=q.efficiency
   if(efficiency==null)reason=s.work<=1e-8?'کار ورودی مثبت نیست.':q.output<0?'بار در مجموع پایین آمده است.':'میله هم به دستگاه انرژی می‌دهد.'
  }else if(flex){
   const q=flexEnergy();potential=q.potential;kinetic=q.kinetic;heat=s.heat;residual=s.projection
   reason='در حرکت مستقل بار خروجی یکتا نیست. انرژی کشسانی در پتانسیل منظور شده است. اتلاف برخورد تقریبی است.'
  }else{
   const p=model(m,n);potential=p.M*g*(s.y-s.start);kinetic=.5*p.inertia*s.v**2;heat=s.loss-impact
   if(s.work>1e-8&&potential>=0)efficiency=m*g*(s.y-s.start)*100/s.work
   else reason=s.work<=1e-8?'کار ورودی مثبت نیست.':'بار از جای شروع پایین‌تر است.'
  }
  const bars=[['کار ورودی',s.work],['تغییر پتانسیل',potential],['جنبشی',kinetic],['گرمای محور',heat],['برخورد',impact]]
  if(!lever&&flex)bars.push(['قید طناب و خطای عددی',residual])
  const max=Math.max(.01,...bars.map(b=>Math.abs(b[1])))
  $('energyBars').innerHTML=bars.map(([name,v],i)=>'<div><span>'+name+'</span><div class="rail"><i style="width:'+Math.abs(v)/max*50+'%;'+(v<0?'right':'left')+':50%;background:'+['#1a5bca','#00796f','#7b47be','#c56015','#ac335b','#536981'][i]+'"></i></div>'+unit(v,'J')+'</div>').join('')+'<p>بازده بالابری '+(reason?'محاسبه نمی‌شود. '+reason:unit(efficiency,'٪'))+'</p>'
 }
 $('balanceSheet').onclick=()=>{if(toggle('balanceSheet','تراز انرژی','<div id="energyBars"></div>')){energy();openPanel()}}
 let lastEnergy=-1
 function refresh(){if($('energyBars')&&!panel.hidden&&!frozen&&(lastEnergy!==s.t||!s.t)){lastEnergy=s.t;energy()}}
 // Only physical settings enter the URL. No saved names, measurements or runtime state.
 function pack(){return [...layoutData(),fieldStrength()]}
 function layoutData(){
  if(lever)return ['l',plan.pivot,plan.effort,plan.loads.map(o=>[o.x,o.m]),plan.beam,plan.static,plan.kinetic,+plan.ideal,drives.indexOf(plan.drive),plan.force,plan.hanging,plan.direction||0,+!!plan.parallel,+!!plan.hinged]
  if(flex)return ['s',pulley,torque,staticTorque(),extra,ropeMass,stretch,initial.bodies.map(o=>[+o.x.toFixed(3),+o.y.toFixed(3),o.kg,o.side,+o.fixed]),initial.order,initial.slack.map(x=>+x.toFixed(4))]
  return [building?'b':'p',pulley,torque,staticTorque(),blocks,F,n,...(building?[parts.map(o=>[o.x,o.y,+o.mv,o.side]),route,[anchor.x,anchor.y,+anchor.mv]]:[])]
 }
 function restore(data){
  const ok=x=>{if(!x)throw Error('invalid layout')}
  const num=(x,a,b)=>{ok(Number.isFinite(x)&&x>=a&&x<=b);return x}
  const integer=(x,a,b)=>{ok(Number.isInteger(x));return num(x,a,b)}
  const flag=v=>!!integer(v,0,1)
  const path=(a,start,end)=>{ok(Array.isArray(a)&&new Set(a).size===a.length);return a.map(i=>integer(i,start,end))}
  ok(Array.isArray(data));const [kind,A,B,C,D,E,G,J,K,L,M,N,P,Q]=data
  const index={l:14,s:10,b:10,p:7}[kind]
  const strength=data.length===index?9.8:num(data[index],0,30)
  if(lever){
   ok(kind==='l'&&Array.isArray(C)&&C.length>0&&C.length<=4)
   const p={pivot:num(A,.1,1.9),effort:num(B,0,2),loads:C.map(([x,m])=>({x:num(x,0,2),m:num(m,1,30)})),beam:num(D,0,10),static:num(E,0,20),kinetic:num(G,0,E),ideal:flag(J),drive:drives[integer(K,0,2)],force:num(L,-400,400),hanging:num(M,1,30),direction:num(N,-90,90),parallel:flag(P),hinged:flag(Q)}
   ok(valid(p));setGravity(strength);switchMode('build');plan=p;reset();return
  }
  num(A,kind==='s'?.5:0,5);num(B,0,3);num(C,B,3)
  if(kind==='s'){
   ok(Array.isArray(J)&&J.length>=2&&J.length<=64)
   const nodes=J.map(([x,y,m,side,fixed],i)=>{ok(i<2?side===0:Math.abs(side)===1);return body(num(x,0,800),num(y,0,500),num(m,0,50),side,flag(fixed))})
   const layout={bodies:nodes,picked:0,pulley:A,torque:B,breakaway:C,extra:num(D,0,150),ropeMass:num(E,0,4),stretch:num(G,0,10),order:path(K,2,J.length-1),slack:L.map(x=>num(x,-2000,2000))}
   ok(layout.slack.length===layout.order.length+1)
   setGravity(strength);mode(false);$('build').click();configure(layout);return
  }
  ok(kind==='p'||kind==='b');ok(Array.isArray(D)&&D.every(x=>[1,5,10,20].includes(x)))
  const mass=num(D.reduce((a,x)=>a+x,5),5,50);num(E,0,600)
  let setup
  if(kind==='b'){
   ok(Array.isArray(J)&&J.length<=64)
   setup={pieces:J.map(([x,y,mv,side])=>{ok(Math.abs(side)===1);return {x:num(x,0,800),y:num(y,0,500),mv:flag(mv),side}}),route:path(K,0,J.length-1),anchor:{x:num(L[0],0,800),y:num(L[1],0,500),mv:flag(L[2])}}
  }else ok([1,2,4].includes(G))
  setGravity(strength);mode(false);setBuilder(!!setup);n=setup?0:G;m=mass;blocks=D;F=E;direct=false;pulley=A;torque=B;breakaway=C
  if(setup){parts=setup.pieces;route=setup.route;anchor=setup.anchor;selected=-1;threading=false;rebuild()}else reset()
 }
 const storageKey=lever?'niroogah.names.lever':'niroogah.names.pulley'
 let library=[]
 try{const values=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(values))library=values}catch{}
 function writeLibrary(){try{localStorage.setItem(storageKey,JSON.stringify(library))}catch{notice('این طرح تا بستن صفحه می‌ماند.')}}
 $('library').onclick=()=>{
  if(game())return notice('برای ذخیره و اشتراک، وارد آزمایشگاه یا ساخت آزاد شو.')
  if(!toggle('library','طرح‌های من','<div class="tools"><input type="text" maxlength="40" id="planName" aria-label="نام طرح" placeholder="نام طرح">'+button('storePlan','ذخیره')+button('sharePlan','پیوند چیدمان')+'</div><input id="shareLink" aria-label="پیوند بدون نام" dir="ltr" readonly hidden><div id="savedPlans"></div><small>پیوند فقط تنظیمات را دارد. برای فایل آفلاین، بخش بعد از # را می‌توانی به نشانی فایل هم‌نام اضافه کنی.</small>'))return
  function list(){
   $('savedPlans').replaceChildren()
   library.forEach(([title,data],i)=>{
    const row=document.createElement('div');row.className='tools'
    const open=document.createElement('button'),del=document.createElement('button')
    open.textContent=title;del.textContent='حذف';del.setAttribute('aria-label','حذف '+title)
    open.onclick=()=>{try{restore(structuredClone(data));notice('طرح بازیابی شد.')}catch{notice('چیدمان نامعتبر است.')}}
    del.onclick=()=>{library.splice(i,1);writeLibrary();list()}
    row.append(open,del);$('savedPlans').append(row)
   })
  }
  $('storePlan').onclick=()=>{
   if(game())return
   const title=$('planName').value.trim()||'آزمایش '+fmt(library.length+1)
   library.push([title,structuredClone(pack())]);writeLibrary();list();$('planName').value=''
  }
  $('sharePlan').onclick=async()=>{
   if(game())return
   const url=new URL(location.href);url.search='';url.hash='lab='+btoa(JSON.stringify(pack())).replace(/=+$/,'')
   const field=$('shareLink');field.hidden=false;field.value=url.href;field.select()
   try{await navigator.clipboard.writeText(field.value);notice('پیوند چیدمان کپی شد.')}catch{notice('پیوند را کپی کن.')}
  }
  list();openPanel()
 }
 function fromHash(){
  if(!location.hash.startsWith('#lab='))return
  try{if(location.hash.length>16000)throw Error();restore(JSON.parse(atob(location.hash.slice(5))))}catch{notice('پیوند چیدمان معتبر نیست.')}
 }
 window.addEventListener('hashchange',fromHash);fromHash()
 const questions=lever?[
  ['در الاکلنگ، کدام بخش بین بار و نیروی محرک است؟','تکیه‌گاه. با آینه کردن نیز ترتیب میانی ثابت می‌ماند.'],
  ['بار ۶۰ نیوتنی در فاصلهٔ نیم متر از محور است. برای تعادل در فاصلهٔ ۱٫۵ متری چه نیروی عمودی لازم است؟','۲۰ نیوتن. گشتاور دو سمت ۳۰ نیوتن متر است.'],
  ['با ثابت بودن اندازهٔ نیرو، اگر آن را در امتداد میله وارد کنیم چه می‌شود؟','خط اثر از محور می‌گذرد و گشتاور این نیرو صفر است.']
 ]:[
  ['با چهار رشته و بار ۲۰ کیلوگرم، نیروی تعادل چقدر است؟','۴۹ نیوتن، حاصل تقسیم ۱۹۶ بر چهار.'],
  ['برای یک متر صعود بار با دو رشته، چند متر طناب جمع می‌شود؟','دو متر. کار ورودی و خروجی در حرکت آرام برابرند.'],
  ['دو وزنهٔ ۳ و ۵ کیلوگرم را رها کن. شتاب آغازین چقدر است؟','وزنهٔ سنگین‌تر با شتاب ۲٫۴۵ متر بر مجذور ثانیه پایین می‌رود.']]
 function printPage(answers){
  const paper=document.createElement('div');paper.id='paper'
  paper.innerHTML='<h1>نیروگاه • '+(lever?'اهرم':'قرقره')+' • '+(answers?'پاسخ‌نامه':'برگهٔ تمرین')+'</h1><p>مدل ایده‌آل با شتاب گرانش ۹٫۸ متر بر مجذور ثانیه، میلهٔ افقی یا طناب کشیده و بی‌جرم</p>'+questions.map(([q,a],i)=>'<h3>'+fmt(i+1)+' ـ '+q+'</h3><p>'+(answers?a:'حدس من ........................................... نتیجهٔ آزمایش ...........................................')+'</p>').join('')
  document.body.append(paper);window.print();paper.remove()
 }
 let stopAtBalance=false
 $('teacher').onclick=()=>{
  if(!toggle('teacher','کلاس درس','<div class="tools">'+check('projector','ویدئوپروژکتور')+check('conceal','پنهان کردن پاسخ‌ها')+check('autoStop','مکث در تعادل')+check('lessMotion','کاهش حرکت')+'</div><div class="tools">'+button('sheet','چاپ تمرین')+button('answers','چاپ پاسخ‌نامه')+'</div><small>تعادل یعنی سکون بدون تکیه بر مانع. در حرکت مستقل، هر دو سر و همهٔ قرقره‌ها باید آرام گرفته باشند.</small>'))return
  for(const name of ['projector','conceal','lessMotion']){
   $(name).checked=document.body.classList.contains(name)
   $(name).onchange=()=>document.body.classList.toggle(name,$(name).checked)
  }
  $('autoStop').checked=stopAtBalance;$('autoStop').onchange=()=>stopAtBalance=$('autoStop').checked
  $('sheet').onclick=()=>printPage(false);$('answers').onclick=()=>printPage(true);openPanel()
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.body.classList.add('lessMotion')
 function isBalanced(){
  if(!stopAtBalance||!running||s.t<.08)return false
  if(lever)return mechanics(plan,s,target).held&&(!(plan.hinged&&plan.drive==='mass')||(Math.abs(s.spin)<1e-6&&Math.abs(Math.sin(s.phi)*gravity)<1e-6))
  if(flex)return bodies.every(b=>Math.hypot(b.vx,b.vy,b.w)<.01&&(b.fixed||b.y<445-b.bottom-.01))
  const q=model(m,n);return !s.v&&Math.abs((building?q.ratio:n)*F-q.M*g)<=q.threshold+1e-9
 }
 window.classFrame=()=>{
  const due=running&&s.t>=stopTime-1e-9
  if(due){
   stopTime=Infinity;running=frozen=false
   if(lever||flex)carry=0
   lever?playback():controls();if(settings.hidden)notice('مکث در ثانیهٔ '+fmt(s.t)+' • یک گام جلو برو یا ادامه بده.')
  }
  syncConditions();refresh();syncDeck()
  if(isBalanced()){
   running=false;frozen=false;lever?playback():controls();notice('آزمایش در تعادل متوقف شد.')
  }
 }
 const scene=$('scene')
 scene.setAttribute('tabindex','0');scene.setAttribute('role','group')
 scene.setAttribute('aria-label','دستگاه آزمایش. در ساخت آزاد با فاصله جسم را انتخاب کن و با کلیدهای جهت حرکت بده.')
 let cursor=0
 scene.addEventListener('keydown',e=>{
  if(game()||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return
  e.preventDefault();pauseTrial()
  const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
  if(lever){
   const objects=['pivot','effort',...plan.loads.map(()=>'x')]
   if(e.key===' ')cursor++
   cursor%=objects.length
   const field=objects[cursor];if(cursor>=2)selected=cursor-2
   if(dx){snapshot();edit(field,+((cursor>=2?load().x:plan[field])+.05*dx).toFixed(2))}
   if(dy&&plan.drive==='force')edit('force',clamp(plan.force+dy,-400,400))
   notice((['تکیه‌گاه','دسته'][cursor]||'بار '+fmt(cursor-1))+'، '+fmt(cursor>=2?load().x:plan[field])+' متر از چپ')
  }else if(flex){
   if(e.key===' ')picked=(picked+1)%bodies.length
   const b=bodies[picked];b.x=clamp(b.x+dx*5,35,765);b.y=clamp(b.y+dy*5,35,b.side?375:415)
   if(dx||dy)configure();else controls()
   notice(bodyName(picked)+'، مختصات '+fmt(b.x)+' و '+fmt(b.y)+' سانتی‌متر')
  }else if(building){
   if(e.key===' ')selected=selected+1>=parts.length?-1:selected+1
   const p=parts[selected]||anchor
   p.x=clamp(p.x+dx*5,35,765);p.y=clamp(p.y+dy*5,35,390)
   rebuild();notice(selected<0?'گره شروع':'قرقرهٔ '+fmt(selected+1))
  }else if(dx||dy){F=clamp(F+dx-dy,0,600);direct=false;controls();notice(fmt(F)+' نیوتن')}
 })
 $('help').addEventListener('click',()=>{$('body').insertAdjacentHTML('beforeend','<p>با کلید تب روی صحنه برو. در ساخت آزاد، فاصله جسم بعدی را انتخاب می‌کند و پیکان‌ها آن را حرکت می‌دهند. روی میله با چپ و راست جابه‌جا شو. در آزمایشگاه قرقره، پیکان‌ها نیرو را تنظیم می‌کنند.</p>')})
 const transcript=document.createElement('details');transcript.id='transcript'
 transcript.innerHTML='<summary>متن کامل فیلم • برای رفتن به هر جمله، آن را انتخاب کن</summary>'
 for(const [time,speaker,text] of transcripts[Number(lever)]){
  const btn=document.createElement('button');btn.textContent=({'r':'جرقه','n':'راوی','j':'داور'})[speaker]+'، '+text
  btn.dataset.time=time
  btn.onclick=()=>{$('lesson').currentTime=time;$('lesson').play().catch(()=>{})}
  transcript.append(btn)
 }
 {
  const film=$('lesson'),quiz=document.createElement('div')
  quiz.id='filmQuiz'
  quiz.innerHTML=check('pauseQuestions','مکث برای پرسش')+'<div id="filmPrompt" hidden></div>'
  $('cinema').append(quiz)
  const prompt=$('filmPrompt'),cues=transcripts[Number(lever)]
  const stops=(lever?[
   [12,'سر دور کدام نقطه می‌چرخد؟',['نوک چانه','مفصل زیر جمجمه'],1],
   [22,'هنگام بلند شدن روی پنجه، کدام قسمت روی زمین می‌ماند؟',['زیر پنجه','پاشنه'],0],
   [31,'عضلهٔ دوسر بازو کجای ساعد را می‌کشد؟',['نزدیک مچ','نزدیک آرنج'],1]
  ]:[
   [8,'قرقرهٔ ثابت چه چیزی را تغییر می‌دهد؟',['جهت نیرو','وزن بار'],0],
   [19,'برای بار ۲۰۰ نیوتنی و چهار رشتهٔ نگهدارنده، چه نیرویی لازم است؟',['۱۰۰ نیوتن','۵۰ نیوتن'],1],
   [35,'با کشیدن دو متر طناب در این دستگاه، بار چقدر بالا می‌رود؟',['نیم متر','دو متر'],0]
  ]).map(([id,...rest])=>[cues[id][0]-.3,...rest])
  let prev=0
  film.addEventListener('seeked',()=>{prev=film.currentTime;prompt.hidden=true})
  film.addEventListener('play',()=>prompt.hidden=true)
  $('pauseQuestions').onchange=()=>{prev=film.currentTime;prompt.hidden=true}
  film.addEventListener('timeupdate',()=>{
   if(film.seeking||film.paused||!$('pauseQuestions').checked)return
   const next=stops.find(([t])=>prev<t&&t<=film.currentTime)
   prev=film.currentTime
   if(!next)return
   film.pause()
   const [,question,options,answer]=next
   prompt.innerHTML='<strong>'+question+'</strong>'+options.map((v,i)=>button('choice'+i,v)).join('')+'<span role="status"></span>'+button('resumeLesson','ادامهٔ فیلم')
   prompt.dataset.step='پرسش '+fmt(stops.indexOf(next)+1)+' از ۳'
   prompt.hidden=false
   options.forEach((v,i)=>$('choice'+i).onclick=()=>{
    prompt.querySelector('span').textContent=i===answer?'درست گفتی!':lever?'دوباره به محل چرخش دقت کن.':'به رشته‌های نگهدارنده و مسیر طناب دقت کن.'
    $('choice'+i).dataset.result=i===answer?'correct':'retry'
    window.labSound?.(i===answer?'success':'tap')
   })
   $('resumeLesson').onclick=()=>film.play()
   $('choice0').focus({preventScroll:true})
   $('cinema').scrollTo({top:0,behavior:'instant'})
  })
 }
 $('cinema').append(transcript)
 $('lesson').addEventListener('ended',()=>{
  if(!lever)return
  $('cinema').close();if(panel.hidden||panel.dataset.for!=='bodyStudy')$('bodyStudy').click()
 })
 if(lever)window.leverWorkshop={toggle,button,unit,fmt,openPanel,pauseTrial,save}
})()
