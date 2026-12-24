// Standalone educational barrel model. Distances in m, momentum in GeV/c, c=1.
(() => {
'use strict'
// Charge and mass / GeV. Names and descriptions are sp.<id> and sp.<id>.text in strings.js.
const species = {
 e:[-1,.000511],pos:[1,.000511],gamma:[0,0],conv:[0,0],mu:[-1,.1057],pi:[1,.1396],pi0:[0,.13498],
 p:[1,.9383],n:[0,.9396],K:[1,.4937],nu:[0,0],tau:[-1,1.777],jet:[0,0],pair:[-1,0]
}
const nameOf=id=>tr('sp.'+id),aboutOf=id=>tr('sp.'+id+'.text')
const comparisons = [['e','gamma'],['e','mu'],['e','pi'],['e','pos'],['gamma','pi0'],['pi','n'],['e','conv'],['e','pair']]
const colors={e:'#55e6ff',mu:'#ff78bc',gamma:'#ffcc55',nu:'#cd9cff',tau:'#85efac'}
const defaults={mode:'e',E:25,eta:.2,phi:.45,x:0,y:0,z:0,B:true,material:true,dr:.042,angle:0,share:.5,seed:1,sign:1}
let s={...defaults}, models=[], frame, t=1, quiz='', solved=false
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const fmt=(x,d=2)=>x.toFixed(d)
const $=id=>document.getElementById(id)
const ids=()=>s.mode==='quiz'?[quiz]:s.mode.startsWith('vs')?comparisons[+s.mode.slice(2)]:[s.mode]
const pt=(E,m,eta)=>Math.sqrt(Math.max(0,E*E-m*m))/Math.cosh(eta)
const origin=()=>[s.x/1000,s.y/1000,s.z/1000]
function model(id) {
 let seed=s.seed*48271%2147483647
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const particles=[],vertices=[],showers=[],impacts=[],steps=[]
 const mark=(at,label)=>steps.push({at,label})
 const vertex=([x,y,z],type,at)=>vertices.push({x,y,z,type,at})
 vertex(origin(),'primary',0)
 const charge=species[id][0]*s.sign
 // Use transverse arc length as an animation clock. Integrate tangent at midpoint.
 function fly(type,E,eta,phi,q,start=origin(),offset=0,brem=false,stop=0) {
  const m=species[type][1], p=pt(E,m,eta)
  const em=type==='e'||type==='gamma'
  const color=colors[type]||'#a5ee78'
  const end=stop||(!s.material||type==='nu'||type==='mu'?10:em?1.43:2.28)
  const path=[start],clock=[offset]
  const track={type,E,pt:p,q,eta,phi:wrap(phi),path,clock,color,neutral:!q}
  particles.push(track)
  let [x,y,z]=start, a=phi, at=offset, r=Math.hypot(x,y)
  const br=.36+.57*random()
  let momentum=p,remaining=E
  const boundaries=[[.0335,'IBL'],[.0505,'Pixel'],[.299,'SCT'],[.56,'TRT'],[1.23,tr('at.outside')],[1.43,'Presampler'],[2.28,'Tile'],[5,tr('at.muIn')],[7.5,tr('at.muMid')],[10,tr('at.muOut')]]
  for(let i=0;r<end-1e-7&&i<650;i++) {
   const h=Math.min(r<1.45?.015:.06,end-r)
   const bend=s.B&&r<1.23?-.2998*2*q*h/momentum:0
   x+=h*Math.cos(a+bend/2); y+=h*Math.sin(a+bend/2); z+=h*Math.sinh(eta)
   a+=bend; at+=h
   const point=[x,y,z],old=r
   r=Math.hypot(x,y)
   path.push(point);clock.push(at)
   if(q)for(const [d,label] of boundaries)if(old<d-1e-7&&r>=d-1e-7)mark(at,label)
   if(brem&&s.material&&old<br&&r>=br){
    const emitted=E*(.11+.24*random())
    remaining-=emitted; momentum=pt(remaining,m,eta)
    vertex(point,'Bremsstrahlung',at);mark(at,tr('at.brem'))
    fly('gamma',emitted,eta,a,0,point,at)
   }
  }
  if(!stop&&s.material&&type!=='mu'&&type!=='nu'&&r>=end-1e-6){
   const hit={eta:Math.asinh(z/r),phi:Math.atan2(y,x),E:remaining,em,q,at,p:p*Math.cosh(eta)}
   impacts.push(hit)
   shower(hit,color)
  }
  return {point:[x,y,z],at,a}
 }
 // Branch packets with energy-conserving weights. Each EM generation
 // represents one effective radiation length, with a spread in first depth.
 function shower(hit,color) {
  const {eta,phi,E,at,em}=hit
  const shifts=[-4,-2,0,2,4]
  const weights=[.07,.23,.4,.23,.07]
  const begin=em?1.43:2.28
  mark(at,tr(em?'at.em':'at.had'))
  let last=0
  function deposit(r,energy,spread,layer){
   const time=at+r-begin
   last=Math.max(last,time)
   const samples=Math.min(12,Math.ceil(60*energy/E))
   for(let j=0;j<samples;j++){
    const angle=Math.PI*(2*j/samples+.06*random()),w=spread*(.35+j%3*.55)
    const u=phi+w*Math.sin(angle),v=eta+w*Math.cos(angle)
    showers.push({x:r*Math.cos(u),y:r*Math.sin(u),z:r*Math.sinh(v),color,E:energy/samples,at:time,layer})
   }
  }
  if(em){
   const ps=hit.q ? .013 : 0
   if(ps)deposit(1.46,E*ps,.007,0)
   // Heitler generations: e -> e + γ, γ -> e+ + e-. The cohorts
   // contain equal-energy particles, so a single counter per type suffices.
   // After a split or a flight of one X0, absorb particles below Ec.
   const depthE=Array(24).fill(0)
   const initial=E*(1-ps)
   let electrons=Array(24).fill(0), photons=Array(24).fill(0)
   if(hit.q)electrons[0]=1
   else photons[0]=1
   const probE=.87+.08*random(),probG=1-Math.exp(-7/9)
   for(let i=0;i<24;i++){
    const nextE=Array(24).fill(0), nextG=Array(24).fill(0)
    for(let g=0;g<=i;g++){
     const ne=electrons[g],ng=photons[g],energy=initial/2**g
     if(energy<.01||i===23){
      depthE[i]+=(ne+ng)*energy
     }else{
      // Reweight charged cohorts for the ionization energy deposited in this slab.
      const loss=.003
      depthE[i]+=ne*loss
      const charged=ne*(1-loss/energy)
      nextE[g]+=charged*(1-probE)
      nextG[g]+=ng*(1-probG)
      nextE[g+1]+=charged*probE+2*ng*probG
      nextG[g+1]+=charged*probE
     }
    }
    electrons=nextE; photons=nextG
   }
   depthE.forEach((energy,i)=>{
    if(!energy)return
    const r=i<4?1.5+(i+.5)*.02:i<20?1.58+(i-3.5)*.02:1.9+(i-19.5)*.025
    deposit(r,energy,.007+.00065*i,i<4?1:i<20?2:3)
   })
  }else weights.forEach((w,i)=>deposit(3.13+shifts[i]*.19,E*w,.06+.018*i,4))
  mark(at+(last-at)*.55,tr(em?'at.emShower':'at.nuclear'))
  mark(last,tr('at.absorbed'))
 }
 const {E,eta,phi}=s
 if(id==='pair'){
  for(const side of [-1,1]){
   fly('e',E*(side<0?s.share:1-s.share),eta+side*s.dr*Math.cos(s.angle)/2,phi+side*s.dr*Math.sin(s.angle)/2,-1)
  }
 }else if(id==='conv'&&s.material){
  const {point,at,a}=fly('gamma',E,eta,phi,0,origin(),0,false,.12+.71*((random()*12345)%1))
  vertex(point,'conversion',at);mark(at,tr('at.pair'))
  const f=.32+.36*random()
  fly('e',E*f,eta,a,-1,point,at)
  fly('e',E*(1-f),eta,a,1,point,at)
 }else if(id==='pi0'){
  const pT=pt(E,species.pi0[1],eta)
  const d=Math.atan2(species.pi0[1],pT)
  for(const sign of [-1,1])fly('gamma',E/2,Math.asinh(pT*Math.sinh(eta)/Math.hypot(pT,species.pi0[1])),phi+sign*d,0)
  mark(0,'π⁰ → γγ')
 }else if(id==='tau'){
  const m=species.tau[1],pT=pt(E,m,eta),dist=.000087*pT/m
  const [x,y]=origin()
  // Integrate the very short parent directly so a displaced vertex can point inward.
  const point=[x+dist*Math.cos(phi),y+dist*Math.sin(phi),s.z/1000+dist*Math.sinh(eta)]
  particles.push({type:'tau',E,pt:pT,eta,phi,q:charge,path:[origin(),point],clock:[0,dist],color:colors.tau})
  vertex(point,'decay',dist);mark(dist,'τ → πν')
  const f=(species.pi[1]/m)**2
  for(const sign of [-1,1]){
   const fraction=(1+sign*f)/2, perp=sign*m*(1-f)/2
   fly(sign===1?'pi':'nu',E*fraction,Math.asinh(fraction*pT*Math.sinh(eta)/Math.hypot(fraction*pT,perp)),phi+Math.atan2(perp,fraction*pT),sign===1?charge:0,point,dist)
  }
 }else if(id==='jet'){
  const fragments=['pi','gamma','pi','n','gamma']
  fragments.forEach((type,i)=>fly(type,E*[.31,.23,.18,.18,.1][i],eta+.12*Math.sin(i*5),phi+.14*Math.cos(i*5),[1,0,-1,0,0][i]))
 }else fly(id==='pos'?'e':id==='conv'?'gamma':id,E,eta,phi,charge,origin(),0,id==='e'||id==='pos')
 return {name:nameOf(id),kind:'TOY',note:tr('lab.model'),particles,vertices,showers,steps,impacts}
}
let duration=1, steps=[], answer=''
const hidden=()=>s.mode==='quiz'&&!solved
function getLesson() {
 const now=t===0?0:t*duration+1e-8, mask=hidden()
 return models.map(event=>({
  name:mask?tr('lab.quiz'):event.name,kind:event.kind,note:event.note,quiz:mask,
  vertices:event.vertices.filter(v=>v.at<=now&&(!mask||v.type==='primary')),
  showers:event.showers.filter(v=>v.at<=now).map(v=>mask?{...v,color:'#eeeeee'}:v),
  particles:event.particles.filter(p=>p.clock[0]<=now).map(({clock,path,...p})=>{
   let n=clock.findIndex(c=>c>now)
   const visible=n<0?path:path.slice(0,n)
   if(n>0&&now>clock[n-1]){
    const f=(now-clock[n-1])/(clock[n]-clock[n-1])
    visible.push(path[n].map((v,j)=>v*f+path[n-1][j]*(1-f)))
   }
   return mask?{type:'unknown',q:0,eta:null,phi:0,E:0,pt:0,color:'#eeeeee',path:p.neutral?[]:visible}:{...p,path:visible}
  })
 }))
}
function update(generate=true,changed=false){
 if(generate){
  models=ids().map(model)
  duration=Math.max(...models.flatMap(e=>[...e.showers.map(d=>d.at),...e.particles.map(p=>p.clock.at(-1))]))
  const stages=models.flatMap((evt,i)=>evt.steps.map(({at,label})=>({
   at,label:models.length===1?label:tr(i?'lab.rightSide':'lab.left')+' '+label
  }))).sort((a,b)=>a.at-b.at)
  steps=[{at:0,label:tr('at.start')}]
  for(const stage of stages){
   const prev=steps.at(-1)
   if(stage.at-prev.at<1e-7){
    if(!prev.label.includes(stage.label))prev.label+=' / '+stage.label
   }else steps.push(stage)
  }
  if(duration-steps.at(-1).at>1e-7)steps.push({at:duration,label:tr('at.end')})
  $('lb-stage').innerHTML=steps.map(({at,label},i)=>'<option value="'+i+'">'+(hidden()?tr('lab.stage',{n:i}):label)+'</option>').join('')
  const expanded=changed?[]:Array.from($('profiles').querySelectorAll('details'),d=>d.open)
  $('profiles').innerHTML=hidden()?'<p>'+tr('lab.watch')+'</p>':models.map((e,i)=>profile(e,i)).join('')+glossary()
  $('profiles').querySelectorAll('details').forEach((d,i)=>{d.open=!!expanded[i]})
 }
 $('lb-time').value=t
 $('lb-stage').value=steps.reduce((best,step,i)=>step.at<=t*duration+1e-8?i:best,0)
 refreshLesson(changed)
}
function stopLesson(){
 cancelAnimationFrame(frame)
 frame=null
 if($('lb-play'))$('lb-play').textContent=tr('lab.play')
}
function seek(value){
 stopLesson(); t=Math.max(0,Math.min(1,value));update(false)
}
function play(){
 if(frame)return stopLesson()
 if(t>=1)t=0
 let prev=performance.now()
 $('lb-play').textContent=tr('lab.stop')
 function tick(ms){
  t=Math.min(1,t+Math.max(0,Math.min(120,ms-prev))/6400*Number($('lb-speed').value))
  prev=ms
  update(false)
  if(t>=1)stopLesson()
  else frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
function playback(){
 $('playback').innerHTML=`<div class="lb-row">
 <button id="lb-start" data-i18n-attr="title:lab.rewind aria-label:lab.rewind">↤</button>
 <button id="lb-back" data-i18n-attr="title:lab.stepBack aria-label:lab.stepBack">◂</button><button id="lb-play">${tr('lab.play')}</button>
 <button id="lb-next" data-i18n-attr="title:lab.stepNext aria-label:lab.stepNext">▸</button>
 <input type="range" data-i18n-attr="aria-label:lab.time" min="0" max="1" step="any" id="lb-time">
 <select data-i18n-attr="aria-label:lab.speed" id="lb-speed"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
 <select id="lb-stage" data-i18n-attr="aria-label:lab.goto"></select></div>`
 I18N.apply($('playback'))
 $('lb-play').onclick=play
 $('lb-back').onclick=()=>seek(t-1/150)
 $('lb-next').onclick=()=>seek(t+1/150)
 $('lb-start').onclick=()=>seek(0)
 $('lb-time').oninput=e=>seek(+e.target.value)
 $('lb-stage').onchange=e=>seek(steps[+e.target.value].at/duration)
}
// keep: redraw the labels in the other language without touching the lesson state.
function rebuild(keep=false){
 if(!keep){stopLesson();t=1}
 const unfolded=keep&&$('learnBox').querySelector('details')?.open
 const [id]=ids()
 const isQuiz=s.mode==='quiz', compare=ids().length===2
 const m=species[id][1], options=Object.keys(species).map(k=>'<option value="'+k+'">'+nameOf(k)+'</option>').join('')
 const pairs=comparisons.map(([a,b],i)=>'<option value="vs'+i+'">'+nameOf(a)+' vs '+nameOf(b)+'</option>').join('')
 const range=(key,name,min,max,step)=>`<label>${name}<output id="lb-o-${key}"></output><input data-field="${key}" type="range" min="${min}" max="${max}" step="${step}"></label>`
 const minE=ids().some(k=>['mu','jet','pair','conv','tau'].includes(k))?8:1.5
 const canFlip=!compare&&['mu','pi','K','tau'].includes(id)
 const pair=ids().includes('pair')
 s.E=Math.max(s.E,minE)
 $('learnBox').innerHTML=`<div class="lb-controls">
 <select id="lb-mode" aria-label="${tr('lab.theme')}"><optgroup label="${tr('lab.single')}">${options}</optgroup>
 <optgroup label="${tr('lab.compare')}">${pairs}</optgroup><option value="quiz">${tr('lab.quiz')}</option></select>
 ${isQuiz?`<p>${tr('lab.ask')}</p><div id="lb-answers">${['e','gamma','mu','pi','n'].map(k=>'<button data-answer="'+k+'">'+nameOf(k)+'</button>').join('')}</div><p id="lb-result" role="status"></p><button id="lb-again">${tr('quiz.again')}</button>`:`
 ${range('E','E / GeV',minE,160,.1)}
 ${range('pt',compare?tr('lab.leftPt'):'pT / GeV',0,160,'any')}
 ${range('eta','η',-.95,.95,.01)}${range('phi','φ / rad',-Math.PI,Math.PI,.005)}
 <div id="lb-q"></div>
 ${canFlip?'<button id="lb-flip">'+tr('lab.flip')+'</button>':''}
 ${pair?`<div class="lb-block">${tr('lab.pair')}${range('dr',tr('lab.dr'),0,.24,.001)}${range('angle',tr('lab.fromEta'),-3.14,3.14,.01)}${range('share',tr('lab.share'),.1,.9,.01)}</div>`:''}
 <label><input type="checkbox" data-field="B"> ${tr('lab.field')}</label><label><input type="checkbox" data-field="material"> ${tr('lab.material')}</label>
 <details ${unfolded?'open':''}><summary>${tr('lab.origin')}</summary>${['x','y','z'].map(k=>range(k,k,k==='z'?-150:-12,k==='z'?150:12,1)).join('')}</details>
 <button id="lb-seed">${tr('lab.reroll')}</button> <button id="lb-reset">${tr('lab.reset')}</button>
 <p>${tr('lab.scope')}<br>${tr('lab.scope2')}</p>`}
 </div>`
 $('lb-mode').value=s.mode
 $('lb-mode').onchange=e=>{
  const mode=e.target.value
  s=mode==='quiz'?{...defaults,mode}:{...s,mode,sign:1}
  if(mode==='quiz')return nextQuiz()
  rebuild()
 }
 function nextQuiz(){
  const keys=['e','gamma','mu','pi','n'].filter(k=>k!==quiz)
  quiz=keys[Math.floor(Math.random()*keys.length)]
  solved=false;answer='';rebuild()
 }
 if(isQuiz){
  const result=()=>{$('lb-result').textContent=solved?tr(answer===quiz?'lab.right':'lab.wrong')+' '+nameOf(quiz)+' — '+aboutOf(quiz):''}
  result()
  $('lb-again').onclick=nextQuiz
  $('lb-answers').onclick=e=>{
   if(!e.target.dataset.answer||solved)return
   solved=true;answer=e.target.dataset.answer
   result();update()
  }
 }else{
  const inputs=$('learnBox').querySelectorAll('[data-field]')
  function sync(changed=false){
   inputs.forEach(el=>{
    const k=el.dataset.field
    if(el.type==='checkbox'){el.checked=s[k];return}
    const v=k==='pt'?pt(s.E,m,s.eta):s[k]
    if(k==='pt'){el.min=pt(minE,m,s.eta);el.max=pt(160,m,s.eta)}
    el.value=v
    $('lb-o-'+k).value=fmt(v,k==='dr'?3:['x','y','z'].includes(k)?0:2)
   })
   const q=ids().map(k=>k==='jet'?tr('lab.mixed'):k==='pair'?'−1 × 2':species[k][0]*s.sign).join(' / ')
   $('lb-q').textContent='q/e = '+q+'   ·   θ = '+fmt(360/Math.PI*Math.atan(Math.exp(-s.eta)),1)+'°'
   update(true,changed)
  }
  inputs.forEach(el=>el.oninput=()=>{
   const k=el.dataset.field
   if(k==='pt')s.E=Math.hypot(+el.value*Math.cosh(s.eta),m)
   else s[k]=el.type==='checkbox'?el.checked:+el.value
   sync()
  })
  if(canFlip)$('lb-flip').onclick=()=>{s.sign*=-1;sync()}
  $('lb-seed').onclick=()=>{s.seed++;update()}
  $('lb-reset').onclick=()=>{s={...defaults};rebuild()}
  sync(!keep);return
 }
 update(true,!keep)
}
function profile(evt,i){
 const hits=evt.impacts.filter(h=>h.em)
 const head=(models.length===1?'':tr(i?'lab.rightSide':'lab.left')+' · ')+evt.name
 let html='<section><h3>'+head+'</h3><p>'+aboutOf(ids()[i])+'</p>'
 if(ids()[i]==='conv')html+='<p>'+tr('prof.conv')+'</p>'
 if(ids()[i]==='pair'){
  const [a,b]=evt.particles
  const cosA=(Math.cos(a.phi-b.phi)+Math.sinh(a.eta)*Math.sinh(b.eta))/(Math.cosh(a.eta)*Math.cosh(b.eta))
  html+='<div>'+tr('angle')+' '+fmt(Math.acos(Math.min(1,cosA)),4)+' rad<br>E₁ / E₂ = '+fmt(a.E/b.E)+'</div>'
 }
 if(!s.material)html+='<p>'+tr('prof.off')+'</p>'
 for(const v of evt.vertices.slice(1)){
  html+='<div>'+v.type+' · R '+fmt(1000*Math.hypot(v.x,v.y),1)+' mm</div>'
 }
 if(!evt.showers.length)return html+'</section>'
 const layerE=[0,0,0,0,0]
 for(const p of evt.showers)layerE[p.layer]+=p.E
 html+='<div class="lb-title">'+tr('prof.deposit')+'</div>'
 html+=['PS','EM1','EM2','EM3','HAD'].map((name,j)=>`<div class="lb-layer"><span>${name}</span><div><i style="width:${100*layerE[j]/s.E}%;background:${j===4?'#ff945c':'#55e6ff'}"></i></div><span>${fmt(layerE[j])}</span></div>`).join('')
 if(!hits.length)return html+'</section>'
 html+='<details><summary>'+tr('prof.layers')+'</summary><p>'+tr('prof.layersText')+'</p></details>'
 const total=hits.reduce((acc,h)=>acc+h.E,0)
 const center={
  eta:hits.reduce((acc,h)=>acc+h.E*h.eta,0)/total,
  phi:Math.atan2(hits.reduce((acc,h)=>acc+h.E*Math.sin(h.phi),0),hits.reduce((acc,h)=>acc+h.E*Math.cos(h.phi),0))
 }
 const distance=(a,b)=>Math.hypot(a.eta-b.eta,wrap(a.phi-b.phi))
 const delta=(h,key)=>key==='phi'?wrap(h.phi-center.phi):h.eta-center.eta
 const span=Math.max(.09,...hits.map(h=>distance(h,center)+.05))
 const shades=['#ffcc55','#55e6ff','#ff78bc']
 function graph(key,label){
  const bins=101
  const curves=hits.map(h=>Array.from({length:bins},(_,j)=>{
   const diff=(j/(bins-1)*2-1)*span-delta(h,key)
   return h.E*Math.exp(-.5*(diff/(key==='eta'?.013:.017))**2)
  }))
  const sum=curves[0].map((_,j)=>curves.reduce((acc,row)=>acc+row[j],0))
  const peak=Math.max(...sum)
  function line(values,color){
   const d=values.map((v,j)=>(j?'L':'M')+fmt(240*j/(bins-1),1)+' '+fmt(56-51*v/peak,2)).join('')
   return '<path stroke="'+color+'" stroke-width="1.6" d="'+d+'" fill="none"/>'
  }
  return `<svg viewBox="0 0 240 76" role="img" aria-label="${tr('prof.graph',{axis:label})}">
  <path stroke="#36506a" d="M0 56h240M120 0v56M0 30h240"/>
  ${hits.length>1?curves.map((row,j)=>line(row,shades[j])).join(''):''}${line(sum,'#eef9ff')}
  <g fill="#a4bcd5" font-size="11" transform="translate(0 70)"><text>−${fmt(span,3)}</text><text x="120" text-anchor="middle">${label}</text><text x="240" text-anchor="end">+${fmt(span,3)}</text></g></svg>`
 }
 html+='<div class="lb-title">'+tr('prof.shape')+'</div>'+graph('eta','Δη')+graph('phi','Δφ / rad')
 html+='<p>'+tr('prof.curves')+'</p>'
 const separated=hits.length===2&&distance(...hits)>=.05
 if(hits.length===2){
  const [a,b]=hits
  html+='<div>'+tr('prof.entry')+' <b>'+fmt(distance(a,b),4)+'</b> · '+(tr(separated?'prof.two':'prof.merged'))+'</div>'
  html+='<p>'+tr('prof.rule').replace('<','&lt;')+'</p>'
 }
 for(const h of hits.filter(h=>h.q)){
  const cluster=separated?h:center
  html+='<div>'+tr('prof.match')+' <b>'+fmt(distance(h,cluster),4)+'</b> <br>E/p <b>'+fmt((separated?h.E:total)/h.p,3)+'</b></div>'
 }
 if(hits.length===2){
  const areas=hits.map(h=>h.E/total)
  html+='<details><summary>'+tr('prof.zoom')+'</summary><svg viewBox="-104 -104 208 208" aria-label="'+tr('prof.map')+'">'
  html+='<path d="M-98 0h196M0 -98v196" stroke="#496580"/>'
  hits.forEach((h,j)=>{
   const uid='lb-g-'+i+'-'+j
   const x=delta(h,'eta')*94/span,y=-delta(h,'phi')*94/span
   html+='<radialGradient id="'+uid+'"><stop stop-color="'+shades[j]+'"/><stop offset=".33" stop-color="'+shades[j]+'" stop-opacity=".61"/><stop offset=".66" stop-color="'+shades[j]+'" stop-opacity=".13"/><stop offset="1" stop-color="'+shades[j]+'" stop-opacity="0"/></radialGradient>'
   html+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+3*.013*94/span+'" ry="'+3*.017*94/span+'" opacity="'+Math.sqrt(areas[j])+'" fill="url(#'+uid+')" style="mix-blend-mode:screen"/>'
  })
  html+='<g fill="#abbcd3" font-size="10"><text x="72" y="13">Δη →</text><text x="5" y="-88">Δφ ↑</text></g></svg><p>'+tr('prof.mapText',{span:fmt(span,3)})+'</p></details>'
 }
 if(!hits.some(h=>h.q))html+='<p>'+tr('prof.noTrack')+'</p>'
 return html+'</section>'
}
const glossary=()=>'<section><details><summary>'+tr('glo.title')+'</summary><p>'+tr('glo.note')+'</p>'+
 [['Track–Cluster matching','match'],['E/p','ep'],['Rη · Rφ','r'],['wη2','w'],['f₁ · f₃','f'],['Eratio','eratio'],['Rhad','rhad']]
 .map(([name,key])=>'<p><b>'+name+'</b> '+tr('glo.'+key).replaceAll('<','&lt;')+'</p>').join('')+
 '<p>'+tr('glo.source')+'</p></details></section>'
Object.assign(window,{getLesson,stopLesson,initLearn(){playback();rebuild()},relabelLearn(){$('lb-play').textContent=tr(frame?'lab.stop':'lab.play');rebuild(true)}})
})()
