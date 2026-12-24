import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
for(const file of ['physics','geometry','samples'])runInThisContext(readFileSync(file+'.js','utf8'))
const near=(x,y,t=1e-9)=>assert.ok(Math.abs(x-y)<t,x+' ≠ '+y)
for(const h of [-4,-1,0,1,4])near(-Math.log(Math.tan(theta(h)/2)),h)
const track={d0:0,z0:0,q:1,pt:1,phi:0,eta:0}
for(const q of [-1,1])for(const pt of [1,10,100]){
 const [x,y,z]=helix({...track,q,pt})[80]
 assert.equal(Math.sign(y),-q);near((x*x+y*y)/2/Math.abs(y),pt/.5996);near(z,0)
}
near(pair({...track,phi:Math.PI-.01},{...track,phi:-Math.PI+.01})[2],.02)
near(mass(samples[0].particles.slice(0,2)),92.61699113,1e-7)
near(mass(samples[13].particles.slice(0,4)),124.29666334,1e-7)
assert.ok(isNaN(mass(samples[0].particles)))
const met={type:'MET',pt:40,phi:Math.PI}
near(transverse({...track,E:40,pt:40},met),80)
near(momentum(met)[0],-40);near(momentum(met)[1],0)
for(const l of layers)for(const [a,b,z,t] of l.vol)assert.ok(a>0&&a<b&&z<t)
near(layers[1].vol[0][0]+.001,.0335)
assert.equal(layers[3].vol.length,22)
assert.equal(layers[10].vol[0][3],12.5)
assert.equal(samples.filter(e=>e.truth).length,2)
for(const e of samples){
 assert.ok(e.name.ja&&e.name.en&&e.note.en&&e.selection.en)
 assert.match(e.doi,/^10\.7483\/OPENDATA\.ATLAS\./)
}
console.log('physics / geometry OK')
