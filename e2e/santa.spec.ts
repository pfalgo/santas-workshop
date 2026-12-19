import { test, expect, Page } from '@playwright/test';

const VERDICTS = ['Nice!', 'Borderline', 'Naughty'];

async function check(page: Page, name: string) {
  await page.fill('#name', name);
  await page.click('#go');
  await expect(page.locator('#result')).toBeVisible({ timeout: 8_000 });
  return (await page.locator('#verdict').textContent())?.trim() ?? '';
}
const tap = (page: Page, v: 'nice' | 'naughty' | 'border') =>
  page.locator(`#tree .t[data-v="${v}"]`).dispatchEvent('click');

test.describe('in season (#season)', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/#season'); });

  test('finds any name and shows a verdict with 3 kindness ideas', async ({ page }) => {
    const v = await check(page, 'Zxqvbn');
    expect(VERDICTS).toContain(v);
    await expect(page.locator('#deed li')).toHaveCount(3);
    const ideas = await page.locator('#deed li').allTextContents();
    expect(new Set(ideas).size).toBe(3);
    await expect(page.locator('#letter')).toBeVisible();
  });

  test('the same name always gets the same verdict, ignoring case and spaces', async ({ page }) => {
    const a = await check(page, 'Emma');
    await page.click('#again');
    const b = await check(page, '  emma ');
    expect(b).toBe(a);
  });

  for (const [v, word] of [['nice', 'Nice!'], ['naughty', 'Naughty'], ['border', 'Borderline']] as const) {
    test(`tapping the ${v} decoration forces ${word}, then resets`, async ({ page }) => {
      const base = await check(page, 'Theo');
      await page.click('#again');
      await tap(page, v);
      expect(await check(page, 'Theo')).toBe(word);
      await page.click('#again');
      expect(await check(page, 'Theo')).toBe(base);
    });
  }

  test('last tap wins', async ({ page }) => {
    await tap(page, 'naughty');
    await tap(page, 'nice');
    expect(await check(page, 'Ava')).toBe('Nice!');
  });

  test('Naughty shows the elf shoveling coal', async ({ page }) => {
    await tap(page, 'naughty');
    await check(page, 'Ava');
    await expect(page.locator('#icon .shov')).toHaveCount(1);
  });
});

test.describe('off season (#offseason)', () => {
  test('shows Still watching, no meter, and ignores taps', async ({ page }) => {
    await page.goto('/#offseason');
    await tap(page, 'naughty');
    expect(await check(page, 'Mia')).toBe('Still watching');
    await expect(page.locator('.meter')).toBeHidden();
    await expect(page.locator('#deed li')).toHaveCount(3);
    await expect(page.locator('#letter')).toBeVisible();
  });
});

test('wish lists stay in this browser and can be cleared', async ({ page }) => {
  await page.goto('/#season');
  await check(page, 'Lucas');
  await page.fill('#wish', 'A red sled');
  await page.click('#wf button[type=submit]');
  await expect(page.locator('#litems')).toContainText('A red sled');
  await page.reload();
  await check(page, 'lucas');
  await expect(page.locator('#litems')).toContainText('A red sled');
  await page.click('#clearw');
  await page.click('#clearw');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  expect(keys).not.toContain('santa-wish-lists-v1');
});

test('only wish lists and the mute flag are stored', async ({ page }) => {
  await page.goto('/#season');
  await check(page, 'Noah');
  await page.click('#snd');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  for (const k of keys) expect(['santa-wish-lists-v1', 'santa-sound-off']).toContain(k);
});

test('the page talks to no other servers', async ({ page }) => {
  const hosts = new Set<string>();
  page.on('request', r => hosts.add(new URL(r.url()).host));
  await page.goto('/#season');
  await check(page, 'Olivia');
  const allowed = ['localhost:8788', 'fonts.googleapis.com', 'fonts.gstatic.com']; // fonts go away in S2.1
  for (const h of hosts) expect(allowed).toContain(h);
});
