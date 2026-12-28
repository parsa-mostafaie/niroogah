let g=9.8, meterDigits=null, stopTime=Infinity
const H=2,R=.3
let pulley=0,torque=0,breakaway=0
const staticTorque=()=>Math.max(breakaway,torque)
// Virtual work. Angular speeds have magnitudes k*v/R, k=1..n.
// Two-strand rig includes the upper direction-changing pulley.
function model(m,n){
 if(n===0)return mechanics(s.y)
 const M=m+pulley*Math.floor(n/2)
 const inertia=M+pulley*n*(n+1)*(2*n+1)/12
 const drag=torque*n*(n+1)/(2*R)
 const threshold=staticTorque()*n*(n+1)/(2*R)
 return {M,inertia,drag,threshold,up:(M*g+threshold)/n,down:Math.max(0,(M*g-threshold)/n)}
}
function advance(s,dt,m,F,n){
 const {M,inertia,drag,threshold}=model(m,n),drive=n*F-M*g
 // Split at zero velocity and at each rigid stop, using static friction only at rest.
 while(dt>1e-12){
  let dir=Math.sign(s.v)||Math.sign(drive)
  let a=(drive-dir*drag)/inertia
  if(Math.abs(a)<1e-12)a=0
  if(!s.v && (Math.abs(drive)<=threshold+1e-11||s.y===0&&a<=0||s.y===H&&a>=0)){s.t+=dt;return}
  let stop=s.v*a<0?-s.v/a:Infinity
  let t=Math.min(dt,stop),dy=t*(s.v+.5*a*t)
  let bound=dir>0?H:0,impact=dir*(s.y+dy-bound)>=0
  if(impact){
   dy=bound-s.y
   t=2*Math.abs(dy)/(Math.abs(s.v)+Math.sqrt(Math.max(0,s.v*s.v+2*a*dy)))
  }
  s.work+=n*F*dy;s.loss+=drag*Math.abs(dy)
  s.t+=t;dt-=t;s.y+=dy;s.v+=a*t
  if(impact){s.y=bound;const hit=.5*inertia*s.v*s.v;s.loss+=hit;s.impact=(s.impact||0)+hit;s.v=0}
  else if(t===stop)s.v=0
 }
}
