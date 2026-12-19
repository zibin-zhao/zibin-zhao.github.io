import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.use({ storageState: { cookies: [], origins: [] } });

const root = (page: Page) => page.locator('[data-lanting]');
const note = (page: Page) => page.locator('[data-intro-note]');
const seen = (page: Page) => page.evaluate(() => localStorage.getItem('lanting-intro-seen'));

for (const [path, text] of [
  ['/', 'The darker characters open my research, projects, and CV.'],
  ['/zh/', '点深色的字，看研究、项目和履历。'],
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

    await page.clock.runFor(9500);
    await expect(note(page)).toBeHidden();
    await expect(root(page)).toHaveAttribute('data-revealed', 'false');
    await expect(page.locator('[data-reveal]')).toHaveAttribute('aria-pressed', 'false');

    await page.reload();
    await page.clock.runFor(9500);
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
  await page.clock.runFor(10000);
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

test('the note holds for nine seconds and leaves without a fade under reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  await page.clock.runFor(8500);
  await expect(note(page)).toBeVisible();
  await page.clock.runFor(10);
  // Read once, without auto-retry: a 400 ms fade would still show the note here.
  await page.clock.runFor(500);
  expect(await note(page).evaluate((el) => (el as HTMLElement).hidden)).toBe(true);
  await expect(root(page)).toHaveAttribute('data-revealed', 'false');
});

test('a skipped introduction appears on the next plain visit', async ({ page }) => {
  await page.goto('/#collection');
  await expect(page.locator('[data-paper-reader]')).toBeVisible();
  await expect(note(page)).toBeHidden();
  await page.goto('/zh/');
  await expect(note(page)).toBeVisible();
});

test('pressing 一觀 during the introduction switches Highlight off as usual', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  await page.locator('[data-reveal]').click();
  await page.clock.runFor(500);
  await expect(note(page)).toBeHidden();
  await expect(page.locator('[data-reveal]')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-past-entry]')).toBeHidden();
});

test('words beneath the note stay usable in short landscape', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  const covered = await page.evaluate(() => {
    const box = document.querySelector('[data-intro-note]')!.getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>('[data-fragment]')]
      .map((fragment) => {
        const r = fragment.getBoundingClientRect();
        return { id: fragment.dataset.fragment!, x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })
      .filter((c) => c.x > box.left && c.x < box.right && c.y > box.top && c.y < box.bottom);
  });
  expect(covered.length).toBeGreaterThan(0);
  const target = covered[0]!;
  expect(
    await page.evaluate(
      ({ x, y }) =>
        (document.elementFromPoint(x, y) as HTMLElement).closest('[data-fragment]') !== null,
      target,
    ),
  ).toBe(true);
  await page.mouse.click(target.x, target.y);
  await expect(page.locator('[data-paper-reader]')).toBeVisible();
});

test('hovering a darker word keeps the ink on beneath the pointer', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Hover applies to a fine pointer.');
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  const box = (await page.locator('[data-fragment]').first().boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.clock.runFor(10000);
  await expect(note(page)).toBeHidden();
  await expect(root(page)).toHaveAttribute('data-revealed', 'true');
});

test('a page opened in a background tab waits until it is shown', async ({ page }) => {
  await page.addInitScript(() => {
    let state: DocumentVisibilityState = 'hidden';
    Object.defineProperty(document, 'visibilityState', { get: () => state });
    (window as unknown as { showPage: () => void }).showPage = () => {
      state = 'visible';
      document.dispatchEvent(new Event('visibilitychange'));
    };
  });
  await page.clock.install();
  await page.goto('/');
  await page.clock.runFor(12000);
  await expect(note(page)).toBeHidden();
  expect(await seen(page)).toBeNull();
  await page.evaluate(() => (window as unknown as { showPage: () => void }).showPage());
  await expect(note(page)).toBeVisible();
  expect(await seen(page)).toBe('1');
});

test('assistive-technology clicks end the introduction like any other interaction', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  // Screen readers activate controls with a click event and no pointer press.
  await page.evaluate(() => {
    const reveal = document.querySelector<HTMLButtonElement>('[data-reveal]')!;
    reveal.click();
    reveal.click();
  });
  await page.clock.runFor(10000);
  await expect(root(page)).toHaveAttribute('data-revealed', 'true');
  await expect(page.locator('[data-past-entry]')).toBeVisible();
  await expect(note(page)).toBeHidden();
});

test('a reader opened by assistive technology keeps a normal Highlight when closed', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await expect(note(page)).toBeVisible();
  await page.evaluate(() => document.querySelector<HTMLElement>('[data-fragment]')!.click());
  await expect(page.locator('[data-paper-reader]')).toBeVisible();
  await page.clock.runFor(10000);
  await page.evaluate(() => document.querySelector<HTMLElement>('[data-reader-close]')!.click());
  await expect(page.locator('[data-paper-reader]')).toBeHidden();
  await expect(root(page)).toHaveAttribute('data-revealed', 'true');
  await expect(page.locator('[data-past-entry]')).toBeVisible();
});

test('a background tab skips the note if another tab already showed it', async ({ page }) => {
  await page.addInitScript(() => {
    let state: DocumentVisibilityState = 'hidden';
    Object.defineProperty(document, 'visibilityState', { get: () => state });
    (window as unknown as { showPage: () => void }).showPage = () => {
      state = 'visible';
      document.dispatchEvent(new Event('visibilitychange'));
    };
  });
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('lanting-intro-seen', '1');
    (window as unknown as { showPage: () => void }).showPage();
  });
  await page.waitForTimeout(300);
  await expect(note(page)).toBeHidden();
  await expect(root(page)).not.toHaveAttribute('data-revealed', 'true');
});
