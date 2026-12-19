import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SHOTS = process.env.SHOTS; // set to a folder to save screenshots

async function check(page: Page, name: string) {
  await page.fill('#name', name);
  await page.click('#go');
  await expect(page.locator('#result')).toBeVisible({ timeout: 8_000 });
}
// A real tap at the middle of the decoration, so anything covering it fails the test.
async function tapDecoration(page: Page, v: string) {
  const c = page.locator(`#tree .t[data-v="${v}"] circle`).first();
  await c.scrollIntoViewIfNeeded();
  const b = (await c.boundingBox())!;
  expect(Math.round(b.width)).toBeGreaterThanOrEqual(39);
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
}
async function noSeriousAxe(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const bad = violations.filter(v => ['serious', 'critical'].includes(v.impact ?? ''));
  expect(bad.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' ')}`)).toEqual([]);
}
const overlaps = (a: any, b: any) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

for (const [v, word] of [['nice', 'Nice!'], ['naughty', 'Naughty'], ['border', 'Borderline']]) {
  test(`${word}: no serious axe issues, focus on the result`, async ({ page }) => {
    await page.goto('/#season');
    await noSeriousAxe(page);
    await tapDecoration(page, v);
    await check(page, 'Theo');
    await expect(page.locator('#verdict')).toHaveText(word);
    await expect(page.locator('#result')).toBeFocused();
    await page.fill('#wish', 'A red sled');
    await page.click('#wf button[type=submit]');
    await noSeriousAxe(page);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${v}.png`, fullPage: true });
  });
}

