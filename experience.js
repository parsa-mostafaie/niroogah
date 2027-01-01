// Shared offline interaction, media transport and short, non-musical interface sounds.
;(()=>{
 const byId=id=>document.getElementById(id),lever=document.body.classList.contains('lever')
 const digits=n=>n.toLocaleString('fa-IR')
 const clock=t=>{t=Math.max(0,Math.floor(t||0));return digits(Math.floor(t/60))+':'+digits(t%60).padStart(2,'۰')}
 const make=(tag,id,text)=>{const el=document.createElement(tag);if(id)el.id=id;if(text)el.textContent=text;return el}
 document.querySelector('nav').setAttribute('aria-label','بخش‌های آزمایشگاه')
 const sound=make('button','soundToggle');sound.type='button'
 let enabled=false,context,lastSound=0
 try{enabled=localStorage.labSounds==='on'}catch{}
 function soundState(){sound.setAttribute('aria-pressed',String(enabled));sound.setAttribute('aria-label',enabled?'قطع صدای رابط':'فعال کردن صدای رابط');sound.title=enabled?'صدای رابط روشن':'صدای رابط خاموش';LabIcons.set(sound,enabled?'volume-2':'volume-x')}
 soundState();document.querySelector('header .row').append(sound)
 window.labSound=(kind='tap')=>{
  if(!enabled||!byId('lesson').paused)return
  const now=performance.now();if(now-lastSound<55)return;lastSound=now
  try{
   context??=new (window.AudioContext||window.webkitAudioContext)()
   context.resume().catch(()=>{})
   const start=context.currentTime,osc=context.createOscillator(),gain=context.createGain()
   // A single damped click/thud; no melody or musical sequence.
   osc.type='sine';osc.frequency.setValueAtTime(kind==='drop'?180:kind==='success'?880:520,start)
   osc.frequency.exponentialRampToValueAtTime(kind==='drop'?55:140,start+.065)
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.055,start+.004);gain.gain.exponentialRampToValueAtTime(.0001,start+.09)
   osc.connect(gain);gain.connect(context.destination);osc.start(start);osc.stop(start+.1)
  }catch{}
 }
 sound.onclick=()=>{enabled=!enabled;soundState();try{localStorage.labSounds=enabled?'on':'off'}catch{};window.labSound()}
 document.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#cinema,#soundToggle'))window.labSound()})
 document.addEventListener('pointerup',()=>{if(document.body.classList.contains('grabbing')||byId('scene').dataset.dragging)window.labSound('drop')},true)

 // Clone the actual rendered weight, including SVG shading and its handle.
 window.labGhost=el=>{
  const ghost=byId('ghost'),r=el.getBoundingClientRect(),copy=el.cloneNode(true)
  ghost.replaceChildren();ghost.style.cssText='width:'+r.width+'px;height:'+r.height+'px;'
  copy.removeAttribute('id');copy.removeAttribute('data-piece');copy.removeAttribute('data-add');copy.setAttribute('aria-hidden','true')
  if(el instanceof SVGElement){
   const b=el.getBBox(),svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.setAttribute('viewBox',[b.x,b.y,b.width,b.height].join(' '))
   const defs=byId('scene').querySelector('defs');if(defs)svg.append(defs.cloneNode(true))
   copy.removeAttribute('transform');svg.append(copy);ghost.append(svg)
  }else{
   const style=getComputedStyle(el)
   for(const key of ['background','color','border','borderRadius','boxShadow','font','height','width'])copy.style[key]=style[key]
   copy.style.setProperty('--c',getComputedStyle(el).getPropertyValue('--c'))
   copy.className='weightClone';ghost.append(copy)
  }
 }

 const dialogs=[...document.querySelectorAll('dialog')]
 let locked=false,savedY=0,previousFocus=null
 document.addEventListener('focusin',e=>{if(!e.target.closest('dialog'))previousFocus=e.target})
 const syncDialogs=()=>{
  const open=dialogs.some(d=>d.open)
  if(open===locked)return
  locked=open
  if(open){savedY=scrollY;document.body.style.top=-savedY+'px';document.documentElement.classList.add('modalOpen')}
  else{document.documentElement.classList.remove('modalOpen');document.body.style.top='';window.scrollTo({top:savedY,behavior:'instant'});previousFocus?.focus({preventScroll:true})}
 }
 const observer=new MutationObserver(syncDialogs)
 dialogs.forEach(d=>{observer.observe(d,{attributes:true,attributeFilter:['open']});d.addEventListener('close',syncDialogs)})

 if(lever){
  const hint=make('div','sceneHint','اجزا را جابه‌جا کن؛ دسته را عمودی بکش تا نیرو عوض شود')
  byId('field').append(hint)
 }
 const film=byId('lesson'),cinema=byId('cinema'),player=make('div','filmPlayer')
 film.before(player);player.append(film);film.controls=false
 player.setAttribute('role','group');player.setAttribute('aria-label','پخش‌کنندهٔ آموزشی')
 const prompt=byId('filmPrompt');player.append(prompt)
 prompt.setAttribute('role','group');prompt.setAttribute('aria-label','پرسش فیلم')
 const controls=make('div','filmControls')
 controls.innerHTML='<div class="filmSeek"><input id="filmSeek" type="range" min="0" max="100" step="0.1" value="0" aria-label="جابه‌جایی در فیلم"></div><div class="filmTransport"><button id="filmPlay" aria-label="پخش فیلم"></button><button id="filmBack" aria-label="ده ثانیه عقب"></button><span id="filmTime" dir="ltr">۰:۰۰ / ۰:۰۰</span><span class="transportSpace"></span><button id="filmMute" aria-label="قطع صدای فیلم">صدا</button><input id="filmVolume" type="range" min="0" max="1" step="0.05" value="1" aria-label="بلندی صدای فیلم"><select id="filmRate" aria-label="سرعت پخش"><option value="0.75">۰٫۷۵×</option><option value="1" selected>۱×</option><option value="1.25">۱٫۲۵×</option><option value="1.5">۱٫۵×</option><option value="2">۲×</option></select><button id="filmFull" aria-label="فیلم تمام‌صفحه"></button></div>'
 player.append(controls)
 LabIcons.set('filmBack','rotate-ccw');LabIcons.set('filmFull','maximize')
 byId('filmBack').title='۱۰ ثانیه عقب';byId('filmBack').insertAdjacentHTML('beforeend','<small>۱۰</small>')
 const filmHead=make('div','filmHeading');filmHead.innerHTML=LabIcons.svg('video')+'<div><small>سینمای نیروگاه</small></div>'
 byId('filmTitle').before(filmHead);filmHead.lastElementChild.append(byId('filmTitle'))
 byId('exitFilm').title='بستن فیلم'
 const chapters=make('div','filmChapters');chapters.setAttribute('aria-label','پرسش‌های فیلم')
 const questionCues=lever?[12,22,31]:[8,19,35]
 questionCues.forEach((cue,i)=>{const mark=make('button',null);mark.type='button';mark.title='پرسش '+digits(i+1);mark.setAttribute('aria-label',mark.title);mark.onclick=()=>{byId('pauseQuestions').checked=true;film.currentTime=Math.max(0,transcripts[Number(lever)][cue][0]-1);film.play().catch(()=>{})};chapters.append(mark)})
 controls.querySelector('.filmSeek').append(chapters)
 const central=make('button','filmCenter');central.type='button';central.setAttribute('aria-label','پخش فیلم');LabIcons.set(central,'play');player.append(central)
 central.onclick=()=>film.play().catch(()=>{})
 byId('filmQuiz').insertAdjacentHTML('beforeend','<span class="filmQuizNote">'+LabIcons.svg('list-checks')+'یادگیری با ۳ پرسش کوتاه</span>')
 const live=make('div','filmNow');live.innerHTML='<span>'+LabIcons.svg('captions')+'همراه داستان</span><p id="filmLine"></p>'
 byId('filmQuiz').after(live)
 const followLabel=make('label',null),follow=make('input','followFilm');follow.type='checkbox';follow.checked=true
 followLabel.className='checkLine followFilm';followLabel.append(follow,document.createTextNode('دنبال کردن متن'))
 byId('transcript').querySelector('summary').after(followLabel)
 const cues=transcripts[Number(lever)],rows=[...byId('transcript').querySelectorAll('button')]
 rows.forEach((row,i)=>{
  const text=row.textContent;row.replaceChildren()
  const stamp=make('bdi',null,clock(cues[i][0])),line=make('span',null,text)
  stamp.dir='ltr';row.append(stamp,line)
 })
 let active=-1,manualUntil=0
 byId('transcript').addEventListener('wheel',()=>manualUntil=performance.now()+4000,{passive:true})
 byId('transcript').addEventListener('touchstart',()=>manualUntil=performance.now()+4000,{passive:true})
 function followRow(){
  if(active<0||!byId('transcript').open||!follow.checked||performance.now()<manualUntil)return
  const row=rows[active],host=byId('transcript'),r=row.getBoundingClientRect(),h=host.getBoundingClientRect()
  if(r.top<h.top+90||r.bottom>h.bottom-15)host.scrollTo({top:host.scrollTop+r.top-h.top-host.clientHeight/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('lessMotion')?'instant':'smooth'})
 }
 byId('transcript').addEventListener('toggle',followRow)
 function sync(){
  const duration=Number.isFinite(film.duration)?film.duration:0,t=film.currentTime
  byId('filmChapters').querySelectorAll('button').forEach((mark,i)=>mark.style.left=(duration?cues[questionCues[i]][0]/duration*100:0)+'%');
  byId('filmSeek').max=duration||100;byId('filmSeek').value=t
  byId('filmSeek').style.setProperty('--progress',(duration?t/duration*100:0)+'%')
  byId('filmSeek').setAttribute('aria-valuetext',clock(t)+' از '+clock(duration))
  byId('filmTime').textContent=clock(t)+' / '+clock(duration)
  LabIcons.set('filmPlay',film.paused?'play':'pause');player.classList.toggle('isPaused',film.paused);byId('filmPlay').setAttribute('aria-label',film.paused?'پخش فیلم':'مکث فیلم')
  LabIcons.set('filmMute',film.muted||!film.volume?'volume-x':'volume-2')
  byId('filmMute').setAttribute('aria-pressed',String(film.muted));byId('filmMute').setAttribute('aria-label',film.muted?'وصل صدای فیلم':'قطع صدای فیلم')
  byId('filmVolume').value=film.muted?0:film.volume
  const i=cues.findLastIndex(c=>c[0]<=t)
  if(i!==active){
   if(active>=0)rows[active].removeAttribute('aria-current')
   active=i
   if(i>=0){rows[i].setAttribute('aria-current','true');byId('filmLine').textContent=rows[i].querySelector('span').textContent;followRow()}
   else byId('filmLine').textContent='داستان از اینجا شروع می‌شود…'
  }
 }
 function play(){if(film.paused)film.play().catch(()=>{});else film.pause()}
 byId('filmPlay').onclick=play
 film.addEventListener('click',play)
 byId('filmBack').onclick=()=>film.currentTime=Math.max(0,film.currentTime-10)
 byId('filmSeek').oninput=e=>{if(Number.isFinite(film.duration))film.currentTime=+e.target.value;sync()}
 byId('filmMute').onclick=()=>{film.muted=!film.muted}
 byId('filmVolume').oninput=e=>{film.volume=+e.target.value;film.muted=false}
 byId('filmRate').onchange=e=>film.playbackRate=+e.target.value
 byId('filmFull').onclick=()=>{
  const action=document.fullscreenElement?document.exitFullscreen():player.requestFullscreen?.()
  action?.catch(()=>{})
 }
 document.addEventListener('fullscreenchange',()=>LabIcons.set('filmFull',document.fullscreenElement?'minimize':'maximize'))
 cinema.addEventListener('keydown',e=>{
  if(e.target.matches('input,select')||!prompt.hidden)return
  if(e.key===' '&&!e.target.closest('button')){e.preventDefault();play()}
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&Number.isFinite(film.duration)){e.preventDefault();film.currentTime=Math.max(0,Math.min(film.duration,film.currentTime+(e.key==='ArrowRight'?5:-5)))}
 })
 byId('watch').addEventListener('click',()=>byId('filmPlay').focus({preventScroll:true}))
 for(const name of ['timeupdate','loadedmetadata','play','pause','ended','seeked','volumechange'])film.addEventListener(name,sync)
 film.addEventListener('play',()=>{if(prompt.contains(document.activeElement))byId('filmPlay').focus({preventScroll:true})})
 cinema.addEventListener('close',()=>{if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{})})
 sync()
})()
