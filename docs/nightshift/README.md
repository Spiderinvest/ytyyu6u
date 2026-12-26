# NIGHTSHIFT: FACILITY ZERO — master asset register

Built 24–25 Dec 2026 from the pasted **Master Asset List — Production V1**.

| File | What it is |
| --- | --- |
| `asset-register.json` | The register: 908 rows, 1,198 units (qty × rows), 13 sections. Status per row: `not_started`, `in_progress`, `review`, `built`, `cut` |
| `master-asset-list.md` | The same list readable, grouped by section |
| `build_register.py` | Rebuilds both files from the list data; `EXISTING` maps rows to NS_ models that already exist |
| `track.py` | `summary`, `show PREFIX`, `next PREFIX [N]`, `set ID STATUS`, `csv` |
| `SKILL.md` | Production skill: rules and step-by-step procedure for building the next asset in Blender |
| `kit3/asset_qa_kit3.json` | Summary of the kit 3 QA gate (20 assets, 25 Dec 2026); full QA file: PC `blender/reports/asset_qa_kit3.json` |

## Counts

| Section | Rows | What it covers |
| --- | --- | --- |
| characters | 90 | Beast 20 (CHAR-B001–020), Survivor 18 (CHAR-S001–018), 21 Beast + 24 Survivor animations, 7 starter cosmetic sets |
| sector09 | 175 | Architecture 30, doors 25, room kits 6, 42 prop categories (185 unique), 5 objectives, 44 objective components, 10 tools, 13 Beast props |
| escape | 20 | ESC-001–020 |
| events | 25 | 5 events + 20 event props |
| atmosphere | 36 | 14 light fixtures + 22 VFX |
| future | 101 | Blackwater Hospital 50, The Processing Plant 49, 2 |
| lobby | 58 | 24 lobby 3D, 17 menu graphics, 17 social |
| ui | 145 | HUD 29, icons 52, menus 30, layout kit 34 |
| progression | 44 | Survivor cosmetics 13×8, Beast cosmetics 10×4, progression graphics 21 |
| audio | 121 | ambience 19, survivor 37, beast 21, events 21, UI/music 23 |
| tech | 71 | character 11, map 17, gameplay 25, metadata 18 |
| blender | 17 | required for every model |
| plan | 5 | the five iterations |

Rows 908 = 886 asset rows + 17 Blender requirements + 5 iteration rows. The list's own IDs are kept; rows without an ID got `prefix + number` (rule in `meta.id_rule`).

## Current state of the project (PC: `C:/Users/zelly/New folder`)

The Nightshift project already lives on the user's PC and is further along than this register shows: GDD and 15 docs, a playable Studio place ("Untitled Experience", private), and a Blender kit pipeline. The register links to it but does not duplicate it.

| Kit | Assets | Tris | QA | Notes |
| --- | --- | --- | --- | --- |
| Kit 1 (proof kit) | 7 | 11,536 | pass | wall+door, door, terminal, pressure station, containment pod, extraction lift pad, Hunter blockout (static, not rigged); uploaded to Studio and used in Sector 09 |
| Kit 2 | 34 | 17,652 | pass | 14 architecture, 5 stations, 12 props, 3 VFX meshes; exported, not uploaded, not placed |
| **Kit 3 (new, 25 Dec 2026)** | **20 exports** | **4,172** | **20/20 pass** | the remaining 11 non-character assets of `docs/04` + 9 wing signs; exported GLB + FBX, not uploaded, not placed |

Kit 3 assets (all in `blender/exports/`, source `blender/source/Nightshift_Kit3.blend`, script `blender/scripts/build_kit3.py`, QA `blender/reports/asset_qa_kit3.json`):

| ID | Asset | Tris / budget | Dims studs (X × Y × Z) | Note |
| --- | --- | --- | --- | --- |
| G09 | NS_MedStim_Cabinet | 144 / 500 | 2.4 × 1.18 × 4.4 | wall cabinet, amber cross, cyan screen |
| P04 | NS_Cart_Crashed | 344 / 900 | 8.9 × 5.49 × 5.44 | tipped supply cart, spilled crate + can |
| P06 | NS_Chair_Office | 152 / 250 | 2.28 × 2.2 × 3.35 | swivel chair |
| P07 | NS_Medical_Bed | 252 / 500 | 6.95 × 3.8 × 3.1 | restraint bed |
| P10 | NS_Generator_Main | 420 / 2,200 | 14.1 × 5.6 × 7.78 | generator room centrepiece |
| P11 | NS_Broken_Tank_ZeroCore | 892 / 1,800 | 9.8 × 9.8 × 9.06 | cracked glass, emissive cyan spill |
| P13 | NS_PipeValve_Stand | 396 / 400 | 1.66 × 2.01 × 5.5 | red wheel, gauge |
| P16 (×9) | NS_Sign_Wing_Lab / Containment / Generator / Medical / Security / Storage / Maintenance / Lobby / Evac | 84 / 120 each | 4.0 × 0.35 × 1.8 | geometric lettering blocks, no image text |
| P19 | NS_VentFan_Big | 420 / 700 | 6.0 × 1.54 × 6.0 | wall fan, static blades |
| P21 | NS_LooseProp_Can | 108 / 120 | 1.18 × 1.24 × 1.6 | physics bump prop |
| P22 | NS_LooseProp_Toolbox | 60 / 200 | 2.36 × 1.2 × 1.2 | physics bump prop |
| V01 | NS_PressureEvent_Puff | 228 / 300 | 5.85 × 4.8 × 5.0 | 3 translucent green shells (new material `M_VentGas`) |

All 20: UVs present, 0 boundary edges, 0 non-manifold edges, zmin 0.0, origin (0, 0, 0). Kit 3 adds one material `M_VentGas` (soft green, alpha 0.40).

## What is still open (Blender side)

- Characters C01–C06 from `docs/04`: Survivor base body (R15-compatible split rig), two cosmetic suits, headgear set, Hunter prototype skin (material swap). This is rig work, not prop work, and is not started.
- Kit 2 + kit 3 assets are not uploaded to Roblox and not placed in Sector 09.
- FBX scale is untested (GLB ×3.5714 is verified for the 7 proof assets only).
- No image textures anywhere in the pipeline; signs use geometric lettering, not real text.
- The other ~840 master rows (UI, audio, animations, lobby, future maps, tech) are `not_started`; they are outside the 58-asset Blender list.

## Use

```bash
python3 docs/nightshift/track.py                       # status summary
python3 docs/nightshift/track.py next PROP 10          # next unstarted prop rows
python3 docs/nightshift/track.py set PROP-014 built    # mark a row
python3 docs/nightshift/track.py csv                   # flat CSV for a spreadsheet
python3 docs/nightshift/build_register.py              # rebuild register + readable list
```

The PC project's `trackers/nightshift/README.md` points back to this folder; the canonical register lives here in the repo.
