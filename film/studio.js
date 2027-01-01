// Same puppet and materials for both films. All moving parts use local joint space.
function enamel(x,y,r,...colors){
 const g=c.createRadialGradient(x-.34*r,y-.44*r,.04*r,x,y,r)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function gem(x,y,r,colors){
 dot(x,y,r,enamel(x,y,r,...colors));dot(x-r*.33,y-r*.42,r*.18,'#ffffffbb')
}
const brass=['#fff7b9','#ffc640','#eb761d','#993832'],steel=['#ffffff','#b5e7ff','#6597d7','#28457e']
function puppet(t,x,y,size,mouth,mood,{head=0,toe=0,arm=null,grip=false,hat=false,emotion=null}={}){
 const stage=arm!==null,bob=stage?-toe*18:sin(t*4)*7,shine=.5+.5*sin(3*t)
 const startled=emotion?.shock??+(mood==='shock'),happy=emotion?.party??+(mood==='party'),effort=emotion?.strain??+(mood==='strain')
 const raised=Math.max(startled,happy),lerp=(a,b,u)=>a+(b-a)*u
 const lean=stage||grip?0:.033*sin(t*3)
 group(x,y+bob,size,lean,()=>{
  glow(0,-27,182,'#1e9aff26')
  for(let k of [-1,1]){
   let a=k*115,b=28+17*sin(t*5+k)
   if(stage&&k>0){a=90+64*cos(arm);b=37-64*sin(arm)}
   if(grip&&k<0){a=(750-x)/size;b=(369-y-bob)/size}
   a=lerp(a,k*130,raised);b=lerp(b,-106+20*sin(t*8),raised)
   const P=new Path2D;P.moveTo(k*40,6)
   if(stage&&k>0){
    // Morph the articulated elbow into the raised-arm curve continuously.
    const sx=k*40,sy=6,cx=k*95,cy=62
    P.quadraticCurveTo(lerp((sx+90)/2,(sx+cx)/2,raised),lerp((sy+37)/2,(sy+cy)/2,raised),lerp(90,(sx+2*cx+a)/4,raised),lerp(37,(sy+2*cy+b)/4,raised))
    P.quadraticCurveTo(lerp((90+a)/2,(cx+a)/2,raised),lerp((37+b)/2,(cy+b)/2,raised),a,b)
   }else P.quadraticCurveTo(k*95,62,a,b)
   path(P,ink,27);path(P,'#53749f',19);c.setLineDash([4,6]);path(P,'#afd6ef',17);c.setLineDash([]);path(P,'#effaff60',5)
   if(stage&&k>0&&raised<1){c.save();c.globalAlpha*=1-raised;dot(90,37,15,ink);gem(90,37,11,steel);dot(90,37,5,blue);c.restore()}
   group(a,b,1,k*(.3+.17*sin(4*t)),()=>{
    dot(0,0,24,ink);gem(0,0,20,brass)
    for(let d of [-1,1]){line(10*d,5,12*d,11,3,'#a94d27');line(9*d,4,11*d,9,1,'#ffe98b')}
    gem(-16*k,-5,8,brass)
   })
   let fy=95+(stage?18*toe:6*sin(5*t+k))
   box(k*31-18,50,36,53,17,ink);box(k*31-11,64,22,32,7,grad(64,30,'#263351','#99c1e6','#274673'))
   group(k*31+20,fy+16,1,.42*toe,()=>{
    box(-48,-29,56,32,13,ink);box(-45,-26,50,24,11,grad(-26,24,'#83e5ff','#2479f8','#132f95'))
    line(-35,-21,-25,-21,3,'#c9fcff');line(-39,-4,-2,-4,5,mint);glow(-20,2,31,'#4efbff88')
   })
  }
  box(-63,-14,126,97,36,ink);box(-58,-10,116,88,33,enamel(0,19,73,...steel))
  for(let k of [-1,1])for(let i=0;i<3;i++)line(40*k,33+6*i,48*k,33+6*i,3,'#315387')
  dot(0,35,33,ink);dot(0,35,29,grad(6,58,'#5ecfff','#2662ff','#152580'))
  group(0,35,1,t*.7,()=>{c.setLineDash([9,4]);dot(0,0,25,mint,2);c.setLineDash([])})
  glow(0,35,32+shine*10,'#41f6ff88');bolt(0,35,1.32,white)
  group(-6,-65,1,lerp(stage?-.26*head+.034*sin(t*2.7):.082*sin(t*2.7),-.21,startled),()=>{
   const ax=-9+4*sin(4*t)+5*head
   line(0,-60,ax,-99,10,ink);line(-1,-61,ax-1,-99,4,'#abdff9')
   glow(ax,-100,39+shine*11,effort?'#ff263777':'#ffaa3577');dot(ax,-100,15,ink);gem(ax,-100,11,effort?['#fff4cb','#ff7672','#e92c58']:brass)
   for(let k of [-1,1])group(k*96,-3,1,0,()=>{
    box(-21,-36,42,72,17,ink);box(-16,-31,32,62,13,grad(-31,62,...brass))
    for(let i=-1;i<=1;i++)line(k*9,i*8,k*12,i*8,3,'#913e2c')
   })
   box(-96,-71,192,132,50,ink);box(-91,-66,182,122,46,grad(-66,122,'#ffffff','#d9edff','#8bbcf2','#4870ab'))
   art('M-76 -42Q-67 -61 -39 -61H35','#ffffffcb',5)
   box(-83,-56,166,106,40,grad(-56,106,'#254580','#325281','#d9faff'))
   box(-81,-54,162,100,39,ink);box(-76,-49,152,90,35,grad(-49,90,'#1a5182','#071e40','#03112b','#122f56'))
   art('M-70 -23Q-65 -46 -36 -46H35Q-29 -34 -70 1Z','#8edbff26')
   for(let v=-34;v<35;v+=4)line(-58,v,58,v,.7,'#80eeff0f')
   let gaze=(stage?6+head*6:-7)+2.5*Math.tanh(sin(t*2)*5),blink=sat((Math.abs((t+.85)%3.8-1.9)-.017)/.085)
   for(let k of [-1,1]){
    let a=k*33+gaze,b=-7-head*6
    glow(a,b,31,'#4af9ff55')
    const expression=Math.max(effort,happy)
    if(expression){c.save();c.globalAlpha*=expression;let dy=lerp(9,-9,happy);line(a-12,b,a,b+dy,7,mint);line(a,b+dy,a+12,b,7,mint);c.restore()}
    if(expression<1){
     c.save();c.globalAlpha*=1-expression
     const h=3+blink*(12+4*startled)
     box(a-9,b-h,18,h*2,9,grad(b-h,h*2,'#f9fffb',mint,'#13cde2'))
     if(h>8)dot(a-3,b-h+5,3,white)
     line(a-8,b-h-6-k*3,a+8,b-h-6+k*3,2.5,'#a2f7ff')
     c.restore()
    }
    glow(44*k,17,14,'#ff627d55');for(let m=-1;m<=1;m++)line(44*k+m*5,15,42*k+m*5,20,2.6,'#ff8b9e')
   }
   group(gaze*.57,22,1,0,()=>{
    if(mouth>.045||startled){let p=new Path2D;p.ellipse(0,0,8+5*mouth,3+mouth*9+(startled?2:0),0,0,tau);path(p,'#031629');path(p,mint,3.3);if(mouth>.38)line(-4,3,4,3,3,'#ff8caf')}
    else art(effort?'M-11 4Q0 -6 11 4':'M-11 -3Q0 8 11 -3',mint,4)
   })
   if(hat)group(-35,-62,.74,-.31,()=>{art('M-47 8L0 -107L47 8Q0 26 -47 8',red);art('M-35 -20L30 -36L38 -16L-44 1Z',gold);art('M-19 -61L13 -73L21 -52L-29 -40Z',white);gem(0,-107,17,brass)})
  })
 })
}
const subtitles=(movie.captions||[]).map(([speaker,words],i,all)=>({speaker,words,
 from:Math.max(all[i-1]?.[1].at(-1)[1]||0,words[0][0]-.045),
 to:Math.min(words.at(-1)[1]+.18,Math.max(words.at(-1)[1],(all[i+1]?.[1][0][0]??Infinity)-.045))
}))
function caption(time){
 const row=subtitles.find(r=>time>=r.from&&time<r.to)
 if(!row)return
 const {speaker,words}=row
 c.save()
 c.direction='rtl';c.textAlign='right';c.textBaseline='middle';c.font='900 57px Vazir'
 const widths=words.map(w=>c.measureText(w[2]).width),gap=16
 let right=640+(widths.reduce((a,b)=>a+b,0)+gap*(words.length-1))/2
 for(const [i,[start,end,text]] of words.entries()){
  const active=time>=start&&time<end
  c.strokeStyle='#030d26';c.lineWidth=9;c.shadowColor='#010721cc';c.shadowBlur=8;c.shadowOffsetY=4
  c.strokeText(text,right,movie.clock?609:637)
  c.shadowBlur=0;c.shadowOffsetY=0
  c.fillStyle=active?({r:'#ffcf48',n:'#53ffde',j:'#ff8994'})[speaker]:white
  c.fillText(text,right,movie.clock?609:637)
  right-=widths[i]+gap
 }
 c.restore()
}

function optics(t,stage){
 c.save()
 let v=c.createRadialGradient(640,335,366,640,335,765);v.addColorStop(0,'#03062300');v.addColorStop(1,'#00082899')
 box(0,0,1280,720,0,v)
 if(stage){
  c.globalCompositeOperation='screen'
  for(let i=0;i<22;i++){
   let x=(i*517+12*t)%1420-70,y=606-(t*13+i*117)%630
   if(x>150&&x<1130)continue
   glow(x,y,10+9*(i%4),i%3?'#52caff34':'#ff95562f');dot(x,y,1+i%3,'#c3fbff77')
  }
 }
 c.restore()
}
function flashArc(x,y,t,col){
 if(t<0||t>1)return
 c.save();c.globalAlpha*=1-t
 for(let i=0;i<16;i++){
  let a=2.4*i,r=22+(50+i%5*18)*Math.sqrt(t),q=3+13*(1-t)
  line(x+r*cos(a),y+r*sin(a)+50*t*t,x+(r+q)*cos(a),y+(r+q)*sin(a)+50*t*t,2+i%3,col)
 }
 dot(x,y,22+90*t,col,3);glow(x,y,123,col+'66');c.restore()
}
