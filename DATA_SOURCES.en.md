# Data in ATLAS Monitor

[日本語](DATA_SOURCES.md)

The events are short excerpts, for education, of Run 2 proton–proton data and simulation at √s = 13 TeV released by the ATLAS Collaboration on the CERN Open Data Portal. The numbers were selected, converted to other units and used to compute derived quantities. The original files, experiment software and internal material are not distributed. This tool is unofficial and is not endorsed or guaranteed by ATLAS or CERN; the ATLAS [citation policy](https://opendata.atlas.cern/docs/documentation/ethical_legal/citation_policy) also states that neither endorses works made with these data. Cite the DOI of each dataset when you publish results. All records below are under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/), so they may be modified and redistributed. The TOY teaching model was made for this app and is neither observed data nor official simulation.

## Citations and events used

All records: ATLAS Collaboration, CERN Open Data Portal. Records 15001–15006 belong to the 2020 educational release; DATA are 2016 collisions. Entry numbers count from **0**, as in ROOT. The app shows entry + 1 when you open a file.

|Record and DOI|File, number of events|Content and entries|
|---|---|---|
|[15001 1lep](https://opendata.cern.ch/record/15001) · [10.7483/OPENDATA.ATLAS.NQ31.Y1OO](https://doi.org/10.7483/OPENDATA.ATLAS.NQ31.Y1OO)|data_A.1lep.root, 9,796,409|DATA candidates for W → μν (0), W → eν (6), tt̅ (103, 137)|
|[15003 2lep](https://opendata.cern.ch/record/15003) · [10.7483/OPENDATA.ATLAS.GQ1W.I9VI](https://doi.org/10.7483/OPENDATA.ATLAS.GQ1W.I9VI)|data_A.2lep.root, 668,152|DATA candidates for Z → μμ (5, 7), Z → ee (0, 1)|
|[15005 4lep](https://opendata.cern.ch/record/15005) · [10.7483/OPENDATA.ATLAS.2Y1T.TLGL](https://doi.org/10.7483/OPENDATA.ATLAS.2Y1T.TLGL)|data_A.4lep.root, 39; mc_341947.ZH125_ZZ4lep.4lep.root, 14,485|DATA ZZ candidates (1, 2); MC ZH → Z + ZZ* (2, 3)|
|[15006 GamGam](https://opendata.cern.ch/record/15006) · [10.7483/OPENDATA.ATLAS.B5BJ.3SGS](https://doi.org/10.7483/OPENDATA.ATLAS.B5BJ.3SGS)|data_A.GamGam.root, 430,344|DATA γγ search region (15, 25), conversion candidate (0), γγ + ≥ 2 jets (6, 10)|
|[80012 Higgs MC](https://opendata.cern.ch/record/80012) · [10.7483/OPENDATA.ATLAS.Z2J9.709J](https://doi.org/10.7483/OPENDATA.ATLAS.Z2J9.709J)|DAOD_PHYSLITE.38191334._000001.pool.root.1, 50,000|MC ggH125 → γ*γ, close electron pairs (0, 6)|

The selection of each event is shown in the app. The first events that pass were taken from the first 180 entries (1lep, 2lep, GamGam) or at most 100 (4lep), skipping repeated Run and Event numbers. The W selection uses the transverse mass without the lepton mass. A “b” mark is only the threshold jet_MV2c10 > 0.8244273 used in this app; the true flavor is unknown. Real data may be background. A mass window on photon pairs does not establish a Higgs boson, and the frequency of these examples says nothing about cross sections or efficiencies.

## What is stored, and its limits

- The educational files contain a TTree named mini. MeV were converted to GeV and mm to m; φ is in radians. MET has only transverse components. For photon conversions only the class photon_convType is stored, not the vertex or tracks. Your own files must have this format. DATA is assumed when Run equals channelNumber, which does not hold for private data or other releases.
- From PHYSLITE, 29 branches of the first 12 entries were read. Kept are the two events where TruthElectrons has two opposite charges with ΔR < 0.02 and AnalysisElectrons has one electron. Truth holds electrons only. Reconstruction holds AnalysisElectrons, AnalysisPhotons, the remaining InDetTrackParticles, PrimaryVertices of type 1 and 3, and calE, calEta, calPhi of egammaClusters. Electron E follows from pT, η and m; photons are massless. Truth, tracks and clusters are not matched to one another.
- For tracks, pT = sinθ / |qOverP| and η = −ln tan(θ/2). d0 and z0 + vz are used, with the transverse reference point approximated by the origin. The helix is an extrapolation in a uniform field. Measured points, the full set of inner tracks, cells and per-layer energies were not restored.
- Terms were checked on each record in December 2026.
- The [low-level MC record 15009](https://opendata.cern.ch/record/15009) was not used, because its redistribution terms could not be confirmed from the metadata examined. Examples from [Phoenix](https://phoenix.web.cern.ch/) are not included either.

## Reproducing the excerpt

Run in the source folder. Tested with Python 3.12, PyROOT with XRootD, uproot 5.7.8 and awkward 2.15.1. None of this is needed to view the events.

```sh
mkdir -p data/raw data/processed
for f in data_A.4lep.root mc_341947.ZH125_ZZ4lep.4lep.root; do
  test -e "data/raw/$f" || curl -fSL "https://opendata.cern.ch/record/15005/files/$f" -o "data/raw/$f"
done
python -B fetch.py 1lep 2lep GamGam phys
python -B samples.py
python -B test_adapter.py
python -B adapter.py data/raw/data_A.4lep.root 0 298773 159503087
```

fetch.py reads only the needed branches from CERN EOS into data/processed. samples.py rewrites samples.js. adapter.py takes a local file, an entry counted from 0, and optionally Run and Event, which take precedence; it prints one event as JSON. Tests that need the original files are skipped when those are absent.
