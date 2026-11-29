"""Biotechnology and lab automation pathway (Developer Dojo): from an open labware definition to a checked serial
dilution worklist, in simulation.

    python -I tools/lab_pathway.py <pathway folder> <output folder>

Standard library only. The plates are two Corning microplates as the Opentrons labware library defines them
(inputs/corning-96-wellplate-360ul-flat.json and inputs/corning-384-wellplate-112ul-flat.json, labware schema 2,
definition version 5, Apache-2.0, served unchanged with the licence and notice). The dimensional standards are
ANSI/SLAS 1-2004 (R2012), Microplates - Footprint Dimensions, and ANSI/SLAS 4-2004 (R2012), Microplates - Well
Positions, which SLAS publishes free to read; their numbers are cited and used as checks, and their text is not
copied. The script first reproduces what is published:

- every millimetre value the two standards print with its inch equivalent converts to the printed inches;
- every derived dimension printed in the figures of ANSI/SLAS 4 (the pitch sums, the plate centre lines and the
  offsets of the nearest well from them) follows from the clauses.

If any differs, it exits with an error and writes nothing. Then it writes:

- inspection.json: what each definition holds, its frame and units, and every well against the standards (LAB-001);
- geometry.json: each well's capacity and liquid height by two methods that must agree (LAB-002);
- dilution.json, worklist.csv and plate-map.csv: a serial dilution planned, simulated step by step and checked
  against the well capacity and the pipette range, with concentrations by two methods that must agree (LAB-003);
- randori/cards.json: the Randori cards recomputed;
- manifest.json and summary.md.

Everything here is simulation on fictional liquids: no plate was filled and no robot moved. Nothing here is a
validated method, an assay or a biosafety assessment.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
import math
import shutil
import sys
from pathlib import Path

PLATE_96 = "inputs/corning-96-wellplate-360ul-flat.json"
PLATE_384 = "inputs/corning-384-wellplate-112ul-flat.json"
LICENSE = "inputs/opentrons-LICENSE.txt"
NOTICE = "inputs/opentrons-NOTICE.txt"
PLAN = "scenario/dilution-plan.json"
MM_PER_INCH = 25.4

# ANSI/SLAS 1-2004 (R2012), clause 4.1.1: the outside footprint, with the tolerance measured within 12.7 mm of the
# corners (4.1.1.1) and along the side (4.1.1.2).
FOOTPRINT = {"length_mm": 127.76, "width_mm": 85.48, "toleranceNearCorners_mm": 0.25, "toleranceAlongSide_mm": 0.5}
# ANSI/SLAS 4-2004 (R2012), clauses 4.1 to 4.3: distances from the left and top outside edges to the centre of the
# first column and row, the pitch, and the diameter of the true-position zone each well centre must fall in.
FORMATS = {
    "96": {"clause": "4.1", "rows": 8, "columns": 12, "firstColumn_mm": 14.38, "firstRow_mm": 11.24, "pitch_mm": 9.0, "truePositionZone_mm": 0.70},
    "384": {"clause": "4.2", "rows": 16, "columns": 24, "firstColumn_mm": 12.13, "firstRow_mm": 8.99, "pitch_mm": 4.5, "truePositionZone_mm": 0.70},
    "1536": {"clause": "4.3", "rows": 32, "columns": 48, "firstColumn_mm": 11.005, "firstRow_mm": 7.865, "pitch_mm": 2.25, "truePositionZone_mm": 0.50},
}
OPENTRONS_FORMATS = {"96Standard": "96", "384Standard": "384"}
# Every value the two standards print in millimetres with its inch equivalent: (where, mm as printed, inches as printed).
PRINTED_INCHES = [
    ("ANSI/SLAS 1, 4.1.1.1: footprint length", "127.76", "5.0299"),
    ("ANSI/SLAS 1, 4.1.1.1: footprint width", "85.48", "3.3654"),
    ("ANSI/SLAS 1, 4.1.1.1: measuring zone from the corners", "12.7", "0.5000"),
    ("ANSI/SLAS 1, 4.1.1.1: tolerance near the corners", "0.25", "0.0098"),
    ("ANSI/SLAS 1, 4.1.1.2: tolerance along the side", "0.5", "0.0197"),
    ("ANSI/SLAS 1, 4.1.2.1: corner radius", "3.18", "0.1252"),
    ("ANSI/SLAS 1, 4.1.2.1: corner radius tolerance", "1.6", "0.0630"),
    ("ANSI/SLAS 4, 4.1.2.1: 96-well first column", "14.38", "0.5661"),
    ("ANSI/SLAS 4, 4.1.3.1: 96-well first row", "11.24", "0.4425"),
    ("ANSI/SLAS 4, 4.1.2.3: 96-well pitch", "9", "0.3543"),
    ("ANSI/SLAS 4, 4.1.4.1: 96-well true-position zone", "0.70", "0.0276"),
    ("ANSI/SLAS 4, 4.2.2.1: 384-well first column", "12.13", "0.4776"),
    ("ANSI/SLAS 4, 4.2.3.1: 384-well first row", "8.99", "0.3539"),
    ("ANSI/SLAS 4, 4.2.2.3: 384-well pitch", "4.5", "0.1772"),
    ("ANSI/SLAS 4, 4.2.4.1: 384-well true-position zone", "0.70", "0.0276"),
    ("ANSI/SLAS 4, 4.3.2.1: 1536-well first column", "11.005", "0.4333"),
    ("ANSI/SLAS 4, 4.3.3.1: 1536-well first row", "7.865", "0.3096"),
    ("ANSI/SLAS 4, 4.3.2.3: 1536-well pitch", "2.25", "0.0886"),
    ("ANSI/SLAS 4, 4.3.4.1: 1536-well true-position zone", "0.50", "0.0197"),
]
# Two methods of each computation must agree within these: liquid height in mm, concentration relative.
HEIGHT_AGREEMENT = 1e-9
CONCENTRATION_AGREEMENT = 1e-9
# Volumes at which LAB-002 tabulates the liquid height, in microlitres.
TABLE_VOLUMES = {"96": [20, 50, 100, 150, 200, 300, 360], "384": [10, 20, 40, 80, 112]}


class ReferenceMismatch(Exception):
    """A published value did not reproduce, or two methods disagreed."""


class InputError(Exception):
    """An input file is not what the script expects."""


def fixed(value: float, decimals: int) -> str:
    """A value at a fixed number of decimals, never '-0.000'."""
    text = f"{value:.{decimals}f}"
    return text[1:] if text.startswith("-") and float(text) == 0 else text


def decimals_of(text: str) -> int:
    return len(text.split(".")[1]) if "." in text else 0


# ---------------------------------------------------------------- reference checks


def reference_checks() -> list[dict[str, object]]:
    checks: list[dict[str, object]] = []

    def check(source: str, quantity: str, printed: str, value: float) -> None:
        computed = fixed(value, decimals_of(printed))
        checks.append({"source": source, "quantity": quantity, "printed": printed, "computed": computed, "pass": computed == printed})

    for where, mm, inches in PRINTED_INCHES:
        check(where, f"{mm} mm in inches", inches, float(mm) / MM_PER_INCH)
    length, width = FOOTPRINT["length_mm"], FOOTPRINT["width_mm"]
    f96, f384 = FORMATS["96"], FORMATS["384"]
    figures = [
        ("ANSI/SLAS 4, Figure 1", "11 column pitches of 9 mm", "99", 11 * f96["pitch_mm"]),
        ("ANSI/SLAS 4, Figure 1", "7 row pitches of 9 mm", "63", 7 * f96["pitch_mm"]),
        ("ANSI/SLAS 4, Figure 2", "23 column pitches of 4.5 mm", "103.5", 23 * f384["pitch_mm"]),
        ("ANSI/SLAS 4, Figure 2", "15 row pitches of 4.5 mm", "67.5", 15 * f384["pitch_mm"]),
        ("ANSI/SLAS 4, Figures 1 and 2", "plate centre line from the left edge, half the length", "63.88", length / 2),
        ("ANSI/SLAS 4, Figures 1 and 2", "plate centre line from the top edge, half the width", "42.74", width / 2),
        ("ANSI/SLAS 4, Figure 1", "96 wells: centre line to the centre of column 6", "4.5", length / 2 - (f96["firstColumn_mm"] + 5 * f96["pitch_mm"])),
        ("ANSI/SLAS 4, Figure 1", "96 wells: centre line to the centre of row D", "4.5", width / 2 - (f96["firstRow_mm"] + 3 * f96["pitch_mm"])),
        ("ANSI/SLAS 4, Figure 2", "384 wells: centre line to the centre of column 12", "2.25", length / 2 - (f384["firstColumn_mm"] + 11 * f384["pitch_mm"])),
        ("ANSI/SLAS 4, Figure 2", "384 wells: centre line to the centre of row H", "2.25", width / 2 - (f384["firstRow_mm"] + 7 * f384["pitch_mm"])),
    ]
    for source, quantity, printed, value in figures:
        check(source, quantity, printed, value)
    for source, mm, printed in [
        ("ANSI/SLAS 4, Figure 1", "99", "3.8976"),
        ("ANSI/SLAS 4, Figure 1", "63", "2.4803"),
        ("ANSI/SLAS 4, Figure 2", "103.5", "4.0748"),
        ("ANSI/SLAS 4, Figure 2", "67.5", "2.6575"),
        ("ANSI/SLAS 4, Figures 1 and 2", "63.88", "2.5150"),
        ("ANSI/SLAS 4, Figures 1 and 2", "42.74", "1.6827"),
    ]:
        check(source, f"{mm} mm in inches", printed, float(mm) / MM_PER_INCH)
    failed = [c for c in checks if not c["pass"]]
    if failed:
        raise ReferenceMismatch("published values that did not reproduce: " + "; ".join(f"{c['quantity']}: printed {c['printed']}, computed {c['computed']}" for c in failed))
    return checks


# ---------------------------------------------------------------- the labware definition


def parse_well(name: str) -> tuple[int, int]:
    """Row index (A = 0) and column index (1 = 0) of a well name such as 'B7'."""
    letters = name.rstrip("0123456789")
    digits = name[len(letters):]
    if not letters or not digits or not letters.isalpha() or not letters.isupper():
        raise InputError(f"well name {name!r} is not a row letter and a column number")
    row = 0
    for ch in letters:
        row = row * 26 + (ord(ch) - 64)
    return row - 1, int(digits) - 1


def load_definition(raw: bytes, name: str) -> dict:
    try:
        data = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise InputError(f"{name}: not UTF-8 JSON: {error}") from error
    for key in ["schemaVersion", "version", "parameters", "dimensions", "ordering", "wells", "innerLabwareGeometry", "metadata"]:
        if key not in data:
            raise InputError(f"{name}: no '{key}' field, so it is not a labware definition of schema 2")
    if data["schemaVersion"] != 2:
        raise InputError(f"{name}: schemaVersion {data['schemaVersion']}, expected 2")
    if data["parameters"].get("format") not in OPENTRONS_FORMATS:
        raise InputError(f"{name}: format {data['parameters'].get('format')!r} is not a 96 or 384 standard plate")
    return data


class WellShape:
    """One frustum section from bottomHeight 0 to topHeight: a cone with circular cross-sections or a cuboid with
    square ones, as innerLabwareGeometry describes it. Volumes in microlitres equal cubic millimetres."""

    def __init__(self, section: dict, name: str) -> None:
        self.kind = section.get("shape")
        if float(section.get("bottomHeight", -1)) != 0:
            raise InputError(f"{name}: the well section does not start at the well bottom")
        self.rim = float(section["topHeight"])
        if self.kind == "conical":
            self.bottom = float(section["bottomDiameter"]) / 2
            self.top = float(section["topDiameter"]) / 2
        elif self.kind == "cuboidal":
            if section["topXDimension"] != section["topYDimension"] or section["bottomXDimension"] != section["bottomYDimension"]:
                raise InputError(f"{name}: only square cuboidal wells are handled")
            self.bottom = float(section["bottomXDimension"])
            self.top = float(section["topXDimension"])
        else:
            raise InputError(f"{name}: well section shape {self.kind!r} is not handled")
        self.slope = (self.top - self.bottom) / self.rim

    def describe(self, value: float) -> str:
        """A radius back to the diameter the definition gives; a side unchanged."""
        return fixed(value * 2 if self.kind == "conical" else value, 3)

    def size(self, h: float) -> float:
        return self.bottom + self.slope * h

    def area(self, h: float) -> float:
        s = self.size(h)
        return math.pi * s * s if self.kind == "conical" else s * s

    def volume(self, h: float) -> float:
        """The prismatoid (Simpson) formula, exact because the cross-section area is quadratic in h."""
        return h / 6 * (self.area(0) + 4 * self.area(h / 2) + self.area(h))

    def height_closed_form(self, v: float) -> float:
        """Inverts V = c (s(h)^3 - s0^3) / (3 k), with c = pi for a cone and 1 for a square cuboid, by a cube root."""
        c = math.pi if self.kind == "conical" else 1.0
        if abs(self.slope) < 1e-15:
            return v / (c * self.bottom * self.bottom)
        s = math.cbrt(self.bottom ** 3 + 3 * self.slope * v / c)
        return (s - self.bottom) / self.slope

    def height_bisection(self, v: float) -> float | None:
        """Bisection on volume(h); None when v is more than the well holds to its rim."""
        if v < 0 or v > self.volume(self.rim):
            return None
        lo, hi = 0.0, self.rim
        for _ in range(200):
            mid = (lo + hi) / 2
            if self.volume(mid) < v:
                lo = mid
            else:
                hi = mid
        return (lo + hi) / 2

    def liquid_height(self, v: float) -> float:
        """The liquid height of v, by both methods, which must agree; v must fit below the rim."""
        bisected = self.height_bisection(v)
        if bisected is None:
            raise ReferenceMismatch(f"{v} uL is more than the well holds to its rim")
        closed = self.height_closed_form(v)
        if abs(closed - bisected) > HEIGHT_AGREEMENT:
            raise ReferenceMismatch(f"liquid height of {v} uL: closed form {closed} and bisection {bisected} disagree")
        return closed


def plate_model(data: dict, name: str) -> dict:
    """The parts of a definition the rest of the script uses, checked for consistency."""
    fmt = OPENTRONS_FORMATS[data["parameters"]["format"]]
    spec = FORMATS[fmt]
    wells = data["wells"]
    ordered = [w for column in data["ordering"] for w in column]
    if sorted(ordered) != sorted(wells):
        raise InputError(f"{name}: 'ordering' and 'wells' do not name the same wells")
    if len(ordered) != spec["rows"] * spec["columns"]:
        raise InputError(f"{name}: {len(ordered)} wells, expected {spec['rows'] * spec['columns']}")
    first = wells[ordered[0]]
    for key in ["depth", "shape", "totalLiquidVolume", "z", "geometryDefinitionId"]:
        values = {json.dumps(wells[w].get(key)) for w in ordered}
        if len(values) != 1:
            raise InputError(f"{name}: wells differ in '{key}', which this script does not handle")
    geometry = data["innerLabwareGeometry"][first["geometryDefinitionId"]]["sections"]
    if len(geometry) != 1:
        raise InputError(f"{name}: the well geometry has {len(geometry)} sections; this script handles one")
    shape = WellShape(geometry[0], name)
    if abs(shape.rim - float(first["depth"])) > 1e-9:
        raise InputError(f"{name}: the geometry's height differs from the well depth")
    return {"format": fmt, "spec": spec, "data": data, "wells": wells, "ordered": ordered, "first": first, "shape": shape,
            "capacity": float(first["totalLiquidVolume"]), "yDimension": float(data["dimensions"]["yDimension"])}


def inspect_plate(model: dict, name: str, sha: str) -> dict:
    data, spec, wells = model["data"], model["spec"], model["wells"]
    dims = data["dimensions"]
    footprint = []
    for axis, key, nominal in [("length", "xDimension", FOOTPRINT["length_mm"]), ("width", "yDimension", FOOTPRINT["width_mm"])]:
        value = float(dims[key])
        deviation = value - nominal
        footprint.append({"dimension": axis, "definitionEntry": f"dimensions.{key}", "definition_mm": fixed(value, 2), "standard_mm": fixed(nominal, 2),
                          "deviation_mm": fixed(deviation, 2), "tolerance_mm": fixed(FOOTPRINT["toleranceNearCorners_mm"], 2),
                          "withinTolerance": abs(deviation) <= FOOTPRINT["toleranceNearCorners_mm"] + 1e-9})
    zone_radius = spec["truePositionZone_mm"] / 2
    rows = []
    worst: tuple[float, str] | None = None
    within = 0
    for well in model["ordered"]:
        r, c = parse_well(well)
        w = wells[well]
        from_left = float(w["x"])
        from_top = model["yDimension"] - float(w["y"])
        nominal_left = spec["firstColumn_mm"] + c * spec["pitch_mm"]
        nominal_top = spec["firstRow_mm"] + r * spec["pitch_mm"]
        deviation = math.hypot(from_left - nominal_left, from_top - nominal_top)
        inside = deviation <= zone_radius + 1e-9
        within += inside
        rows.append({"well": well, "x_mm": fixed(from_left, 3), "y_mm": fixed(float(w["y"]), 3), "fromTopEdge_mm": fixed(from_top, 3),
                     "standardFromLeft_mm": fixed(nominal_left, 3), "standardFromTop_mm": fixed(nominal_top, 3),
                     "deviation_mm": fixed(deviation, 3), "withinZone": inside})
        if worst is None or deviation > worst[0] + 1e-12:
            worst = (deviation, well)
    first = model["first"]
    shape: WellShape = model["shape"]
    a1 = wells["A1"]
    return {
        "file": name,
        "sha256": sha,
        "displayName": data["metadata"]["displayName"],
        "loadName": data["parameters"]["loadName"],
        "schemaVersion": data["schemaVersion"],
        "definitionVersion": data["version"],
        "format": model["format"] + " wells",
        "layout": f"{spec['rows']} rows by {spec['columns']} columns; 'ordering' lists the columns from 1, each from row A down",
        "units": "Millimetres for every length and position, microlitres for volume (metadata.displayVolumeUnits).",
        "frame": "Well x, y and z are the centre of the well bottom, measured from the front-left-bottom corner of the plate: x to the right, y towards the back, z up. Row A is at the back, so a well's distance from the top edge of the plate is yDimension minus y.",
        "footprint": footprint,
        "wellPositions": {
            "standard": f"ANSI/SLAS 4-2004 (R2012), clause {spec['clause']}",
            "firstColumn_mm": fixed(spec["firstColumn_mm"], 3), "firstRow_mm": fixed(spec["firstRow_mm"], 3), "pitch_mm": fixed(spec["pitch_mm"], 2),
            "truePositionZone_mm": fixed(spec["truePositionZone_mm"], 2),
            "wells": len(rows), "withinZone": within,
            "largestDeviation_mm": fixed(worst[0], 3) if worst else None, "largestDeviationWell": worst[1] if worst else None,
            "a1": {"x_mm": fixed(float(a1["x"]), 3), "y_mm": fixed(float(a1["y"]), 3), "fromTopEdge_mm": fixed(model["yDimension"] - float(a1["y"]), 3)},
        },
        "well": {
            "shape": first["shape"], "bottomShape": data.get("groups", [{}])[0].get("metadata", {}).get("wellBottomShape"),
            "depth_mm": fixed(float(first["depth"]), 3), "bottomZ_mm": fixed(float(first["z"]), 3),
            "totalLiquidVolume_uL": fixed(model["capacity"], 0),
            "section": {"shape": shape.kind, "bottom_mm": shape.describe(shape.bottom), "top_mm": shape.describe(shape.top),
                        "measure": "diameter" if shape.kind == "conical" else "side of the square"},
        },
        "notInTheFile": "The plate's material, the liquid class, how far a tip may go into the well, a minimum working volume, and any tolerance: the definition holds one nominal value for each length.",
        "positions": rows,
    }


# ---------------------------------------------------------------- liquid height (LAB-002)


def geometry_table(model: dict) -> dict:
    shape: WellShape = model["shape"]
    rows = []
    for v in TABLE_VOLUMES[model["format"]]:
        bisected = shape.height_bisection(float(v))
        if bisected is None:
            rows.append({"volume_uL": str(v), "height_mm": None, "note": "More than the well holds to its rim."})
            continue
        closed = shape.height_closed_form(float(v))
        if abs(closed - bisected) > HEIGHT_AGREEMENT:
            raise ReferenceMismatch(f"{model['format']} wells, {v} uL: the two height methods disagree")
        rows.append({"volume_uL": str(v), "height_mm": fixed(closed, 3), "belowRim_mm": fixed(shape.rim - closed, 3),
                     "disagreement_mm": f"{abs(closed - bisected):.1e}"})
    return {
        "format": model["format"] + " wells",
        "section": f"{shape.kind} frustum, {shape.describe(shape.bottom)} mm at the bottom to {shape.describe(shape.top)} mm at {fixed(shape.rim, 3)} mm",
        "geometricCapacity_uL": fixed(shape.volume(shape.rim), 1),
        "totalLiquidVolume_uL": fixed(model["capacity"], 0),
        "heightAtTotalLiquidVolume_mm": fixed(shape.liquid_height(model["capacity"]), 3),
        "rimHeight_mm": fixed(shape.rim, 3),
        "heights": rows,
    }


# ---------------------------------------------------------------- serial dilution (LAB-003)


def plan_dilution(model: dict, plan: dict, final_volume: float, factor: float) -> dict:
    """Plans a serial dilution down each listed row and simulates every transfer. A plan that breaks any check is
    refused, with its problems listed, and not simulated."""
    shape: WellShape = model["shape"]
    wells = model["wells"]
    points = int(plan["points"])
    start = int(plan["startColumn"])
    blank = int(plan["blankColumn"])
    rows = list(plan["rows"])
    top, stock = float(plan["top_uM"]), float(plan["stock_uM"])
    pip_min, pip_max = float(plan["pipette"]["min_uL"]), float(plan["pipette"]["max_uL"])
    aspirate = float(plan["aspirateHeightAboveBottom_mm"])
    if factor <= 1:
        raise InputError("the dilution factor must be more than 1")
    transfer = final_volume / (factor - 1)
    fullest = final_volume + transfer
    stock_volume = fullest * top / stock
    diluent_first = fullest - stock_volume
    rim = shape.volume(shape.rim)
    problems: list[str] = []
    if fullest > model["capacity"] + 1e-9:
        problems.append(f"Each series well holds {fixed(fullest, 1)} uL at its fullest, more than the definition's {fixed(model['capacity'], 0)} uL.")
    if fullest > rim + 1e-9:
        problems.append(f"That is more than the well's geometric capacity of {fixed(rim, 1)} uL: it would spill over the rim.")

    def parts(volume: float, what: str) -> list[float]:
        """A volume split into equal pipette loads no larger than the maximum; one below the minimum is a problem."""
        if volume < pip_min - 1e-9:
            problems.append(f"{what}: {fixed(volume, 1)} uL is below the pipette's {fixed(pip_min, 0)} uL minimum.")
            return [volume]
        count = math.ceil(volume / pip_max - 1e-9)
        return [volume / count] * count

    parts(stock_volume, "The stock for the first well")
    parts(transfer, "The transfer")
    summary = {"finalVolume_uL": fixed(final_volume, 1), "dilutionFactor": fixed(factor, 1), "transfer_uL": fixed(transfer, 1),
               "fullest_uL": fixed(fullest, 1), "firstWellStock_uL": fixed(stock_volume, 1), "firstWellDiluent_uL": fixed(diluent_first, 1),
               "capacity_uL": fixed(model["capacity"], 0), "geometricCapacity_uL": fixed(rim, 1)}
    if problems:
        return {**summary, "refused": True, "problems": problems}

    state: dict[str, list[float]] = {}
    steps: list[dict[str, str]] = []
    tip_checks = 0

    def coords(well: str) -> tuple[str, str]:
        return fixed(float(wells[well]["x"]), 3), fixed(float(wells[well]["y"]), 3)

    def move(source: str, destination: str, volume: float, concentration: float = 0.0) -> None:
        nonlocal tip_checks
        source_xyz = ["", "", ""]
        if source in wells:
            vol, amount = state[source]
            if shape.liquid_height(vol) <= aspirate:
                raise ReferenceMismatch(f"{source}: the tip would not be in the liquid at {aspirate} mm")
            tip_checks += 1
            concentration = amount / vol
            state[source] = [vol - volume, amount - volume * concentration]
            x, y = coords(source)
            source_xyz = [x, y, fixed(float(wells[source]["z"]) + aspirate, 3)]
        row = {"step": str(len(steps) + 1), "source": source, "destination": destination, "volume_uL": fixed(volume, 2),
               "source_x_mm": source_xyz[0], "source_y_mm": source_xyz[1], "source_z_mm": source_xyz[2],
               "destination_x_mm": "", "destination_y_mm": "", "destinationVolumeAfter_uL": "", "destinationLiquidHeight_mm": ""}
        if destination in wells:
            vol, amount = state.get(destination, [0.0, 0.0])
            vol, amount = vol + volume, amount + volume * concentration
            if vol > model["capacity"] + 1e-9:
                raise ReferenceMismatch(f"{destination}: {vol} uL is more than the well holds")
            state[destination] = [vol, amount]
            x, y = coords(destination)
            row.update({"destination_x_mm": x, "destination_y_mm": y, "destinationVolumeAfter_uL": fixed(vol, 2),
                        "destinationLiquidHeight_mm": fixed(shape.liquid_height(vol), 3)})
        steps.append(row)

    series = {r: [f"{r}{start + k}" for k in range(points)] for r in rows}
    for r in rows:
        for part in parts(diluent_first, "diluent"):
            move("diluent reservoir", series[r][0], part, 0.0)
        for part in parts(stock_volume, "stock"):
            move("stock tube", series[r][0], part, stock)
    for r in rows:
        for well in series[r][1:] + [f"{r}{blank}"]:
            for part in parts(final_volume, "diluent"):
                move("diluent reservoir", well, part, 0.0)
    for r in rows:
        for a, b in zip(series[r], series[r][1:]):
            for part in parts(transfer, "transfer"):
                move(a, b, part)
    for r in rows:
        for part in parts(transfer, "transfer"):
            move(series[r][-1], "waste", part)

    plate_map = []
    worst = 0.0
    for r in rows:
        for k, well in enumerate(series[r] + [f"{r}{blank}"]):
            vol, amount = state[well]
            if abs(vol - final_volume) > 1e-9:
                raise ReferenceMismatch(f"{well} ends with {vol} uL, not {final_volume}")
            is_blank = well == f"{r}{blank}"
            closed = 0.0 if is_blank else top / factor ** k
            balance = amount / vol
            if is_blank:
                if balance != 0.0:
                    raise ReferenceMismatch(f"{well}: the blank is not blank")
            else:
                relative = abs(balance - closed) / closed
                if relative > CONCENTRATION_AGREEMENT:
                    raise ReferenceMismatch(f"{well}: mass balance {balance} and closed form {closed} disagree")
                worst = max(worst, relative)
            x, y = coords(well)
            plate_map.append({"well": well, "role": "blank" if is_blank else f"point {k + 1}", "concentration_uM": fixed(closed, 6),
                              "massBalance_uM": fixed(balance, 6), "volume_uL": fixed(vol, 2), "liquidHeight_mm": fixed(shape.liquid_height(vol), 3),
                              "x_mm": x, "y_mm": y})
    return {**summary, "refused": False, "problems": [], "steps": steps, "plateMap": plate_map, "tipChecks": tip_checks,
            "largestRelativeDisagreement": f"{worst:.1e}", "lowest_uM": fixed(top / factor ** (points - 1), 6)}


# ---------------------------------------------------------------- the run


def build(folder: Path, out: Path) -> None:
    names = [PLATE_96, PLATE_384, LICENSE, NOTICE, PLAN]
    raws: dict[str, bytes] = {}
    for name in names:
        path = folder / name
        try:
            raws[name] = path.read_bytes()
        except OSError as error:
            raise InputError(f"{name}: cannot read {path}: {error}") from error
    if b"Apache License" not in raws[LICENSE] or b"Opentrons" not in raws[NOTICE]:
        raise InputError("the Opentrons licence or notice is not the expected text")

    checks = reference_checks()

    models = {}
    inspections = []
    for name in [PLATE_96, PLATE_384]:
        data = load_definition(raws[name], name)
        model = plate_model(data, name)
        models[model["format"]] = model
        inspections.append(inspect_plate(model, name, hashlib.sha256(raws[name]).hexdigest()))

    geometry = [geometry_table(models["96"]), geometry_table(models["384"])]

    try:
        plan = json.loads(raws[PLAN].decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise InputError(f"{PLAN}: not UTF-8 JSON: {error}") from error
    for key in ["plate", "stock_uM", "top_uM", "dilutionFactor", "points", "rows", "startColumn", "blankColumn", "finalVolume_uL", "pipette", "aspirateHeightAboveBottom_mm"]:
        if key not in plan:
            raise InputError(f"{PLAN}: no '{key}'")
    if plan["plate"] != PLATE_96:
        raise InputError(f"{PLAN}: the plan is written for {PLATE_96}")
    main = plan_dilution(models["96"], plan, float(plan["finalVolume_uL"]), float(plan["dilutionFactor"]))
    if main["refused"]:
        raise ReferenceMismatch("the pathway's own plan breaks a check: " + " ".join(main["problems"]))

    # Randori: each card changes one assumption.
    m96 = models["96"]
    a1 = m96["wells"]["A1"]
    typed_y = FORMATS["96"]["firstRow_mm"]
    landed = min(m96["ordered"], key=lambda w: math.hypot(float(m96["wells"][w]["x"]) - float(a1["x"]), float(m96["wells"][w]["y"]) - typed_y))
    shape96: WellShape = m96["shape"]
    v_card = float(plan["finalVolume_uL"])
    frustum = shape96.liquid_height(v_card)
    cylinder = v_card / (math.pi * shape96.top ** 2)
    larger = plan_dilution(m96, plan, 200.0, float(plan["dilutionFactor"]))
    same_384 = plan_dilution(models["384"], plan, float(plan["finalVolume_uL"]), float(plan["dilutionFactor"]))
    scaled_384 = plan_dilution(models["384"], plan, 40.0, float(plan["dilutionFactor"]))
    cards = {
        "A": {"title": "The standard's distance typed in as the y coordinate", "change": f"A1's y set to {fixed(typed_y, 2)} mm, ANSI/SLAS 4's distance from the top edge, in a frame that measures y from the front.",
              "intendedWell": "A1", "landsOn": landed, "error_mm": fixed(abs(float(a1["y"]) - typed_y), 2)},
        "B": {"title": "A final volume of 200 uL instead of 150", "change": "The same twofold series, with 200 uL left in every well.",
              "refused": larger["refused"], "transfer_uL": larger["transfer_uL"], "fullest_uL": larger["fullest_uL"], "problems": larger["problems"]},
        "C": {"title": "The same plan on the 384-well plate", "change": "The definition swapped for the 384-well plate; then the volume scaled down to 40 uL to fit.",
              "sameVolume": {"refused": same_384["refused"], "fullest_uL": same_384["fullest_uL"], "problems": same_384["problems"]},
              "scaled": {"finalVolume_uL": scaled_384["finalVolume_uL"], "refused": scaled_384["refused"], "fullest_uL": scaled_384["fullest_uL"],
                         "firstWellStock_uL": scaled_384["firstWellStock_uL"], "problems": scaled_384["problems"]}},
        "D": {"title": "The well treated as a cylinder of its top diameter", "change": f"Liquid height of {fixed(v_card, 0)} uL from V / (pi r_top^2) instead of the frustum.",
              "frustumHeight_mm": fixed(frustum, 3), "cylinderHeight_mm": fixed(cylinder, 3), "difference_mm": fixed(frustum - cylinder, 3)},
    }

    if out.exists():
        shutil.rmtree(out)
    (out / "randori").mkdir(parents=True)

    def write_json(name: str, value: object) -> None:
        (out / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    write_json("reference-checks.json", {
        "source": "ANSI/SLAS 1-2004 (R2012), Microplates - Footprint Dimensions, and ANSI/SLAS 4-2004 (R2012), Microplates - Well Positions (SLAS, free to read; cited, not copied): every millimetre value printed with its inches, and the dimensions printed in the figures of ANSI/SLAS 4",
        "passed": len(checks), "failed": 0, "checks": checks,
    })
    write_json("inspection.json", {"standards": {"footprint": FOOTPRINT, "wellPositions": FORMATS}, "plates": inspections})
    write_json("geometry.json", {"method": "Volume to height h of a frustum section by the prismatoid formula V = h/6 (A0 + 4 A(h/2) + A(h)); the height of a volume by a cube root of V = c (s(h)^3 - s0^3) / (3k) and, separately, by bisection on the formula; the two must agree within 1e-9 mm. Microlitres equal cubic millimetres.",
                                 "plates": geometry})
    steps = main.pop("steps")
    plate_map = main.pop("plateMap")
    write_json("dilution.json", {"plan": {key: plan[key] for key in ["stock_uM", "top_uM", "dilutionFactor", "points", "rows", "startColumn", "blankColumn", "finalVolume_uL", "pipette", "aspirateHeightAboveBottom_mm"]},
                                 "result": {**main, "steps": len(steps), "series": len(plan["rows"])},
                                 "method": "Transfer t = V / (f - 1) from each well to the next, so every well ends with V at 1/f of the one before; the first well is made up to V + t at the top concentration from stock and diluent, and t is removed from the last well to waste. Concentrations by the closed form C1 / f^k and, separately, by tracking the amount moved in each simulated transfer; the two must agree within 1e-9 (relative)."})
    for name, table in [("worklist.csv", steps), ("plate-map.csv", plate_map)]:
        buffer = io.StringIO()
        writer = csv.DictWriter(buffer, fieldnames=list(table[0].keys()), lineterminator="\n")
        writer.writeheader()
        writer.writerows(table)
        (out / name).write_text(buffer.getvalue(), encoding="utf-8")
    write_json("randori/cards.json", cards)

    p96, p384 = inspections
    lines = [
        "# Biotechnology and lab automation pathway results",
        "",
        "Computed by tools/lab_pathway.py on two open labware definitions, in simulation only. No plate was filled,",
        "no robot moved and no liquid was handled. Nothing here is a validated method, an assay or a biosafety assessment.",
        "",
        f"- Published values: {len(checks)} of {len(checks)} printed in ANSI/SLAS 1 and ANSI/SLAS 4 reproduced.",
        f"- 96-well definition: footprint {p96['footprint'][0]['definition_mm']} by {p96['footprint'][1]['definition_mm']} mm; {p96['wellPositions']['withinZone']} of {p96['wellPositions']['wells']} well centres within the true-position zone, largest deviation {p96['wellPositions']['largestDeviation_mm']} mm.",
        f"- 384-well definition: footprint {p384['footprint'][0]['definition_mm']} by {p384['footprint'][1]['definition_mm']} mm; {p384['wellPositions']['withinZone']} of {p384['wellPositions']['wells']} well centres within the zone, largest deviation {p384['wellPositions']['largestDeviation_mm']} mm.",
        f"- Well capacity by geometry: {geometry[0]['geometricCapacity_uL']} uL (96, definition {geometry[0]['totalLiquidVolume_uL']} uL) and {geometry[1]['geometricCapacity_uL']} uL (384, definition {geometry[1]['totalLiquidVolume_uL']} uL).",
        f"- Serial dilution: {len(plan['rows'])} series of {plan['points']} points, {main['dilutionFactor']}-fold from {fixed(float(plan['top_uM']), 1)} uM to {main['lowest_uM']} uM, {len(steps)} transfers, fullest well {main['fullest_uL']} uL; closed form and mass balance agree within {main['largestRelativeDisagreement']}.",
        f"- Randori cards: A lands on {cards['A']['landsOn']} ({cards['A']['error_mm']} mm off); B refused ({larger['fullest_uL']} uL); C refused at 150 uL and at 40 uL; D {cards['D']['difference_mm']} mm.",
        "",
    ]
    (out / "summary.md").write_text("\n".join(lines), encoding="utf-8")

    outputs = sorted(p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()) + ["manifest.json"]
    write_json("manifest.json", {
        "script": "tools/lab_pathway.py",
        "python": f"{sys.version_info.major}.{sys.version_info.minor}",
        "inputs": {name: hashlib.sha256(raw).hexdigest() for name, raw in sorted(raws.items())},
        "method": {
            "referenceChecks": "ANSI/SLAS 1-2004 (R2012) and ANSI/SLAS 4-2004 (R2012): printed millimetre values converted to the printed inches, and the derived dimensions of ANSI/SLAS 4 Figures 1 and 2",
            "wellPositions": "Each well centre's distance from the left edge (x) and the top edge (yDimension - y) against ANSI/SLAS 4; inside the true-position zone when the distance to the standard's position is at most half the zone's diameter",
            "liquidHeight": "Prismatoid volume of the definition's innerLabwareGeometry section; height by cube root and by bisection, agreeing within 1e-9 mm",
            "serialDilution": "Transfer V / (f - 1) down each row; every step simulated; concentration by closed form and by mass balance, agreeing within 1e-9 relative",
            "units": "millimetres, microlitres (cubic millimetres) and micromoles per litre",
        },
        "outputs": sorted(outputs),
    })


def main(argv: list[str]) -> int:
    if len(argv) != 3:
        print("usage: lab_pathway.py <pathway folder> <output folder>", file=sys.stderr)
        return 2
    try:
        build(Path(argv[1]), Path(argv[2]))
    except ReferenceMismatch as error:
        print(f"reference check failed, nothing written: {error}", file=sys.stderr)
        return 1
    except InputError as error:
        print(f"input error, nothing written: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
