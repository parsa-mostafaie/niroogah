const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const path=(d,c,w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`
const txt=(x,y,t,c='#203952',size=16)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="800" font-size="${size}" direction="ltr">${t}</text>`
const steel='#243c56',orange='#ffac19'
function wheel(x,y,k){
 return `<g transform="translate(${x} ${y})"><circle r="30" fill="#192d45"/><circle r="26" fill="#ffb823" stroke="#e37808" stroke-width="2"/><circle r="26" fill="url(#lathe)"/><circle r="23" stroke="#fff6c8" stroke-width="1.5" fill="none"/><g class="spin" data-k="${k}">${seq(6,i=>`<g transform="rotate(${i*60})">${rect(-4,12,8,10,'#ca6008',4)}</g>`)}</g><circle r="11" fill="${steel}"/><circle r="8" fill="url(#chrome)"/><path d="M-3 3L3 -3" stroke="#324a65" stroke-width="2"/></g>`
}
function background(){
 let cloud=`<g fill="white" opacity=".77"><rect width="146" height="22" rx="12"/><circle cx="40" r="22"/><circle cx="79" cy="-8" r="36"/><circle cx="115" r="17"/></g>`
 return `<defs>
 <radialGradient id="lathe" fx="28%" fy="15%"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#561b18" stop-opacity=".42"/></radialGradient>
 <linearGradient id="chrome" x2=".23" y2="1"><stop stop-color="#ecffff"/><stop offset=".45" stop-color="#99c5da"/><stop offset=".53" stop-color="#547695"/><stop offset="1" stop-color="#cedfee"/></linearGradient>
 <pattern id="hazard" width="28" height="20" patternUnits="userSpaceOnUse" patternTransform="skewX(-32)"><rect width="14" height="20" fill="#ffb42b"/></pattern></defs>
 <g transform="translate(24 147)">${cloud}</g><g transform="translate(612 104) scale(.8)">${cloud}</g><g transform="translate(514 227) scale(.5)">${cloud}</g>
 <path fill="#d3eaf7" d="M-500 330L15 267 65 292 160 246 380 336 550 268 660 295 793 223 1300 350V480H-500Z"/>
 <g fill="#bcd9ec">${seq(42,i=>rect(i*43-500,325+Math.sin(i*54)*29,41,125,'#bddcec'))}</g>
 <g opacity=".65" stroke="#91b9d1" stroke-width="5" fill="none"><path d="M140 421V224H155V421M83 238H274L250 224H85ZM90 222L148 183L248 222M148 183V224M226 238V286"/>${seq(8,i=>path('M140 '+(240+20*i)+'l15 10-15 10','#91b9d1'))}</g>
 ${rect(-500,389,1900,66,'#9cc8e0')}${seq(12,i=>rect(-400+i*147,401,144,54,'#88afc8',3)+seq(11,j=>rect(-394+i*147+j*12,406,5,45,'#7ba3bf')))}
 ${rect(-500,445,1800,300,'#b7cbdf')}${rect(-500,445,1800,7,'#728fa9')}${rect(-500,452,1800,4,'#e1ebf5')}${path('M-300 485H1200M135 456L80 500M665 456L720 500','#9eb7cf',2)}
 ${rect(193,-40,400,62,steel,4)}${rect(186,15,414,10,'#42617d',3)}${rect(198,0,390,9,'url(#hazard)')}
 ${seq(9,i=>rect(210+i*45,17,5,5,'#abc3d4',2))}
 <g id="ruler">${rect(39,225,65,231,'#ffffffbe',10)}${seq(21,i=>path('M99 '+(445-i*10)+'h-'+(i%5?8:17),steel,1.6)+(i%5?'':txt(62,450-i*10,fa(i/10),steel,14)))}${txt(71,216,'متر',steel,14)}</g>
 <ellipse cx="380" cy="454" rx="122" ry="9" fill="#405e7d" opacity=".25"/>`
}
function rig(){
 if(building)return
 const upper=n===1?[410]:n===2?[440]:[380,500]
 const lower=n===1?[]:n===2?[380]:[320,440]
 $('scene').innerHTML=background()+`
 ${upper.map(a=>rect(a-7,24,14,43,steel)+wheel(a,64,(a===380?2:n))).join('')}
 ${n>1?rect(n===2?342:282,24,16,15,steel,4):''}
 <g id="rope" fill="none" stroke-linecap="round"><path stroke="#172c43" stroke-width="7"/><path stroke="#96a9b5" stroke-width="2.5" stroke-dasharray="4 5"/></g>
 <g id="load">
 ${n===1?rect(372,0,16,22,steel,5):rect(lower[0]-7,-6,lower.at(-1)-lower[0]+14,13,steel,6)+rect(374,0,12,35,steel)+lower.map((a,i)=>wheel(a,0,-1-2*i)).join('')}
 ${path('M380 16V35L274 113M380 35L486 113',steel,5)}
 <g id="tray" data-grab="tray">${rect(268,106,224,38,'#123650',8)}${rect(270,106,220,32,'#057979',6)}${rect(270,105,220,5,'#40d7bc',2)}
 ${seq(4,i=>rect(281+i*7,116,3,14,'#5ac3b5',1)+rect(456+i*7,116,3,14,'#5ac3b5',1))}
 ${txt(380,131,fa(m)+' kg','white',20)}</g>
 <g id="cargo">${cargo()}</g>
 </g><g id="goal"></g><g id="arrows"></g>
 <path id="tail" data-grab="pull" fill="none" stroke="transparent" stroke-width="43"/>
 <g id="grip" data-grab="pull" tabindex="0" role="button" aria-label="دستهٔ کشش">
 <circle r="36" fill="#ffffff85"/>${rect(-9,-32,18,24,steel,5)}${rect(-34,-15,68,31,'#9b410d',10)}${rect(-34,-18,68,29,'#ff8523',9)}${rect(-29,-15,58,4,'#ffc173',2)}
 ${seq(4,i=>rect(-21+14*i,-8,3,15,'#cb5409',2))}
 ${path('M-10 23L0 33 10 23','#e65a07',5)}
 <g id="pullText"></g></g>`
}
function cargo(){
 const list=playing?[m-5]:[...new Set(blocks)]
 const widths=list.map(v=>v>=20?81:v>=10?63:v>=5?49:38)
 if(list.length===4)widths.splice(0,4,...list.map(v=>v===20?60:v===10?52:44))
 const total=widths.reduce((a,b)=>a+b+4,0)
 let x=380-total/2
 return list.map((v,i)=>{
 const count=playing?1:blocks.filter(b=>b===v).length,w=widths[i],h=v>=20?56:v>=10?48:v>=5?40:32,c=palette[v]||'#23578d'
 const part=`<g transform="translate(${x} ${105-h})" ${playing?'':'data-piece="'+blocks.indexOf(v)+'"'}><path d="M${w/2-9} 1v-5q0-6 6-6h6q6 0 6 6v5" stroke="${c}" stroke-width="5" fill="none"/>${rect(0,0,w,h,c,6)}${rect(0,0,w,h,'url(#lathe)',6)}${rect(3,3,w-6,4,'#ffffff56',2)}${rect(1,h-7,w-2,6,'#001c4144',3)}${txt(w/2,h/2+6,(count>1?fa(count)+'×':'')+fa(v),'white',count>1?14:19)}</g>`
 x+=w+4;return part
 }).join('')
}
function draw(){
 if(building)return renderBench()
 const y=301-100*s.y, h=100*s.y
 $('load').setAttribute('transform','translate(0 '+y+')')
 const gy=direct?gripY:190+178*Math.sqrt(F/+$('force').max),x0=n===1?436:n===2?466:530
 const gx=n===4?530:x0+(gy-49)/Math.sqrt(3)
 const tail=`M${x0} ${n===4?64:49}L${gx} ${gy}`
 let d=n===4?`M290 38V${y}a30 30 0 0 0 60 0V64a30 30 0 0 1 60 0V${y}a30 30 0 0 0 60 0V64a30 30 0 0 1 60 0`:
 (n===1?`M380 ${y}V64`:`M350 38V${y}a30 30 0 0 0 60 0V64`)+'a30 30 0 0 1 56 -15'
 for(let p of $('rope').children)p.setAttribute('d',d+'L'+gx+' '+gy)
 $('tail').setAttribute('d',tail)
 $('grip').setAttribute('transform',`translate(${gx} ${gy})`)
 const title=dragging?.kind==='hand'?fa((s.y-dragging.initial)*n)+' m':dragging?.kind==='pull'?fa(F,1)+' N':direct?'طناب را بکش':'تنظیم نیرو'
 $('pullText').innerHTML=rect(gx>646?-53:41,gx>646?41:-20,107,35,'#fff9ee',11)+txt(gx>646?0:94,gx>646?64:3,title,'#a4420c',17)
 document.querySelectorAll('.spin').forEach(e=>e.setAttribute('transform','rotate('+h*e.dataset.k*180/(30*Math.PI)+')'))
 $('ruler').style.display=measureOn?'':'none'
 $('goal').innerHTML=(measureOn?`<path d="M105 ${y+144}H268" stroke="#245eda" stroke-width="2" stroke-dasharray="5 5"/>`:'')+(playing?`<rect x="200" y="${435-target()*100}" width="307" height="20" fill="#079873" opacity=".32"/>\n${txt(239,440-target()*100,'هدف','#005744')}`:'')
 const p=model(m,n),w=p.M*g,drive=n*F-w
 let a=(drive-(Math.sign(s.v)||Math.sign(drive))*p.drag)/p.inertia
 if(!s.v&&Math.abs(drive)<=p.threshold)a=0
 const lift=dragging?.kind==='hand'?w:w+p.M*a,scale=Math.min(.65,83/Math.max(w,lift))
 function arrow(x,val,sign,c){
 const len=sign*val*scale,base=y+103,end=base+len,labelY=base+(sign===1?19:-15)
 return (val>.001?path(`M${x} ${base}v${len}`,c,5)+`<path d="M${x} ${end}l-8 ${-sign*10}h16Z" fill="${c}"/>`:'')+rect(x-110,labelY-15,100,30,'white',9)+txt(x-60,labelY+6,fa(val,2)+' N',c,16)
 }
 $('arrows').innerHTML=vectorsOn?arrow(249,lift,-1,'#145be2')+arrow(249,w,1,'#d44024'):''
}
