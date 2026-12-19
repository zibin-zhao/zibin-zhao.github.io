import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.use({ storageState: { cookies: [], origins: [] } });

const root = (page: Page) => page.locator('[data-lanting]');
const note = (page: Page) => page.locator('[data-intro-note]');
const seen = (page: Page) => page.evaluate(() => localStorage.getItem('lanting-intro-seen'));

for (const [path, text] of [
  ['/', 'The darker words open my research, projects and CV.'],
  ['/zh/', '颜色变深的字都能点开：研究、项目、履历。'],
] as const) {
  test(`${path}: first visit highlights the entries with one note, then restores the original`, async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto(path);
    await expect(note(page)).toBeVisible();
    await expect(note(page)).toContainText(text);
    await expect(root(page)).toHaveAttribute('data-revealed', 'true');
    await expect(page.locator('[data-past-entry]')).toBeHidden();
    await expect(page.locator('[data-reveal-status]')).toContainText(text);
    expect(await seen(page)).toBe('1');
    const results = await new AxeBuilder({ page })
      .include('[data-intro-note]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.clock.runFor(6500);
    await expect(note(page)).toBeHidden();
    await expect(root(page)).toHaveAttribute('data-revealed', 'false');
    await expect(page.locator('[data-reveal]')).toHaveAttribute('aria-pressed', 'false');

    await page.reload();
    await page.clock.runFor(6500);
    await expect(note(page)).toBeHidden();
    await expect(root(page)).not.toHaveAttribute('data-revealed', 'true');
  });
}

test('interacting during the introduction ends the note and keeps Highlight on', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  await page.keyboard.press('Tab');
  await page.clock.runFor(500);
  await expect(note(page)).toBeHidden();
  await expect(root(page)).toHaveAttribute('data-revealed', 'true');
  await expect(page.locator('[data-past-entry]')).toBeVisible();
  await page.clock.runFor(7000);
  await expect(root(page)).toHaveAttribute('data-revealed', 'true');
});

test('a shared reading link opens directly and leaves the introduction for later', async ({
  page,
}) => {
  await page.goto('/#read-about');
  await expect(page.locator('[data-paper-reader]')).toBeVisible();
  await expect(note(page)).toBeHidden();
  expect(await seen(page)).toBeNull();
});

test('the note stays inside the viewport and clear of the 一觀 button', async ({ page }) => {
  await page.clock.install();
  await page.goto('/zh/');
  await expect(note(page)).toBeVisible();
  const [box, button, viewport] = await Promise.all([
    note(page).boundingBox(),
    page.locator('[data-reveal]').boundingBox(),
    page.evaluate(() => ({ width: innerWidth, height: innerHeight })),
  ]);
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
  const overlaps =
    box!.x < button!.x + button!.width &&
    button!.x < box!.x + box!.width &&
    box!.y < button!.y + button!.height &&
    button!.y < box!.y + box!.height;
  expect(overlaps).toBe(false);
});
