'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { version } = require('../app.config.json');

const evidence = path.resolve('test-results/mobile-layout');
const license = fs.readFileSync(path.resolve('LICENSE'), 'utf8').trim();
const appFile = 'temporary-links.html';

async function fits(locator, width, height) {
  const box = await locator.boundingBox();
  assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1 &&
    box.y >= -1 && box.y + box.height <= height + 1, JSON.stringify(box));
}

async function checkAbout(page, language, width, height) {
  const help = page.locator('#helpDialog');
  const about = help.locator('.build-details');
  const summary = about.locator(':scope > summary');
  const body = help.locator('.dialog-body');
  await page.locator('#helpButton').click();
  assert.equal(await summary.innerText(), language === 'ja' ? 'アプリ情報' : 'About this app');
  assert.equal(await about.getAttribute('open'), null);
  await summary.focus();
  await page.keyboard.press('Enter');
  assert.equal(await about.locator('#buildVersion').innerText(), version);
  assert.match(await about.locator('#builtAt').innerText(), /\d{4}-\d\d-\d\d \d\d:\d\d UTC/);
  assert.deepEqual(await about.locator('dt').allTextContents(), language === 'ja'
    ? ['バージョン', 'ライセンス', '生成日時'] : ['Version', 'License', 'Built at']);

  const appLicense = about.locator('.license-details').first();
  await appLicense.locator('summary').click();
  assert.equal(await appLicense.locator('pre').innerText(), license);
  await appLicense.locator('summary').click();
  const libraries = about.locator('.license-details').last();
  await libraries.locator('summary').click();
  assert.match(await libraries.locator('pre').innerText(), /Copyright \(c\) 2026 ttomohisa/);
  await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
  const endVisible = await libraries.locator('pre').evaluate(el => {
    const rect = el.getBoundingClientRect();
    const scroll = el.closest('.dialog-body').getBoundingClientRect();
    return rect.bottom >= scroll.top && rect.bottom <= Math.min(scroll.bottom, innerHeight) + 1;
  });
  assert.ok(endVisible, 'License text is readable to the end');
  assert.ok(await body.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  await fits(help.locator('.dialog-header'), width, height);

  const box = await help.boundingBox();
  const point = [[1, 1], [width - 1, 1], [1, height - 1], [width - 1, height - 1]]
    .find(([x, y]) => x < box.x || y < box.y || x > box.x + box.width || y > box.y + box.height);
  assert.ok(point, 'A backdrop point is available');
  const scrollY = await page.evaluate(() => window.scrollY);
  await page.mouse.move(...point);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.scrollY), scrollY);
  await page.keyboard.press('Escape');
  assert.equal(await help.isVisible(), false);
  await page.locator('#helpButton').click();
  await page.locator('#closeHelpButton').click();
  assert.equal(await help.isVisible(), false);
}

async function check(browser, file, language, width, height, touch = false) {
  const context = await browser.newContext({
    viewport: { width, height }, locale: language, reducedMotion: 'reduce', hasTouch: touch,
  });
  if (touch) {
    // Desktop Chromium emulating a phone otherwise still exposes its desktop PiP API.
    await context.addInitScript(() => { Object.defineProperty(window, 'documentPictureInPicture', {value: undefined}); });
  }
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  const label = `${file} ${language} ${width}x${height}${touch ? ' touch' : ''}`;
  try {
    await page.goto(pathToFileURL(path.resolve(file)).href);
    await page.locator('#helpButton').waitFor();
    if (file === 'dist/site/index.html') {
      assert.equal(page.url(), pathToFileURL(path.resolve('dist/site/temporary-links.html')).href);
    }
    if (await page.locator('html').getAttribute('lang') !== language) await page.locator('#languageButton').click();
    assert.equal(await page.getByRole('heading', {level: 1}).innerText(), 'Temporary Links');
    assert.doesNotMatch(await page.locator('header').innerText(), /v\d+\.\d+\.\d+/);
    assert.equal(await page.locator('.page-intro p').innerText(), language === 'ja'
      ? 'リンクやファイルパスを一時保存できます。' : 'Save links and file paths temporarily.');

    const badge = page.locator('.local-badge');
    for (const w of [931, 930, 768, 767, width]) {
      await page.setViewportSize({width: w, height});
      assert.equal(await page.locator('footer').isVisible(), w > 930);
      assert.equal(await badge.isVisible(), w > 767 && !(touch && height <= 600));
    }
    if (await badge.isVisible()) await fits(badge, width, height);
    assert.equal(await page.locator('#footerVersion').textContent(), 'v' + version);
    assert.equal(await page.locator('footer a').getAttribute('href'), 'https://github.com/ttomohisa/htmlapps-temporary-links');
    const menu = page.locator('#moreTools');
    const pip = menu.locator('#pipButton');
    assert.equal(await pip.isVisible(), false);
    await menu.locator('summary').click();
    const supportsPip = await page.evaluate(() => isSecureContext && typeof window.documentPictureInPicture?.requestWindow === 'function');
    if (touch) assert.equal(supportsPip, false);
    assert.equal(await pip.isVisible(), supportsPip);
    assert.equal(await menu.locator('#exportButton').isVisible(), true);
    await page.keyboard.press('Escape');

    const url = await page.locator('#urlInput').boundingBox();
    const paste = await page.locator('#pasteButton').boundingBox();
    assert.ok(paste.x >= url.x + url.width - 1 && paste.y < url.y + url.height && paste.y + paste.height > url.y);
    assert.ok(paste.height >= 44 && paste.x + paste.width <= width);
    await page.locator('#urlInput').fill('https://example.com/synthetic');
    await page.locator('#noteInput').fill('Synthetic layout check');
    await page.locator('#addButton').click();
    assert.match(await page.locator('#list').innerText(), /Synthetic layout check/);
    assert.equal(await page.locator('[data-filter="active"] #activeCount').innerText(), '1');
    assert.equal(await page.locator('[data-filter="all"] #allCount').innerText(), '1');
    await page.locator('[data-filter="done"]').click();
    assert.equal(await page.locator('[data-filter="done"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#list .item-card').count(), 0);
    await page.locator('[data-filter="all"] span').first().click();
    assert.equal(await page.locator('#list .item-card').count(), 1);
    await page.evaluate(() => scrollTo({top: 0, behavior: 'instant'}));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    if (file === appFile && [1360, 320].includes(width)) {
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#toast')).opacity === '0');
      await page.screenshot({path: path.join(evidence, `${language}-${width}.png`)});
    }
    await checkAbout(page, language, width, height);
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log('PASS ' + label);
  } catch (error) {
    await page.screenshot({path: path.join(evidence, 'failure.png')}).catch(() => {});
    throw new Error(label + ': ' + error.message, {cause: error});
  } finally {
    await context.close();
  }
}

async function main() {
  fs.mkdirSync(evidence, {recursive: true});
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_EXECUTABLE_PATH});
  try {
    for (const language of ['ja', 'en']) {
      for (const [width, height, touch] of [
        [1360, 900], [561, 568], [560, 568], [320, 568, true], [393, 252, true],
        [393, 852, true], [844, 390, true],
      ]) await check(browser, appFile, language, width, height, touch);
    }
    await check(browser, 'dist/index.self-extract.html', 'en', 360, 640, true);
    await check(browser, 'dist/site/index.html', 'ja', 1360, 900);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
