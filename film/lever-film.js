// Shared Jargheh puppet, articulated replay controls.
function spark(t,x,y,size,mood,head=0,toe=0,arm=0,mouth=0,emotion=null){
 puppet(t,x,y,size,mouth,mood,{head,toe,arm,emotion})
}
const cyan='#5ecaff',lime='#79ffac',orange='#ff9447',pink='#ff4879'
const mix=(a,b,u)=>a+(b-a)*u, ease=(t,a,b)=>smooth((t-a)/(b-a))
function fade(alpha,fn){c.save();c.globalAlpha*=sat(alpha);fn();c.restore()}
function pop(u){return 1-Math.exp(-10*sat(u))*cos(15*sat(u))}
function oval(x,y,w,h,col){let p=new Path2D;p.ellipse(x,y,w,h,0,0,tau);path(p,col)}
function stamp(text,x,y,w,color,u,angle=-.08){
 group(x,y,pop(u),angle,()=>{
  glow(0,0,154,color+'20')
  for(let s of [-1,1])for(let j=-1;j<=1;j++)line(s*w*.49,j*16,s*(w*.49+18),j*25,5,color)
  label(text,0,-1,58,color,w-32)
 })
}
function feather(x,y,s,r,yellow=false){
 group(x,y,s,r,()=>{
  let col=yellow?gold:cyan
  glow(0,-54,79,col+'48')
  art('M0 0Q-42 -15 -31 -58L-17 -64L-30 -65Q-23 -106 14 -129Q41 -97 26 -68L13 -54L26 -60Q23 -14 0 0',grad(-120,120,yellow?'#fff39c':'#baffff',col,yellow?'#ed6e23':'#1466ff'))
  art('M0 17Q-14 -36 12 -111M-5 -16L13 -37M-4 -46L-20 -55M1 -69L17 -85',white,3)
 })
}
function rays(x,y,u,col){
 for(let i=0;i<24;i++){
  let a=i*2.4,r=(60+17*(i%6))*u
  line(x+r*cos(a),y+r*sin(a),x+1.3*r*cos(a),y+1.3*r*sin(a),6*(1-u)+.1,col)
 }
}
function set(t,k){
 box(0,0,1280,720,0,grad(0,720,'#070d29',k?'#143762':'#40246c','#060e29'))
 glow(390,330,490,['#8f58f88a','#406cff77','#04d8ad55','#9e47ff70'][k])
 if(k){
  for(let i=0;i<32;i++)line(i*48-50,0,i*48-50,720,1,'#72ddff17')
  for(let i=0;i<16;i++)line(0,i*48,1280,i*48,1,'#72ddff17')
  for(let j=0;j<3;j++){
   c.setLineDash([6+j*15,18]);c.lineDashOffset=t*(j%2?14:-20)
   dot(419,331,247+j*14,'#77caff38',2);c.setLineDash([])
  }
 }else{
  for(let i=0;i<2;i++)group(i?1120:160,0,1,(i?1:-1)*(.45+.12*sin(t)),()=>{
   art('M-28 0L-194 650H194L28 0Z',grad(0,630,'#b8daff39','#8db2ff04'))
   line(-28,3,28,3,12,white)
  })
  for(let i=0;i<49;i++){
   let x=i*27,y=410+sin(i*32)*47
   box(x,y,24,160,1,'#0e1747')
   for(let j=1;j<6;j++)if((i+j)%3)line(x+6,y+j*17,x+13,y+j*17,4,(i%3?cyan:gold)+'66')
  }
  box(0,557,1280,170,0,grad(557,150,'#233a71','#091431'))
  line(0,557,1280,557,4,cyan)
  for(let i=-9;i<=9;i++)line(640+i*81,557,640+i*152,720,2,'#597ad666')
 }
 for(let i=0;i<46;i++)dot((49*i+9*t)%1290,540-(137*i+t*13)%530,1.3+i%3,'#cbeaff55')
}
function clockFace(x,y,s,n){
 group(x,y,s,0,()=>{
  glow(0,0,123,'#5ddfff40');dot(0,0,85,ink);dot(0,0,81,enamel(0,0,81,...steel));dot(0,0,74,grad(-75,150,'#254782',ink,'#0f2249'))
  art('M-55 -34Q-27 -72 28 -58','#99eaff77',4)
  for(let i=0;i<30;i++)group(0,0,1,tau*i/30,()=>line(0,-64,0,-68,3,i<n*10?gold:'#355483'))
  label(fa(n),0,1,93,n===1?mint:white)
 })
}
function mic(t,x,y,s){
 group(x,y,s,.08*sin(t*4),()=>{
  oval(0,158,79,11,'#000b2899');line(0,69,0,148,21,ink);line(0,69,0,148,13,'#7395bc');line(-4,76,-4,145,3,white)
  box(-61,141,122,18,9,ink);line(-51,146,51,146,5,cyan)
  for(let [w,col] of [[17,ink],[10,'#a3d6eb'],[3,white]])art('M-61 -14V12A61 61 0 0 0 61 12V-14',col,w)
  for(let k of [-1,1]){line(42*k,-15,60*k,-15,15,ink);gem(61*k,-15,10,brass)}
  box(-46,-100,92,155,46,ink);box(-41,-95,82,145,41,enamel(0,-25,80,...steel))
  box(-33,-86,66,92,31,grad(-86,92,'#143a63','#031128','#284277'))
  for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++)if(j*j/22+i*i/35<1)dot(j*6,i*8-40,1.7,'#7599b5')
  for(let i=-2;i<=2;i++)line(-31+i*i*1.4,-40+i*14,31-i*i*1.4,-40+i*14,4,'#9ec9e4')
  line(-1,-82,-1,1,6,'#dff6ff');dot(0,24,11,ink);gem(0,24,8,['#ffd5a0',pink,'#93072e']);glow(0,24,25,'#ff4979bb')
 })
}
// One second on the evidence camera, shared by every replay.
function replay(p,zoom=1,tx=640,ty=330,n=2){
 group(640,330,zoom,0,()=>{
  c.translate(-tx,-ty)
  clockFace(1030,165,.85,n)
  mic(2+p,182,373,1.13)
  group(345,305,1,-.28,()=>{
   art('M-87 -72Q-42 -51 27 -67L32 -44L44 -72L50 -54L87 -74Q71 -16 86 66Q0 45 -87 69Q-64 4 -87 -72',grad(-72,140,'#ff9b94','#dd316c'))
   art('M-63 -49Q-28 -37 18 -50M-60 44Q0 23 62 44','#ffd2bc',4)
  })
  let h=ease(p,.12,.43),f=ease(p,.39,.69),a=ease(p,.66,1)*1.12
  box(462,556,416,46,16,ink)
  line(475,556,865,556,6,cyan)
  for(let i=0;i<11;i++)line(485+36*i,570,475+36*i,584,6,'#46538d')
  oval(670,556,136,8,'#03081b99')
  spark(1+p,670,368,1.68,'',h,f,a)
  feather(370-155*p,234-103*sin(PI*p)+91*p,.67,-.4+sin(7*p)*.52,true)
  feather(370+498*p+57*sin(PI*p),236-157*sin(PI*p)+46*p**6,.86,1.24*sin(5*p)+1.55)
 })
}
// The stillness contest: the judge catches the one part that kept moving.
function finale(t){
 const push=ease(t,127.7,129.1),scan=ease(t,130.4,131.2),caught=ease(t,132.82,133.22)
 const settle=ease(t,126.5,127.65),old=dramaPose(126.5)
 const x=mix(old.x,357+16*push,settle),y=mix(old.y,354+26*push,settle),z=mix(1.87,1.79+.22*push,settle)
 const bodyTime=mix(t,127,settle)
 fade(settle,()=>{
  glow(x,283,390,'#238cff88')
  oval(x,568,244,31,ink);oval(x,562,227,23,blue);oval(x,555,212,17,mint)
  for(let i=0;i<3;i++){
   c.setLineDash([3,17+i*9]);c.lineDashOffset=(t-127)*(i===1?32:-24)
   dot(x,306,235+i*14,'#7dedff66',3);c.setLineDash([])
  }
 })
 fade(1-settle,()=>oval(x,560,175,20,'#03081b99'))
 // Keep the body frozen, while the mouth still follows Leda’s dry track.
 spark(bodyTime,x,y,z,'',0,0,.91,jaw,{shock:0,party:1-settle,strain:0})
 feather(mix(old.x+243,637+43*sin(t*2),settle),mix(old.y+1.87*(-106+20*sin(t*8)),100+(t-126.5)*58,settle),mix(.78,.7,settle),mix(.92,.45*sin(3*t),settle))
 fade(1-settle,()=>stamp('بی‌گناه!',875,290,389,mint,t-124))
 fade(settle*(1-push),()=>{clockFace(907,234,1.3,1);label('مسابقه شروع شد',907,418,44,mint)})
 fade(push,()=>{
  const col=caught?gold:mint
  glow(931,329,340,caught?'#ff775144':'#1754ff66')
  box(717,133,445,358,40,ink);box(717,133,445,358,40,col,4)
  label(caught?'حرکت چهارم؟':'حسگر حرکت',938,199,47,col)
  for(let j=0;j<6;j++)line(749,259+j*26,1129,259+j*26,1,'#76bdf755')
  const end=Math.round(screenTime(Math.min(t,132.85))*24)
  for(let j=0;j<76;j++){
   const v=i=>318-(movie.jaw[end-76+i]||0)*(i%2?61:-61)
   line(749+5*j,v(j),754+5*j,v(j+1),4,col)
  }
  label(caught?'پرونده باز شد!':'جرقه، تکون نخور!',940,432,33,white)
  fade(scan,()=>{
   let cy=y-z*43
   dot(x,cy,62+3*sin(9*t),col,4);line(x+62,cy,640,318,3,col);line(640,318,717,318,3,col)
   if(caught)rays(x,cy,.66+.09*sin(10*t),gold)
  })
 })
}
function dramaPose(t){
 const shock=1-ease(t,2.08,2.78)
 return {x:365+sin(t*2)*8,y:362+sin(4*t)*7,emotion:{shock,party:ease(t,124,124.4),strain:ease(t,2.08,2.78)*(1-ease(t,4.24,4.6))+ease(t,13.35,13.75)*(1-ease(t,15.6,16))}}
}
function drama(t){
 if(t<1||t>=118&&t<119){
  let u=t<1?t:t-118
  box(0,0,1280,720,0,ink)
  group(640+22*sin(u*77)*(1-u),300,pop(u+.065),-.09,()=>{
   rays(0,0,1.8+u*2,gold)
   if(t<1){label('هاپچی!',6,10,177,pink);label('هاپچی!',0,0,177,white)}
   else {mic(t,0,0,1.5);feather(-90-230*u,-40-130*u,1.4,-1+u*5,true)}
  })
  return
 }
 if(t>=16&&t<24||t>=47.5&&t<52||t>=70&&t<72.5||t>=121.5&&t<124){
  let head=t<24,foot=t<52,arm=t<73
  if(head){let z=ease(t,19,20);replay(t<19?ease(t,16,19):1-.9*ease(t,19,19.5)+.34*ease(t,20.8,22.3),1+z*.96,640+30*z,330-110*z,t<16.65?3:2)}
  else if(foot){let z=ease(t,48,48.55);replay(.36+.35*ease(t,48.6,50.4),1.55+z*1.6,670,220+310*z)}
  else if(arm)replay(.66+.34*ease(t,70.3,72.2),1.42,806,265)
  else {let z=ease(t,122.4,123);replay(ease(t,121.5,123),1+1.5*z,640+390*z,330-165*z,t<122.25?3:2)}
  for(let x of [42,1238])for(let y of [107,542]){
   let d=x<640?1:-1;line(x,y,x+35*d,y,3,'#ccffff88');line(x,y,x,y+(y<200?31:-31),3,'#ccffff88')
  }
  dot(47,54,6+1.5*sin(9*t),red);glow(47,54,23,'#ff406caa');label('بازپخش',135,56,31,red)
  if(head&&t>20)label('حرکت آهسته',146,117,31,gold)
  // The camera follows the same one-second clip in each close-up.
  const fraction=head?(t<19?ease(t,16,19):1-.9*ease(t,19,19.5)+.34*ease(t,20.8,22.3)):foot?.36+.35*ease(t,48.6,50.4):arm?.66+.34*ease(t,70.3,72.2):ease(t,121.5,123)
  for(let i=0;i<=30;i++)line(393+16*i,42,393+16*i,i%10?50:61,3,i/30<=fraction?mint:'#7794b9')
  dot(393+480*fraction,46,8,white)
  for(let i=0;i<3;i++)if(t>=[21.5,50,71.9][i]&&t<[24,52,72.5][i])group(154,210,pop(t-[21.5,50,71.9][i]),-.07,()=>{
   c.font='900 45px Vazir';c.textBaseline='middle';c.textAlign='center';c.direction='rtl';c.strokeStyle=ink;c.lineWidth=8
   c.strokeText('حرکت '+fa(i+1),0,0);label('حرکت '+fa(i+1),0,0,45,gold)
  })
  return
 }
 if(t>=114&&t<118){
  let z=ease(t,115.5,116.25)
  mic(t,640,272,1.55+.33*z);feather(758+24*sin(8*t),309+26*sin(t*5),1.15,-.38+sin(5*t)*.26,true)
  if(z)rays(750,230,z*1.4,gold)
  label('میکروفونِ راوی',293,272,42)
  return
 }
 let now=t
 let mood=t<2.4?'shock':t<4.6||t>=13.5&&t<16?'strain':t>=124?'party':''
 let {x,y,emotion}=dramaPose(t)
 oval(x,560,175,20,'#03081b99')
 spark(now,x,y,1.87,mood,0,0,.91,jaw,emotion)
 {
  const raised=Math.max(emotion.shock,emotion.party)
  feather(x+242+raised,mix(y-65,y+1.87*(-106+20*sin(t*8)),raised),mix(1.02,.78,raised),mix(.52,.92,raised))
 }
 if(t>=10&&t<13.5){for(let j=0;j<3;j++)dot(815+80*j,421,14,t>10.2+j*.64?red:ink)}
 if(t<4.6){stamp('حذف شدی!',902,285,399,red,t-1);label('مسابقهٔ مجسمه‌ها',900,402,41)}
 else if(t<10){
  label('مسابقهٔ مجسمه‌ها',898,206,54,gold)
  label('بوق که زد…',898,310,55)
  if(t>7)stamp('خشکت بزنه!',908,414,430,mint,t-7)
 }else if(t<16){
  label('۳ حرکت',895,213,94,red);label('توی ۱ ثانیه',895,324,74)
  if(t>13.5)stamp('درخواست بازبینی',903,447,474,gold,t-13.5)
 }else if(t<114){label('پَرِ آبی',900,210,72,cyan);label('پس عطسه کارِ کی بود؟',906,332,47)}
 else if(t<124){clockFace(889,287,2,2)}
 else stamp('بی‌گناه!',875,290,389,mint,t-124)
}
const skin='#ffc29f',edge='#341d4b',bone='#fff7da'
function flesh(d){art(d,edge,10);art(d,grad(-120,180,'#ffe3b6','#ffc296','#f68d72','#cb5960'))}
// Muscle belly shortens and thickens. Tendon ends follow the bone insertions.
function muscle(x,y,u,v,r){
 group(x,y,1,Math.atan2(v-y,u-x),()=>{
  const d=Math.hypot(u-x,v-y)
  line(0,0,d,0,15,'#872445');line(0,0,d,0,10,'#ffe2a6')
  c.scale(d/100,r/20)
  art('M4 0C22 -4 24 -21 46 -21S72 -6 84 0C70 6 63 20 44 20S23 6 4 0Z',grad(-21,41,'#822141','#ff6261','#f74746','#831a44'))
  for(let j=-3;j<=3;j++)art('M10 0 Q44 '+j*10+' 80 0',j<0?'#ffc79c99':'#940b3055',1.3)
 })
}
function skull(a,t){
 flesh('M-80 122Q-44 66 -52 -57L46 -53Q36 87 85 122Z')
 art('M-139 155Q-151 98 -63 78Q0 130 62 81Q144 95 147 155Z',grad(78,80,'#47eaff',blue,'#112d99'))
 art('M-67 85Q-5 144 68 85',mint,9)
 for(let i=0;i<5;i++)group(4*sin(i),14+16*i,1,-.12,()=>box(-15,-7,30,13,5,grad(-7,14,white,bone,'#ebba8c')))
 group(0,0,1,a,()=>{
  flesh('M-50 13Q-120 -22 -117 -102Q-108 -211 28 -203Q130 -197 124 -79L148 -46Q154 -35 128 -32L121 17Q119 37 97 36L29 21L-10 -6Z')
  art('M-89 2Q-134 -49 -134 -117L-148 -135L-121 -134Q-123 -217 -28 -216Q8 -243 92 -215Q152 -224 146 -165Q144 -121 56 -140L28 -69L9 -71Q-38 -99 -25 -32L-46 5Z',edge)
  art('M-97 -146Q-62 -212 22 -183M-68 -128Q-33 -174 10 -162','#695589',11)
  art('M-62 -183Q-33 -200 -8 -193M32 -197Q97 -175 116 -194','#af88b6',4)
  art('M24 10Q78 24 108 16M127 -45L132 -42','#ffebbd',5)
  art('M5 -48Q-18 -81 -26 -56Q-27 -25 6 -19M107 -14L125 -12','#b74e52',5)
  art('M-12 -41Q-25 -65 -3 -57Q6 -55 0 -46L-5 -41M111 -12Q117 -9 125 -13','#933c4a',3)
  art('M27 -46Q16 -1 60 9L102 24Q111 24 114 14','#fff4d277',8)
  art('M76 -91Q93 -101 111 -94',edge,7)
  group(97,-73,1,0,()=>{
   c.scale(1,.08+.92*ease(Math.abs((t%3.1)-1.6),0,.1))
   oval(0,0,14,12,white);oval(6,-1,8,11,'#26627a');oval(7,-2,5,8,edge);dot(9,-6,3,white)
   art('M-15 -2Q-3 -21 15 -6',edge,3)
  })
  oval(82,-48,18,8,'#ff7977')
 })
 muscle(-48,94,-68*cos(a),-68*sin(a),14-12*a)
}
function foot(a){
 // Local origin is the contact under the ball of the foot.
 let x=-225*cos(a)+83*sin(a),y=-225*sin(a)-83*cos(a)
 group(x,y,1,0,()=>{
  flesh('M-44 8C-32 -60 -107 -128 -64 -192Q-25 -214 31 -195C56 -158 25 -61 35 -2Z')
  art('M20 -182Q31 -151 18 -66','#ffedce',6)
  art('M-31 -179L-17 -16',bone,10)
 })
 line(x-12,y-170,x,y,23,bone)
 group(0,0,1,a,()=>{
  flesh('M-263 -125L-297 -72Q-338 -8 -284 -1Q-237 5 -171 -15Q-110 -22 -45 -3Q-8 0 0 0Q26 -13 0 -34Q-136 -66 -194 -121Z')
  art('M-289 -34L-225 -83L-151 -48L-11 -22',bone,19)
  dot(-225,-83,21,bone);dot(-225,-83,11,'#ffba94')
  line(-302,-53,-284,-37,14,orange)
  art('M-283 -64Q-317 -8 -272 -10M-171 -89Q-113 -56 -53 -47','#ffedc0',5)
  for(let i=0;i<3;i++)line(-134,-41+i*6,-34,-26+i*6,4,bone)
  for(let i=0;i<3;i++)line(-35,-17+i*5,-7,-15+i*5,4,bone)
 })
 muscle(x-38,y-184,-302*cos(a)+53*sin(a),-302*sin(a)-53*cos(a),24+a*23)
 // The toe pads stay planted as the metatarsals roll forward.
 group(0,0,1,0,()=>{
  const length=72
  box(-12,-31,length,29,13,edge,5);box(-12,-31,length,29,13,skin)
  line(2,-17,28,-16,7,bone);line(35,-16,42,-16,6,bone)
  art('M27 -27L36 -27','#ffebbd',4)
 })
}
function arm(a,show){
 flesh('M-39 17C-45 -76 -88 -163 -61 -227C-42 -270 25 -263 34 -212C45 -154 22 -62 42 -15Z')
 art('M-53 -200Q-57 -166 -37 -94','#ffebbd',6)
 art('M-68 -186Q-85 -266 -18 -270Q43 -273 47 -196Q-5 -178 -68 -186Z',grad(-270,84,cyan,blue,'#2f2982'))
 art('M-66 -196Q-4 -189 44 -207',mint,6)
 line(-15,-213,0,0,21,bone)
 group(0,0,1,a,()=>{
  flesh('M-28 -27Q42 -68 122 -43L272 -22L315 -33L354 -73Q372 -78 365 -57L350 -38L405 -54Q430 -55 416 -36Q360 26 301 19L271 17L45 40Q-63 63 -28 -27Z')
  art('M15 -31Q62 -48 114 -37L263 -17M334 -46L352 -64','#ffebbd',5)
  line(0,-12,292,-9,12,bone);line(0,16,292,5,11,bone)
  for(let i=0;i<5;i++)gem(292+(i%2)*10,6-i*6,6,[white,bone,'#de9768'])
  for(let i=0;i<4;i++)line(309,3-i*5,355,-10-i*6,4,bone)
  dot(0,0,21,bone)
  for(let i=0;i<3;i++)line(372+i*8,-23+i*6,398+i*6,-36+i*4,3,'#b34f51')
 })
 if(show){
  muscle(3,-206,72*cos(a),72*sin(a),26-16*a)
 }
}
// Points are ordered pivot, resistance, effort. Rotate positions, never gravity.
function geometry(k,a){
 let [x,y]=[[420,360],[585,440],[226,398]][k-1]
 let offsets=[[[0,0],[79,0],[-68,0]],[[0,0],[-225,-83],[-302,-53]],[[0,0],[175,0],[72,0]]][k-1]
 return offsets.map(([u,v])=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)])
}
function mark(i,x,y,up=true,size=1){
 group(x,y,size,0,()=>{
  let col=[cyan,lime,orange][i]
  glow(0,0,54,col+'77')
  if(!i){art('M0 -3L-23 32H23Z',ink,10);art('M0 -3L-23 32H23Z',cyan);dot(0,0,10,blue);dot(0,0,5,white)}
  else if(i===1){arrow(0,0,65,lime);box(-14,-14,28,28,5,ink,8);box(-14,-14,28,28,5,lime)}
  else {arrow(0,0,up?-80:80,orange);dot(0,0,10,ink);dot(0,0,7,orange)}
 })
}
function motion(t,k){
 let v=ease(t%3.6,.2,1.42)*(1-ease(t%3.6,1.94,3.4))
 if(k===1)return -.24*v
 if(k===2)return .29*v
 return t<94?-.49*v*(1-ease(t,87,88)):-.65*ease(t,94.7,97.3)
}
function study(t,k){
 let start=[26,52,72.5][k-1],end=[39,64,88][k-1],u=t-start
 let a=motion(k===3?t:u,k)
 let pts=geometry(k,a),[[x,y],[bx,by],[ex,ey]]=pts
 let diagram=ease(t,end-.52,end),trail=t>=94
 let enabled=[[31,33.5,36],[55,61,57.5],[72.5,75,83]][k-1]
 let middle=k-1,color=[cyan,lime,orange][middle]
 label('مدرک '+fa(k)+'   /   بدن انسان',202,57,30,cyan)
 let alpha=trail?1:1-diagram
 fade(alpha,()=>{
  if(k===2){line(126,442,706,442,6,white);for(let i=0;i<17;i++)line(130+34*i,460,148+34*i,443,3,'#7393bd')}
  group(x,y,1,0,()=>[skull,foot,arm][middle](a,k===1?t:t>=83))
 })
 if(k===3&&t<78)feather(x+325*cos(a)+38*sin(a),y+325*sin(a)-38*cos(a),.77,.6+a)
 if(trail){
  // Equal time intervals along each arc show the different distances.
  for(let r of [72,360]){
   let col=r===72?orange:mint
   let p=new Path2D;p.arc(x,y,r,0,a,true);path(p,col,9)
   for(let j=0;j<=5;j++){
    let b=-.65*ease(94.7+.52*j,94.7,97.3)
    if(b>=a)dot(x+r*cos(b),y+r*sin(b),4,white)
   }
   let X=x+r*cos(a),Y=y+r*sin(a)
   glow(X,Y,44,col+'aa');dot(X,Y,12,col);dot(X,Y,6,white)
  }
  mark(0,x,y)
  line(x,y,x+360,y,2,white)
  if(t>99.7)feather(x+360*cos(a)-6,y+360*sin(a)-10-125*(1-ease(t,99.7,100.45)),.77,.6)
 }else{
  let pos=pts.map(([px,py],i)=>[mix(px,[[382,620,190],[625,343,173],[165,623,295]][middle][i],diagram),mix(py,325,diagram)])
  if(diagram&&!(k===2&&t>=67))fade(diagram,()=>{
   line(151,325,660,325,39,ink);line(151,325,660,325,24,white)
   dot(pos[middle][0],325,65,color,4)
   if(t<91)label(['مثل الاکلنگ','مثل فرغون','مثل موچین'][middle],403,182,45,gold)
   label(t>=91?'بازوی نیرو کوتاه‌تره':'وسط یعنی بین دو نقطه',403,489,34)
  })
  for(let [i,[px,py]] of pos.entries()){
   if(t>=enabled[i]&&!(k===2&&t>=67)){
    let age=t-enabled[i],tone=[cyan,lime,orange][i]
    flashArc(px,py,age/.65,tone)
    // Orient tension along the muscle, keeping weight vertical.
    if(i===2&&!diagram){
     let [tx,ty]=[[x-48,y+94],[bx-38,by-184],[x+3,y-206]][middle]
     group(px,py,1,Math.atan2(ty-py,tx-px)+PI/2,()=>mark(i,0,0,true,pop(age+.04)))
    }else mark(i,px,py,k!==1,pop(age+.04))
   }
  }
  if(t>=81&&t<83){
   let q=ease(t,82.64,83)
   mark(2,mix(x+285*cos(a),ex,q),mix(y+285*sin(a),ey,q))
   label('؟',x+310*cos(a),y+285*sin(a)-95,53,gold)
  }
 }
 let X=972
 label(['بالا آوردن چانه','بلند شدن روی پنجه','خم کردن آرنج'][middle],X,149,48,white,480)
 line(775,203,1169,203,3,'#aecfff55')
 let names=[['مفصل زیر جمجمه','وزن سر','عضلات پشت گردن'],['زیر پنجه','فشار ساق در مچ','کشش آشیل'],['آرنج','وزن ساعد، دست و پَر','عضلهٔ دوسر بازو']][middle]
 if(trail){
  label('زمان برابر',X,267,45)
  for(let i=0;i<2;i++){
   let len=(i?300:60)*(-a/.65),yy=337+i*77
   line(787,yy,1087,yy,15,ink);line(787,yy,787+len,yy,15,i?mint:orange)
   label(i?'کف دست':'نزدیک آرنج',1156,yy,23,i?mint:orange,113)
  }
  if(t>=97)label('مسیر بیشتر، سرعت بیشتر',X,496,37,mint,473)
 }else{
  for(let i=0;i<3;i++){
   let Y=263+77*i,show=t>=enabled[i],col=[cyan,lime,orange][i]
   if(diagram&&i===middle)line(811,Y+28,1095,Y+28,3,col)
   if(show)mark(i,1153,Y-3,k!==1,.5)
   label(show?(diagram?['تکیه‌گاه','بار','نیروی محرک'][i]:names[i]):'؟',958,Y,36,show?col:'#809abe',351)
  }
  if(diagram)stamp('اهرم نوع '+['اول','دوم','سوم'][middle],X,518,352,color,t-end,-.045)
  else if(t>=78&&t<81)line(785,512,785+375*(81-t)/3,512,8,gold)
 }
 if(t>=91&&t<94){
  fade(ease(t,91,91.28),()=>{
   line(165,264,295,264,4,orange)
   for(let xx of [165,295])line(xx,255,xx,273,4,orange)

   label('گشتاور = نیرو × بازوی نیرو',407,179,40,gold)
  })
 }
 if(t>=67&&k===2){
  group(408,331,1,.04*sin(t*9),()=>{
   glow(0,0,320,'#031438bb')
   for(let j of [-1,1])group(j*140,10,.78,0,()=>{
    dot(98,69,44,blue);dot(98,69,21,cyan);dot(98,69,8,ink)
    line(-133,-6,98,69,12,white);art('M-104 -63H127L78 25H-42Z',lime)
    art('M-90 -64L-51 -114H-4L42 -69Z',gold)
    line(-139,-9,-101,2,16,orange)
   })
  })
 }
}
function quiz(t){
 label('کدوم وسطه؟',640,119,60,gold)
 for(let i=0;i<3;i++){
  let x=1034-i*394,u=t-[105,106.6,108][i],col=[cyan,lime,orange][i]
  group(x,344,1,.025*sin(t*3+i),()=>{
   glow(0,0,187,u<0?'#36468699':col+'45')
   if(u<0)fade(.72,()=>{c.setLineDash([5,13]);dot(0,0,61+6*sin(t*5+i),cyan,3)})
   if(u>=0&&u<.6)rays(0,0,u*1.5,col)
   label(['گردن','پا','ساعد'][i],0,-102,41)
   line(-122,0,122,0,12,white)
   for(let j=0;j<3;j++){
    let id=[[1,0,2],[0,1,2],[1,2,0]][i][j]
    if(j===1&&u<0){dot(0,0,41,blue);label('؟',0,0,55)}
    else mark(id,104*(j-1),0,!!i,.72)
   }
   if(u>=0)group(0,100,pop(u),0,()=>label(['تکیه‌گاه','بار','نیروی محرک'][i],0,0,39,col))
  })
 }
}
// Story knots are bidirectional. Highlights and the mouth always use the audio clock.
let jaw=0
function mapTime(t,axis){
 const knots=movie.clock, i=knots.findIndex(k=>k[axis]>t)
 if(i<1)return i<0?knots.at(-1)[1-axis]:0
 const a=knots[i-1],b=knots[i]
 return mix(a[1-axis],b[1-axis],(t-a[axis])/(b[axis]-a[axis]))
}
function screenTime(t){return mapTime(t,0)}
function draw(time){
 const t=mapTime(time,1)
 jaw=movie.jaw[Math.round(time*24)]||0
 c.lineJoin=c.lineCap='round'
 let k=t>=26&&t<45?1:t>=52&&t<70?2:t>=72.5&&t<102?3:0
 set(t>=126.5?mix(t,127,ease(t,126.5,127.65)):t,k)
 if(t>=126.5)finale(t)
 else if(k)study(t,k)
 else if(t>=102&&t<110)quiz(t)
 else drama(t)
 optics(t,k?0:1);logo()
 for(let cut of [16,26,45,47.5,52,70,72.5,102,110,114,119,121.5,124]){
  if(Math.abs(t-cut)<.19)group(640+(t-cut)*5500,360,1,.24,()=>{
   box(-160,-620,320,1240,0,blue);box(-140,-620,36,1240,0,cyan);bolt(0,0,4,white)
  })
 }
 caption(time)
}
function frame(i){
 draw(i/24)
 return c.canvas.toDataURL('image/jpeg',.946).split(',')[1]
}
function poster(){
 set(3,0);logo()
 spark(1.7,341,422,2.1,'shock')
 feather(585,273,1.28,.45)
 label('جرقه و معمای',909,208,60)
 label('سه اهرم',900,331,122,gold)
 stamp('یک ثانیه قبل از عطسه',899,481,548,mint,1)
 return c.canvas.toDataURL('image/jpeg',.96).split(',')[1]
}
