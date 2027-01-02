# Genome Eclipse

Interactive 3D neural nebula rating **382 occupations across 18 industries** for AI automation impact.  
在瀏覽器裡探索的 3D 神經星雲：每一團雲代表一個產業、節點代表細項職務，呈現 **382 項職業** 的 AI 自動化衝擊評級與證據來源。

<p align="center">
  <img src="./docs/images/hero-nebula.png" alt="Genome Eclipse 3D neural nebula overview" width="100%">
</p>

## Views · 畫面預覽

| Nebula Overview · 星雲主畫面 | Node Detail & Evidence · 節點詳情與證據 |
| :---: | :---: |
| <img src="./docs/images/hero-nebula.png" alt="Genome Eclipse overview" width="100%"> | <img src="./docs/images/node-detail.png" alt="Occupation node detail panel with rationale and evidence sources" width="100%"> |

## Live Demo · 線上體驗

- **Web App**: [jimmy77733.github.io/GenomeEclipse](https://jimmy77733.github.io/GenomeEclipse/)

## Highlights · 功能重點

- **18 volumetric industry nebulae / 18 團體積產業星雲**: real-time shader flow fields, 3D cursor repulsion, and ripple interactions (未評節點保持暗灰，不計入吞噬率，不另造假等級).
- **Distance-aware labels & neuron traversal / 距離分層標籤與神經元爬行**: zoom from industry to occupation labels, click any role to crawl along 3D paths, and read rationale, evidence sources, and history cards.
- **Weighted eclipse readout / 即時加權吞噬率**: thin top HUD strip and 6-slot readout strip (`data/industries/` serves as the single source of truth).
- **Controls & responsive rendering / 操作與自適應畫質**:
  - Left-drag rotate, right-drag / `Shift` pan, scroll zoom; mobile single-finger rotate, two-finger zoom/pan, long-press to drag the neuron.
  - `/` search, legend, path breadcrumbs, reset camera, English / 繁體中文 toggle.
  - Adaptive density: up to ~60k particles on desktop / ~15k on narrow screens.

## Quick Start · 快速開始

```bash
npm install
npm run dev
```

Useful scripts · 常用指令:

```bash
npm test            # Verify weighted eclipse formulas (驗證吞噬率公式)
npm run validate    # Check taxonomy vs. data/industries/ (檢查分類與資料一致性)
npm run lint        # Run ESLint
npm run build       # Type-check and output dist/ (型別檢查與建置)
```

Evidence schema validation (requires `jsonschema`):

```bash
python scripts/validate-data.py
```

## Current Scope · 目前進度

- **Done / 已完成**: 18 industry nebulae, shader flow field, search, legend, evidence/history drawer, EN/繁中 toggle, adaptive particle density.
- **Roadmap / 尚未完成**: scheduled daily proposals, voting, sound effects, timeline playback, and mid-range mobile device FPS benchmarking.

## License & Credits · 授權與參考出處

- **Code / 程式碼**: [MIT License](./LICENSE)
- **Taxonomy & status data / 分類與狀態資料**: [CC BY 4.0](./LICENSE-DATA) (credit: Genome Eclipse)
- **UI inspiration / 視覺風格參考**: [unlumen UI](https://ui.unlumen.com) (MIT License), re-implemented in vanilla TypeScript and CSS with zero UI framework dependencies.
