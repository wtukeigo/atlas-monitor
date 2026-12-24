const colors={e:'#55e6ff',gamma:'#ffcc55',mu:'#ff78bc',pi:'#a5ee78',jet:'#ff945c',MET:'#cd9cff',tau:'#85efac',track:'#72d4af'}
const colorOf=p=>p.color||colors[p.type]||'#cbf793'
const symbol=type=>({gamma:'γ',mu:'μ',pi:'π',tau:'τ'})[type]||type
const order=[8,7,7,6,5,4,3,2,2,2,1,0,0,0,0]
const polar=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z]
const tau=Math.PI*2
function surfaces(project,mode,w,h){
 const faces=[],cut=el('cut').selectedIndex,part=el('part').selectedIndex
 const spread=+el('explode').value/100
 function face(points,l,shade=1){
  const xy=points.map(project)
  if([0,1].some(i=>xy.every(p=>p[i]<-1)||xy.every(p=>p[i]>(i?h:w)+1)))return
  faces.push({xy,l,shade,d:xy.reduce((s,p)=>s+p[2],0)/xy.length})
 }
 layers.forEach((l,i)=>{
  if(!l.on||!l.alpha||order[i]<+el('peel').value)return
  for(let [a,b,z,t,end] of l.vol){
   if(part===1&&end||part===2&&!end)continue
   const gap=spread*(9-order[i])
   a+=gap;b+=gap
   if(end){const dz=Math.sign(z)*spread*8;z+=dz;t+=dz}
   if(mode===2){
    const boxes=i===10?[[a,a+.35,z,t],[b-.35,b,z,t],[a+.35,b-.35,z,z+.35],[a+.35,b-.35,t-.35,t]]:[[a,b,z,t]]
    for(const [r,R,u,v] of boxes)for(const s of [-1,1])face([[0,s*r,u],[0,s*R,u],[0,s*R,v],[0,s*r,v]],l)
    continue
   }
   if(mode===1&&(part===2?z<0:z>0||t<0))continue
   const coil=i===10
   const n=coil?8:i===7?64:i===11||i===12?16:el('fine').checked?64:32
   for(let k=0;k<n;k++){
    if(mode===0&&((cut===0&&k<n/4)||(cut===2&&k<n/2)))continue
    const u=k*tau/n,v=u+tau/n*(coil?.09:i>=11?.93:1)
    const panel=(r,s,left,right,lo,hi)=>face([polar(r,left,lo),polar(s,right,lo),polar(s,right,hi),polar(r,left,hi)],l,.7+.25*Math.cos(u))
    const cap=(r,s,x)=>face([polar(r,u,x),polar(r,v,x),polar(s,v,x),polar(s,u,x)],l,1.15)
    if(mode===1){cap(a,b,t);continue}
    if(coil){
     for(const [r,s] of [[a,a+.35],[b-.35,b]]){
      panel(s,s,u,v,z,t);panel(r,s,u,u,z,t)
     }
     for(const x of [z,t-.45]){panel(a,b,u,u,x,x+.45);cap(a,b,x)}
    }else{
     panel(b,b,u,v,z,t)
     cap(a,b,t);cap(a,b,z)
     if(k===0||k===n/4||k===n/2||i===7)panel(a,b,u,u,z,t)
    }
   }
  }
 })
 return faces.sort((a,b)=>a.d-b.d)
}
function render(canvas,event,mode,side,detail){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,el('fine').checked?3:1.5)
 if(!w||!h)return
 const camera=state.camera, {az,tilt,x,y}=camera, cos=Math.cos,sin=Math.sin
 const scale=(detail?Math.min(w,h)/2.6:Math.min(w/(mode===1?24:50),h/(mode===1?24:34))*camera.zoom)
 const X=w/2+x,Y=h/2+y
 function project([a,b,c]){
  if(mode===1)return [X+a*scale,Y-b*scale,c]
  if(mode===2)return [X+c*scale,Y-(b<0?-1:1)*Math.hypot(a,b)*scale,0]
  const depth=a*cos(az)+c*sin(az)
  return [X+(c*cos(az)-a*sin(az))*scale,Y-(b*cos(tilt)-depth*sin(tilt))*scale,depth*cos(tilt)+b*sin(tilt)]
 }
 const hits=[],ctx=canvas.getContext('2d')
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
 canvas.hits=hits
 function line(pts,color,width=1,dash=[],fill=false){
  ctx.beginPath();for(const p of pts)ctx.lineTo(...p.slice(0,2))
  ctx.setLineDash(dash);ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=width
  if(fill)ctx.fill();else ctx.stroke()
 }
 function dot([u,v],r,c){ctx.beginPath();ctx.arc(u,v,r,0,tau);ctx.fillStyle=c;ctx.fill()}
 function label(s,u,v,c='#a5bad3'){ctx.fillStyle=c;ctx.font='12px -apple-system,sans-serif';ctx.fillText(s,u,v)}
 function arrow(pts,c,width,dash,index){
  if(pts.length<2)return
  line(pts,'#061020aa',width+2,dash);line(pts,c,width,dash)
  for(let j=1;j<pts.length;j++)hits.push({a:pts[j-1],b:pts[j],index})
  const [u,v]=pts.at(-1),[a,b]=pts.at(-2),d=Math.atan2(v-b,u-a)
  if(Math.hypot(u-pts[0][0],v-pts[0][1])<10)return
  line([[u,v],...[.42,-.42].map(k=>[u-10*cos(d+k),v-10*sin(d+k)])],c,1,[],true)
 }
 const magnify=camera.mapZoom||1
 const map=(eta,phi,z=0)=>mode===3?[X+eta*(w-65)/10*magnify,Y-phi*(h-100)/tau*magnify]:
 [X+(eta/12+phi/25)*w*magnify,Y+((.06*phi-.019*eta)*magnify-z*.43)*h]
 const ps=event.particles||[]
 if(mode<3){
  const key=JSON.stringify([w,h,mode,scale,camera,el('cut').value,el('part').value,el('peel').value,el('explode').value,el('fine').checked,layers.map(l=>[l.on,l.alpha])])
  if(canvas.key!==key){
   const bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height
   const g=bg.getContext('2d');g.scale(dpr,dpr)
   canvas.faces=surfaces(project,mode,w,h)
   for(const {xy,l,shade} of canvas.faces){
    g.beginPath();for(const p of xy)g.lineTo(p[0],p[1]);g.closePath()
    g.strokeStyle=g.fillStyle=l.color
    g.globalAlpha=l.alpha*.01*shade*(mode===0?.21:.48);g.fill()
    g.globalAlpha=l.alpha*.01*(mode===0?.52:.72);g.lineWidth=mode===0?.66:1;g.stroke()
   }
   canvas.key=key;canvas.bg=bg
  }
  ctx.drawImage(canvas.bg,0,0,canvas.width/dpr,canvas.height/dpr)
  const unit=10**Math.floor(Math.log10(110/scale)),len=unit*(unit*scale<21?5:unit*scale<50?2:1)
  line([[14,h-17],[14+len*scale,h-17]],'#a2bcd8',2);label(len>=1?len+' m':fmt(len*1000)+' mm',14,h-24)
  const zero=project([0,0,0])
  for(const [v,n,c] of [[[1,0,0],'x','#ef8477'],[[0,1,0],'y','#7ad6a1'],[[0,0,1],'z','#80b8ff']]){
   if(mode===1&&n==='z'||mode===2&&n==='x')continue
   const p=project(v),u=w-52+(p[0]-zero[0])*30/scale,b=h-46+(p[1]-zero[1])*30/scale
   line([[w-52,h-46],[u,b]],c,1.6);label(mode===2&&n==='y'?'±R':n,u,b,c)
  }
 }else{
  canvas.faces=[]
  for(let j=-5;j<=5;j++){
   line([map(j,-Math.PI),map(j,Math.PI)],'#2c4159');label(j+'',...map(j,-Math.PI).map((v,i)=>v+(i?15:-4)))
  }
  for(let j=-3;j<=3;j++){line([map(-5,j),map(5,j)],'#2c4159');label(j+'',...map(-5,j).map((v,i)=>v+(i?3:-18)))}
  label(tr(mode===4?'axis.lego':'axis.map'),16,h-12)
 }
 label((side?'B   ':'A   ')+say(event.name),14,22,'#e0eafa')
 if(!el('objects').checked||+el('explode').value){label(tr('particlesHidden'),14,42);return}
 if(mode===3)for(const a of event.clusters||[]){
  const [u,v]=map(a.eta,a.phi)
  ctx.strokeStyle='#fff';ctx.setLineDash([]);ctx.lineWidth=1.5;ctx.strokeRect(u-10,v-10,20,20)
 }
 const dense=ps.length>100 // thin lines and small markers
 const max=ps.reduce((m,p)=>p.type==='MET'?m:Math.max(m,p.pt),1)
 ps.forEach((p,i)=>{
  const c=colorOf(p),active=state.selected[side].has(i),width=active?4:event.kind==='TOY'?3:2.4
  const met=p.type==='MET'
  ctx.globalAlpha=state.selected[side].size&&!active?.42:1
  if(mode>=3){
   if(met||!Number.isFinite(p.eta))return
   const a=map(p.eta,p.phi),r=Math.sqrt(p.pt/max),b=map(p.eta,p.phi,r)
   if(mode===4){
    const size=active?7:dense?1.5:4
    const [u,v]=a,[i,j]=b
    line([[u-size,v],[u,v+size*.65],[i,j+size*.65],[i-size,j]],c,1,[],true)
    line([[u+size,v],[u,v+size*.65],[i,j+size*.65],[i+size,j]],c,1,[],true)
    line([[u+size,v],[u,v+size*.65],[i,j+size*.65],[i+size,j]],'#00162a66',1,[],true)
    line([[i,j-size*.65],[i+size,j],[i,j+size*.65],[i-size,j]],'#e3f7ff',1,[],true)
   }
   if(mode===3)dot(b,dense?1.5+4*r:3+10*r,c);hits.push({a,b,index:i})
   if(p.type==='jet'&&mode===3)for(const off of [-tau,0,tau]){
    ctx.save();ctx.beginPath();ctx.rect(...map(-5,Math.PI),(w-65)*magnify,(h-100)*magnify);ctx.clip()
    line(Array.from({length:65},(_,j)=>map(p.eta+(p.R??.4)*cos(j*tau/64),p.phi+off+(p.R??.4)*sin(j*tau/64))),c,1,[4,3]);ctx.restore()
   }
   if(active||mode===4&&!dense)label(fmt(p.pt),b[0]+5,b[1]-6,c)
   return
  }
  if(met&&mode===2)return
  let pts=p.type==="track"&&[p.d0,p.z0,p.q].every(Number.isFinite)?helix(p):p.path
  if(!pts){
   const eta=met?0:p.eta
   const r=met?Math.min(10,p.pt/10):Math.min(p.type==='mu'?10:p.type==='jet'?4.25:2,21/Math.abs(Math.sinh(eta)))
   pts=[[0,0,0],polar(r,p.phi,r*Math.sinh(eta))]
   if(p.type==='jet'){
    const rim=Array.from({length:49},(_,j)=>{
     const a=j*tau/48,R=p.R??.4,h=p.eta+R*cos(a),s=r*Math.cosh(eta)/Math.cosh(h)
     return project(polar(s,p.phi+R*sin(a),s*Math.sinh(h)))
    })
    line(rim,c,1,[4,4]);for(let k=0;k<48;k+=12)line([project(pts[0]),rim[k]],c,.8,[4,5])
   }
  }
  const screen=pts.map(project)
  arrow(screen,c,p.neutral?1.8:width,p.neutral?[1.5,4]:event.kind==='TOY'?[6,3,1,3]:p.truth?[2,4]:p.type==='track'?[7,4]:[12,3],i)
  if(screen.length&&(active||met))label(symbol(p.type)+' '+fmt(p.pt),screen.at(-1)[0]+5,screen.at(-1)[1],c)
 })
 ctx.globalAlpha=1
 if(mode<3){
  for(const s of event.showers||[])dot(project([s.x,s.y,s.z]),Math.min(6,1.4+Math.sqrt(s.E)),s.color||'#ffd373')
  for(const v of event.vertices||[]){
   if(!el('pile').checked&&/pile/i.test(v.type))continue
   const pt=project([v.x,v.y,v.z]);dot(pt,5,'#101927');dot(pt,3.6,v.color||(/primary|PV/i.test(v.type)?'#fff47d':'#ff729c'))
  }
 }
}
