import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

// The customer view (hypervoid/admiral#123): every publish is followed by the read-only suite on the live site.
type Job = { stage: string; needs: unknown; rules: { if?: string }[]; allow_failure?: boolean };
const ci = parse(readFileSync('.gitlab-ci.yml', 'utf8'), { logLevel: 'error' }) as {
  'e2e:production': Job;
  publish_github_pages: Job;
};

describe('production e2e in CI', () => {
  const live = ci['e2e:production'];
  const publish = ci.publish_github_pages;

  it('runs in every pipeline that publishes, after the live site serves the build', () => {
    expect(live.needs).toEqual([{ job: 'publish_github_pages', optional: true, artifacts: false }]);
    expect(live.stage).toBe(publish.stage);
    const published = publish.rules.filter((rule) => rule.if);
    expect(published.length).toBeGreaterThan(0);
    for (const rule of published) expect(live.rules).toContainEqual(rule);
  });

  it('still runs alone by hand, and a red run is a red pipeline', () => {
    expect(live.rules).toContainEqual({ if: '$PRODUCTION_E2E == "true"' });
    expect(live.allow_failure).toBeUndefined();
  });
});
