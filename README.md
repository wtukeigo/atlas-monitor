# ATLAS Monitor

[日本語](README.ja.md)

Look at real proton collisions recorded by the ATLAS experiment at CERN, and work out the mass of a particle that decayed. An unofficial, offline viewer for students and teachers. No account, network connection or physics software is needed.

![A Z → μ⁺μ⁻ candidate with both muons selected](docs/screenshot-en.png)

## Start

Download `atlas-monitor-v1.0.0.zip` from the [latest release](https://github.com/wtukeigo/atlas-monitor/releases/latest), unzip the whole folder, and open one of these:

| | What you need | What you can do |
|---|---|---|
| **Open.html** | A current browser on any computer | All 19 built-in events, the exercise, the particle lab and the quizzes |
| **ATLAS Monitor.app** | macOS 14 or later, Apple silicon or Intel | The same, plus opening an ATLAS 2020 educational ROOT file |

The app is not notarized by Apple, so macOS may block it the first time. You do not have to change any security setting: `Open.html` shows the same content. Keep the `.js` and `.css` files next to it.

The language follows your system: Japanese if it is set to Japanese, English otherwise. Change it with **日本語 / English** at the top right. The choice is stored only on your computer, and your event, selection and settings stay as they are.

## First five minutes: find the mass of a Z candidate

Click **First 5 minutes**. Each step says what to do, what to look for and a question to think about, with an explanation you can open. Close the panel at any time.

1. Rotate the detector and look at its layers.
2. Read the transverse momentum pT, the direction η and the angle φ of two muons.
3. Select both. Their invariant mass is **92.617 GeV**. Check it by hand with m² ≈ 2 pT₁ pT₂ (cosh Δη − cos Δφ).
4. Compare a second event (88.339 GeV) with the Z boson mass of about 91.19 GeV. Can one event prove it was a Z?
5. Open a simulated Higgs event and tell DATA, MC and TOY apart.

## DATA, MC and TOY

| Label | Meaning | In this app |
|---|---|---|
| **DATA** | A collision recorded by ATLAS in 2016. The process can only be inferred. | 15 events |
| **MC** | ATLAS simulation (Monte Carlo), where the generated process is known. | 4 events |
| **TOY** | A simplified teaching model made for this app. Neither data nor official simulation. | Particle lab |

“Candidate” means that an event passed a selection. It may still be background. The detector is a simplified drawing, and arrows show directions, not measured hits.

## Data, credit and terms

The events are excerpts of ATLAS open data from the CERN Open Data Portal, released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They were selected and converted to other units.

| Record | DOI |
|---|---|
| [15001](https://opendata.cern.ch/record/15001) | [10.7483/OPENDATA.ATLAS.NQ31.Y1OO](https://doi.org/10.7483/OPENDATA.ATLAS.NQ31.Y1OO) |
| [15003](https://opendata.cern.ch/record/15003) | [10.7483/OPENDATA.ATLAS.GQ1W.I9VI](https://doi.org/10.7483/OPENDATA.ATLAS.GQ1W.I9VI) |
| [15005](https://opendata.cern.ch/record/15005) | [10.7483/OPENDATA.ATLAS.2Y1T.TLGL](https://doi.org/10.7483/OPENDATA.ATLAS.2Y1T.TLGL) |
| [15006](https://opendata.cern.ch/record/15006) | [10.7483/OPENDATA.ATLAS.B5BJ.3SGS](https://doi.org/10.7483/OPENDATA.ATLAS.B5BJ.3SGS) |
| [80012](https://opendata.cern.ch/record/80012) | [10.7483/OPENDATA.ATLAS.Z2J9.709J](https://doi.org/10.7483/OPENDATA.ATLAS.Z2J9.709J) |

Entries, selections and processing are listed in [DATA_SOURCES.en.md](DATA_SOURCES.en.md). Neither ATLAS nor CERN endorses this tool.

We acknowledge the work of the ATLAS Collaboration to record or simulate, reconstruct and distribute the open data used here.

## Open your own ROOT file (optional, Mac app)

This needs Python 3.10 or later with [uproot](https://github.com/scikit-hep/uproot5) 5 and [awkward](https://github.com/scikit-hep/awkward) 2, installed separately. Choose **Open file**, then a Python you trust and a `.root` file. Only the ATLAS 2020 educational “mini” format is supported, not AOD, ESD or PHYSLITE. Files are read on your Mac and never sent anywhere. If something is missing, the app explains what to check and the built-in events keep working.

## Learn more

- [LEARNING.en.md](LEARNING.en.md): the particle lab and the limits of its model
- [DETECTOR.en.md](DETECTOR.en.md): the simplified detector and conventions

## Build from source

Opening `index.html` in a browser is enough to run it. On macOS 14 or later with the Xcode Command Line Tools:

```bash
bash tests/run.sh    # needs Node.js 22 or later; Python tests also need uproot and awkward
bash build.sh        # writes dist/atlas-monitor.zip
```

`strings.js` holds the text in both languages, one key per pair.

Part of [hep-tools](https://github.com/wtukeigo/hep-tools), three small apps for learning particle physics.

## License

The code is under the [MIT License](LICENSE). The event data are CC0 1.0 as listed above. See [THIRD_PARTY.md](THIRD_PARTY.md). “ATLAS” and “CERN” are used only to describe where the data come from.
