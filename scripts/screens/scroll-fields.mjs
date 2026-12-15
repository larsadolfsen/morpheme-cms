import { openEditor } from '../built-site.mjs';
import { browser, problems, site } from './support/context.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';
import { shortfall } from './support/statement.mjs';

async function checkScrollFields(width, height, theme) {
  const label = `${width}px ${theme} scroll fields`;
  const touch = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
    colorScheme: theme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const fields = page.locator('[data-scroll-fields] .mo-scroll-field__list');
  await fields
    .first()
    .waitFor({ timeout: 30_000 })
    .catch(() => problems.push(`${label}: no scroll field in the ScrollField part`));
  if (!(await fields.count())) return page.close();
  await fields.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const seen = await fields.evaluateAll((all) =>
    all.map((f) => {
      const box = f.getBoundingClientRect();
      const item = f.querySelector('[data-selected]');
      const at = item?.getBoundingClientRect();
      return {
        name: f.getAttribute('aria-label'),
        width: box.width,
        size: [...f.closest('.mo-scroll-field').classList].find((c) => /^mo-is-(small|medium|large)$/.test(c)),
        off: at ? Math.abs(at.top + at.height / 2 - (box.top + box.height / 2)) : null,
        inactive: Math.min(
          ...[...f.querySelectorAll('[data-scroll-field-item]:not([data-selected])')].map((i) => i.getBoundingClientRect().height),
        ),
        wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      };
    }),
  );
  const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const minimum = { 'mo-is-small': 6.25, 'mo-is-medium': 7.5, 'mo-is-large': 11.625 };
  seen.forEach((s, i) => {
    if (s.off === null) problems.push(`${label} #${i}: no selected value`);
    else if (s.off > 2) problems.push(`${label} #${i}: the selected value is ${s.off.toFixed(1)}px from the middle`);
    if (isMaterialTheme()) {
      if (s.inactive < 48) problems.push(`${label} #${i}: an inactive value is ${s.inactive}px high, M3 asks for 48`);
    } else if (s.inactive < 24) shortfall('2.5.8', 'target-size', `${label} #${i}: an inactive value is ${s.inactive}px high, under 24`);
    if (s.width + 1 < minimum[s.size] * rem) problems.push(`${label} #${i}: ${s.size} is ${s.width}px wide, under its minimum`);
    if (s.wide) problems.push(`${label} #${i}: the page scrolls sideways`);
  });
  const move = async (field, key) => {
    await field.focus();
    await page.keyboard.press(key);
    await page.waitForTimeout(1200);
    return Number(await field.getAttribute('aria-valuenow'));
  };
  const finite = fields.nth(0);
  if ((await move(finite, 'ArrowDown')) !== 31) problems.push(`${label}: ArrowDown did not move the finite field to 31`);
  if ((await move(finite, 'End')) !== 59) problems.push(`${label}: End did not go to 59`);
  if ((await move(finite, 'ArrowDown')) !== 59) problems.push(`${label}: a finite field wrapped past its end`);
  if ((await move(finite, 'Home')) !== 0) problems.push(`${label}: Home did not go to 0`);
  const looping = fields.nth(3);
  if ((await move(looping, 'ArrowDown')) !== 1) problems.push(`${label}: a looping field did not wrap from 12 to 1`);
  if ((await move(looping, 'ArrowUp')) !== 12) problems.push(`${label}: a looping field did not wrap from 1 back to 12`);
  const middle = await looping.evaluate((f) => {
    const sel = f.querySelector('[data-selected]');
    const a = sel.getBoundingClientRect();
    const b = f.getBoundingClientRect();
    return Math.abs(a.top + a.height / 2 - (b.top + b.height / 2));
  });
  if (middle > 2) problems.push(`${label}: the looping field's selected value is ${middle.toFixed(1)}px from the middle after wrapping`);
  const medium = fields.nth(1);
  const before = Number(await medium.getAttribute('aria-valuenow'));
  await medium.locator('[data-selected] + [data-scroll-field-item]').click();
  await page.waitForTimeout(500);
  if (Number(await medium.getAttribute('aria-valuenow')) !== before + 1)
    problems.push(`${label}: a tap on the value below did not go to it`);
  if (!(await medium.evaluate((el) => el.matches(':focus')))) problems.push(`${label}: a tap did not focus the field`);
  const typed = page.locator('[data-scroll-fields] [role="group"]', { has: page.locator('button') });
  await typed.locator('button').click();
  const input = typed.locator('input');
  await input.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the input mode shows no text field`));
  if ((await input.count()) && (await input.inputValue()) !== '30')
    problems.push(`${label}: the text field holds "${await input.inputValue()}", not 30`);
  await page.close();
}

export function register(unit) {
  for (const [width, height] of [
    [390, 844],
    [1280, 900],
  ])
    for (const theme of ['light', 'dark']) unit(`checkScrollFields ${width} ${theme}`, () => checkScrollFields(width, height, theme));
}
