// The same three points drive the body drawing, the beam model and mirror quiz.
;(()=>{
 const {toggle,button,unit,fmt,openPanel,pauseTrial,save}=window.leverWorkshop
 const roles=['تکیه‌گاه','بار','عضله'],colors=['#1554cf','#047765','#c84612']
 const examples=[
  {title:'گردن',names:['پشت گردن','مفصل زیر جمجمه','مرکز جرم سر'],order:[2,0,1],origin:206,dist:[-65,0,69],range:-14},
  {title:'پنجه',names:['پاشنه','مچ پا','زیر پنجه'],order:[2,1,0],origin:327,dist:[-248,-157,0],range:14},
  {title:'ساعد',names:['آرنج','اتصال دوسر','مرکز بار'],order:[0,2,1],origin:57,dist:[0,36,184],range:-32}
 ]
 const line=(x1,y1,x2,y2,col,w)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>'
 const circle=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
 const svg=art=>'<svg viewBox="0 0 420 265" aria-hidden="true">'+art+'</svg>'
 let targets=[]
 let index=0,mirror=false,done=false,attempt=[null,null,null],pick=0,angle=18,insert=4,cycle=0
 function drawBody(phase){
  const item=examples[index],x=item.origin,y=[161,218,214][index],a=phase*item.range
  const points=item.dist.slice();if(index===2)points[1]=insert*9
  const rad=a*Math.PI/180,xx=d=>x+d*Math.cos(rad),yy=d=>y+d*Math.sin(rad)
  const group=art=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+art+'</g>'
  const skin='url(#skin)',dark='#253857',bone='#fff5da',muscle='#d95746'
  let shape=''
  if(!index){
   shape='<path d="M119 244Q169 219 175 159H237Q231 209 291 244" fill="'+skin+'" stroke="'+dark+'" stroke-width="5"/>'+group('<path d="M-35 6Q-111 -21 -77 -88Q-53 -141 33 -125Q86 -113 82 -54L101 -24L86 -21Q91 26 37 16L0 0Z" fill="'+skin+'" stroke="'+dark+'" stroke-width="5"/><path fill="'+dark+'" d="M-50 1Q-127 -68 -62 -123Q-8 -164 54 -133Q104 -140 94 -98Q75 -75 28 -88L4 -48Q-33 -65 -17 -19Z"/>'+circle(52,-29,9,'#ff9181')+line(50,-63,68,-65,dark,4)+circle(62,-48,5,dark)+line(62,-3,79,-6,dark,3))+line(177,214,xx(-65),yy(-65),muscle,13)
  }else if(index===1){
   const u=xx(-157),v=yy(-157)
   shape=line(45,222,379,222,dark,4)+line(u-10,v-130,u,v-45,dark,76)+line(u-10,v-130,u,v-45,skin,67)+line(u-10,v-130,u,v-45,bone,16)+group('<path d="M-196 -84Q-285 0 -231 0L-165 -10Q-84 -17 -46 0H0L0 -27Q-109 -41 -125 -79Z" fill="'+skin+'" stroke="'+dark+'" stroke-width="5"/><path d="M-240 -14L-157 -51L-52 -16L-6 -12" stroke="'+bone+'" stroke-width="13" fill="none"/>')+line(u-38,v-119,xx(-248),yy(-248)-9,muscle,11)+line(327,206,349,207,skin,20)
  }else{
   shape=line(x,210,x,55,dark,68)+line(x,210,x,55,'#ffc49b',59)+line(x-21,190,x-21,52,'#ffe0b2',5)+line(x,210,x,55,bone,12)+group('<path d="M-19 -17Q25 -42 131 -24L249 -16L290 -39Q308 -36 288 -20L329 -29Q348 -20 296 8L249 10L60 22Q-28 32 -19 -17" fill="'+skin+'" stroke="'+dark+'" stroke-width="5"/>'+line(0,3,242,-2,bone,13)+line(241,-3,292,-15,bone,6)+circle(292,-42,20,'#2f8695')+circle(287,-50,7,'#88d5ca'))+line(x,67,xx(insert*9),yy(insert*9),muscle,12)+line(x+4,83,(x+xx(insert*9))/2,(67+yy(insert*9))/2,muscle,28)
  }
  let beam=line(43,132,377,132,dark,16),labels='',modelText=''
  targets=[]
  points.forEach((d,i)=>{
   const role=attempt[i],col=role===null?'#506485':colors[role],X=xx(d),Y=yy(d),bx=65+i*145
   const symbol=(u,v)=>role===0?'<path d="M'+u+' '+v+'l-18 32h36Z" fill="'+col+'"/>':role===1?'<rect x="'+(u-13)+'" y="'+(v-13)+'" width="26" height="26" rx="3" fill="'+col+'"/>':circle(u,v,14,col)
   const label=(u,v,t)=>'<text text-anchor="middle" x="'+(mirror?420-u:u)+'" y="'+v+'" font-size="19" font-weight="800" stroke="#f3faff" stroke-width="4" paint-order="stroke" fill="'+dark+'">'+t+'</text>'
   targets.push([mirror?420-X:X,Y])
   shape+=symbol(X,Y)
   beam+=symbol(bx,132)
   if(role===2||role===1){const sign=role===1||index===0?1:-1
    beam+=line(bx,132,bx,132+sign*46,col,6)+line(bx,132+sign*46,bx-9,132+sign*35,col,5)+line(bx,132+sign*46,bx+9,132+sign*35,col,5)}
   labels+=label(X,Y-28,fmt(i+1));modelText+=label(bx,58,fmt(i+1))+label(bx,217,roles[role]||'؟')
  })
  const flip=art=>mirror?'<g transform="translate(420 0) scale(-1 1)">'+art+'</g>':art
  const drawing=svg('<defs><linearGradient id="skin" x2=".28" y2="1"><stop stop-color="#ffe6be"/><stop offset=".53" stop-color="#ffbc91"/><stop offset="1" stop-color="#ef806a"/></linearGradient></defs>'+flip(shape)+labels)
  // Preserve SVG hit targets across animation frames, including a pointer press/release.
  const organs=$('organs'),key=[index,mirror,...attempt].join('/')
  if(organs.dataset.pose!==key){
   organs.dataset.pose=key;organs.innerHTML=drawing
   $('beamMap').innerHTML=svg(flip(beam)+modelText)
  }else{
   const frame=document.createElement('template')
   frame.innerHTML=drawing
   const nodes=organs.querySelectorAll('*')
   frame.content.querySelectorAll('*').forEach((el,i)=>{
    for(const {name,value} of el.attributes)if(nodes[i].getAttribute(name)!==value)nodes[i].setAttribute(name,value)
   })
  }
 }
 function forearm(){
  // Quasi-static torque of a 1.5 kg forearm and a 0.5 kg object. Tendon joins a fixed upper point.
  const model=(cm,deg)=>{
   const r=cm/100,t=deg*Math.PI/180,b=.18
   const length=t=>Math.hypot(r*Math.cos(t),b-r*Math.sin(t))
   const arm=r*b*Math.cos(t)/length(t)
   const torque=(1.5*.14+.5*.32)*gravity*Math.cos(t)
   return [arm*100,torque/arm,(length(0)-length(t))*100,32*t]
  }
  const rows=[4,insert].map((v,i)=>'<tr><th>'+(i?'آزمایشی':'ثابت')+' '+fmt(v)+'</th>'+model(v,angle).map(n=>'<td>'+fmt(n)+'</td>').join('')+'</tr>')
  $('armResult').innerHTML='<table><tr><th>اتصال (cm)</th><th>بازوی عمود (cm)</th><th>نیرو (N)</th><th>کوتاهی عضله (cm)</th><th>مسیر دست (cm)</th></tr>'+rows.join('')+'</table><p>با زاویهٔ یکسان، دست همان مسیر را می‌رود. برای مقایسه با یک سانتی‌متر کوتاهی عضله، مسیر دست در مدل ثابت '+unit(handArc(4),'cm')+' و در مدل آزمایشی '+unit(handArc(insert),'cm')+' است.</p>'
  function handArc(cm){let lo=0,hi=60;for(let j=0;j<24;j++){let mid=(lo+hi)/2;if(model(cm,mid)[2]<1)lo=mid;else hi=mid}return hi*Math.PI/180*32}
  $('jointV').textContent=fmt(insert)+' cm';$('angleV').textContent=fmt(angle)+'°'
  drawBody(angle/32)
 }
 function lesson(){
  const item=examples[index]
  $('choices').innerHTML=examples.map((v,i)=>'<button aria-pressed="'+(i===index)+'">'+v.title+'</button>').join('')
  Array.from($('choices').children).forEach((b,i)=>b.onclick=()=>{index=i;attempt=[null,null,null];pick=0;done=mirror=false;insert=4;lesson()})
  $('instructions').textContent='نشان را انتخاب کن، سپس محلش را روی تصویر یا فهرست شماره‌ها بزن. کدام نشان بین دو نشان دیگر است؟'
  $('roleList').innerHTML=roles.map((v,i)=>'<button style="color:'+colors[i]+'" aria-pressed="'+(i===pick)+'">'+['▲','■','●'][i]+' '+v+'</button>').join('')
  Array.from($('roleList').children).forEach((b,i)=>b.onclick=()=>{pick=i;for(const next of $('roleList').children)next.setAttribute('aria-pressed',next===b)})
  function place(i){
   if(done)return
   attempt=attempt.map(v=>v===pick?null:v);attempt[i]=pick;pick=(pick+1)%3
   lesson()
  }
  $('positions').innerHTML=item.names.map((name,i)=>'<button>'+fmt(i+1)+' · '+name+' ← '+(roles[attempt[i]]||'؟')+'</button>').join('')
  Array.from($('positions').children).forEach((b,i)=>b.onclick=()=>place(i))
  $('organs').onclick=e=>{
   const svg=$('organs').querySelector('svg')
   if(!svg||!targets.length)return
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   const d=targets.map(([x,y])=>Math.hypot(x-p.x,y-p.y))
   if(Math.min(...d)<40)place(d.indexOf(Math.min(...d)))
  }
  $('verdict').textContent='';$('afterMirror').hidden=true;$('armStudy').hidden=true
  $('judge').onclick=()=>{
   if(attempt.some((v,i)=>v!==item.order[i])){$('verdict').textContent='یک بار دیگر امتحان کن. نقطهٔ ثابت را پیدا کن، سپس محل کشش عضله را بگذار.';return}
   done=true;mirror=true;$('afterMirror').hidden=false
   $('verdict').textContent='درست است! اهرم نوع '+['اول','دوم','سوم'][index]+' را در آینه ببین. چرا نوع آن تغییر نکرد؟'
   drawBody(.55)
  }
  $('same').onclick=()=>{
   $('verdict').textContent='درست است. '+roles[item.order[1]]+' هنوز بین دو نقطهٔ دیگر است.'
   if(index===2){$('armStudy').hidden=false;forearm()}
  }
  $('different').onclick=()=>{$('verdict').textContent='سمت چپ و راست عوض شده. دوباره به نشان میانی نگاه کن.'}
  $('flip').onclick=()=>{mirror=!mirror;drawBody($('armStudy').hidden?.55:angle/32)}
  drawBody(.55)
  const token=++cycle
  // Keep the targets still while a student assigns the remaining roles.
  if(attempt.some(v=>v!==null)||document.body.classList.contains('lessMotion'))return
  let last=-1
  function animate(now){
   if(token!==cycle||!$('organs')||$('drawer').hidden)return
   if(now-last>55&&$('armStudy').hidden&&!$('organs').matches(':hover')){drawBody((1-Math.cos(now/690))/2);last=now}
   requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
 }
 $('bodyStudy').onclick=()=>{
  if(!toggle('bodyStudy','بدن من، اهرم من','<div id="choices" class="tools"></div><p id="instructions"></p><div class="bodyPair"><div id="organs"></div><div id="beamMap"></div></div><div id="roleList" class="tools"></div><div id="positions" class="tools"></div><div class="tools">'+button('judge','بررسی و دیدن آینه')+'<b id="verdict" role="status"></b></div><div id="afterMirror" hidden><div class="tools">'+button('same','همان نشان وسط مانده')+button('different','چپ و راست ثابت مانده')+button('flip','چرخاندن آینه')+'</div></div><div id="armStudy" hidden><h3>اگر عضله جای دیگری وصل می‌شد چه می‌شد؟</h3><p>مدل سادهٔ ساعد با جرم اندام ۱٫۵ کیلوگرم در ۱۴ سانتی‌متری آرنج و بار نیم‌کیلویی در دست. فاصلهٔ آرنج تا دست ۳۲ سانتی‌متر است. در نمونهٔ ثابت، اتصال همیشه ۴ سانتی‌متر است. تنها نمونهٔ آزمایشی را تغییر بده.</p><label for="joint">اتصال آزمایشی<output id="jointV"></output></label><input id="joint" type="range" min="2" max="9" value="4"><label for="bend">زاویهٔ بالا آمدن ساعد<output id="angleV"></output></label><input id="bend" type="range" min="0" max="32" value="18"><div id="armResult"></div></div><small>فاصله‌ها برای آموزش ساده شده‌اند. در مدل میله، محل بین دو نقطه مهم است و فاصله‌ها هم‌مقیاس نیستند.</small>'))return
  pauseTrial();index=0;attempt=[null,null,null];pick=0;mirror=done=false;insert=4;angle=18
  $('joint').oninput=e=>{insert=+e.target.value;forearm()};$('bend').oninput=e=>{angle=+e.target.value;forearm()}
  lesson();openPanel()
 }
 const records=[]
 try{for(const r of JSON.parse(localStorage.coinTests||'[]'))if(Array.isArray(r)&&r.length===10&&r.every(Number.isFinite))records.push(r)}catch{}
 const headings=['جرم خط‌کش (g)','جرم هر سکه (g)','تعداد سکه','جای سکه‌ها (cm)','تعادل ۱','تعادل ۲','تعادل ۳','میانگین','دامنه','اختلاف علامت‌دار']
 function details(r){
  const [m,c,n,x,a,b,d,mean,range,error]=r
  return '<p>خط‌کش '+unit(m,'g')+'، '+fmt(n)+' سکهٔ '+unit(c,'g')+' در '+unit(x,'cm')+' • تعادل‌های ثبت‌شده '+[a,b,d].map(v=>fmt(v)).join('، ')+' سانتی‌متر</p><p>میانگین '+unit(mean,'cm')+'، دامنه '+unit(range,'cm')+'، پیش‌بینی مدل '+unit(mean-error,'cm')+'، اختلاف میانگین با مدل '+unit(error,'cm')+'</p><p>فاصله از مرکز تکیه‌گاه در هر بار، به‌ترتیب برای سکه و مرکز خط‌کش (سانتی‌متر) '+[a,b,d].map(v=>fmt(Math.abs(x-v))+' و '+fmt(Math.abs(15-v))).join(' / ')+'</p>'
 }
 $('real').onclick=()=>{
  const fields=headings.slice(0,7).map((h,i)=>'<label>'+h+'<input id="value'+i+'" required type="text" inputmode="decimal" autocomplete="off"></label>').join('')
  if(!toggle('real','سه بار تعادل واقعی','<p>خط‌کش یکنواخت ۳۰ سانتی‌متری را روی لبهٔ پاک‌کن بگذار. چند سکهٔ هم‌جرم را روی هم بچین. محل مرکز سکه‌ها را از صفر بخوان. سه بار خط‌کش را بردار، از نو متعادل کن و محل مرکز تکیه‌گاه را به سانتی‌متر ثبت کن.</p><form id="measureForm"><div class="coinGrid">'+fields+'</div><button>محاسبه و ثبت در گزارش</button></form><div id="coinResult" role="status"></div>'+button('coinCsv','دریافت اندازه‌گیری‌ها CSV')))return
  pauseTrial();openPanel()
  if(records.length)$('coinResult').innerHTML=details(records.at(-1))
  $('measureForm').onsubmit=e=>{
   e.preventDefault()
   const values=Array.from({length:7},(_,i)=>{const v=latin($('value'+i).value.trim());return v?Number(v):NaN})
   const [m,c,n,x,a,b,d]=values
   if(!values.every(Number.isFinite)||m<=0||c<=0||!Number.isInteger(n)||n<1||values.slice(3).some(v=>v<0||v>30)){$('coinResult').textContent='جرم‌ها باید مثبت، تعداد صحیح و محل‌ها بین صفر و ۳۰ باشند.';return}
   const mean=(a+b+d)/3,range=Math.max(a,b,d)-Math.min(a,b,d),model=(15*m+x*n*c)/(m+n*c)
   const row=[...values,mean,range,mean-model];records.push(row);$('coinResult').innerHTML=details(row)
   try{localStorage.coinTests=JSON.stringify(records)}catch{notice('گزارش تا بستن صفحه در دسترس است.')}
  }
  $('coinCsv').onclick=()=>save(new Blob(['\uFEFF'+[headings,...records].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}),'coins.csv')
 }
 for(const id of ['notes','save'])$(id).addEventListener('click',()=>{
  if(records.length)$('body').insertAdjacentHTML('beforeend','<h3>آزمایش سکه و خط‌کش</h3>'+records.map(details).join(''))
 })
})()
