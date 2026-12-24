import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The e2e jobs run in mcr.microsoft.com/playwright:v<version>-noble with PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD, so the
// browsers come only from the image. If @playwright/test in the lock moves without the image, every e2e test fails at
// browserType.launch ("Executable doesn't exist"). That happened on 2026-12-07: Renovate's lock file maintenance
// (!224) took the caret range ^1.64.1 to 1.65.2 while the image stayed on v1.64.1 (Curiosity-Corp/overview#11).
// These tests hold the npm package, the lock and every CI image to one version, and keep Renovate moving them in one MR.

const ROOT = process.cwd();
const IMAGE = /mcr\.microsoft\.com\/playwright:v(\d+\.\d+\.\d+)-noble/g;

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
  devDependencies?: Record<string, string>;
  dependencies?: Record<string, string>;
};
const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8')) as {
  packages: Record<string, { version?: string }>;
};
const renovate = JSON.parse(readFileSync(join(ROOT, 'renovate.json'), 'utf8')) as {
  packageRules?: { matchPackageNames?: string[]; matchDepNames?: string[]; groupName?: string }[];
};

const ciFiles = [
  '.gitlab-ci.yml',
  ...readdirSync(join(ROOT, '.gitlab/ci'))
    .filter((name) => name.endsWith('.yml'))
    .map((name) => `.gitlab/ci/${name}`),
];
const images = ciFiles.flatMap((path) =>
  [...readFileSync(join(ROOT, path), 'utf8').matchAll(IMAGE)].map((match) => ({ path, version: match[1] })),
);

const declared = pkg.devDependencies?.['@playwright/test'] ?? pkg.dependencies?.['@playwright/test'] ?? '';

describe('Playwright runner and CI image', () => {
  it('pins @playwright/test to an exact version, so lock file maintenance cannot move it alone', () => {
    expect(declared).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('locks @playwright/test, playwright and playwright-core at that version', () => {
    for (const name of ['@playwright/test', 'playwright', 'playwright-core']) {
      expect(lock.packages[`node_modules/${name}`]?.version, name).toBe(declared);
    }
  });

  it('runs every e2e job in the Playwright image of that version', () => {
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      expect(image.version, image.path).toBe(declared);
    }
  });

  it('has Renovate move the npm package and the image in one group', () => {
    const rule = (renovate.packageRules ?? []).find(
      (r) =>
        (r.matchPackageNames ?? []).includes('@playwright/test') &&
        (r.matchPackageNames ?? []).includes('mcr.microsoft.com/playwright'),
    );
    expect(rule?.groupName).toBeTruthy();
  });
});
