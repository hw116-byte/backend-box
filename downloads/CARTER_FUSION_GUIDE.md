# Backend Box V11 — Autodesk Fusion Guide (for Carter)

**Concept · 10 Dec 2026 · Zero fillets & zero chamfers · Parametric User Parameters**

This package implements your 10 Dec review of V10 so you can adjust every key dimension natively inside **Autodesk Fusion** without fighting imported fillets:

- **Zero fillets and zero chamfers** anywhere on `Tub` or `Lid` (sharp planar faces — ready for Direct Edit or your own final fillets at the end of the timeline).
- **~7 mm shorter at the cable end** (`52.30 × 26.14 × 16.12 mm` overall; `12.42 mm` above skull at full `3.7 mm` pocket): ends `0.75 mm` behind the FPGA-LDO board (`y = -23.525`), trapping ~4 mm behind `J3` inside the box for epoxy lock while the rest of the plug/cable exits outside through a tight rear-wall cutout.
- **Solid flat lid (no fill or vent holes):** pour low-viscosity biocompatible underfill epoxy open to the rim, then seat the lid.
- **Dog-bone / strap retention pockets (nothing drifts during epoxy pour):**
  - *Rear & middle pairs (`pocket` mode):* closed 3-sided floor pockets (side walls + inner X end-stop) with a **Ø1.4 mm × 0.75 mm vertical locating pin** rising from the pocket floor straight through the inner Ø1.8 mm dog-bone hole. Feed the plate from inside at ~18° tilt, push the outer ring through the 0.8 mm slot, then drop the inner ring onto the pin — locked in X and Y before pouring epoxy.
  - *Head pair (`pocket` mode):* snug **4-sided 1.6 mm-deep wall tunnel** (clear of the ASIC board drop-in path) + tight 0.6 mm slot height so the head strap sits firmly in Gap 1 between ASIC #1 & #2.
  - *Surface mode (`0 mm` pocket):* closed locating pockets + **Ø1.4 mm locating pins** on the underside of the flat lid (above all boards) lock all 6 straps in X, Y, and Z when the lid closes, paired with V10's clean **45° planar slope** from slab to hump.
- **Internal board-stack holders:** tub cradles/ribs + lid hold-down posts lock the 4K PCB stack in X, Y, and Z (0.15 mm slip clearance, zero clashes with all 777 board solids).
- **Two tight ~1.2 mm probe exits:** drop-in slots closed by matching lid fingers (or easily switched to closed holes in 1 edit).

---

## Option A — Run the Native Parametric Fusion Script (Recommended)

Because neutral `.step` files cannot store editable equations, the included Fusion Python script builds a **native parametric Fusion document** with real **User Parameters** and a clean named timeline.

### 1. Install & Run in Autodesk Fusion (30 seconds)
1. Unzip `BackendBoxV11_Fusion_Script.zip` (keep the folder named `BackendBoxV11_Fusion` with both `BackendBoxV11_Fusion.py` and `BackendBoxV11_Fusion.manifest` inside).
   - *Optional:* drop `Board_Stack_Option_A_V7.step` into the same folder so the script offers to auto-import the 4K board stack at exact origin `(0, 0, 0)`.
2. In Fusion: **Utilities → Scripts and Add-Ins** (Shift+S) → **Scripts** tab → click **`+`** next to *My Scripts* → select the `BackendBoxV11_Fusion` folder.
3. Select `BackendBoxV11_Fusion` and click **Run**.
4. Fusion creates a new parametric design with 5 grounded rigid components: `Tub`, `Lid`, `Straps_Ref`, `Cable_Plug_Ref`, `Skull_Bone_Ref` (plus optional `Board_Stack_Option_A_V7_Ref`).

*(Note: all 76 parameter expressions, 276 sketch dimensions, and 37 extrude features were dry-run verified and matched to `< 0.001 mm` against CadQuery 2.8.0 + the 777-solid board stack; live Fusion GUI run is ready to test on your Mac.)*

### 2. Main Knobs (`Modify → Change Parameters` → **Favorites**)

