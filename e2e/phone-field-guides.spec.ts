import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { commandsOf, FIELD_GUIDES } from '../src/data/phone-field-guides';

for (const guide of FIELD_GUIDES) {
  test(`${guide.title}: every kata and command label shows on a 320 px phone`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 720 } });
    try {
      const page = await context.newPage();
      await page.goto(guide.kataPage);
      await expect(page.locator('[data-field-kata]')).toHaveCount(guide.katas.length);
      const commands = commandsOf(guide);
      await expect(page.locator('[data-command]')).toHaveCount(commands.length);
      const unverified = commands.filter((command) => !command.verified).length;
      await expect(page.locator('[data-verified="no"]')).toHaveCount(unverified);
      await expect(page.locator('[data-verified="no"] .tag-unverified', { hasText: 'Not verified' })).toHaveCount(unverified);
      await expect(page.locator('[data-verification-summary]')).toContainText(`of ${commands.length} commands verified`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    } finally {
      await context.close();
    }
  });

  test(`${guide.title}: the article loads on a phone and links to its katas`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 720 } });
    try {
      const page = await context.newPage();
      await page.goto(guide.article);
      await expect(page.getByRole('heading', { level: 1, name: guide.title })).toBeVisible();
      await expect(page.getByText('not verified', { exact: false }).first()).toBeVisible();
      await expect(page.locator(`main a[href="${guide.kataPage}"]`).first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    } finally {
      await context.close();
    }
  });

  test(`${guide.title}: the kata page has no serious accessibility violations`, async ({ page }) => {
    await page.goto(guide.kataPage);
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(report.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
}
