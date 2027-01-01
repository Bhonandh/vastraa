import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, 'dist');
const browser = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].find((path) => path && existsSync(path));
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.wasm': 'application/wasm', '.png': 'image/png', '.ttf': 'font/ttf',
};

async function servePages() {
  const notFound = await readFile(join(output, '404.html'));
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (!url.pathname.startsWith('/vastraa/')) {
        res.writeHead(404).end(notFound);
        return;
      }
      let file = resolve(output, `.${decodeURIComponent(url.pathname.slice('/vastraa'.length))}`);
      if (file !== output && !file.startsWith(`${output}${sep}`)) {
        res.writeHead(403).end();
        return;
      }
      const entry = await stat(file).catch((error) => {
        if (error.code === 'ENOENT') return null;
        throw error;
      });
      if (entry?.isDirectory()) file = join(file, 'index.html');
      const data = entry ? await readFile(file) : notFound;
      res.writeHead(entry ? 200 : 404, { 'Content-Type': entry ? (mime[extname(file)] ?? 'application/octet-stream') : 'text/html; charset=utf-8' });
      res.end(data);
    } catch (error) {
      console.error('Test server failed:', error);
      res.writeHead(500).end();
    }
  });
  await new Promise((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

async function openApp(page, url) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Skip', exact: true }).click({ timeout: 30000 });
}

async function addManual(page, name, category) {
  await page.getByRole('tab', { name: 'Add', exact: true }).click();
  await page.getByRole('textbox', { name: 'Product name' }).fill(name);
  await page.getByRole('textbox', { name: 'Suggested category' }).fill(category);
  await page.getByRole('button', { name: 'Add to closet', exact: true }).click();
  await page.getByText('Clothing saved to your wardrobe.').waitFor();
  await page.waitForFunction(() => [...document.querySelectorAll('input[aria-label="Product name"]')]
    .some((input) => input.offsetParent !== null && input.value === ''));
}

test('real Pages app saves, restores and uses wardrobe data without isolation headers', { timeout: 180000 }, async () => {
  assert.ok(browser, 'Set CHROME_PATH to an installed Chrome or Chromium executable.');
  const { server, origin } = await servePages();
  const profile = await mkdtemp(join(tmpdir(), 'vastraa-web-test-'));
  let context;
  try {
    const launch = () => chromium.launchPersistentContext(profile, {
      executablePath: browser,
      headless: true,
      viewport: { width: 390, height: 844 },
      args: ['--disable-dev-shm-usage'],
    });
    context = await launch();
    let page = context.pages()[0] ?? await context.newPage();
    page.on('dialog', (dialog) => void dialog.accept());
    await openApp(page, `${origin}/vastraa/app/`);
    assert.equal(await page.evaluate(() => crossOriginIsolated), false);
    assert.equal(await page.evaluate(() => typeof SharedArrayBuffer), 'undefined');

    await addManual(page, 'Test shirt', 'Shirts');
    await addManual(page, 'Test trousers', 'Pants');
    await page.getByRole('tab', { name: 'Add', exact: true }).click();
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Choose from gallery' }).click();
    await (await chooser).setFiles(join(root, 'assets/images/icon.png'));
    await page.getByText('Photo saved on this device. You can finish its details later.').waitFor();
    assert.equal(await page.getByRole('button', { name: 'Try again', exact: true }).count(), 0);
    await page.getByRole('textbox', { name: 'Product name' }).fill('Photo accessory');
    await page.getByRole('textbox', { name: 'Suggested category' }).fill('Accessories');
    await page.getByRole('button', { name: 'Add to closet', exact: true }).click();
    await page.getByText('Clothing saved to your wardrobe.').waitFor();
    await page.waitForFunction(() => [...document.querySelectorAll('input[aria-label="Product name"]')]
      .some((input) => input.offsetParent !== null && input.value === ''));

    await page.getByRole('tab', { name: 'My Wardrobe' }).click();
    await page.getByText('3 pieces in your wardrobe.').waitFor();
    await page.getByRole('link', { name: 'View Test shirt' }).click();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByRole('textbox', { name: 'Product name' }).fill('Edited shirt');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByText('Edited shirt', { exact: true }).filter({ visible: true }).waitFor();

    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await page.getByRole('tab', { name: 'Home', exact: true }).click();
    await page.getByRole('button', { name: 'Casual, Everyday, relaxed' }).click();
    await page.getByText('Look 1 of', { exact: false }).waitFor();
    await page.getByRole('button', { name: 'Save favourite' }).click();
    await page.getByRole('button', { name: 'Wear This Outfit' }).click();
    await page.getByRole('checkbox').filter({ hasText: 'Edited shirt' }).click();
    await page.getByRole('button', { name: 'Record wear' }).click();
    await page.getByRole('link', { name: 'Back to Home' }).click();
    await page.getByRole('tab', { name: 'Laundry' }).click();
    await page.getByText('Edited shirt', { exact: true }).filter({ visible: true }).waitFor();
    await page.getByRole('button', { name: 'Return to Closet' }).click();
    await page.getByText('Nothing waiting to be washed.').waitFor();

    await addManual(page, 'Second shirt', 'Shirts');
    await page.getByRole('tab', { name: 'My Wardrobe' }).click();
    const search = page.getByRole('textbox', { name: 'Search name, brand, color, size, style or type' });
    await search.fill('Second shirt');
    await page.getByRole('link', { name: 'View Second shirt' }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'View Test trousers' }).count(), 0);
    await search.fill('');
    await page.getByRole('radio', { name: 'Shirts', exact: true }).click();
    assert.equal(await page.getByRole('link', { name: 'View Test trousers' }).count(), 0);
    await page.getByRole('radio', { name: 'All', exact: true }).first().click();
    await page.getByRole('tab', { name: 'Home', exact: true }).click();
    await page.getByRole('button', { name: 'Casual, Everyday, relaxed' }).click();
    const look = page.getByRole('img', { name: /^Outfit:/ }).first();
    const beforeSwap = await look.getAttribute('aria-label');
    const initialShirt = beforeSwap?.includes('Second shirt') ? 'Second shirt' : 'Edited shirt';
    await page.getByRole('button', { name: `Replace ${initialShirt}` }).first().click();
    await page.waitForFunction(([original]) => document.querySelector('[aria-label^="Outfit:"]')?.getAttribute('aria-label') !== original, [beforeSwap]);
    await page.getByRole('link', { name: 'Back to Home' }).click();

    await page.getByRole('tab', { name: 'Profile' }).click();
    await page.getByRole('textbox', { name: 'Username' }).fill('webtest');
    await page.getByRole('button', { name: 'Wardrobe insights' }).click();
    await page.getByText('4 items · 0 in laundry').waitFor();
    await page.getByRole('link', { name: 'Back to Profile' }).click();
    await page.getByRole('button', { name: 'Outfits & history' }).click();
    await page.getByText('Edited shirt', { exact: false }).first().waitFor();
    await page.getByRole('link', { name: 'Back to Profile' }).click();
    await page.getByRole('button', { name: 'Size guide' }).click();
    await page.getByRole('textbox', { name: 'Chest' }).fill('98');
    await page.getByRole('tab', { name: 'Home', exact: true }).click();
    await page.getByRole('button', { name: 'Shopping, Gaps in your closet' }).click();
    await page.getByRole('textbox', { name: 'Wishlist item' }).fill('Test wishlist');
    await page.getByRole('button', { name: 'Add to wishlist', exact: true }).last().click();
    await page.getByText('Test wishlist', { exact: true }).waitFor();

    await page.goto(`${origin}/vastraa/app/wardrobe?source=direct#details`);
    await page.getByRole('button', { name: 'Skip', exact: true }).click({ timeout: 30000 });
    await page.getByText('4 pieces in your wardrobe.').waitFor();
    assert.match(page.url(), /\/vastraa\/app\/wardrobe\?source=direct#details$/);
    await page.reload();
    await page.getByRole('button', { name: 'Skip', exact: true }).click({ timeout: 30000 });
    await page.getByText('4 pieces in your wardrobe.').waitFor();
    await page.getByRole('tab', { name: 'Laundry' }).click();
    await page.getByText('Nothing waiting to be washed.').waitFor();
    await page.waitForURL(/\/laundry$/);
    await page.goBack();
    await page.getByText('4 pieces in your wardrobe.').waitFor();
    await page.goForward();
    await page.getByText('Nothing waiting to be washed.').waitFor();

    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await context.close();
    context = await launch();
    page = context.pages()[0] ?? await context.newPage();
    page.on('dialog', (dialog) => void dialog.accept());
    await openApp(page, `${origin}/vastraa/app/`);
    await page.getByRole('tab', { name: 'Profile' }).click();
    assert.equal(await page.getByRole('textbox', { name: 'Username' }).inputValue(), 'webtest');
    await page.getByText('Saved only in this browser.', { exact: false }).waitFor();
    await page.getByRole('button', { name: 'Size guide' }).click();
    assert.equal(await page.getByRole('textbox', { name: 'Chest' }).inputValue(), '98');
    await page.getByRole('tab', { name: 'Home', exact: true }).click();
    await page.getByRole('button', { name: 'Shopping, Gaps in your closet' }).click();
    await page.getByText('Test wishlist', { exact: true }).waitFor();
    await page.getByRole('link', { name: 'Back to Home' }).click();
    await page.getByRole('tab', { name: 'Profile' }).click();
    await page.getByRole('button', { name: 'Outfits & history' }).click();
    await page.getByText('Wear history', { exact: true }).waitFor();
    assert.ok(await page.getByText('Edited shirt', { exact: false }).count() >= 2);
    await page.getByRole('link', { name: 'Back to Profile' }).click();
    await page.getByRole('tab', { name: 'My Wardrobe' }).click();
    await page.getByText('4 pieces in your wardrobe.').waitFor();
    const photo = page.getByRole('link', { name: 'View Photo accessory' }).locator('img');
    assert.ok(await photo.evaluate((img) => img.naturalWidth > 0 && img.src.startsWith('data:image/')));
    await page.getByRole('link', { name: 'View Edited shirt' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('button', { name: 'Confirm delete' }).click();
    await page.getByText('3 pieces in your wardrobe.').filter({ visible: true }).waitFor();
    await page.reload();
    await page.getByRole('button', { name: 'Skip', exact: true }).click({ timeout: 30000 });
    await page.getByText('3 pieces in your wardrobe.').filter({ visible: true }).waitFor();
  } finally {
    await context?.close();
    await new Promise((resolveClose, reject) => server.close((error) => error ? reject(error) : resolveClose()));
    await rm(profile, { recursive: true, force: true });
  }
});
