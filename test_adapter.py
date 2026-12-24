"""Offline sample tests. ROOT cross-checks run when the original data are present."""
import json
import math
from pathlib import Path
import unittest

from adapter import read

root = Path('data/raw/data_A.4lep.root')
events = json.loads(Path('samples.js').read_text().split('=',1)[1].strip().rstrip(';'))


class Samples(unittest.TestCase):
    def test_events(self):
        self.assertEqual(len(events), 19)
        self.assertEqual(sum(s['kind']=='DATA' for s in events), 15)
        self.assertEqual(len({(s['dataset'],s['run'],s['event']) for s in events}),19)
        for ev in events:
            for p in ev['particles']:
                self.assertGreaterEqual(p['pt'],0)
                self.assertLessEqual(abs(p['phi']),math.pi)
            if ev['kind']=='DATA':
                self.assertNotIn('truth',ev)

    def test_close_pairs(self):
        for s in events[-2:]:
            self.assertEqual(s['kind'],'MC')
            a,b = s['truth']
            self.assertEqual(a['q']*b['q'],-1)
            self.assertLess(math.hypot(a['eta']-b['eta'],a['phi']-b['phi']),.02)
            self.assertEqual(sum(p['type']=='e' for p in s['particles']),1)
            self.assertEqual(s['vertices'][0]['type'],'primary')
            self.assertTrue(s['clusters'])
            self.assertTrue(any(p['type']=='track' for p in s['particles']))


@unittest.skipUnless(root.exists(),'needs data_A.4lep.root of CERN record 15005')
class Input(unittest.TestCase):
    def test_lookup(self):
        result = read(root,0,298773,159503087)
        self.assertEqual((result['index'],result['entries']),(1,39))
        self.assertEqual(result['event']['kind'],'DATA')
        self.assertEqual(result['event']['particles'][0]['pt'],175.558734375)
        for args in [(-1,), (39,), (0,1,2)]:
            with self.assertRaises(ValueError):
                read(root,*args)

    def test_pyroot(self):
        import ROOT
        with ROOT.TFile.Open(str(root)) as f:
            t=f.Get('mini')
            self.assertEqual(t.GetEntries(),39)
            for i in [0,1,38]:
                t.GetEntry(i)
                ev=read(root,i)['event']
                self.assertEqual(ev['event'],t.eventNumber)
                self.assertEqual(ev['particles'][-1]['pt'],t.met_et/1000)
                for k in range(t.lep_n):
                    p=ev['particles'][k]
                    self.assertEqual(p['q'],t.lep_charge[k])
                    self.assertEqual(p['pt'],t.lep_pt[k]/1000)
                    self.assertEqual(p['E'],t.lep_E[k]/1000)
                    self.assertEqual(p['tight'],bool(t.lep_isTightID[k]))

    def test_mc(self):
        ev=events[13]
        path=root.parent/ev['dataset']
        if not path.exists():
            self.skipTest('needs the ZH MC of CERN record 15005')
        inp=read(path,0,ev['run'],ev['event'])['event']
        self.assertEqual(inp['kind'],'MC')
        self.assertEqual(inp['particles'],ev['particles'])


if __name__=='__main__':
    unittest.main()
