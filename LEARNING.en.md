# Telling particles apart in ATLAS Monitor

[日本語](LEARNING.md)

Open the app or `Open.html` and choose “Particle lab”. No input file or network is needed. The TOY events shown here are a model for explanation. They are not real events, ATLAS reconstruction or a Geant4 transport calculation.

## Things to try

1. Choose “Electron e⁻”, R–φ and “Inner”, then lower E. Watch the direction and radius of the bend, and compare “Electron e⁻ vs Positron e⁺”. Without the magnetic field the difference disappears. “Flip the charge” works for μ, charged π and K, and τ.
2. Choose electron vs photon and “Zoom EM”. An unconverted photon has no charged track at first; its dotted line is only a guide. For an electron with bremsstrahlung, check whether the emitted photon ends in the same cluster. “New random interaction” changes where radiation and conversion happen.
3. In electron vs converted photon, compare a track from near the origin with tracks that start at a vertex on the way. The parent energies are equal; the electron and positron share that energy.
4. In electron vs close electron pair, switch the field off, set total E = 25 GeV and E₁ / total = 0.5, and move ΔR from 0.01 to 0.12. Colored curves are the incoming particles and white is their sum. Open “Zoom in on the overlap in η–φ”. At 1.57 rad from the η axis the pair separates mainly in φ. Change E₁ and switch the field on to see how the separation at entry changes.
5. In “Particle ID quiz”, use R–φ. The clues are the track, the depth of the shower and whether the particle reaches the outside.

Use the controls below the view to rewind, play, pause and step. The time axis is an order for explanation, based on transverse path length. It is not real or readout time. The panel on the right always shows the final response. When a parent and its daughters are both visible, do not add the same energy twice.

## Scope of the calculation

- E² = m² + (pT cosh η)² and θ = 2 atan(exp(−η)) are kept consistent. Directions are limited to the barrel, |η| ≤ 0.95. In comparisons, pT refers to the left particle and both sides have the same E.
- For r < 1.23 m the field is 2 T along +z, and the direction turns by dφ = −0.2998 q B ds / pT. Outside, tracks are straight. Bending in the toroid, measurement error, multiple scattering and muon ionization loss are left out.
- Bremsstrahlung happens at most once. Pair production ignores nuclear recoil. π⁰ and τ decay in one chosen two-body mode; the transverse flight of the τ is its mean, 87 μm × pT/m. A jet is a bundle with the chosen total E, without fragmentation or momentum balance. Decays also happen with material switched off.
- The EM calorimeter is a teaching model of 24 radiation lengths. Charged particles leave 1.3% in PS; the rest is shared over EM1, EM2 and EM3 with 4, 16 and 4 radiation lengths. In each, e → eγ and γ → e⁺e⁻ split the energy equally. The probability is 0.87–0.95 for electrons, a teaching choice, and 1 − exp(−7/9) for photons, the high-energy approximation. Hadrons are given a fixed five-step profile in Tile. Leakage, nonlinearity and changes with angle are left out. Dots are representative positions, not cells or single particles.
- Shapes in EM2 are Gaussians with ση = 0.013 and σφ = 0.017 weighted by energy. Clusters merge for ΔR < 0.05 at entry, a rule of this app only. E/p uses the merged energy and the momentum before radiation. None of these numbers reproduces ATLAS clustering, tracking, calibration or identification.

## References

Definitions of Rη, Rφ, wη2, f₁, f₃, Eratio and Rhad follow [ATLAS, Electron and photon performance measurements, Table 1](https://arxiv.org/pdf/1902.04655). For pair production and radiation length see [PDG, Passage of Particles Through Matter, §34.4](https://pdg.lbl.gov/2024/reviews/rpp2024-rev-passage-particles-matter.pdf).
