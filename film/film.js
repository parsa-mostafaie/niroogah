// World coordinates in 1280 × 720. All poses are functions of film time.
const c=document.querySelector('canvas').getContext('2d',{alpha:false})
const {sin,cos,PI}=Math, tau=2*PI, ink='#071833',blue='#2063ec',mint='#55ffdc',gold='#ffbb34',white='#f6fbff',red='#ff627d'
const sat=x=>Math.max(0,Math.min(1,x)), smooth=x=>sat(x)**2*(3-2*sat(x))
const fa=x=>String(x).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])
function group(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function path(p,col,w=0){if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function box(x,y,w,h,r,col,l=0){let p=new Path2D;p.roundRect(x,y,w,h,r);path(p,col,l)}
function dot(x,y,r,col,l=0){let p=new Path2D;p.arc(x,y,r,0,tau);path(p,col,l)}
function line(x,y,a,b,w,col){let p=new Path2D;p.moveTo(x,y);p.lineTo(a,b);path(p,col,w)}
function art(d,col,w=0){path(new Path2D(d),col,w)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
function label(str,x,y,size,color=white,width=1250,dir='rtl'){
 c.font='900 '+size+'px Vazir';c.direction=/^[۰-۹ ×÷=]+$/.test(str)?'ltr':dir;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y,width)
}
function bolt(x,y,s,color){group(x,y,s,0,()=>art('M3 -16L-10 2H-1L-3 16L12 -4H2Z',color))}
function logo(){group(1205,52,1,0,()=>{art('M0 -24L22 -12V12L0 24L-22 12V-12Z',blue);bolt(0,0,1,white);label('نیروگاه',-77,0,28)})}
function arrow(x,y,h,col){
 line(x,y,x,y+h,7,col);let a=y+h,k=Math.sign(h)
 line(x-11,a-k*14,x,a,7,col);line(x+11,a-k*14,x,a,7,col)
}
function sky(t,on,moon=true){
 box(0,0,1280,720,0,grad(0,630,'#050e30','#193573','#774693','#ff906c'))
 for(let i=0;i<94;i++){
  let x=i*347%1280,y=(i*127)%385
  dot(x,y,1.3+.7*sin(t*2+i),white+'aa')
  if(!(i%11)){line(x-4,y,x+4,y,1,white);line(x,y-5,x,y+5,1,white)}
 }
 if(moon){glow(985,171,175,'#56bbff66');dot(985,171,61,'#ceefff');dot(1005,154,53,'#172e64')}
 for(let j=0;j<3;j++){
  for(let i=0;i<25;i++){
   let x=i*76-116-j*21+sin(t*.19)*11*(3-j),y=330+78*j+Math.sin(i*12.98+j*2)*77
   let col=['#464681','#282f67','#101e4a'][j]
   box(x,y,71,370,3,col);box(x+16,y-10,32,14,2,col)
   if(i%3==0){line(x+29,y,x+29,y-54,3,col);dot(x+29,y-54,3,red)}
   for(let a=0;a<4;a++)for(let b=0;b<8;b++){
    if((i*7+b*5+a)%4==0)continue
    box(x+9+a*15,y+12+b*19,8,10,1,on>(x/1300+b*.022)?[gold,'#fff9c9',mint][(i+b)%3]:'#80b9ff22')
   }
  }
 }
 for(let i=0;i<5;i++){
  let x=((i*397+t*11)%1750)-200,y=235+i*43
  line(x,y,x+180,y,12,'#ffc6ff18');line(x+50,y-10,x+130,y-10,13,'#ffc6ff14')
 }
 box(0,581,1280,140,0,grad(581,110,'#26528b',ink));line(0,582,1280,582,5,'#8bd6ff')
 for(let i=-9;i<10;i++)line(640+i*92,586,640+i*157,720,2,'#3972a2')
 line(0,615,1280,615,2,'#4681ae')
}
function robot(t,x,y,size,mouth,mood,grip=false,hat=false){
 let bob=sin(t*4)*7
 group(x,y+bob,size,.033*sin(t*3),()=>{
  for(let k of [-1,1]){
   let a=k*115,b=28+17*sin(t*5+k)
   if(grip&&k<0){a=(750-x)/size;b=(369-y-bob)/size}
   if(mood=='party'||mood=='shock'){a=k*130;b=-106+20*sin(t*8)}
   let P=new Path2D;P.moveTo(k*40,6);P.quadraticCurveTo(k*95,62,a,b)
   path(P,ink,28);path(P,'#42678c',18);c.setLineDash([3,8]);path(P,'#91bbda',18);c.setLineDash([])
   dot(a,b,24,ink);dot(a,b,19,gold);dot(a-4,b-4,9,'#ffec99')
  }
  for(let k of [-1,1]){
   let y=95+6*sin(5*t+k);box(k*31-19,50,38,53,17,ink);box(k*31-26,y-11,52,29,12,blue);box(k*31-21,y+9,42,7,3,mint)
   glow(k*31,y+20,29,'#4efbff99')
  }
  box(-63,-14,126,97,36,ink);box(-57,-10,114,86,33,grad(0,78,white,'#8abee5'))
  dot(0,35,31,blue);bolt(0,35,1.45,white)
  group(-6,-65,1,mood=='shock'?-.21:.082*sin(t*2.7),()=>{
   line(0,-62,-10,-99,9,ink);dot(-10,-100,15,ink);dot(-10,-100,11,mood=='strain'?red:gold);glow(-10,-100,32,'#ffaa3566')
   box(-115,-39,230,71,22,ink);box(-110,-34,220,60,19,gold)
   box(-96,-71,192,132,50,ink);box(-90,-65,180,120,45,grad(-62,116,white,'#bcdaff','#639bd6'))
   box(-82,-54,158,102,39,ink);box(-75,-48,144,90,35,grad(-48,90,'#163965','#041329'))
   for(let k of [-1,1]){
    let a=k*33-7
    glow(a,-7,31,'#4af9ff44')
    if(mood=='strain'||mood=='party'){
     let dy=mood=='party'?-9:9
     line(a-12,-6,a,-6+dy,7,mint);line(a,-6+dy,a+12,-6,7,mint)
    }else if(t%3.8<.13)line(a-11,-7,a+11,-7,6,mint)
    else box(a-8,-23,16,mood=='shock'?39:31,8,mint)
    line(a-7,18,a+5,18,4,red)
   }
   if(mouth>.04||mood=='shock')box(-15,14,23,6+mouth*16+(mood=='shock'?4:0),10,mint)
   else art(mood=='strain'?'M-14 26Q-4 16 6 26':'M-14 19Q-4 30 6 19',mint,4)
  if(hat)group(-35,-62,.74,-.31,()=>{
   art('M-47 8L0 -107L47 8Q0 26 -47 8',red)
   art('M-35 -20L30 -36L38 -16L-44 1Z',gold)
   art('M-19 -61L13 -73L21 -52L-29 -40Z',white)
   dot(0,-107,17,gold)
  })
   art('M-62 -37Q-50 -43 -29 -42','#aedfff55',5)
  })
 })
}
function cell(x,y,scale,t){
 group(x,y,scale,0,()=>{
  box(-122,-55,244,110,19,ink);box(-114,-49,228,96,12,grad(-49,96,'#75fbff','#168cb8','#06507c'))
  for(let k of [-1,1]){
   box(k*93-12,-54,24,108,6,'#233c60')
   for(let i of [-1,1])dot(k*93,i*38,4,'#a7cbe4')
   for(let j=0;j<3;j++)box(k*56-10,-24+j*20,20,7,3,mint)
  }
  dot(0,0,44,ink);dot(0,0,37,blue);bolt(0,0,1.85,white);glow(0,0,70,'#47eeff44')
 })
}
function wheel(x,y,angle){
 group(x,y,1,angle,()=>{
  dot(0,0,40,ink);dot(0,0,35,'#d66811');dot(0,0,32,gold)
  for(let i=0;i<6;i++)group(0,0,1,i*tau/6,()=>box(-5,15,10,13,5,'#994619'))
  dot(0,0,13,ink);dot(0,0,7,white)
 })
}
function rig(n,lift,t,i,start,words){
 const Y=400-lift, X=n==1?670:n==2?590:430,center=n==1?670:n==2?630:550
 box(368,26,447,32,8,ink);for(let j=0;j<14;j++)line(383+j*31,48,396+j*31,35,9,gold)
 box(367,55,450,7,3,'#89b1de')
 const wheels=[]
 for(let j=0;j<n;j++){
  const x=X+80*j, k=n==1?1:j+1, fixed=n==1||j%2
  if(fixed)line(x+40,62,x+40,133,18,'#7899bd')
  wheels.push([x+40,fixed?133:Y,(fixed?1:-1)*k*lift/40])
 }
 if(n>1){box(X-11,60,22,25,5,white);dot(X,72,5,ink)}
 if(n==4)line(470,Y,630,Y,17,'#94bedb')
 line(center,Y,center,Y+47,13,'#84add9')
 for(let k of [-1,1])line(center,Y+39,center+k*92,Y+83,7,white)
 cell(center,Y+130,1,t)
 for(let [x,y,a] of wheels)wheel(x,y,a)
 let rope=new Path2D()
 rope.moveTo(X,n==1?Y:80)
 for(let [x,y] of wheels){
  rope.lineTo(x-40,y);rope.arc(x,y,40,PI,y==133?tau:0,y!=133)
 }
 rope.lineTo(750,403)
 path(rope,ink,13);path(rope,'#b7d8f2',7);c.setLineDash([6,10]);c.lineDashOffset=n==1?-lift:0;path(rope,'#5581ad',4);c.setLineDash([]);c.lineDashOffset=0
 if(i>=22&&i<=30||i>=34){
  // Powered take-up reel. Its rim travels four times the carriage distance.
  wheel(790,404,-lift*4/40)
  for(let j=0;j<5;j++){
   let yy=175+(j*44+4*lift)%220
   line(750,yy,750,yy+11,7,gold)
  }
 }else dot(750,404,10,gold)
 if(n==1)dot(X,Y,11,white)
 if(i>=6&&i<=10){arrow(790,220,89,gold);arrow(630,334,-89,mint)}
 if(i>=13&&i<=26||i>=35){
  for(let j=0;j<n;j++){
   let x=X+j*80
   let active=n==2?t>start(13)+j*.42:i>=20||i==19&&t>=words[j][0]
   if(!active)continue
   let col=j%2?gold:mint
   line(x,181,x,Y-(n==2?43:17),8,col)
   if(i<22){
    arrow(x,Y-48,-80,col);dot(x,219,28,ink);dot(x,219,25,col)
    label(i==14||i==15?'۱۰۰':i==20?'۵۰':fa(j+1),x,221,24,ink)
   }
  }
 }
 if(i>=22&&i<=26||i>=34){
  for(let j=0;j<=10;j++)line(364,530-j*15,364-(j%5?10:21),530-j*15,3,white)
  line(364,380,364,530,3,white)
  line(369,530-lift,419,530-lift,5,mint)
  if(lift>16)arrow(326,530,-lift,mint)
 }

}
function party(t){
 for(let k=0;k<8;k++){
  let a=(t-k*.43)%2.55;if(a<0||a>1.3)continue
  let x=91+(k*359)%1095,y=90+(k*133)%257
  c.save();c.globalAlpha=sat(1.5-a*1.25)
  for(let j=0;j<24;j++){
   let theta=j*tau/24,r=(1-Math.exp(-a*3))*(83+34*(j%2)),dx=cos(theta)*r,dy=sin(theta)*r
   line(x+dx,y+dy+a*a*45,x+.84*dx,y+.84*dy+a*a*45,4,[gold,mint,red,white][k%4])
  }c.restore()
 }
 for(let j=0;j<125;j++)group(j*99%1280+24*sin(t*4+j),((t*(129+j%75)+j*31)%900)-180,1,j+t*4,()=>box(-4,-9,8,18,2,[gold,red,mint,white][j%4]))
}
function cake(x,y,s){
 group(x,y,s,0,()=>{
  box(-118,0,236,14,7,white);box(-95,-94,190,94,14,'#ff728e')
  box(-95,-47,190,17,2,'#ffdac1');box(-95,-94,190,27,12,white)
  for(let j=-3;j<=3;j++)box(j*25-10,-86,20,j%2?39:28,10,white)
  for(let a of [-52,0,52]){box(a-6,-134,12,41,4,blue);glow(a,-146,45,'#ffae43aa');dot(a,-146,10,gold)}
 })
}
function typeGlow(text,x,y,size,color=white,width=1000){
 c.save();c.shadowColor='#030a20';c.shadowBlur=9;c.shadowOffsetY=4
 label(text,x,y,size,color,width);c.restore()
}
function swash(x,y,w,color){
 group(x,y,w/300,0,()=>art('M-150 9 Q-52 -16 150 -3 Q50 -1 -131 15 L-120 9 Z',color))
}
function arc(x,y,r,from,span,col,w){
 let p=new Path2D;p.arc(x,y,r,from,from+Math.max(0,span));path(p,col,w)
}
function burst(x,y,r,t,color){
 group(x,y,1,t*.07,()=>{
  let p=new Path2D
  for(let k=0;k<36;k++){
   let a=k*tau/36,l=r*(k%2?.81:1+.05*sin(7*k))
   p.lineTo(cos(a)*l,sin(a)*l*.87)
  }
  p.closePath();path(p,color)
 })
}
function dial(x,y,r,p,col,t){
 glow(x,y,r*1.6,col+'59')
 dot(x,y,r,ink);dot(x,y,r,'#426697',3)
 arc(x,y,r-12,.78*PI,1.44*PI,'#254376',8)
 arc(x,y,r-12,.78*PI,1.44*PI*p,col,8)
 for(let j=0;j<=24;j++)group(x,y,1,(.78+j*.06)*PI,()=>{
  line(r-24,0,r-(j%4?29:36),0,3,j/24<=p?col:'#5172a9')
 })
 let a=(.78+1.44*p)*PI
 dot(x+cos(a)*(r-12),y+sin(a)*(r-12),6,white)
 for(let j=0;j<3;j++)dot(x+(j-1)*15,y+r-23,4,j==Math.floor(t*4)%3?white:col)
}
function explain(i,t,u,lift,lines){
 let goldForce=i<8?red:gold
 if(i<=10){
  let p=i<8?.3:1
  dial(222,292,157,p*smooth((t-lines[i<8?5:8].start)*1.45),goldForce,t)
  typeGlow('قرقرهٔ ثابت',222,77,43)
  label(i<8?'۶۰':'۲۰۰',222,276,83,goldForce);label('نیوتن',222,347,34)
  typeGlow(i<8?'کشش جرقه':'فقط تغییر جهت',222,506,37)
 }else if(i<16){
  glow(224,293,226,'#060e30ef')
  typeGlow('قرقرهٔ متحرک',222,102,46,white);swash(222,139,289,mint)
  for(let j=0;j<2;j++){
   let x=144+156*j,col=j?gold:mint
   arrow(x,320,-119+7*sin(t*4),col)
   typeGlow(i<14?fa(j+1):'۱۰۰',x,375,60,col)
  }
  typeGlow(i<14?'دو رشته':'نیوتن در هر رشته',222,462,35)
 }else if(i<20){
  typeGlow('قرقرهٔ مرکب',180,99,44)
  burst(181,292,161,t,gold)
  label(i===19?fa(lines[19].timing.filter(v=>t>=v[0]).length):'؟',181,298,132,ink)
  typeGlow(i==19?'رشتهٔ نگهدارنده':i<18?'چند رشته؟':'چند نیوتن؟',180,466,39)
  if(i==18)arc(181,292,151,-PI/2,tau*(1-sat((t-lines[18].end)/lines[18].gap)),mint,7)
 }else if(i==20||i==27){
  let x=188
  glow(x,310,215,'#040c27fc')
  typeGlow(i==20?'کشش هر رشته':'کار ورودی',x,122,41)
  typeGlow(i==20?'۲۰۰ ÷ ۴':'۵۰ × ۴',x,248,62,white,344)
  swash(x,302,306*smooth(u*2),gold)
  if(t>=lines[i].timing[i==20?4:5][0]){
   typeGlow(i==20?'۵۰ نیوتن':'۲۰۰ ژول',x,389,62,mint,323)
   if(i==27)typeGlow('۲۰۰ × ۱',x,480,38,gold)
  }
 }else if(i==21){
  group(184,284,1,0,()=>{
   art('M-94 27L-126 207L-54 168L-3 210L0 39Z','#2464f8')
   art('M94 27L126 207L54 168L3 210L0 39Z','#234baf')
   burst(0,0,152,t,gold);dot(0,0,99,ink);dot(0,0,90,gold,4);label('۴',0,9,119,gold)
  })
  typeGlow('مزیت مکانیکی',184,80,40);typeGlow('وزن ÷ نیروی کشش',184,530,32)
 }else{
  let h=i>=34?2:lift*4/150
  dial(159,287,136,h/4,mint,t)
  typeGlow('کشش طناب',159,100,39)
  label(fa(+h.toFixed(2)).replace('.', '٫'),159,273,64,mint,186)
  label('متر',159,331,34)
  typeGlow(i==34?'بار چقدر بالا می‌ره؟':i==35?'نیم متر بالا':'بار '+fa(+(lift/150).toFixed(2)).replace('.', '٫')+' متر',154,476,34,gold,283)
 }
}
function finale(t){
 sky(t,1.5,false)
 box(0,0,1280,720,0,grad(0,720,'#070d36ba','#164aad82','#090e36be'))
 for(let i=0;i<4;i++){
  group(150+i*340,700,1,.46*sin(t*2+i*3),()=>art('M-10 0L-146 -900H146L10 0Z','#86c1ff18'))
 }
 party(t+.3)
 let beat=Math.abs(sin(t*PI/.8))
 glow(393,282,353,'#125effcc')
 group(393,239,smooth(t*2.7)*(1+.035*beat),0,()=>{
  for(let j=0;j<12;j++)group(0,0,1,j*tau/12+t*.28,()=>line(0,139,0,155+15*beat,5,j%2?mint:gold))
  art('M0 -122L110 -61V61L0 122L-110 61V-61Z',white)
  art('M0 -113L102 -56V56L0 113L-102 56V-56Z',blue)
  bolt(-3,0,4.8,white)
 })
 typeGlow('نیروگاه',393,456,131,white)
 swash(393,542,408*smooth((t-.25)*2),gold)
 let y=453-76*beat
 group(923,y,1,.12*sin(t*PI/.8),()=>{
  robot(t,0,0,1.43,0,'party',false,true)

 })
 cake(1114,644,.96)
 for(let i=0;i<4;i++){
  let a=t*3+i*1.7
  group(636+i*189,110+sin(a)*38,1+.12*sin(a),.21*sin(a),()=>{
   line(0,0,0,-38,6,mint);line(0,-38,18,-28,6,mint);dot(-7,0,10,mint)
  })
 }
 if(t<.34){c.save();c.globalAlpha=sat(1-t/.34);box(0,0,1280,720,0,white);c.restore()}
}
function subtitle(l,t){
 if(t<l.start||t>l.end+.08)return
 let a=[],j=0
 for(let size of l.groups){
  if(t<l.timing[j][0]&&j)break
  a=l.timing.slice(j,j+size);j+=size
 }
 box(0,570,1280,150,0,grad(570,150,'#03082100','#030821bd','#040b22ed'))
 c.font='900 51px Vazir'
 let widths=a.map(v=>c.measureText(v[2]).width),width=widths.reduce((x,y)=>x+y)+17*(a.length-1)
 let x=640+width/2
 a.forEach(([s,e,word],j)=>{
  let active=t>=s&&t<e
  let bounce=active?sin(PI*sat((t-s)/.21))*4:0
  typeGlow(word,x-widths[j]/2,650-bounce,51,active?(l.speaker=='r'?gold:mint):white)
  x-=widths[j]+17
 })
}
function frame(f){
 let t=f/24,{lines,env}=movie,start=i=>lines[i].start,i=Math.max(0,lines.findLastIndex(l=>l.start<=t)),u=t-start(i),amp=env[f]||0
 c.lineJoin=c.lineCap='round'
 if(t>=movie.finale){
  finale(t-movie.finale)
  return c.canvas.toDataURL('image/jpeg',.944).split(',')[1]
 }
 let since=t-start(32)+.33
 sky(t,i==0?1.3:i==1?1.3-5*u:i>=31&&i<34?since*1.7:0,i<4||i>=31&&i<34)
 if(i==0){
  robot(t,640,393,2.13-.24*smooth(u),amp,'shock')
  label('؟',276,243+sin(t*5)*17,151,gold);label('؟',1015,309-sin(t*5)*17,115,mint)
 }else if(i==1){
  glow(640,266,301,'#ff355742')
  label('خاموشی!',640,255,124,white)
  label('شهر در تاریکی',640,373,47,gold)
 }else if(i<5){
  cell(404,456,1.65,t);arrow(138,459,-190,mint);label('۱ متر',199,242,40,mint)
  robot(t,930,405,1.36,amp,i==4?'strain':'')
  label(i==2?'مأموریت جرقه':'۲۰۰ نیوتن',409,157,72,gold)
  if(i==4){glow(920,119,202,'#070e2be0');typeGlow('حداکثر ۶۰ نیوتن',920,113,49,gold);swash(920,154,310,red)}
 }else if(i==9||i==29||i==30){
  let real=i>=29
  let z=real?t-start(29):u
  group(365,312,3+.15*sin(z*1.7),0,()=>{
   line(0,-95,0,0,16,'#a4bfda')
   wheel(0,0,z*1.7)
   art('M-41 110V0A41 41 0 0 1 41 0V110',white,4)
   if(real){
    glow(0,0,39,'#ff5534ed')
    for(let k=0;k<13;k++){let a=k*2.4,r=7+30*((t*2+k*.31)%1);line(cos(a)*r,sin(a)*r,cos(a)*(r+5),sin(a)*(r+5),1.2,gold)}
   }
  })
  typeGlow(real?'محور واقعی':'حالت ایده‌آل',905,164,45)
  typeGlow(real?'اصطکاک':'بدون اصطکاک',905,282,84,real?gold:mint)
  swash(905,352,467,real?red:mint)
  typeGlow(real?'بخشی از کار به گرما تبدیل می‌شه':'طناب و قرقره‌های بی‌جرم',905,436,37,white,603)
 }else if(i==28||i==24){
  robot(t,905,410,1.56,amp,i==24?'shock':'party')
  if(i==28){
   label('نیروی کمتر',321,161,75,mint)
   if(t>lines[28].timing[3][0])label('مسیر بیشتر',321,289,75,gold)
   if(t>lines[28].timing[5][0])label('همون کار!',321,417,75,white)
  }else{
   for(let j=0;j<6;j++){
    let p=new Path2D;p.ellipse(313,478-j*29,184,39,.06*sin(t*4+j),0,tau);path(p,ink,22);path(p,gold,14)
   }
   label('تموم نشد؟!',337,188,77,white)
  }
 }else if(i>=31&&i<34){
  if(since>0)party(since)
  robot(t,640,420,1.33,amp,i==32?'party':i==33?'shock':'')
  if(i>=32){
   swash(640,199,632,mint)
   typeGlow('تولدت مبارک جرقه!',640,129,84,gold,800)
  }else label('۳   •   ۲   •   ۱'.split('   •   ')[Math.min(2,Math.floor(u*1.2))],640,136,104,mint)
 }else{
  let n=i<11?1:i<16?2:4
  let a=start(22)+1.4,b=start(26),r=.56,d=b-a,h=t-a
  let lift=150*(h<=0?0:h<r?h*h/(2*r):h<d-r?h-r/2:h<d?d-r-(d-h)**2/(2*r):d-r)/(d-r)
  if(i>=34)lift=75*smooth((t-start(35)+.2)/.88)
  let strain=i==6||i==7||i==15,shake=strain?sin(t*66)*4:0
  group(0,0,1,0,()=>rig(n,lift,t,i,start,lines[19].timing))
  let mood=strain?'strain':i==11||i==24?'shock':i==35?'party':''
  robot(t,967+shake,426,1.12,amp,mood,i==6)
  explain(i,t,u,lift,lines)
  let top=i<9?'وزن بار   ۲۰۰ نیوتن':i<22?'حالت ایده‌آل':i==22?'شروع با بیش از ۵۰ نیوتن':i<25?'سرعت ثابت با ۵۰ نیوتن':i<27?'۴ رشته، هر کدوم ۱ متر':i<29?'نیرو × جابه‌جایی':'چالش آخر'
  glow(990,135,190,'#040c30fd')
  typeGlow(top,1007,139,36,white,427)
  if(i==7||i==15)group(1167,278,1,-.12,()=>{burst(0,0,84,t,red);label('!',0,0,74,ink)})
  if(i==11||i==16){
   let a=t-start(i)
   group(i==11?630:550,400,1,0,()=>{
    for(let k=0;k<8;k++)group(0,0,1,k*tau/8+a*.23,()=>line(0,74+sin(a*7)*9,0,98+sin(a*7)*9,6,gold))
   })
  }
  if(i==35&&u>1.92)cake(1172,563,smooth((u-1.92)*3)*.84)
 }
 logo();subtitle(lines[i],t)
 for(let k of [1,2,5,11,16,27,31,34]){
  let x=(t-start(k))/.34
  if(x>-.5&&x<.5)group(640+x*3280,360,1,.22,()=>{box(-148,-620,296,1240,0,blue);box(148,-620,28,1240,0,mint)})
 }
 return c.canvas.toDataURL('image/jpeg',.944).split(',')[1]
}


function cover(){
 c.lineJoin=c.lineCap='round'
 sky(2,0)
 glow(300,315,321,'#286cffbb')
 for(let j=0;j<20;j++)group(308,365,1,j*tau/20,()=>line(0,231,0,410,7,'#77caff24'))
 robot(2,289,395,1.75,0,'shock')
 box(562,94,667,346,45,'#061433e8')
 label('با ۶۰ نیوتن',897,190,103,white,592)
 label('۲۰۰ نیوتن؟!',897,343,112,gold,610)
 cell(895,527,1.27,0)
 for(let x of [671,1119])arrow(x,581,-102,mint)
 label('جرقه و خاموشی شهر',303,650,44,white)
 logo()
 return c.canvas.toDataURL('image/jpeg',.97).split(',')[1]
}

