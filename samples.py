"""Extract compact offline examples from official ROOT inputs and EOS slices."""
import json
from pathlib import Path
from math import asinh, atan2, cos, cosh, hypot, log, sin, sqrt, sinh, tan
import uproot
from adapter import mini

samples = []
base = 'https://opendata.cern.ch/record/'
DOI = {15001:'NQ31.Y1OO',15003:'GQ1W.I9VI',15005:'2Y1T.TLGL',15006:'B5BJ.3SGS',80012:'Z2J9.709J'}

def both(ja,en):
    return dict(ja=ja,en=en)

def tail(text,end):
    return {k:v+end for k,v in text.items()}

def rows(ch):
    return json.loads(Path(f'data/processed/{ch}.json').read_text())

def add(ev, name, file, rec, selection, note):
    ev.update(name=name,dataset=file,source=base+str(rec),doi='10.7483/OPENDATA.ATLAS.'+DOI[rec],selection=selection,note=note)
    samples.append(ev)

def mass(ps):
    return sqrt(max(0,sum(p['E'] for p in ps)**2
                    -sum(p['pt']*cos(p['phi']) for p in ps)**2
                    -sum(p['pt']*sin(p['phi']) for p in ps)**2
                    -sum(p['pt']*sinh(p['eta']) for p in ps)**2))

def choose(ch,rec,name,n,selection,note,test):
    count = 0
    for i,row in enumerate(rows(ch)):
        e = mini(row)
        ps = e['particles']
        ll = [p for p in ps if p['type'] in ('e','mu')]
        gg = [p for p in ps if p['type']=='gamma']
        jj = [p for p in ps if p['type']=='jet']
        if test(ll,gg,jj,ps[-1]) and (e['run'],e['event']) not in [(s['run'],s['event']) for s in samples]:
            count += 1
            add(e,tail(name,' '+str(count) if n>1 else ''),f'data_A.{ch}.root',rec,tail(selection,f' · entry {i}'),note)
            if count==n:
                return
    print(name['en'],count)

for typ,symbol in [('mu','μ'),('e','e')]:
    choose('2lep',15003,both(f'Z → {symbol}⁺{symbol}⁻ 候補',f'Z → {symbol}⁺{symbol}⁻ candidate'),2,
           both('同種異符号2本、80 < mℓℓ < 100 GeV','2 leptons of the same type and opposite charge, 80 < mℓℓ < 100 GeV'),
           both('2本を選び不変質量を Z の質量と比較。背景も含み得る。','Select both leptons and compare their invariant mass with the Z mass. It may be background.'),
           lambda l,g,j,m:len(l)==2 and all(p['type']==typ for p in l) and l[0]['q']*l[1]['q']<0 and 80<mass(l)<100)
    choose('1lep',15001,both(f'W → {symbol}ν 候補',f'W → {symbol}ν candidate'),1,
           both('1ℓ、MET > 30 GeV、55 < mT < 95 GeV','1ℓ, MET > 30 GeV, 55 < mT < 95 GeV'),
           both('レプトンと MET から横質量を確認。ν の縦運動量は不明。','Check the transverse mass from the lepton and MET. The ν momentum along the beam is unknown.'),
           lambda l,g,j,m:len(l)==1 and l[0]['type']==typ and m['pt']>30 and 55<sqrt(2*l[0]['pt']*m['pt']*(1-cos(l[0]['phi']-m['phi'])))<95)
choose('GamGam',15006,both('H → γγ 探索領域','H → γγ search region'),2,both('2γ、120 < mγγ < 130 GeV','2γ, 120 < mγγ < 130 GeV'),
       both('光子対の質量だけでは連続背景と Higgs を区別できない。','The photon-pair mass alone cannot separate a Higgs boson from the smooth background.'),
       lambda l,g,j,m:len(g)==2 and 120<mass(g)<130)
choose('GamGam',15006,both('光子変換候補','Photon conversion candidate'),1,both('photon_convType 1〜5','photon_convType 1–5'),
       both('変換分類のある光子を探す。変換頂点や娘飛跡は未収録。','Look for a photon classified as converted. The conversion vertex and its tracks are not stored.'),
       lambda l,g,j,m:any(0<p['convType']<6 for p in g))
choose('GamGam',15006,both('Dijet + γγ','Dijet + γγ'),2,both('2γ、jet ≥ 2、先頭2本 pT > 30 GeV','2γ, ≥ 2 jets, leading two pT > 30 GeV'),
       both('2本の jet 軸と光子の方向を比較。包括的な dijet 試料ではない。','Compare the two jet axes with the photon directions. This is not an inclusive dijet sample.'),
       lambda l,g,j,m:len(g)==2 and len(j)>=2 and min(p['pt'] for p in j[:2])>30)
