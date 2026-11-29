# Biotechnology and lab automation pathway files

The worked example for the biotechnology and lab automation pathway (/katas/biotechnology-pathway): from an open
labware definition to a checked serial dilution worklist, in simulation. Everything under `generated/` is computed
by `tools/lab_pathway.py`. The site's CI reruns the script on every pipeline (job `biotechnology_pathway`) and
fails if any file differs from the published copy, so these results are not typed by hand.

This is simulation only. No plate was filled, no robot moved and no liquid was handled. Nothing here is a validated
method, an assay or a biosafety assessment.

## Files

| File | What it is | Terms |
| --- | --- | --- |
| `inputs/corning-96-wellplate-360ul-flat.json` | The Opentrons labware definition of the Corning 96 Well Plate 360 µL Flat (schema 2, version 5), byte for byte | Apache-2.0 (see `inputs/opentrons-LICENSE.txt` and `inputs/opentrons-NOTICE.txt`) |
| `inputs/corning-384-wellplate-112ul-flat.json` | The Opentrons labware definition of the Corning 384 Well Plate 112 µL Flat (schema 2, version 5), byte for byte | Apache-2.0 |
| `inputs/opentrons-LICENSE.txt` | The Opentrons repository's licence, byte for byte | Apache-2.0 |
| `inputs/opentrons-NOTICE.txt` | The Opentrons repository's NOTICE file, byte for byte, served as the licence's section 4(d) asks | Apache-2.0 |
| `scenario/dilution-plan.json` | A fictional twofold serial dilution of a dye in water: stock, top concentration, points, rows, final volume, the pipette range and the aspirate height. Written by the Dojo | MIT, Developer Dojo |
| `tools/lab_pathway.py` | The script: reference checks, the labware inspection, liquid height, the dilution plan and simulation, and the Randori cards. Python 3.15 standard library only | MIT, Developer Dojo |
| `tools/fetch_input.py` | Downloads the four input files at the pinned commit for a maintainer and reports whether they match. CI never runs it | MIT, Developer Dojo |
| `generated/reference-checks.json` | Every value ANSI/SLAS 1 and ANSI/SLAS 4 print in millimetres with inches, and the dimensions printed in the figures of ANSI/SLAS 4, with the script's value for each | MIT, Developer Dojo |
| `generated/inspection.json` | What each definition holds: units, frame, footprint against ANSI/SLAS 1, every well centre against ANSI/SLAS 4, the well shape, and what the file does not hold (LAB-001) | MIT, Developer Dojo |
| `generated/geometry.json` | Each well's geometric capacity and its liquid height at set volumes, by two methods that agree (LAB-002) | MIT, Developer Dojo |
| `generated/dilution.json`, `generated/worklist.csv`, `generated/plate-map.csv` | The dilution plan, every simulated transfer with its coordinates, and the final volume, concentration and liquid height of each well (LAB-003) | MIT, Developer Dojo |
| `generated/randori/cards.json` | The four Randori cards recomputed | MIT, Developer Dojo |
| `generated/manifest.json` | Python version, the method, the SHA-256 of every input and the list of outputs | MIT, Developer Dojo |
| `generated/summary.md` | The results in one page | MIT, Developer Dojo |

## Sources

- **The plate definitions.** The Opentrons labware library, `shared-data/labware/definitions/2/corning_96_wellplate_360ul_flat/5.json`
  (25,672 bytes) and `shared-data/labware/definitions/2/corning_384_wellplate_112ul_flat/5.json` (109,096 bytes)
  at commit `84a9956efccae8783f1a49ec14873222956f3284` of `https://github.com/Opentrons/opentrons`, downloaded on
  2026-11-29. The repository's `LICENSE` (Apache-2.0, 11,358 bytes) and `NOTICE` ("Copyright 2015-2025 Opentrons
  Labworks, Inc.", 623 bytes) at the same commit are served beside them. Their SHA-256 hashes are in
  `generated/manifest.json`. Serving the files does not imply endorsement by Opentrons or Corning.
