// Profile checks use the packaged file directly and never depend on the feed APIs.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const url = new URL('../public/profile.html', import.meta.url).href;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});
try {
  const page = await browser.newPage();
  const problems = [];
  // Anonymous callback passed to on(), inside the module body.
  page.on('pageerror', (error) => problems.push(error.message));
  await page.setRequestInterception(true);
  // Anonymous callback passed to on(), inside the module body.
  page.on('request', (request) => {
    if (request.url().startsWith('https:')) request.abort();
    else request.continue();
  });
  const picture = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1" fill="purple"/></svg>');
  const account = {
    id: 'acc_test', name: 'Sample Account', email: 'sample@example.com',
    phone: '', city: 'Cairo', bio: 'First line.\nSecond line.',
    // Anonymous per-item callback for 'two'].map(), inside the module body.
    images: ['one', 'two'].map((id) => ({ id, primary: id === 'one', dataUrl: picture, addedAt: '2026-08-01T00:00:00.000Z' })),
    createdAt: '2026-08-01T00:00:00.000Z',
  };
  await page.goto(url);
  await page.waitForSelector('[data-auth-gate]');
  // Anonymous callback passed to evaluate(), inside the module body.
  await page.evaluate((sample) => {
    localStorage.setItem('devboard:accounts', JSON.stringify([sample]));
    localStorage.setItem('devboard:session', JSON.stringify(sample.id));
  }, account);

  const summary = '[data-profile-view]';
  const edit = '[data-profile-edit]';
  const cancel = '[data-profile-cancel]';
  const form = '[data-profile-form]';
  /**
   * The text content of the first element matching a selector.
   * Used by: tests/profile.mjs:50 (text()), tests/profile.mjs:113 (text()), tests/profile.mjs:123 (text())
   */
  const text = (selector) => page.$eval(selector, (element) => element.textContent);
  /**
   * The text of one read-only profile row.
   * Used by: tests/profile.mjs:74 (value()), tests/profile.mjs:75 (value()), tests/profile.mjs:76 (value()), tests/profile.mjs:77 (value()), +8 more in docs/CODE-MAP.md
   */
  const value = (name) => text(`[data-profile-value="${name}"]`);
  /**
   * The selector of one field inside the profile editor.
   * Used by: tests/profile.mjs:62 (input()), tests/profile.mjs:63 (input()), tests/profile.mjs:83 (input()), tests/profile.mjs:85 (input()), +2 more in docs/CODE-MAP.md
   */
  const input = (name) => `${form} [name="${name}"]`;
  /**
   * Clears one field and types a new value into it.
   * Used by: tests/profile.mjs:87 (fill()), tests/profile.mjs:97 (fill()), tests/profile.mjs:101 (fill()), tests/profile.mjs:102 (fill()), +2 more in docs/CODE-MAP.md
   */
  const fill = async (name, next) => {
    // Anonymous callback passed to $eval(), inside fill.
    await page.$eval(input(name), (element) => { element.value = ''; });
    await page.type(input(name), next);
  };
  /**
   * Whether the given element is the focused one.
   * Used by: tests/profile.mjs:86 (active()), tests/profile.mjs:94 (active()), tests/profile.mjs:114 (active())
   */
  const active = (selector) => page.$eval(selector, (element) => element === document.activeElement);

  await page.reload();
  await page.waitForSelector(summary);
  assert.equal(await page.$(form), null, 'no form on the default view');
  assert.equal(await value('name'), account.name);
  assert.equal(await value('email'), account.email);
  assert.equal(await value('phone'), 'Not provided');
  assert.equal(await value('city'), 'Cairo');
  assert.equal(await value('bio'), account.bio);

  await page.click(edit);
  await page.waitForSelector(form);
  assert.equal(await page.$(summary), null, 'no duplicated read-only view in the editor');
  assert.equal(await page.$(input('email')), null, 'email is not editable');
  // Anonymous callback passed to $eval(), inside active.
  assert.equal(await page.$eval(input('city'), (element) => element.value), 'Cairo');
  assert.equal(await active(input('name')), true, 'editing moves keyboard focus to the form');
  await fill('city', 'Unsaved');
  await page.click('[data-main-pick="two"]');
  // Anonymous callback passed to $eval(), inside active.
  assert.equal(await page.$eval(input('city'), (element) => element.value), 'Unsaved', 'picture controls preserve the edit draft');
  assert.ok(await page.$('.is-main [data-picture-remove="two"]'));
  await page.click(cancel);
  assert.equal(await value('city'), 'Cairo');
  assert.equal(await active(edit), true, 'cancel returns focus to Edit');

  await page.click(edit);
  await fill('name', '  ');
  await page.click(`${form} [type="submit"]`);
  await page.waitForSelector('.db-toast--error');
  assert.ok(await page.$(form), 'a rejected save keeps the editor open');
  await fill('name', 'Updated Account');
  await fill('phone', '+20 100 555 0142');
  await fill('city', 'Giza');
  await fill('bio', 'Updated bio.');
  await page.click(`${form} [type="submit"]`);
  await page.waitForSelector(summary);
  assert.equal(await page.$(form), null);
  assert.equal(await value('name'), 'Updated Account');
  assert.equal(await value('phone'), '+20 100 555 0142');
  assert.equal(await value('city'), 'Giza');
  assert.equal(await value('bio'), 'Updated bio.');
  assert.equal(await value('email'), account.email);
  assert.equal(await text('.db-chip__name'), 'Updated Account');
  assert.equal(await active(edit), true);

  // Anonymous callback passed to evaluate(), inside active.
  await page.evaluate(() => {
    localStorage.setItem('devboard:lang', 'fr');
    localStorage.setItem('devboard:theme', 'dark');
  });
  await page.reload();
  assert.equal(await value('city'), 'Giza');
  assert.equal(await text(edit), 'Modifier le profil');
  /**
   * Whether the profile panel fits inside the viewport without horizontal overflow.
   * Used by: tests/profile.mjs:135 (fits()), tests/profile.mjs:138 (fits())
   */
  const fits = () => page.$eval('.db-profile', (profile) => {
    const { left, right } = profile.getBoundingClientRect();
    return left >= 0 && right <= innerWidth && profile.scrollWidth <= profile.clientWidth;
  });
  for (const width of [320, 390, 900, 1440]) {
    await page.setViewport({ width, height: 900 });
    await page.waitForSelector(summary);
    assert.equal(await fits(), true, `view fits at ${width}px`);
    await page.click(edit);
    await page.waitForSelector(form);
    assert.equal(await fits(), true, `form fits at ${width}px`);
    await page.click(cancel);
  }
  assert.deepEqual(problems, []);
  console.log('Profile checks passed: guest gate, read-only view, edit, cancel, validation, save, reload, French dark mode and responsive layout.');
} finally {
  await browser.close();
}
