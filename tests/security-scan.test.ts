import { readFileSync } from 'node:fs';
import { optimize } from 'svgo';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

// Secret scan and dependency audit (developerdojo#143). Both jobs come from DroidOpsInc/launch-sequence, where they
// are advisory by default: gitleaks only warns, the audit only gates HIGH and above and skips dev packages, and it
// may fail on a merge request without failing the pipeline. These tests hold the settings that make them block.

type Job = {
  extends?: string;
  needs?: unknown[];
  variables?: Record<string, string>;
  rules?: unknown[];
  allow_failure?: boolean;
  script?: unknown;
};

const ci = parse(readFileSync('.gitlab-ci.yml', 'utf8'), { logLevel: 'error' }) as {
  include: { project: string; ref: string; file: string | string[] }[];
  stages: string[];
} & Record<string, unknown>;
const job = (name: string): Job => ci[name] as Job;

describe('security scans in CI', () => {
  it('takes both templates from launch-sequence at one release tag', () => {
    const shared = ci.include.filter((entry) => entry.project === 'DroidOpsInc/launch-sequence');
    expect(shared.flatMap((entry) => entry.file).sort()).toEqual(['/jobs/dependency-scan.yml', '/jobs/sast.yml']);
    for (const entry of shared) expect(entry.ref).toMatch(/^v\d+\.\d+\.\d+$/);
  });

  it.each([
    ['secret_scan', '.sast:scan', 'security'],
    ['dependency_audit', '.dependency:scan', 'supply-chain'],
  ])('%s uses the shared script and blocks every merge request and branch pipeline', (name, template, stage) => {
    expect(job(name).extends).toBe(template);
    expect(job(name).script, 'no script of our own').toBeUndefined();
    expect(job(name).needs).toEqual([]);
    expect(ci.stages).toContain(stage);
    // The skip for production e2e pipelines, then always: no allow_failure, no manual, no path filter.
    expect(job(name).rules).toHaveLength(2);
    expect(job(name).rules?.[1]).toEqual({ when: 'on_success' });
    expect(job(name).allow_failure).toBeUndefined();
  });

  it('fails on a secret', () => {
    expect(job('secret_scan').variables).toMatchObject({ GITLEAKS_STRICT: 'true' });
  });

  it('keeps the default secret rules and ties every waiver to one file, a match, a reason and an end date', () => {
    const toml = readFileSync('.gitleaks.toml', 'utf8');
    expect(toml).toMatch(/^\[extend\]\nuseDefault = true$/m);
    expect(toml, 'no global allowlist').not.toMatch(/^\[\[?allowlists?\]\]?$/m);
    const waivers = toml.split('[[rules.allowlists]]').slice(1);
    expect(waivers.length).toBeGreaterThan(0);
    for (const waiver of waivers) {
      expect(waiver).toMatch(/^description = ".+Review by \d{4}-\d{2}-\d{2}\."$/m);
      expect(waiver).toMatch(/^condition = "AND"$/m);
      expect(waiver).toMatch(/^paths = \['''\^[^*,]+\$'''\]$/m);
      expect(waiver).toMatch(/^regexes = \['''.+'''\]$/m);
    }
  });

  it('fails on a medium or worse flaw in runtime and build packages', () => {
    expect(job('dependency_audit').variables).toMatchObject({ DEP_SCAN_SEVERITY: 'MEDIUM', TRIVY_INCLUDE_DEV_DEPS: 'true' });
  });
});

// package.json overrides css-select and css-what for svgo (Astro's SVG optimiser) past the flawed releases, so hold
// the selector behaviour svgo takes from them.
describe('svgo with the overridden selector packages', () => {
  it('still matches CSS selectors', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>g > .a{fill:red}</style><g><path class="a" d="M0 0h5v5z"/><path d="M5 5h5v5z"/></g></svg>';
    const out = optimize(svg, { plugins: [{ name: 'inlineStyles', params: { onlyMatchedOnce: false } }] }).data;
    expect(out).toContain('<path d="M0 0h5v5z" style="fill:red"/>');
    expect(out).toContain('<path d="M5 5h5v5z"/>');
    expect(out).not.toContain('<style>');
  });
});
