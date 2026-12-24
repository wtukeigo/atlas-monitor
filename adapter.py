"""ATLAS 2020 mini ntuple reader. All momenta in GeV, positions in m."""
import json
import sys
from pathlib import Path

import awkward as ak
import uproot


def both(ja, en):
    return dict(ja=ja, en=en)


class Problem(ValueError):
    def __init__(self, ja, en):
        self.text = both(ja, en)
        super().__init__(f'{ja} / {en}')


def mini(row):
    particles = []
    for key, typ in [('lep', None), ('photon','gamma'), ('tau','tau'), ('jet','jet'), ('largeRjet','jet')]:
        def column(k):
            return row.get(f'{key}_{k}', [])
        for i, pt in enumerate(column('pt')):
            kind = typ or {11:'e',13:'mu'}[column('type')[i]]
            p = dict(type=kind, pt=pt/1000, eta=column('eta')[i],
                     phi=column('phi')[i], E=column('E')[i]/1000)
            for src, dst, scale in [('charge','q',1), ('z0','z0',1000),
                                    ('trackd0pvunbiased','d0',1000), ('ptcone30','ptcone30',1000),
                                    ('etcone20','etcone20',1000), ('MV2c10','MV2c10',1),
                                    ('convType','convType',1)]:
                if len(column(src)) > i:
                    p[dst] = column(src)[i]/scale
            if len(column('isTightID')) > i:
                p['tight'] = bool(column('isTightID')[i])
            if 'MV2c10' in p:
                p['btag'] = p['MV2c10'] > .8244273
            if kind == 'jet':
                p['R'] = 1 if key=='largeRjet' else .4
            if kind=='gamma':
                p['q'] = 0
            particles.append(p)
    if 'met_et' in row and 'met_phi' in row:
        particles.append(dict(type='MET', pt=row['met_et']/1000, phi=row['met_phi']))
    return dict(run=row['runNumber'], event=row['eventNumber'], particles=particles, vertices=[],
                sqrtS=13, kind='DATA' if row['channelNumber']==row['runNumber'] else 'MC')


def read(path,index,run=None,event=None):
    with uproot.open(Path(path)) as file:
        required = {'runNumber','eventNumber','channelNumber','lep_pt','lep_eta','lep_phi','lep_type','lep_E'}
        if 'mini' not in file or not required.issubset(file['mini'].keys()):
            raise Problem('ATLAS 2020 教育用 mini の必須枝がありません。AOD・PHYSLITE・ESD は直接開けません。',
                          'This is not an ATLAS 2020 educational mini file: required branches are missing. AOD, PHYSLITE and ESD cannot be opened.')
        tree = file['mini']
        if event is not None:
            index = 0
            for block in tree.iterate(['runNumber','eventNumber'],step_size=100000,library='np'):
                match = (block['runNumber']==run) & (block['eventNumber']==event)
                if match.any():
                    index += int(match.argmax())
                    break
                index += len(match)
            else:
                raise Problem('Run / Event の一致なし', 'No event with this Run and Event')
        if not 0 <= index < tree.num_entries:
            raise Problem('Entry が範囲外です', 'Entry out of range')
        row = ak.to_list(tree.arrays(entry_start=index,entry_stop=index+1))[0]
        ev = mini(row)
        warnings = [both('13 TeV の 2020 mini を想定。Run = channelNumber なら実データと推定。',
                         'Read as a 13 TeV 2020 mini file. Taken as real data if Run = channelNumber.'),
                    both('頂点・ヒット・セル・Truth 四元運動量なし。', 'No vertices, hits, cells or truth momenta.')]
        if not {'met_et','met_phi'} <= set(row):
            warnings.append(both('MET 欠損。', 'MET is missing.'))
        ev.update(name=f'Entry {index+1}', dataset=path.name, source=both('ローカル入力', 'local file'),
                  selection=both('選択なし', 'no selection'),
                  note={k: ' '.join(w[k] for w in warnings) for k in ('ja', 'en')})
        return dict(event=ev,index=index,entries=tree.num_entries,branches=tree.keys(),
                    format='ATLAS 2020 mini',warnings=warnings)


if __name__=='__main__':
    try:
        print(json.dumps(read(Path(sys.argv[1]),*map(int,sys.argv[2:])),allow_nan=False))
    except Exception as exc:
        detail = str(exc)[:250]
        print(json.dumps({'error': getattr(exc, 'text', None) or both(f'読み込みエラー {detail}', f'Cannot read the file: {detail}')}))
