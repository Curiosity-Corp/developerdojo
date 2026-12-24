import { expect, test } from '@playwright/test';

// The biotechnology and lab automation pathway hub (#93): its results come from the CI-computed files, and every
// file it offers is served.
test('the biotechnology pathway shows its reference checks, plates, heights, dilution and Randori, and serves its files', async ({ page, request }) => {
  await page.goto('/katas/biotechnology-pathway/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('From an open labware definition to a checked dilution worklist');
  await expect(page.locator('[data-lab-notice]')).toContainText('Simulation only');
  await expect(page.locator('[data-reference-total]')).toHaveText('35 of 35');
  await expect(page.locator('[data-within="96 wells"]')).toHaveText('96 of 96');
  await expect(page.locator('[data-within="384 wells"]')).toHaveText('384 of 384');
  await expect(page.locator('[data-deviation="96 wells"]')).toContainText('0.014 mm');
  await expect(page.locator('[data-capacity="96 wells"]')).toHaveText('365.6 µL');
  await expect(page.locator('[data-heights="96 wells"]')).toContainText('150 µL: 4.578 mm');
  await expect(page.locator('[data-dilution="transfer"]')).toHaveText('150.0 µL');
  await expect(page.locator('[data-dilution="steps"]')).toHaveText('57');
  await expect(page.locator('[data-dilution="lowest"]')).toHaveText('0.781250 µM');
  await expect(page.locator('[data-randori-card="A"]')).toContainText('63.00 mm');
  await expect(page.locator('[data-randori-card="D"]')).toContainText('0.517 mm');
  const evidence = page.locator('[data-sector-pack="biotechnology"]');
  await expect(evidence.locator('[data-evidence="verified"]')).toContainText('9cf28f1375e2…');
  await expect(evidence.locator('[data-evidence="verified"]')).not.toContainText('{');
  for (const id of ['lab-001-inspect-labware-definition', 'lab-002-well-volume-and-height', 'lab-003-serial-dilution-worklist', 'lab-r01-randori']) {
    await expect(page.locator(`a[href="/katas/${id}"]`).first()).toBeVisible();
  }
  const files = await page.locator('a[href^="/examples/biotechnology-pathway/"]').evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href') ?? ''))]);
  expect(files.length).toBeGreaterThanOrEqual(12);
  for (const href of files) expect((await request.get(href)).status(), href).toBe(200);
});

test('a lab automation recipe page links back to the pathway and its evidence', async ({ page }) => {
  await page.goto('/katas/lab-003-serial-dilution-worklist/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('serial dilution worklist');
  await expect(page.locator('a[href="/katas/biotechnology-pathway"]').first()).toBeVisible();
});