test('off season: no serious axe issues, and taps do not twinkle', async ({ page }) => {
  await page.goto('/#offseason');
  await page.evaluate(() => {
    (window as any).twinkled = false;
    new MutationObserver(() => { (window as any).twinkled = true; })
      .observe(document.getElementById('tree')!, { attributes: true, subtree: true, attributeFilter: ['class'] });
  });
  await tapDecoration(page, 'nice');
  expect(await page.evaluate(() => (window as any).twinkled)).toBe(false);
  await check(page, 'Mia');
  await expect(page.locator('#result')).toBeFocused();
  await noSeriousAxe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/offseason.png`, fullPage: true });
});

test('decorations stay out of keyboard focus and the accessibility tree', async ({ page }) => {
  await page.goto('/#season');
  await expect(page.locator('#tree')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#tree [tabindex], #tree a, #tree title')).toHaveCount(0);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#tree'))).toBe(false);
  }
});

test('reduced motion: snow stands still and there is no confetti', async ({ page }) => {
  await page.goto('/#season');
  const snow = () => page.evaluate(() => (document.getElementById('snow') as HTMLCanvasElement).toDataURL());
  const before = await snow();
  await tapDecoration(page, 'nice');
  await check(page, 'Ava');
  expect(await snow()).toBe(before);
  // The confetti canvas is only sized when confetti runs.
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (document.getElementById('confetti') as HTMLCanvasElement).width)).toBe(300);
});

for (const width of [360, 430]) {
  test(`${width}px: nothing covers the found name or overflows sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/#season');
    await check(page, 'Maximiliano');
    expect(overlaps((await page.locator('h1').boundingBox())!, (await page.locator('#snd').boundingBox())!)).toBe(false);
    const name = (await page.locator('.row.hit b').boundingBox())!;
    for (const id of ['#tree', '#elf']) expect(overlaps(name, (await page.locator(id).boundingBox())!)).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/w${width}.png`, fullPage: true });
  });
}

test('Send to Santa shares a picture of the letter', async ({ page }) => {
  await page.addInitScript(() => {
    (navigator as any).canShare = (d: any) => !!d.files;
    (navigator as any).share = (d: any) => { (window as any).shared = d; return Promise.resolve(); };
  });
  await page.goto('/#season');
  await check(page, 'Maximiliano');
  for (const w of ['A red sled', 'A very big box of colored pencils with a sharpener inside it', 'W'.repeat(60)]) {
    await page.fill('#wish', w);
    await page.click('#wf button[type=submit]');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // The picture is drawn just after each change, so press until it's ready.
  await expect(async () => {
    await page.click('#share');
    expect(await page.evaluate(() => !!(window as any).shared?.files)).toBe(true);
  }).toPass({ timeout: 5_000 });
  await expect(page.locator('#sent')).toContainText('Sent to the North Pole!');
  const pic = await page.evaluate(async () => {
    const { files, text } = (window as any).shared, f = files[0] as File, bmp = await createImageBitmap(f);
    const url = await new Promise<string>(r => { const fr = new FileReader(); fr.onload = () => r(fr.result as string); fr.readAsDataURL(f); });
    return { name: f.name, type: f.type, text, w: bmp.width, h: bmp.height, data: url.split(',')[1] };
  });
  expect(pic).toMatchObject({ name: 'letter-to-santa.png', type: 'image/png', text: undefined, w: 1100 });
  expect(pic.h).toBeGreaterThan(1000);
  if (SHOTS) {
    require('fs').writeFileSync(`${SHOTS}/letter.png`, Buffer.from(pic.data, 'base64'));
    await page.locator('#lcard').screenshot({ path: `${SHOTS}/card.png` });
  }
});

test('Without picture sharing, Send to Santa shares text, and Email it has no address', async ({ page }) => {
  await page.addInitScript(() => {
    (navigator as any).canShare = () => false;
    (navigator as any).share = (d: any) => { (window as any).shared = d; return Promise.resolve(); };
  });
  await page.goto('/#season');
  await check(page, 'Noah');
  await page.fill('#wish', 'A red sled');
  await page.click('#wf button[type=submit]');
  expect(await page.locator('#mail').getAttribute('href')).toMatch(/^mailto:\?subject=.*A%20red%20sled/);
  await page.click('#share');
  await expect(page.locator('#sent')).toContainText('Sent to the North Pole!');
  expect((await page.evaluate(() => (window as any).shared)).text).toContain('A red sled');
});

test('the self-hosted fonts load', async ({ page }) => {
  await page.goto('/#season');
  const ok = await page.evaluate(async () => {
    const a = await document.fonts.load('700 30px "Mountains of Christmas"');
    const b = await document.fonts.load('800 18px Nunito');
    return a.length > 0 && b.length > 0;
  });
  expect(ok).toBe(true);
});

test('Share with other grown-ups sends the link, never the secret or a name', async ({ page }) => {
  await page.addInitScript(() => {
    (navigator as any).canShare = () => true;
    (navigator as any).share = (d: any) => { (window as any).shared = { ...d, files: (d.files || []).map((f: File) => [f.name, f.type, f.size > 1000]) }; return Promise.resolve(); };
  });
  await page.goto('/#season');
  await check(page, 'Maximiliano');
  await page.locator('#tell').scrollIntoViewIfNeeded();
  await expect.poll(async () => {
    await page.click('#tell');
    return page.evaluate(() => (window as any).shared.files);
  }).toEqual([['santas-workshop.png', 'image/png', true]]);
  const d = await page.evaluate(() => (window as any).shared);
  expect(d.text).toContain('Open the app, nothing to install:\nhttps://santasworkshop.fyi/\n');
  expect(d.text).toContain('https://santasworkshop.fyi/for-grown-ups');
  expect(d.text).not.toMatch(/star|ornament|candy|secret|tap/i);
  expect(JSON.stringify(d)).not.toContain('Maximiliano');
  expect(await page.locator('body').innerText()).not.toMatch(/ornament|candy cane/i);
  if (SHOTS) await page.locator('footer').screenshot({ path: `${SHOTS}/footer.png` });
});

test('Share with other grown-ups copies the message when there is no share sheet', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t: string) => { (window as any).copied = t; return Promise.resolve(); } } });
  });
  await page.goto('/#season');
  await page.click('#tell');
  await expect(page.locator('#told')).toContainText('Copied.');
  expect(await page.evaluate(() => (window as any).copied)).toMatch(/^Santa's Naughty or Nice List[\s\S]*https:\/\/santasworkshop\.fyi\/\s[\s\S]*https:\/\/santasworkshop\.fyi\/for-grown-ups$/);
});
