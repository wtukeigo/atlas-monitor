const el=id=>document.getElementById(id)
const fmt=x=>Number.isFinite(x)?Number(x.toFixed(3))+'':'—'
const esc=x=>String(x??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const defaults=layers.map(l=>l.alpha)
const camera=()=>({az:.58,tilt:.36,x:0,y:0,zoom:1})
const state={camera:camera(),mode:0,learning:false,external:null,selected:[new Set(),new Set()],focus:0,layer:null,detail:false}
const modes=['3D','R–φ','R–Z','η–φ','Lego']
const split=()=>el('split').selectedIndex
const current=()=>state.external||samples[el('events').selectedIndex]
function events(){
 if(state.learning)return getLesson()
 const ev=current()
 if(split()===5)return [ev,samples[el('other').selectedIndex]]
 if(split()===6)return [{...ev,name:ev.truth?.length?'MC Truth':tr('noTruth'),particles:ev.truth||[],vertices:[],clusters:[]},ev]
 return [ev]
}
function redraw(){
 const list=events(),pair=list.length>1
 const views=pair?[state.mode,state.mode]:[[state.mode],[0,1],[0,2],[1,2],[0,1]][split()]||[state.mode]
 while(el('stage').children.length>views.length)el('stage').lastChild.remove()
 views.forEach((mode,i)=>{
  const side=pair?i:0
  let canvas=el('stage').children[i]
  if(!canvas){canvas=document.createElement('canvas');el('stage').append(canvas);controls(canvas)}
  canvas.side=side;canvas.mode=mode
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tr('canvas',{mode:modes[mode]}))
  render(canvas,list[side],mode,side,!pair&&split()===4&&i===1)
 })
}
const link=url=>/^https:\/\//.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(url)+'</a>':esc(say(url))
function info(e){
 let html='<b>'+esc(say(e.note))+'</b>'
 if(state.learning)return html
 const n=list=>list?.length||tr('notStored')
 html+='<p>'+esc(say(e.dataset))+'<br>'+esc(say(e.selection))+'</p><p>'+tr('source')+' '+link(e.source)
 if(e.doi)html+='<br>DOI '+link('https://doi.org/'+e.doi)+'<br>'+tr('credit')
 return html+'</p><p>'+tr('contents',{vertices:n(e.vertices),truth:n(e.truth),clusters:n(e.clusters)})+'<br>'+tr('noHits')+'</p>'
}
let pending=false
function draw(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;redraw()})}}
function zoom(r){
 const v=state.camera,k=state.mode>=3&&![1,2,3,4].includes(split())?'mapZoom':'zoom'
 v[k]=Math.min(5000,Math.max(.15,(v[k]||1)*r));draw()
}
function controls(c){
 let start,old
 c.oncontextmenu=e=>e.preventDefault()
 c.onpointerdown=e=>{start=old=[e.offsetX,e.offsetY];c.setPointerCapture(e.pointerId)}
 c.onpointermove=e=>{
  if(!start)return
  const dx=e.offsetX-old[0],dy=e.offsetY-old[1],v=state.camera
  if(c.mode||el('pan').classList.contains('on')||e.buttons===2){v.x+=dx;v.y+=dy}
  else{v.az-=dx*.008;v.tilt+=dy*.008}
  old=[e.offsetX,e.offsetY];draw()
 }
 c.onpointercancel=()=>start=null
 c.onpointerup=e=>{
  if(!start)return
  const x=e.offsetX,y=e.offsetY,d=Math.hypot(x-start[0],y-start[1]);start=null
  if(d>4)return
  let best=9,id
  for(const {a,b,index} of c.hits){
   const dx=b[0]-a[0],dy=b[1]-a[1]
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)))
   const dist=Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)
   if(dist<best){best=dist;id=index}
  }
  if(id!=null)return pick(c.side,id)
  for(let i=c.faces.length-1;i>=0;i--){
   const {xy,l}=c.faces[i]
   let inside=false
   xy.forEach(([a,b],j)=>{const [u,v]=xy[(j+1)%xy.length];if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))inside=!inside})
   if(inside)return inspectLayer(l)
  }
 }
 c.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.004*e.deltaY))}
}
function inspectLayer(l,keep){
 state.layer=l
 el('inspect').hidden=false
 const sizes=l.vol.map(([a,b,z,t],i)=>(l.id==='EM'&&i<4?['PS','EM1','EM2','EM3'][i]+' ':'')+'r '+fmt(a)+'–'+fmt(b)+' / z '+fmt(z)+'…'+fmt(t)).join('<br>')
 el('inspect').innerHTML='<h3 style="color:'+l.color+'">'+l.id+' · '+l.name+'</h3>'+tr('layer.'+l.id+'.intro')+'<p>'+tr('layer.'+l.id+'.detail')+'</p><details '+(state.detail?'open':'')+'><summary>'+tr('sizes')+'</summary><p>'+sizes+'</p><a target="_blank" href="https://atlas.cern/Discover/Detector">'+tr('atlasPage')+'</a></details><div class="row"><button id="solo">'+tr('solo')+'</button><button id="dismiss">'+tr('close')+'</button></div>'
 el('inspect').querySelector('details').ontoggle=e=>state.detail=e.target.open
 el('solo').onclick=()=>preset(k=>k===l,10.8/Math.max(...l.vol.map(v=>v[1])),1)
 el('dismiss').onclick=()=>{state.layer=null;update()}
 if(!keep)el('right').scrollTop=0
}
function pick(side,index){
 if(events()[side].quiz)return
 const set=state.selected[side]
 if(set.has(index))set.delete(index);else set.add(index)
 state.layer=null;state.focus=side;update();el('right').scrollTop=0
}
function describe(p){
 const extra=Object.entries(p).filter(([k,v])=>!['type','pt','phi','eta','E','color','path'].includes(k)&&typeof v!=='object').map(([k,v])=>esc(k)+' '+(typeof v==='number'?Number(v.toPrecision(5)):esc(v))).join(' · ')
 return '<h3 style="color:'+colorOf(p)+'">'+esc(symbol(p.type))+(p.truth?' · '+tr('truth'):'')+'</h3>pT '+fmt(p.pt)+' GeV　φ '+fmt(p.phi)+(p.type==='MET'?'':('<br>η '+fmt(p.eta)+'　θ '+fmt(theta(p.eta))+' rad<br>E '+fmt(p.E)+'　m '+fmt(mass([p]))+' GeV<br>p = '+fmt(Math.hypot(...momentum(p)))+' GeV<br>(pₓ, pᵧ, p𝓏) = ('+momentum(p).map(fmt).join(', ')+') GeV'))+'<p>'+extra+'</p><small>'+tr('units')+'</small>'
}
function analysis(ev,s){
 if(ev.quiz)return ''
 const ps=ev.particles,set=state.selected[s],chosen=Array.from(set,i=>ps[i]).filter(Boolean)
 const jets=ps.filter(p=>p.type==='jet'),met=ps.find(p=>p.type==='MET')
 let html='<h3>'+(s?'B':'A')+'　'+esc(say(ev.name))+'</h3>'
 if(chosen.length>1&&ev.kind!=='TOY')html+='<strong>m = '+fmt(mass(chosen))+' GeV</strong>'
 if(chosen.length===2)html+='<p>'+pair(...chosen).map((v,i)=>['Δη','Δφ','ΔR',tr('angle')][i]+' '+fmt(v)).join('　')+'</p>'
 if(met&&chosen.length===1)html+='<p>mT (+MET) '+fmt(transverse(chosen[0],met))+' GeV</p>'
 if(chosen.length)html+='<br><button onclick="clearSide('+s+')">'+tr('clear',{n:chosen.length})+'</button>'
 const reco=ev.kind!=='TOY'&&!(split()===6&&!s)
 let shown=()=>true
 if(reco)html+='<p>e / μ '+ps.filter(p=>['e','mu'].includes(p.type)).length+'　jets '+jets.length+'　b '+(jets.length&&jets.every(p=>typeof p.btag==='boolean')?jets.filter(p=>p.btag).length:'—')+'<br>HT (jets) '+(jets.length?fmt(jets.reduce((a,p)=>a+p.pt,0)):'—')+'　MET '+fmt(met?.pt)+' GeV</p>'
 html+='<small>'+tr('pickHint')+'</small>'
 html+=ps.map((p,i)=>!shown(p)?'':'<button class="item '+(set.has(i)?'on':'')+'" onclick="pick('+s+','+i+')"><span style="color:'+colorOf(p)+'">'+(set.has(i)?'✓ ':'')+(i+1)+'　'+esc(symbol(p.type))+(p.btag?' (b)':'')+(p.q>0?'⁺':p.q<0?'⁻':'')+'</span>'+fmt(p.pt)+'</button>').join('')
 if(ev.clusters?.length)html+='<details><summary>EM clusters '+ev.clusters.length+'</summary>'+ev.clusters.map(a=>'<p>E '+fmt(a.E)+' GeV　η '+fmt(a.eta)+'　φ '+fmt(a.phi)+'</p>').join('')+'</details>'
 const vs=ev.vertices||[]
 if(vs.length){
  html+='<details><summary>'+tr('verticesHead',{n:vs.length})+'</summary>'
  for(const v of vs){
   const xyz=['x','y','z'],delta=xyz.map(k=>(v[k]-vs[0][k])*1000)
   html+='<p>'+esc(v.type)+'　'+xyz.map(k=>fmt(v[k]*1000)).join(', ')+'<br>Δ₀ ('+delta.map(fmt).join(', ')+')　|Δ| '+fmt(Math.hypot(...delta))+'</p>'
  }
  html+='</details><button onclick="vertexZoom()">'+tr('vertexZoom')+'</button>'
 }
 return html
}
function vertexZoom(){state.mode=2;if(split()<5)el('split').selectedIndex=0;state.camera={...camera(),zoom:160};update()}
function clearSide(s){state.selected[s].clear();update()}
function clearPicks(){state.selected=[new Set(),new Set()];state.focus=0;state.layer=null}
function update(){
 const list=events(),ev=list.at(-1),learn=state.learning
 const head=learn?list[0]:current()
 for(const id of ['learnBox','profiles','playback'])el(id).hidden=!learn
 el('study').classList.toggle('on',learn);el('gallery').classList.toggle('on',!learn&&!state.external)
 el('other').hidden=learn||split()!==5
 question();el('split').hidden=learn&&list.length>1;el('split').disabled=!!challenge||learn&&(list.length>1||head.quiz)
 el('split').options[5].disabled=el('split').options[6].disabled=learn
 Array.from(el('views').children).forEach((b,i)=>b.disabled=!!head.quiz&&i>2)
 for(const id of ['prev','next','events'])el(id).hidden=learn||!!state.external
 el('kind').textContent=head.kind==='TOY'?tr('toy'):head.kind
 el('kind').title=tr('kind.'+head.kind);el('kind').dataset.kind=head.kind
 el('meta').textContent=learn?list.map(e=>say(e.name)).join('   /   '):[head.sqrtS?'√s = '+head.sqrtS+' TeV':'', 'Run '+(head.run??'—'),'Event '+(head.event??'—')].join('　')
 Array.from(el('views').children).forEach((b,i)=>b.classList.toggle('on',state.mode===i))
 const p=list[state.focus]?.particles[Array.from(state.selected[state.focus]).at(-1)]
 if(!state.layer){
  el('inspect').hidden=!p||!!list[state.focus]?.quiz
  el('inspect').innerHTML=p&&!list[state.focus]?.quiz?describe(p):''
 }
 el('analysis').innerHTML=list.map(analysis).join('<hr>')
 el('info').innerHTML=list.map(info).join('')
 el('legend').innerHTML=(head.quiz?'':Object.entries(colors).map(([k,c])=>'<span style="color:'+c+'">● '+symbol(k)+'</span>').join('　'))+'<br>'+(learn?tr('legend.toy'):tr('legend.event')+'<br>'+tr('legend.event2'))
 draw()
}
function refreshLesson(changed){
 if(!state.learning)return
 const list=getLesson()
 if(changed){
  clearPicks();el('split').selectedIndex=0
  state.camera=camera();state.mode=1
  state.camera.zoom=list.some(e=>e.particles.some(p=>p.type==='mu')||e.quiz)?1:4
  el('right').scrollTop=0
 }
 if(list[0].quiz&&state.mode>2)state.mode=1
 update()
}
let challenge=null
const quizText=()=>({name:tr('quiz.name'),dataset:tr('quiz.hidden'),selection:tr('quiz.selection'),note:tr('quiz.note')})
function startChallenge(){
 const pool=samples.filter(e=>e.kind==='MC')
 const target=pool[Math.floor(Math.random()*pool.length)]
 challenge={target,answer:null}
 state.external={...target,...quizText(),truth:[],source:'ATLAS Open Data',doi:null}
 switchMode(false)
}
function question(){
 const box=el('question')
 box.hidden=!challenge
 if(!challenge)return
 const {target,answer}=challenge, four=!target.truth
 const good=answer===four
 const chosen=Array.from(state.selected[0],i=>target.particles[i])
 const done=chosen.length===4&&chosen.every(p=>p&&['e','mu'].includes(p.type))
 box.innerHTML='<h3>'+tr('quiz.ask')+'</h3><div class="row"><button id="four">ZH → Z + 4ℓ</button><button id="closepair">H → γ*γ → eeγ</button></div>'+
  (answer===null?'':('<p>'+tr(good?'quiz.right':'quiz.wrong')+' <b>'+esc(say(target.name))+'</b><br>'+tr(four?'quiz.four':'quiz.pair')+'</p>'+
  (four?'<b>'+tr('quiz.try')+'</b><p>'+(done?tr('quiz.done',{m:fmt(mass(chosen))}):tr('quiz.pick4'))+'</p>':'')+
  '<button id="reveal">'+tr('quiz.reveal')+'</button>'))+' <button id="again">'+tr('quiz.again')+'</button>'
 for(const id of ['four','closepair'])el(id).onclick=()=>{challenge.answer=id==='four';question()}
 el('again').onclick=startChallenge
 if(el('reveal'))el('reveal').onclick=()=>{el('events').selectedIndex=samples.indexOf(target);el('gallery').click()}
}
function showExternal(ev){challenge=null;state.external=ev;switchMode(false)}
function switchMode(learning){
 state.learning=learning;clearPicks();el('split').selectedIndex=0
 if(!learning)stopLesson()
 preset(()=>true,learning?4:1,learning?1:0);if(learning)refreshLesson(true)
 el('right').scrollTop=0;el('learnBox').parentNode.scrollTop=0
}
function layerControls(){
 el('layers').innerHTML=''
 layers.forEach(l=>{
  const d=document.createElement('div');d.className='layer'
  d.innerHTML='<input type="checkbox" '+(l.on?'checked':'')+' aria-label="'+l.id+'"><button title="'+l.name+'" style="color:'+l.color+'">'+l.id+'</button><input title="'+tr('opacity',{layer:l.id})+'" aria-label="'+tr('opacity',{layer:l.id})+'" type="range" value="'+l.alpha+'">'
  d.children[0].onchange=e=>{l.on=e.target.checked;draw()}
  d.children[1].onclick=()=>inspectLayer(l)
  d.children[2].oninput=e=>{l.alpha=+e.target.value;draw()}
  el('layers').append(d)
 })
}
function preset(filter,z,mode){
 layers.forEach((l,i)=>{l.on=filter(l,i);l.alpha=defaults[i]})
 state.camera={...camera(),zoom:z};state.mode=mode
 el('peel').value=el('explode').value=0;el('part').selectedIndex=el('cut').selectedIndex=0
 if(split()<5)el('split').selectedIndex=0
 layerControls();update()
}
function selectSample(){
 clearPicks()
 update()
}
function sampleOptions(){
 for(const id of ['events','other']){
  const previous=el(id).value
  el(id).replaceChildren()
  let last='',group
  samples.forEach((e,i)=>{
   let key=say(e.name).replace(/ [0-9]+$/,'')
   if(last!==key||!group){group=document.createElement('optgroup');group.label=last=key;el(id).append(group)}
   group.append(new Option(String(i+1).padStart(2,'0')+'　'+say(e.name)+' · '+e.kind,i))
  })
  if(previous)el(id).value=previous
  el(id).onchange=id==='events'?selectSample:()=>{clearPicks();update()}
 }
}
function setup(){
 sampleOptions()
 el('other').selectedIndex=Math.min(1,samples.length-1)
 for(const [id,d] of [['next',1],['prev',-1]])el(id).onclick=()=>{el('events').selectedIndex=(el('events').selectedIndex+d+samples.length)%samples.length;selectSample()}
 modes.forEach((m,i)=>{
  const b=document.createElement('button');b.textContent=m;b.onclick=()=>{
   state.mode=i;if(split()<5)el('split').selectedIndex=0
   if(el('cut').selectedIndex===3)el('cut').selectedIndex=0
   update()
  };el('views').append(b)
 })
 el('challenge').onclick=startChallenge
 el('gallery').onclick=()=>{challenge=null;state.external=null;switchMode(false);el('events').focus()}
 el('study').onclick=()=>{challenge=null;state.external=null;switchMode(true)}
 el('split').onchange=()=>{clearPicks();if(split()>=1&&split()<=4)state.mode=split()===3?1:0;update()}
 for(const id of ['part','peel','explode','objects','pile','fine'])el(id).oninput=draw
 el('cut').onchange=()=>{if(split()<5)el('split').selectedIndex=0;state.mode=el('cut').selectedIndex===3?2:0;update()}
 el('plus').onclick=()=>zoom(1.4);el('minus').onclick=()=>zoom(1/1.4)
 el('home').onclick=()=>{state.camera=camera();draw()}
 el('pan').onclick=()=>el('pan').classList.toggle('on')
 el('reset').onclick=()=>{el('pan').classList.remove('on');el('pile').checked=el('objects').checked=true;el('fine').checked=false
  switchMode(state.learning)}
 el('all').onclick=()=>preset(()=>true,1,0)
 el('none').onclick=()=>{layers.forEach(l=>l.on=false);layerControls();draw()}
 el('inner').onclick=()=>preset((l,i)=>i<6,9,1)
 el('em').onclick=()=>preset((l,i)=>i<7,5,1)
 new ResizeObserver(draw).observe(el('stage'))
 initLearn();switchMode(false)
 I18N.onChange(()=>{
  // Only labels change: event, picks, camera, layers and lesson conditions stay.
  if(challenge)Object.assign(state.external,quizText())
  sampleOptions();layerControls();relabelLearn()
  if(state.layer)inspectLayer(state.layer,true)
  update()
 })
 // The five-minute exercise: from two muons to the mass of a Z candidate.
 const event=(name,mode,picks=[])=>()=>{
  el('events').selectedIndex=samples.findIndex(e=>e.name.en===name)
  el('gallery').click()
  state.mode=mode
  for(const i of picks)state.selected[0].add(i)
  update()
 }
 const first='Z → μ⁺μ⁻ candidate 1'
 Lesson.mount({button:el('lessonButton'),steps:5,actions:{1:event(first,0),2:event(first,1,[0]),3:event(first,1,[0,1]),
  4:event('Z → μ⁺μ⁻ candidate 2',1,[0,1]),5:event('ZH · H → ZZ* → 4ℓ 1',1,[0,1,2,3])}})
}
setup()
