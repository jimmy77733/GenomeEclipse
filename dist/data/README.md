# data/ — Genome Eclipse node content & eclipse levels

License: **CC BY 4.0** (attribute "Genome Eclipse"). Code elsewhere in the repo is MIT.

## Layout
```
data/
  index.json                      # list of industry files + generatedAt; used by the validator
                                  # (the app loads taxonomy.json + data/industries/*.json directly)
  schema/node-status.schema.json  # JSON Schema for each industry file
  industries/<industryId>.json    # one file per top-level industry (18), keyed by taxonomy leaf id
```
Validator: `python3 scripts/validate-data.py` (needs `jsonschema`). Checks schema, that every
taxonomy leaf appears exactly once in the correct industry file, no unknown ids, and the
SCHEMA.md §5 evidence rules (L1–2 ≥1 A/B source; L3 ≥2 independent incl. 1 tier A; L4 tier-A
scale data + another source; C-tier alone never supports a level). Evidence >18 months on a
level ≥2 node prints a "needs re-review" warning.

## Loading in the app
1. `fetch('taxonomy.json')` → industry list
2. fetch each `data/industries/<industryId>.json`, merge `nodes` into one map `{ leafId: node }`
3. join with `taxonomy.json` by leaf id (taxonomy = structure/names, these files = content/status)

## Node fields
- `description` {en, zh-TW}; `descriptionStatus`: `reviewed` | `placeholder` (auto-generated, to be rewritten)
- `level`: `null` (not assessed — grey, excluded from eclipse %) or 0–4
- `confidence`, `rationale` {en, zh-TW}, `evidence[]` (url, title, publisher, date, accessed, type, tier, direction, agent `ai|robot`, summary)
- `history[]` append-only; `approved_by: null` = seeded by the agent, not yet approved by JIMMY
- `weight` (default 1), `weightEstimated`, `weightSource` (employment data citation when available)
- `lastReviewed`

## Status (2026-12-04)
- 37/382 nodes rated across 15 of 18 industries (build, fin, law still 0).
  `health` has the most coverage at 12/29 rated with real, fetched sources.
- Unrated nodes are `level: null` (insufficient evidence).
- All weights are `1` / `weightEstimated: true` (BLS OEWS not yet mapped).
