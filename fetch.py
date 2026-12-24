"""Read selected branches only via EOS XRootD. Keep all cached data outside Git."""
import json
from pathlib import Path
import ROOT

ROOT.gErrorIgnoreLevel = ROOT.kError
base = "root://eospublic.cern.ch//eos/opendata/atlas/"
phys = 'rucio/mc20_13TeV/DAOD_PHYSLITE.38191334._000001.pool.root.1'
fields = {
    'EventInfo':'runNumber eventNumber',
    'AnalysisElectrons':'pt eta phi m charge f1',
    'AnalysisPhotons':'pt eta phi',
    'InDetTrackParticles':'phi theta qOverP d0 z0 vz',
    'PrimaryVertices':'x y z vertexType',
    'TruthElectrons':'px py pz e pdgId',
    'egammaClusters':'calE calEta calPhi',
}

def extract(channel):
    folder = 'Data-1lep' if channel == '1lep' else channel
    remote = phys if channel == 'phys' else f'OutreachDatasets/2020-08-19/{folder}/Data/data_A.{channel}.root'
    with ROOT.TFile.Open(base + remote) as f:
        t = f.Get('CollectionTree' if channel == 'phys' else 'mini')
        names = [k+'AuxDyn.'+b for k,v in fields.items() for b in v.split()] if channel == 'phys' else [
            b.GetName() for b in t.GetListOfBranches() if b.GetName() in
            'runNumber eventNumber channelNumber lep_pt lep_eta lep_phi lep_E lep_charge lep_type lep_isTightID lep_ptcone30 lep_etcone20 lep_trackd0pvunbiased lep_z0 met_et met_phi jet_pt jet_eta jet_phi jet_E jet_MV2c10 photon_pt photon_eta photon_phi photon_E photon_convType photon_isTightID photon_ptcone30 photon_etcone20 tau_pt tau_eta tau_phi tau_E tau_charge'.split()]
        t.SetBranchStatus('*',0)
        for name in names:
            t.SetBranchStatus(name,1)
            t.AddBranchToCache(name)
        t.StopCacheLearningPhase()
        rows = []
        for i in range(12 if channel=='phys' else 180):
            if t.GetEntry(i)<=0:
                raise IOError(remote)
            row = {}
            for key in names:
                val = getattr(t,key)
                if hasattr(val,'size'):
                    val = [ord(x) if isinstance(x,str) else x for x in val]
                row[key] = val
            rows.append(row)
        print(remote,t.GetEntries(),len(names),flush=True)
        Path(f'data/processed/{channel}.json').write_text(json.dumps(rows))

if __name__ == '__main__':
    import sys
    for channel in sys.argv[1:]:
        extract(channel)
