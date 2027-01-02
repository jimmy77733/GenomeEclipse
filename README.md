# Genome Eclipse

Interactive 3D neural nebula rating **382 occupations across 18 industries** for AI automation impact.

<p align="center">
  <img src="./docs/images/hero-nebula.png" alt="Genome Eclipse 3D neural nebula overview" width="100%">
</p>

## Views

| Nebula Overview | Node Detail & Evidence |
| :---: | :---: |
| <img src="./docs/images/hero-nebula.png" alt="Genome Eclipse overview" width="100%"> | <img src="./docs/images/node-detail.png" alt="Occupation node detail panel with rationale and evidence sources" width="100%"> |

## Highlights

- **18 volumetric industry nebulae** with real-time shader flow fields, 3D cursor repulsion, and ripple interactions.
- **Distance-aware labels & neuron traversal**: switch from category to occupation labels as you zoom, click a role to crawl along 3D paths, and inspect evidence-backed ratings.
- **Weighted eclipse readout**: live HUD strip calculating weighted automation exposure; unrated nodes stay dark gray and are excluded from coverage math.
- **Bilingual & responsive**: English / Traditional Chinese toggle, keyboard `/` role search, camera reset, touch gestures, and adaptive particle budgets (up to ~60k desktop / ~15k mobile).

## Live Demo

- **Web App**: [jimmy77733.github.io/GenomeEclipse](https://jimmy77733.github.io/GenomeEclipse/)

## Quick Start

```bash
npm install
npm run dev
```

Useful scripts:

```bash
npm test            # Verify weighted eclipse formulas
npm run validate    # Check taxonomy against data/industries/
npm run lint        # Run ESLint
npm run build       # Type-check and output dist/
```

Evidence schema validation (requires `jsonschema`):

```bash
python scripts/validate-data.py
```

## Current Scope

- Implemented: 18 industry nebulae, shader flow field, search, legend, evidence/history drawer, EN/繁中 toggle, adaptive particle density.
- Not yet built: scheduled daily proposals, voting, sound effects, timeline playback, and real-device mid-range mobile FPS benchmarking.

## License & Credits

- **Code**: [MIT License](./LICENSE)
- **Taxonomy & status data**: [CC BY 4.0](./LICENSE-DATA) (credit: Genome Eclipse)
- **UI inspiration**: [unlumen UI](https://ui.unlumen.com) (MIT License), re-implemented in vanilla TypeScript and CSS with zero UI framework dependencies.