choose('1lep',15001,both('tt̅ 候補','tt̅ candidate'),2,both('1ℓ、jet ≥ 4、MV2c10 > 0.8244273 が1本以上','1ℓ, ≥ 4 jets, at least one with MV2c10 > 0.8244273'),
       both('b タグと多ジェット、レプトン、MET に注目。W + jets 等も残る。','Look at the b tag, the many jets, the lepton and MET. Backgrounds such as W + jets remain.'),
       lambda l,g,j,m:len(l)==1 and len(j)>=4 and any(p.get('btag') for p in j))
for file,kind in [('mc_341947.ZH125_ZZ4lep.4lep.root','MC'),('data_A.4lep.root','DATA')]:
    path = Path('data/raw')/file
    with uproot.open(path)['mini'] as t:
        count = 0
        for i,r in enumerate(t.arrays(entry_stop=100).to_list()):
            e=mini(r)
            l=[p for p in e['particles'] if p['type'] in ('e','mu')]
            if len(l)==4 and all(sum(p['q'] for p in l if p['type']==k)==0 for k in ('e','mu')) and (kind=='DATA' or 115<mass(l)<135):
                assert e['kind']==kind
                count += 1
                mc=kind=='MC'
                add(e,tail(both('ZH · H → ZZ* → 4ℓ','ZH · H → ZZ* → 4ℓ') if mc else both('ZZ → 4ℓ 候補','ZZ → 4ℓ candidate'),f' {count}'),file,15005,
                    tail(both('同種異符号2組'+('、115 < m4ℓ < 135 GeV' if mc else ''),
                              'two same-type, opposite-charge pairs'+(', 115 < m4ℓ < 135 GeV' if mc else '')),f' · entry {i}'),
                    both('4本すべてを選択し、異符号ペアの質量とも比較。組合せに曖昧さがある。',
                         'Select all four leptons, then compare the masses of opposite-charge pairs. The pairing can be ambiguous.'))
                if count==2:
                    break

for i in [0,6]:
    row=rows('phys')[i]
    def group(prefix,keys):
        return zip(*(row[prefix+'AuxDyn.'+k] for k in keys.split()),strict=True)
    particles=[]
    for pt,eta,phi,m,q,f1 in group('AnalysisElectrons','pt eta phi m charge f1'):
        particles.append(dict(type='e',pt=pt/1000,eta=eta,phi=phi,E=hypot(pt*cosh(eta),m)/1000,q=q,f1=f1))
    for pt,eta,phi in group('AnalysisPhotons','pt eta phi'):
        particles.append(dict(type='gamma',pt=pt/1000,eta=eta,phi=phi,E=pt*cosh(eta)/1000,q=0))
    for phi,theta,qop,d0,z0,vz in group('InDetTrackParticles','phi theta qOverP d0 z0 vz'):
        particles.append(dict(type='track',pt=sin(theta)/abs(qop)/1000,eta=-log(tan(theta/2)),phi=phi,
                              q=1 if qop>0 else -1,d0=d0/1000,z0=(z0+vz)/1000))
    truth=[dict(type='e',truth=True,pt=hypot(x,y)/1000,eta=asinh(z/hypot(x,y)),phi=atan2(y,x),
                E=E/1000,q=-pdg/11,pdgId=pdg) for x,y,z,E,pdg in group('TruthElectrons','px py pz e pdgId')]
    vertices=[dict(type='primary' if v==1 else 'pileup',x=x/1000,y=y/1000,z=z/1000)
              for x,y,z,v in group('PrimaryVertices','x y z vertexType') if v in (1,3)]
    clusters=[dict(E=E/1000,eta=h,phi=p) for E,h,p in group('egammaClusters','calE calEta calPhi')]
    add(dict(kind='MC',run=row['EventInfoAuxDyn.runNumber'],event=row['EventInfoAuxDyn.eventNumber'],
             sqrtS=13,particles=particles,truth=truth,vertices=vertices,clusters=clusters),
        tail(both('近接電子対 · H → γ*γ','Close electron pair · H → γ*γ'),' 1' if not i else ' 2'),'DAOD_PHYSLITE.38191334._000001.pool.root.1',80012,
        tail(both('Truth e⁺e⁻ ΔR < 0.02、再構成電子1本','truth e⁺e⁻ with ΔR < 0.02, one reconstructed electron'),f' · entry {i}'),
        both('Truth は電子のみ。再構成 e/γ と残存 ID track（z₀ + vz）、egamma cluster を比較。対応付けは未実施。',
             'Truth holds only the electrons. Compare reconstructed e/γ, remaining inner tracks (z₀ + vz) and egamma clusters. They are not matched to each other.'))

assert len(samples)==19
Path('samples.js').write_text('const samples = '+json.dumps(samples,ensure_ascii=False,allow_nan=False,indent=1)+';\n')
