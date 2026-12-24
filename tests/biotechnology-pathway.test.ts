import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ciPython } from './ci-python';

// The biotechnology and lab automation pathway (#93). tools/lab_pathway.py computes everything under generated/,
// and the CI job biotechnology_pathway recomputes it and fails on any difference. These tests pin what the page
// and recipes claim.

const EX = 'public/examples/biotechnology-pathway';
const GEN = join(EX, 'generated');
const json = <T>(path: string): T => JSON.parse(readFileSync(join(GEN, path), 'utf8')) as T;
const sha256 = (path: string) => createHash('sha256').update(readFileSync(join(EX, path))).digest('hex');
const PINNED = {
  'inputs/corning-384-wellplate-112ul-flat.json': '78d2dc1cbd5c83560ee507044107ff2f4aa83fe049e85d95e3b8942cbc0d9609',
  'inputs/corning-96-wellplate-360ul-flat.json': '9cf28f1375e2ca15d4185ef55d96d9b96d5041a385e00fa4bfc8ec0820146797',
  'inputs/opentrons-LICENSE.txt': 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30',
  'inputs/opentrons-NOTICE.txt': '8b117ce25bb61da1d74fff810a029eb7f9e9c984c5add442202c4a8226b3c291',
  'scenario/dilution-plan.json': '453722704aed5a9f07e0febf69f4a0662eb06b8aea122f48b3fb991f7241b116',
};

interface Check { source: string; quantity: string; printed: string; computed: string; pass: boolean }
interface Footprint { dimension: string; definition_mm: string; standard_mm: string; deviation_mm: string; withinTolerance: boolean }
interface WellPositions { wells: number; withinZone: number; largestDeviation_mm: string; largestDeviationWell: string; a1: { x_mm: string; y_mm: string; fromTopEdge_mm: string } }
interface Plate { format: string; definitionVersion: number; footprint: Footprint[]; wellPositions: WellPositions }
interface Height { volume_uL: string; height_mm: string; disagreement_mm: string }
interface Geometry { format: string; geometricCapacity_uL: string; totalLiquidVolume_uL: string; heightAtTotalLiquidVolume_mm: string; heights: Height[] }

