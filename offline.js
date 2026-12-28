(()=>{
 if(location.protocol==='file:'||!('serviceWorker' in navigator))return
 const area=document.createElement('details')
 area.className='offline'
 area.innerHTML='<summary id="offlineStatus" role="status">ذخیرهٔ آزمایشگاه‌ها…</summary><div class="tools" id="downloads"></div><p id="offlineHint" role="status"></p><small>برای نصب، از منوی مرورگر «نصب برنامه» یا «افزودن به صفحهٔ اصلی» را انتخاب کن. فیلم‌ها را جداگانه ذخیره کن.</small>'
 document.querySelector('main').append(area)
 let reg
 const failed=()=>{$('offlineHint').textContent='ذخیره انجام نشد. اتصال و فضای خالی را بررسی کن.'}
 async function request(action='status',name){
  const channel=new MessageChannel()
  const result=new Promise(resolve=>channel.port1.onmessage=e=>resolve(e.data))
  reg.active.postMessage({action,name},[channel.port2])
  const data=await result
  channel.port1.close()
  if(data.error){failed();return}
  $('offlineHint').textContent=reg.waiting?'نسخهٔ تازه پس از بستن همهٔ پنجره‌های نیروگاه فعال می‌شود.':''
  $('offlineStatus').textContent=data.ready?'آمادهٔ آفلاین · مدیریت فیلم‌ها':'ذخیرهٔ آزمایشگاه کامل نیست'
  $('downloads').replaceChildren()
  for(const item of data.movies){
   const btn=document.createElement('button')
   btn.dataset.film=item.name
   btn.textContent=(item.saved?'حذف':'ذخیرهٔ')+' فیلم '+(item.name.includes('lever')?'اهرم':'قرقره')+' · '+fa(item.bytes/1e6)+' مگابایت'
   btn.onclick=async()=>{
    for(const b of $('downloads').children)b.disabled=true
    $('offlineHint').textContent='در حال انجام…'
    try{await request(item.saved?'remove':'save',item.name)}catch{failed()}
    finally{for(const b of $('downloads').children)b.disabled=false}
   }
   $('downloads').append(btn)
  }
 }
 async function start(){
  reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  reg.addEventListener('updatefound',()=>{
   const worker=reg.installing
   worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)$('offlineHint').textContent='پس از بستن پنجره‌های نیروگاه، نسخهٔ تازه فعال می‌شود.'})
  })
  await navigator.serviceWorker.ready
  await request()
  area.addEventListener('toggle',()=>{if(area.open)request().catch(failed)})
 }
 start().catch(()=>{$('offlineStatus').textContent='آفلاین در دسترس نیست';failed()})
})()