- **Footprint.** ANSI/SLAS 1-2004 (R2012), "Microplates — Footprint Dimensions", Society for Laboratory Automation
  and Screening, `https://www.slas.org/SLAS/assets/File/public/standards/ANSI_SLAS_1-2004_FootprintDimensions.pdf`
  (read on 2026-11-29; reaffirmed in 2012 and, as SLAS lists it, again in June 2017). Clause 4.1.1: length
  127.76 mm, width 85.48 mm, ±0.25 mm within 12.7 mm of the corners and ±0.5 mm along the side, at 20 °C.
- **Well positions.** ANSI/SLAS 4-2004 (R2012), "Microplates — Well Positions",
  `https://www.slas.org/SLAS/assets/File/public/standards/ANSI_SLAS_4-2004_WellPositions.pdf` (read on
  2026-11-29). Clauses 4.1 to 4.3: the distance from the left and top edges to the first column and row, the pitch,
  and the diameter of the true-position zone, for 96, 384 and 1536 wells.
- Both standards are © SLAS and free to read. The script holds their numbers and names the clause of each; their
  text and figures are not copied or served.

## Method

- **Reference checks.** Every millimetre value the two standards print with its inch equivalent must convert to the
  printed inches (25.4 mm to the inch), and every dimension printed in the figures of ANSI/SLAS 4 (11 × 9 = 99 mm,
  the plate centre lines at 63.88 and 42.74 mm, the 4.5 and 2.25 mm offsets of the nearest well) must follow from
  the clauses, or the script writes nothing.
- **Inspection.** Each definition must be labware schema 2 with a 96 or 384 standard format, with `ordering` and
  `wells` naming the same wells and every well alike. Opentrons measures well positions from the front-left-bottom
  corner, y towards the back; ANSI/SLAS 4 measures from the left and top edges. A well's distance from the top edge
  is therefore `yDimension - y`, and a well is inside the true-position zone when its distance from the standard's
  position is at most half the zone's diameter.
- **Liquid height.** Each definition's `innerLabwareGeometry` describes the well as one frustum: a cone for the
  96-well plate, a square cuboid for the 384-well plate. Volume to height h is the prismatoid formula
  V = h/6 (A0 + 4 A(h/2) + A(h)); height from volume is found twice, by a cube root of the closed form and by
  bisection, and the two must agree within 1e-9 mm.
- **Serial dilution.** Transfer t = V/(f - 1) down each row, so that every well ends with V at 1/f of the one before.
  The first well is made up to V + t from stock and diluent; t is taken from the last well to waste. Every transfer
  is simulated and checked: no well over the definition's total liquid volume, no volume under the pipette's minimum
  (volumes over the maximum are split), and the tip below the liquid surface at the aspirate height. Concentrations
  come from the closed form C1/f^k and, separately, from the amount moved in each simulated transfer; they must agree
  within 1e-9 (relative).

## Rerun the checks

Python 3.15 (the CI image is `python:3.15-slim`); nothing to install:

    python3.15 -I tools/lab_pathway.py . my-output
    diff -r my-output generated

Run it from this folder. The script removes and recreates the output folder you name, so give it a new one. It
first reproduces the published values and exits with an error, writing nothing, if any differs. `diff` prints
nothing when your results match the published ones. Another Python version changes only the `python` field in
`manifest.json`.

## Limits

- Simulation only. No plate was filled, no robot moved and no liquid was handled. Nothing here is a validated
  method, an assay, a protocol for a real robot or a biosafety assessment, and no laboratory work should be planned
  from it. No laboratory automation engineer, assay development scientist or biosafety officer has reviewed it; the
  real-lab version of this pathway is being prepared and waits on those reviews.
- The liquid is ideal: every well is taken as fully mixed after each transfer, with no meniscus, no wetting, no evaporation, no dead volume, no liquid class and no pipetting
  error. Real pipettes have their own accuracy and precision, which ISO 8655 covers; that standard is named only,
  not read, and nothing here is checked against it.
- The plate definitions hold one nominal value for each length. A real plate has tolerances, and its manufacturer's
  drawing, not this file, is the reference for it. Both definitions put their first column 0.01 mm left of the
  standard's, and the 96-well definition's rows sit 0.01 mm off because they are placed from a plate width of
  85.48 mm while its own footprint says 85.47 mm; every well is still far inside the true-position zone.
- The pipette range (20 to 200 µL) and the aspirate height (1 mm above the well bottom) are values the Dojo chose for
  practice, not any product's specification.
- No learner has run these katas yet.