describe('biotechnology pathway files', () => {
  it('serves the two plate definitions, their licence and notice and the plan unchanged, at the hashes the manifest records', () => {
    const inputs = json<{ inputs: Record<string, string> }>('manifest.json').inputs;
    expect(inputs).toEqual(PINNED);
    for (const [path, hash] of Object.entries(PINNED)) expect(sha256(path), path).toBe(hash);
    expect(readFileSync(join(EX, 'inputs/opentrons-LICENSE.txt'), 'utf8')).toMatch(/Apache License\s+Version 2\.0/);
  });

  it('lists every generated file in the manifest', () => {
    const manifest = json<{ outputs: string[]; python: string }>('manifest.json');
    expect(manifest.python).toBe(ciPython('biotechnology_pathway'));
    expect(manifest.outputs).toEqual(['dilution.json', 'geometry.json', 'inspection.json', 'manifest.json', 'plate-map.csv', 'randori/cards.json', 'reference-checks.json', 'summary.md', 'worklist.csv']);
    for (const output of manifest.outputs) expect(() => readFileSync(join(GEN, output)), output).not.toThrow();
  });

  it('reproduces every value printed in ANSI/SLAS 1 and ANSI/SLAS 4 that the checks rely on', () => {
    const result = json<{ passed: number; failed: number; checks: Check[] }>('reference-checks.json');
    expect([result.passed, result.failed, result.checks.length]).toEqual([35, 0, 35]);
    for (const check of result.checks) expect(check.pass, `${check.source} ${check.quantity}`).toBe(true);
  });

  it('checks both footprints and every well centre against the standards, as LAB-001 asks', () => {
    const plates = json<{ plates: Plate[] }>('inspection.json').plates;
    expect(plates.map((plate) => [plate.format, plate.definitionVersion])).toEqual([['96 wells', 5], ['384 wells', 5]]);
    for (const plate of plates) {
      expect(plate.footprint.map((f) => [f.dimension, f.definition_mm, f.deviation_mm, f.withinTolerance]), plate.format).toEqual([
        ['length', '127.76', '0.00', true],
        ['width', '85.47', '-0.01', true],
      ]);
    }
    expect(plates.map((plate) => [plate.wellPositions.wells, plate.wellPositions.withinZone, plate.wellPositions.largestDeviation_mm, plate.wellPositions.largestDeviationWell])).toEqual([
      [96, 96, '0.014', 'A1'],
      [384, 384, '0.010', 'A1'],
    ]);
    expect(plates.map((plate) => plate.wellPositions.a1)).toEqual([
      { x_mm: '14.370', y_mm: '74.240', fromTopEdge_mm: '11.230' },
      { x_mm: '12.120', y_mm: '76.480', fromTopEdge_mm: '8.990' },
    ]);
  });

  it('computes the capacities and liquid heights LAB-002 quotes, two methods agreeing', () => {
    const plates = json<{ plates: Geometry[] }>('geometry.json').plates;
    expect(plates.map((g) => [g.format, g.geometricCapacity_uL, g.totalLiquidVolume_uL, g.heightAtTotalLiquidVolume_mm])).toEqual([
      ['96 wells', '365.6', '360', '10.516'],
      ['384 wells', '114.3', '112', '11.258'],
    ]);
    expect(plates[0]?.heights.find((h) => h.volume_uL === '150')?.height_mm).toBe('4.578');
    expect(plates[1]?.heights.find((h) => h.volume_uL === '40')?.height_mm).toBe('4.843');
    for (const g of plates) for (const h of g.heights) expect(Number(h.disagreement_mm), `${g.format} ${h.volume_uL}`).toBeLessThan(1e-9);
  });

  it('plans and simulates the dilution LAB-003 quotes, every check passing', () => {
    const result = json<{ result: Record<string, unknown> }>('dilution.json').result;
    expect(result).toMatchObject({
      transfer_uL: '150.0', fullest_uL: '300.0', firstWellStock_uL: '30.0', firstWellDiluent_uL: '270.0',
      refused: false, problems: [], steps: 57, tipChecks: 24, lowest_uM: '0.781250', series: 3,
    });
    expect(Number(result.largestRelativeDisagreement)).toBeLessThan(1e-9);
    const worklist = readFileSync(join(GEN, 'worklist.csv'), 'utf8').trim().split('\n');
    expect(worklist).toHaveLength(58);
    const plateMap = readFileSync(join(GEN, 'plate-map.csv'), 'utf8').trim().split('\n');
    expect(plateMap).toHaveLength(28);
    for (const row of plateMap.slice(1)) expect(row.split(',')[4], row).toBe('150.00');
  });

  it('recomputes the four Randori cards', () => {
    const cards = json<{
      A: { landsOn: string; error_mm: string };
      B: { refused: boolean; fullest_uL: string };
      C: { sameVolume: { refused: boolean }; scaled: { refused: boolean; firstWellStock_uL: string } };
      D: { frustumHeight_mm: string; cylinderHeight_mm: string; difference_mm: string };
    }>('randori/cards.json');
    expect([cards.A.landsOn, cards.A.error_mm]).toEqual(['H1', '63.00']);
    expect([cards.B.refused, cards.B.fullest_uL]).toEqual([true, '400.0']);
    expect([cards.C.sameVolume.refused, cards.C.scaled.refused, cards.C.scaled.firstWellStock_uL]).toEqual([true, true, '8.0']);
    expect([cards.D.frustumHeight_mm, cards.D.cylinderHeight_mm, cards.D.difference_mm]).toEqual(['4.578', '4.061', '0.517']);
  });

  it('says it is simulation only and not a validated method, names the pending reviews, and carries no email address', () => {
    for (const path of ['README.md', 'tools/lab_pathway.py', 'tools/fetch_input.py', 'generated/summary.md', 'scenario/dilution-plan.json']) {
      expect(readFileSync(join(EX, path), 'utf8'), path).not.toMatch(/@[a-z0-9-]+\.[a-z]/i);
    }
    for (const path of ['README.md', 'generated/summary.md']) {
      const text = readFileSync(join(EX, path), 'utf8');
      expect(text, path).toMatch(/simulation\s+only/i);
      expect(text, path).toMatch(/nothing\s+here\s+is\s+a\s+validated/i);
    }
    const readme = readFileSync(join(EX, 'README.md'), 'utf8');
    expect(readme).toMatch(/ISO 8655[\s\S]{0,80}named\s+only/);
    expect(readme).toMatch(/being prepared/);
  });
});
