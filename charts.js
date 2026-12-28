// One history per trial. Sample simulation time even while the panel is closed.
const charts=(()=>{
  const el=id=>document.getElementById(id)
  const metrics=[
    ['سرعت','m/s','سرعت عمودی'],
    ['شتاب','m/s²','شتاب متوسط عمودی'],
    ['ارتفاع','m','ارتفاع نسبت به شروع'],
    ['انرژی','J','انرژی دستگاه']
  ]
  const colors=['#145fe3','#bd4d14']
  const icon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18M6 15l5-6 4 3 6-8"/></svg>'
  el('field').insertAdjacentHTML('beforeend',`<button id="openPlot" aria-controls="plot" aria-expanded="false">${icon} نمودار</button>`)
  document.querySelector('section').insertAdjacentHTML('afterend',`
    <div id="plot" hidden role="region" aria-label="نمودارهای آزمایش">
      <div class="row plotHead">
        <strong>${icon} نمودار آزمایش</strong>
        <div class="seg" id="quantities">${metrics.map(([name])=>'<button>'+name+'</button>').join('')}</div>
        <div class="tools">
          <button id="plotPlay"></button><button id="plotReset" aria-label="بازنشانی آزمایش">از نو</button>
          <button id="plotClose" aria-label="بستن نمودار">×</button>
        </div>
      </div>
      <div class="row plotInfo"><b id="quantity"></b><div id="plotValues"></div></div>
      <svg id="curve" role="img"></svg>
      <div class="row plotTime"><span>زمان <bdi dir="ltr">(s)</bdi></span><button id="plotLive" hidden>نمایش زنده</button><input id="probe" type="range" min="0" max="0" value="0" aria-label="بررسی زمان روی نمودار"><output id="probeTime"></output></div>
      <div class="row plotNote"><small id="plotHint"></small><button id="backToRig">بازگشت به دستگاه ↑</button></div>
    </div>`)
  const panel=el('plot'),svg=el('curve'),probe=el('probe')
  const format=new Intl.NumberFormat('fa-IR',{maximumFractionDigits:3,useGrouping:false})
  const fmt=v=>v==null?'—':format.format(Math.abs(v)<.0005?0:v)
  let history=[],held=null,metric=0,names=[],cursor=null,lastDraw=-Infinity
  let compare=null,prediction=null,markers=[null,null],replayId=0
  function record(t,labels,velocities,heights,kinetic,potential){
    if(t===0){
      history=[];held=null;cursor=null;names=labels;markers=[null,null];replayId++
    }
    const last=history.at(-1),delta=last?t-last.t:0
    if(last&&delta===0&&!held){
      // A direct pulley drag changes position without advancing the clock.
      last.values=[velocities,last.values[1],heights,[kinetic,potential]]
    }else if(!last||delta>1e-8){
      const accel=velocities.map((v,i)=>last?(v-last.values[0][i])/delta:null)
      history.push({t,values:[velocities,accel,heights,[kinetic,potential]]})
      while(history[0].t<t-10||history.length>650)history.shift()
    }
    if(!running||!frozen)held=null
    else if(!held)held=history.slice()
    if(!held&&running)cursor=null
    if(!panel.hidden&&!held&&(!running||t-lastDraw>=.05||t<lastDraw))draw()
  }
  function due(t){
    const previous=history.at(-1)
    return !t||!previous||!running||t-previous.t>=1/60-1e-8||!!held!==frozen
  }
  const spanFor=end=>end<=1?1:end<=2?2:end<=5?5:10
  function draw(){
    const data=held||history
    if(panel.hidden||!data.length)return
    lastDraw=history.at(-1).t
    const end=Math.max(data.at(-1).t,compare?.data.at(-1).t||0),span=spanFor(end)
    const start=Math.max(0,end-span)
    const w=svg.clientWidth,h=svg.clientHeight,L=w<500?54:72,R=w-25,T=15,B=h-30
    if(w<120)return
    const values=data.map(row=>row.values[metric])
    const reference=compare?.data.filter(r=>r.t>=start&&r.t<=end)||[]
    const guess=metric===0&&prediction!=null&&start===0?[[0,0],[1,prediction]]:[]
    const all=values.flat().concat(reference.flatMap(r=>r.values[metric]),guess.map(p=>p[1])).filter(v=>v!=null)
    const low=Math.min(0,...all),high=Math.max(0,...all)
    const raw=Math.max(.001,(high-low||1)/4),base=10**Math.floor(Math.log10(raw))
    const tick=[1,2,2.5,5,10].find(v=>v*base>=raw)*base
    const bottom=Math.floor(low/tick),top=Math.ceil(high/tick)||(!low?4:0)
    const x=t=>L+(R-L)*(t-start)/span
    const y=v=>B-(B-T)*(v/tick-bottom)/(top-bottom)
    const grid=(d,zero=false)=>`<path d="${d}" stroke="${zero?'#819bbd':'#dce6f3'}" fill="none"/>`
    const text=(x,y,v,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="#506884" font-size="12">${fmt(v)}</text>`
    let art=''
    for(let i=bottom;i<=top;i++){
      const v=i*tick
      art+=grid('M'+L+' '+y(v)+'H'+R,i===0)+text(L-8,y(v)+4,v,'end')
    }
    const divisions=w<500?4:5
    for(let i=0;i<=divisions;i++){
      const t=start+span*i/divisions
      art+=grid('M'+x(t)+' '+T+'V'+B)+text(x(t),B+20,t)
    }
    function trace(pts,col,dash){
      if(pts.length>1)art+='<path fill="none" stroke="'+col+'" stroke-width="2.6" stroke-dasharray="'+dash+'" d="M'+pts.map(([t,v])=>x(t)+','+y(v)).join(' L')+'"/>'
    }
    trace(guess,'#955500','10 6')
    for(let j=0;j<(reference[0]?.values[metric].length||0);j++){
      trace(reference.filter(r=>r.values[metric][j]!=null).map(r=>[r.t,r.values[metric][j]]),j?'#087565':'#823ab2',j?'2 6':'13 4 2 4')
    }
    const index=Math.min(cursor??data.length-1,data.length-1)
    const row=data[index],px=x(row.t)
    art+=`<path stroke="#49658c" stroke-dasharray="4 4" d="M${px} ${T}V${B}"/>`
    const labels=metric===3?['جنبشی','تغییر پتانسیل']:names
    const [,unit,title]=metrics[metric]
    const readings=[]
    labels.forEach((name,j)=>{
      const points=[]
      data.forEach((r,i)=>{
        if(r.t<start)return
        const v=values[i][j]
        if(v!=null)points.push(x(r.t).toFixed(2)+','+y(v).toFixed(2))
      })
      const color=colors[j],value=values[index][j]
      art+=`<polyline stroke="${color}" stroke-width="2.7" fill="none" stroke-linejoin="round" stroke-linecap="round" ${j?'stroke-dasharray="7 4"':''} points="${points.join(' ')}"/>`
      if(value!=null)art+=`<circle cx="${px}" cy="${y(value)}" r="5" stroke="white" stroke-width="2" fill="${color}"/>`
      readings.push(`<span style="color:${color}">${name} <bdi dir="ltr">${fmt(value)} ${unit}</bdi></span>`)
    })
    for(const [i,t] of markers.entries())if(t!==null&&t>=start&&t<=end){
      const col=i?'#9242b6':'#02745e'
      art+='<path stroke="'+col+'" stroke-width="2" d="M'+x(t)+' '+T+'V'+B+'"/><text fill="'+col+'" x="'+x(t)+'" text-anchor="middle" y="12">'+(i?'ب':'الف')+'</text>'
    }
    if(el('statistics')){
      el('statistics').textContent=interval(data)
      el('plotKey').textContent=[guess.length?'خط‌چین قهوه‌ای، پیش‌بینی یک ثانیهٔ اول':'',compare?'خط نقطه‌چین، اجرای قبلی • '+compare.description:''].filter(Boolean).join(' | ')
      el('replay').disabled=el('markA').disabled=el('markB').disabled=data.length<2
    }
    svg.innerHTML=art
    svg.setAttribute('aria-label',title+' بر حسب زمان')
    el('quantity').innerHTML=title+' <bdi dir="ltr">('+unit+')</bdi>'
    el('plotValues').innerHTML=readings.join('')
    el('plotLive').hidden=!held
    probe.max=data.length-1
    probe.value=index
    probe.disabled=data.length<2
    el('probeTime').textContent=fmt(row.t)+' s'
    probe.setAttribute('aria-valuetext',el('probeTime').textContent)
    el('plotPlay').textContent=running?'Ⅱ مکث':end?'▶ ادامه':'▶ شروع'
    el('plotPlay').disabled=el('play').disabled
    const note=[
      'بالا مثبت و پایین منفی است. شیب خط، شتاب را نشان می‌دهد.',
      'شتاب از تغییر سرعت بین دو نمونه به دست می‌آید. برخورد می‌تواند قلهٔ تیزی بسازد.',
      'مبدأ ارتفاع، جای جسم در شروع آزمایش است.',
      document.body.classList.contains('lever')?
        'تغییر پتانسیل برای بارها و میله است. کار وزن آویز جزو ورودی است.':
        'انرژی جنبشی شامل چرخش هم هست. تغییر پتانسیل از شروع آزمایش محاسبه می‌شود.'
    ][metric]
    el('plotHint').textContent=(held?'خوانش ثابت است. ':end>10?'۱۰ ثانیهٔ اخیر • ':'')+note+
      (!end?' برای رسم نمودار، شروع را بزن.':running&&!held?'':' برای بررسی لحظه‌ها، لغزنده را بکش.')
    Array.from(el('quantities').children).forEach((b,i)=>{
      b.classList.toggle('on',i===metric)
      b.setAttribute('aria-pressed',i===metric)
    })
  }
  Array.from(el('quantities').children).forEach((b,i)=>b.onclick=()=>{metric=i;draw()})
  el('openPlot').onclick=()=>{
    panel.hidden=false
    el('openPlot').setAttribute('aria-expanded',true)
    draw()
    panel.scrollIntoView({block:'nearest'})
  }
  el('plotClose').onclick=()=>{
    panel.hidden=true
    el('openPlot').setAttribute('aria-expanded',false)
    el('openPlot').focus()
  }
  el('backToRig').onclick=()=>el('field').scrollIntoView({block:'center'})
  el('plotLive').onclick=()=>el('freeze').click()
  el('plotPlay').onclick=()=>{el('play').click();draw()}
  el('plotReset').onclick=()=>{el('reset').click();draw()}
  function inspect(i){
    if(running&&!held)el('freeze').click()
    cursor=Math.max(0,Math.min(i,(held||history).length-1))
    draw()
  }
  probe.oninput=()=>{replayId++;inspect(+probe.value)}
  function pick(e){
    replayId++
    const data=held||history,w=svg.clientWidth,L=w<500?54:72
    const fraction=(e.clientX-svg.getBoundingClientRect().left-L)/(w-25-L)
    const end=Math.max(data.at(-1).t,compare?.data.at(-1).t||0),span=spanFor(end)
    const t=Math.max(0,end-span)+fraction*span
    inspect(data.reduce((best,row,i)=>Math.abs(row.t-t)<Math.abs(data[best].t-t)?i:best,0))
  }
  svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);pick(e)}
  svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))pick(e)}
  new ResizeObserver(draw).observe(svg)
  function interval(data){
    if(markers.some(t=>t==null))return 'دو لحظه را با لغزنده انتخاب کن و به‌ترتیب الف و ب را بزن.'
    const [a,b]=markers.slice().sort((x,y)=>x-y),series=data.filter(r=>r.t>=a&&r.t<=b)
    if(a===b)return 'دو زمان متفاوت انتخاب کن.'
    if(a<data[0].t||b>data.at(-1).t)return 'نشانگر بیرون از بازه است. دوباره انتخاب کن.'
    const info=names.map((name,j)=>{
      let area=0
      for(let i=1;i<series.length;i++){
        const u=series[i-1],v=series[i]
        area+=(v.t-u.t)*(u.values[0][j]+v.values[0][j])/2
      }
      return name+'، شتاب میانگین ⁦'+fmt((series.at(-1).values[0][j]-series[0].values[0][j])/(b-a))+' m/s²⁩ و جابه‌جایی تقریبی ⁦'+fmt(area)+' m⁩'
    })
    return 'از '+fmt(a)+' تا '+fmt(b)+' ثانیه • '+info.join(' • ')
  }
  function replay(){
    if(running)el('play').click()
    if(history.length<2)return
    const id=++replayId,start=performance.now()
    cursor=0
    function show(now){
      if(id!==replayId||running||panel.hidden)return
      const time=history[0].t+(now-start)/4000
      while(cursor+1<history.length&&history[cursor+1].t<=time)cursor++
      draw()
      if(cursor<history.length-1)requestAnimationFrame(show)
    }
    requestAnimationFrame(show)
  }
  function mark(i){
    replayId++
    const data=held||history
    inspect(cursor??data.length-1)
    markers[i]=data[cursor].t
    draw()
  }
  function saveRun(description){
    const data=held||history
    if(data.length<2)return false
    compare={description,data:structuredClone(data)};draw();return true
  }
  return {record,due,draw,replay,mark,saveRun,
    clearRun(){compare=null;draw()},predict(v){prediction=v;metric=0;draw()},
    state:()=>({names,rows:held||history,compare,unit:metrics[metric][1],title:metrics[metric][2]})}
})()