| User Parameter | Default | What it changes |
|---|---|---|
| `pocket_depth` | `3.7 mm` | Depth of the skull pocket. Moves `Plane_Skull_Surface`, the reference skull pocket, the probe exit floor, and the head strap height live. |
| `wall_thickness` | `1.0 mm` | Shell, floor, and lid thickness (`1.0–1.5 mm` for ProJet biocompatible resin; `0.5–0.75 mm` for titanium). |
| `cable_end_margin` | `0.75 mm` | Distance behind FPGA-LDO edge (`-23.525 mm`) to inner rear wall. Increase if a specific plug needs more length potted inside. |
| `probe_end_margin` | `2.50 mm` | Ribbon slack space past the ASIC boards (`+23.525 mm`). |
| `cable_slot_w` / `cable_slot_h` | `8.40 / 3.60 mm` | Tight rear-wall opening — update once the real Micro-HDMI cable is calipered. |
| `probe_slot_w` / `probe_slot_h` / `probe_slot_pitch` | `1.20 / 1.20 / 3.20 mm` | Size & center spacing of the two probe-lead exits. |
| `strap_y_rear` / `strap_y_mid` / `strap_y_head` | `-18.5 / +1.5 / +17.5 mm` | Fore-aft positions of the 3 strap pairs. |
| `strap_head_z_offset` | `-0.50 mm` | Shifts the head strap relative to `z_skull`. Default `-0.50 mm` centers the head strap cleanly inside **Gap 1** (`z = 1.845 .. 3.635 mm`, between ASIC #1 & #2) for `0.5–1.5 mm` walls at `3.7 mm` pocket! If you reduce `pocket_depth` to `2.0 mm`, set this to `+1.5 mm` so the strap still enters Gap 1 and pre-bend it down to the skull. |
| `strap_pin_dia` | `1.40 mm` | Vertical locating pin diameter rising inside the 4 rear/middle floor pockets through each inner Ø1.8 mm dog-bone hole (suppress `Tub_Strap_Locating_Pins` in the timeline if using solid-end straps). |
| `cradle_gap` | `0.15 mm` | Clearance between internal board-locating ribs/posts and PCB surfaces. |

### 3. Common Quick Edits in the Fusion Timeline
- **Drop to 2 strap pairs (remove middle pair):** Right-click `Tub_Strap_Slots_Mid` and `Tub_Strap_Pocket_Cut_Mid` → **Suppress Features** (and suppress `Tub_Strap_Locating_Pins` if changing pin layout).
- **Switch probe exits from drop-in slots to closed holes:**
  1. Right-click `Lid_Probe_Closures` → **Suppress Features**.
  2. Double-click `Tub_Probe_DropIn_Slots` in the timeline → change Distance from `z_split - z_probe_exit + 0.5 mm` to `probe_slot_h`.
- **Add final fillets at the end of the timeline:**
  - *Pocket version:* large gentle fillets on the **Lid top** (skin side); keep the **skull-pocket transition** sharp/minimal so no extra bone beveling is needed.
  - *Surface version:* larger fillets on the **hump** (skin side).
- **Inspect board clearances live:** Use **Insert → Insert STEP** to drop `Board_Stack_Option_A_V7.step` directly into the root at `(0, 0, 0)` (exact same coordinate frame), then run **Inspect → Interference** (ignore only the unused lowest `DF40C-80DS` connector on ASIC #1, which is left off).

---

## Option B — Direct-Edit Unfilleted STEP Presets (Ready to Open Immediately)

Every preset is exported as **one assembled `.step` file with separate rigid components** (`Tub`, `Lid`, `Strap_*`, `Cable_Plug_Ref`, `Skull_Bone_Ref`), zero fillets and zero chamfers, plus separate `Tub` and `Lid` STEP/STL files:

| Preset | Placement | Pocket depth | Wall | Overall W × L × H (above skull) |
|---|---|---|---|---|
| `pocket_3p7mm` *(default)* | Hump in skull pocket | `3.7 mm` | `1.0 mm` resin | `26.14 × 52.30 × 16.12 mm` (`12.42 mm` above skull) |
| `pocket_2p0mm` | Partial skull pocket | `2.0 mm` | `1.0 mm` resin | `26.14 × 52.30 × 16.12 mm` (`14.12 mm` above skull) |
| `surface_0p0mm` | Flat lid on skull | `0.0 mm` | `1.0 mm` resin | `26.14 × 52.30 × 16.12 mm` (`16.12 mm` above skull) |
| `pocket_3p7mm_ti_0p5mm` | Hump in skull pocket | `3.7 mm` | `0.5 mm` titanium | `25.14 × 51.30 × 15.12 mm` (`11.42 mm` above skull) |

Because all faces are planar with zero fillets, Fusion’s **Press Pull (`Q`)** and **Move Face** tools cleanly shift walls, cutouts, or slot heights even on the imported STEP files.
