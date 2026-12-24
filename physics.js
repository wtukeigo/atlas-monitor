const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const theta=h=>2*Math.atan(Math.exp(-h))
const momentum=p=>[p.pt*Math.cos(p.phi),p.pt*Math.sin(p.phi),p.pt*Math.sinh(p.eta)]
function mass(ps){
 if(!ps.length||ps.some(p=>p.type==='MET'||![p.E,p.pt,p.eta,p.phi].every(Number.isFinite)))return NaN
 const sum=ps.reduce((s,p)=>[...momentum(p),p.E].map((x,i)=>s[i]+x),[0,0,0,0])
 const [x,y,z,E]=sum,m2=E*E-x*x-y*y-z*z
 return m2 < -1e-6*E*E?NaN:Math.sqrt(Math.max(0,m2))
}
function pair(a,b){
 const dh=a.eta-b.eta, dp=wrap(a.phi-b.phi), u=momentum(a),v=momentum(b)
 const cos=u.reduce((s,x,i)=>s+x*v[i],0)/(Math.hypot(...u)*Math.hypot(...v))
 return [dh,dp,Math.hypot(dh,dp),Math.acos(Math.max(-1,Math.min(1,cos)))]
}
function transverse(p,met){
 const m=mass([p])
 return Math.sqrt(m*m+2*met.pt*(Math.hypot(m,p.pt)-p.pt*Math.cos(p.phi-met.phi)))
}
// Uniform +z field, perigee to ID envelope only. No MS extrapolation.
function helix(p){
 const k=-.2998*2*p.q/p.pt, path=[]
 const x=-p.d0*Math.sin(p.phi),y=p.d0*Math.cos(p.phi)
 for(let j=0;j<=400;j++){
  const s=j*.01,a=p.phi+k*s/2,r=k?2*Math.sin(k*s/2)/k:s
  const point=[x+r*Math.cos(a),y+r*Math.sin(a),p.z0+s*Math.sinh(p.eta)]
  if(Math.hypot(...point.slice(0,2))>1.1||Math.abs(point[2])>2.8)break
  path.push(point)
 }
 return path
}
