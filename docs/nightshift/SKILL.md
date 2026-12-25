# SKILL — Nightshift asset production (Blender → Roblox)

Use this skill when the task is "build the next Nightshift asset", "finish the Sector 09 kit", or "check what is left in the Nightshift asset list".

## 1. Where things are

| What | Where |
| --- | --- |
| Master register (908 rows) | `docs/nightshift/asset-register.json` (edit with `track.py`) |
| Readable list | `docs/nightshift/master-asset-list.md` |
| Blender project (user PC) | `C:/Users/zelly/New folder/blender/` (`source/*.blend`, `scripts/build_kit*.py`, `exports/`, `reports/`, `previews/`) |
| 58-asset Blender list (dims + tri budgets) | `C:/Users/zelly/New folder/docs/04_BLENDER_ASSET_PRODUCTION.md` |
| Roblox place | `roblox/` (Rojo project); Studio "Untitled Experience" (private) |
| Trackers | `trackers/asset_inventory.csv`, `trackers/production_backlog.csv` |

MCP servers on Blitzspace: `blender` (live Blender 5.3.1, file `Nightshift_Showroom.blend`) and `Roblox_Studio` (only when a place is open).

## 2. Hard rules (do not break)

1. **Never run `read_factory_settings` or `open_mainfile` in the live Blender session.** It wipes the user's open scene. Build in a child process started from the live session:
   `subprocess.Popen([bpy.app.binary_path, '-b', '--python', script])`.
   The `execute_blender_code_for_cli` tool is broken here ("Blender executable not found at 'blender'"). Do not use it.
2. Poll the build by reading `blender/reports/build_kitN.log` and `blender/reports/asset_qa_kitN.json`. Do not hold one long MCP call.
3. **Scale:** 1 Roblox stud = 0.28 m. Author every helper input in studs; the script multiplies by `S = 0.28`. On import in Studio, scale the GLB ×3.5714 and check the bounding box. FBX scale is untested.
4. **One joined mesh per asset** (join parts, apply rotation/scale, origin at world 0,0,0 = pivot). Front face is −Y, up is +Z, asset rests on z = 0 (zmin ≥ −0.05). If a part must move by itself, make it a separate asset or log it as "static joined".
5. **Materials:** use only the 14 palette materials (`M_WallPanel, M_TrimDark, M_Gunmetal, M_SteelLight, M_FloorDark, M_HazardAmber, M_AccentCyan, M_ValveRed, M_Glass, M_Screen, M_HunterShell, M_HunterBone, M_AuraDark, M_VentGas`). Emissive = HazardAmber / AccentCyan / Screen. Glass alpha 0.28. No image textures (the pipeline has none).
6. **Geometry:** closed primitives only (box, cylinder, cone, sphere, torus) so every edge stays manifold. Measured dims are computed from world-space vertex bounds after the rotation is applied.
7. **Naming:** `NS_<PascalName>`; stud sizes in the name when the asset is modular (`NS_Wall_16x12_Solid`).
8. **Source of truth for scope:** the master register row and `docs/04` spec. Do not add assets that are not in one of them.
9. **Status honesty:** a row is `built` only when the export exists AND the QA gate passed. A linked kit asset (`existing_kit_assets`) means "something exists", not "row complete" unless qty is covered.

## 3. Build one asset (procedure)

1. Pick rows: `python3 docs/nightshift/track.py next <PREFIX> 10` (e.g. `PROP`, `MAP-A`, `OBJ-C`, `ESC`). Read the spec dims (studs X × Y × Z) and the tri budget.
2. Write a builder function in `blender/scripts/build_kitN.py` (copy the newest kit script; helpers `box, cyl, cone, sphere, torus, finish, new_coll`).
   - `nominal` = design dims in studs (X = width, Y = depth, Z = height). QA tolerance is ±0.8 studs per axis.
   - `budget` = tri limit from the spec. Keep it well under; flat-colour small assets are 60–900 tris.
   - `finish()` joins, applies rotation, sets origin to (0, 0, 0), measures, exports GLB + FBX, writes the QA record.
3. Run it from the live Blender session (write script, then `Popen`, then poll the log and QA JSON). A kit of ~20 assets takes about 10–20 s.
4. Pass gate: `passed == True` (tris ≤ budget, boundary 0, nonmanifold 0, uv ≥ 1, zmin ≥ −0.05, dims within 0.8, GLB + FBX on disk). Fix the cause and re-run; never loosen the gate to pass.
5. Look at the asset: render a preview (Cycles CPU script pattern `render_previews_kit2.py`) or import the GLB in Studio and check the bounding box and materials.
6. Update the register: `python3 docs/nightshift/track.py set <ID> built` and add the NS name to `existing_kit_assets` in `build_register.py` `EXISTING` (or to `KIT3`), then re-run `build_register.py`.
7. Append one line per asset to the kit row in `blender/README.md` (name, tris, dims, pivot) and keep the QA JSON.

## 4. Batch order that works

- Small kit batch (20–30 assets, one script, one run): prop categories → stations → objective components → escape parts → lights. Signs and wall trims are cheap fillers (≤120 tris).
- Characters (C01–C06 in `docs/04`) are a different class: Survivor needs an R15-compatible split rig (torso, arms, legs, head) and cosmetics as attachment groups; Hunter is a static blockout. Do them as their own kit with a rig check before any cosmetic work.
- Do not start a new map kit (Blackwater Hospital, The Processing Plant) until Sector 09 rows are built.

## 5. Report format

Say: assets built (IDs + NS names), tri totals, QA pass count, files written (blend, GLB, FBX, QA JSON), what failed and why, what is still open. List anything you did not look at (previews not viewed, Studio not open, FBX untested).
