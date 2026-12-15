import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAGE, TEXT, Stop, expectFocus, isBody, open, press, reach, reachTool, runFlow, settle } from './keyboard-flows.mjs';
import { RECORDER, judgeWindow, speakFocus } from './announce.mjs';

export const REUSED = ['A', 'B', 'C', 'F', 'I'];
export const FLOWS = [...REUSED, 'J', 'K', 'L'];
export const PHONE_FLOWS = ['A', 'B', 'F', 'J'];

export const EXPECT = {
  'A: after Save': { urgent: false },
  'B: after inserting a block': { urgent: false, text: /added, block \d+ of \d+/ },
  'B: after Move down': { urgent: false, text: /moved to block \d+ of \d+/ },
  'B: after Move up': { urgent: false, text: /moved to block \d+ of \d+/ },
  'B: after Remove': { urgent: false, text: /removed/ },
  'I: after Move down': { urgent: false },
  'J: after typing': { urgent: false },
  'J: after Save': { urgent: false },
  'J: after Save with a field left wrong': { urgent: true },
  'K: after Change type': { urgent: false },
  'K: after Remove': { urgent: false, text: /removed/ },
  'L: a message while the Schedule dialog is open': { urgent: false },
  'L: a message while the insert sheet is open': { urgent: false },
  'K: after a copied link': { urgent: false },
  'K: after a notice': { urgent: true },
  'K: after a failed load': { urgent: true },
  'L: after a block is selected': { urgent: false, text: /block \d+ of \d+, selected/ },
};

export const DESCRIBED = {
  'C: on the text': 'Alt+F10 moves to the formatting tools',
  'C: after Bold': '',
  'C: back in the text': '',
};

const logFile = () => process.env.ANNOUNCE_LOG || join(process.cwd(), 'announce-log.txt');

function hooks(flow, width, findings, lines) {
  let from = 0;
  const add = (problem, selector) => {
    if (!findings.some((f) => f.problem === problem && f.selector === selector)) findings.push({ problem, selector });
  };
  return {
    init: (page) => page.addInitScript(RECORDER),
    async afterStep(page, step, focusOk = true) {
      const events = await page.evaluate(() => window.__announced ?? []).catch(() => []);
      const inWindow = events.filter((e) => e.t >= from);
      from = events.length ? events[events.length - 1].t + 0.001 : from;
      for (const problem of judgeWindow(inWindow, { expect: EXPECT[step] })) add(problem, step);
      if (step in DESCRIBED) {
        const described = await page.evaluate(
          () => document.querySelector('[role=textbox][aria-label="Text"]')?.getAttribute('aria-description') ?? '',
        );
        if (described !== DESCRIBED[step]) add('wrong-description', step);
      }
      const focus = await speakFocus(page);
      if (!focusOk || (await isBody(page))) add('flow-lost-focus', step);
      else if (!focus.name) add('flow-focus-unnamed', step);
      const said = inWindow.filter((e) => e.kind === 'live' || e.kind === 'title');
      lines.push(
        `${step}`,
        ...said.map(
          (e) =>
            `   ${e.kind === 'title' ? 'Title' : e.urgency === 'urgent' ? 'Alert' : 'Status'}: ${e.text}${e.inserted ? ' (region inserted with its text)' : ''}`,
        ),
        `   Focus: ${focus.text}`,
      );
    },
  };
}

const step = (ctx, name) => ctx.afterStep(name, true);

const WAIT = 1100;

async function say(ctx, text, name) {
  await ctx.page.evaluate((text) => dispatchEvent(new CustomEvent('morpheme:announce', { detail: { text } })), text);
  await settle(ctx.page, 600);
  await step(ctx, name);
}

async function flowJ(ctx) {
  const { page } = ctx;
  await open(ctx, PAGE, '[role=textbox][aria-label="Text"]');
  await reach(ctx, 'J: the text', TEXT);
  await page.keyboard.type(' announced');
  await settle(page, WAIT + 600);
  await step(ctx, 'J: after typing');
  await reach(ctx, 'J: Save', { css: 'button', text: 'Save' }, { max: 120 });
  await press(ctx, 'Enter');
  await settle(page, 800);
  await step(ctx, 'J: after Save');
  await page.locator('section[data-fold-section] button[aria-label="Page settings"]').click();
  await settle(page);
  const fields = page.locator('input.mo-text-field__input:visible');
  for (let i = 0; i < (await fields.count()); i++) await fields.nth(i).fill('');
  await settle(page);
  if (await page.locator('[aria-invalid="true"]').count()) {
    await reach(ctx, 'J: Save again', { css: 'button', text: 'Save' }, { max: 160 });
    await press(ctx, 'Enter');
    await settle(page, 800);
    await step(ctx, 'J: after Save with a field left wrong');
  } else ctx.note('no field is marked invalid when emptied');
}

async function flowK(ctx) {
  const { page } = ctx;
  await flowKMessages(ctx);
  await open(ctx, PAGE, '[role=textbox][aria-label="Text"]');
  await reach(ctx, 'K: the text', TEXT);
  await page.keyboard.press('Alt+F10');
  await settle(page);
  if (await page.evaluate(() => document.activeElement?.closest?.('[role=toolbar]'))) {
    await reach(
      ctx,
      'K: Text style',
      { css: 'button', inside: '[role=toolbar]', label: 'Text style: Heading' },
      { keys: ['ArrowRight'], max: 12, optional: true },
    );
    await press(ctx, 'Enter');
    await press(ctx, 'Enter');
    await settle(page, WAIT);
    await step(ctx, 'K: after Change type');
  }
  await reachTool(ctx, 'K: Insert block', { css: 'button', label: 'Insert block' });
  await press(ctx, 'Enter');
  await page.keyboard.type('notice');
  await settle(page);
  await reach(ctx, 'K: the Notice result', { css: 'button.mo-list__item-container', text: 'Notice' });
  await press(ctx, 'Enter');
  await settle(page);
  const card = { css: 'button.mo-site-block-card' };
  await reach(ctx, 'K: a block card', card, { max: 100 });
  await press(ctx, 'Enter');
  await press(ctx, 'Alt+F10');
  if (await page.evaluate(() => !!document.querySelector('[role=toolbar] button[aria-label="Remove"]')))
    await reach(ctx, 'K: Remove', { css: 'button', label: 'Remove' }, { keys: ['ArrowRight'], max: 30 });
  else {
    await reach(ctx, 'K: More', { css: 'button', label: 'More' }, { keys: ['ArrowRight'], max: 30 });
    await press(ctx, 'Enter');
    await reach(ctx, 'K: Remove in More', { css: 'button', text: 'Remove' }, { keys: ['ArrowDown'], max: 20 });
  }
  await press(ctx, 'Enter');
  await settle(page, WAIT);
  await step(ctx, 'K: after Remove');
}

async function flowKMessages(ctx) {
  const { page } = ctx;
  await page
    .context()
    .grantPermissions(['clipboard-read', 'clipboard-write'])
    .catch(() => {});
  await open(ctx, 'assistants');
  await page.locator('button', { hasText: 'Copy URL' }).focus();
  if (await page.evaluate(() => document.activeElement?.textContent?.includes('Copy URL'))) {
    await press(ctx, 'Enter');
    await settle(page, WAIT);
    await step(ctx, 'K: after a copied link');
  } else ctx.note('Copy URL was not reached');
  await page.route('**/api/dashboard', (r) => (r.request().method() === 'GET' ? r.fulfill({ status: 500, body: '' }) : r.fallback()));
  await open(ctx, '');
  await page
    .locator('button', { hasText: 'Try again' })
    .focus({ timeout: 5000 })
    .catch(() => ctx.note('no Try again'));
  await step(ctx, 'K: after a notice');
  await page.route('**/api/mcp/connections**', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"no"}' }));
  await open(ctx, 'assistants');
  await settle(page, WAIT);
  await step(ctx, 'K: after a failed load');
}

async function flowL(ctx) {
  const { page } = ctx;
  await open(ctx, 'list/pages');
  await settle(page, WAIT);
  await step(ctx, 'L: after a page of the editor opens');
  await open(ctx, PAGE, '[role=textbox][aria-label="Text"]');
  await step(ctx, 'L: after a page opens');
  const card = { css: 'button.mo-site-block-card' };
  await reach(ctx, 'L: a block card', card, { max: 100 });
  await press(ctx, 'Enter');
  await settle(page, WAIT);
  await step(ctx, 'L: after a block is selected');
  await press(ctx, 'Escape');
  await step(ctx, 'L: after the block settings close');
  await reach(ctx, 'L: Schedule', { css: 'button.mo-list__item-container', text: 'Schedule' }, { max: 160, optional: true });
  if (!(await isBody(page)) && (await page.evaluate(() => document.activeElement?.textContent?.includes('Schedule')))) {
    await press(ctx, 'Enter');
    await step(ctx, 'L: after the Schedule dialog opens');
    await say(ctx, 'Saved', 'L: a message while the Schedule dialog is open');
    await press(ctx, 'Escape');
    await step(ctx, 'L: after the Schedule dialog closes');
  }
  await reachTool(ctx, 'L: Insert block', { css: 'button', label: 'Insert block' });
  await press(ctx, 'Enter');
  await step(ctx, 'L: after the insert sheet opens');
  await say(ctx, 'Saved', 'L: a message while the insert sheet is open');
  await press(ctx, 'Escape');
  await step(ctx, 'L: after the insert sheet closes');
  await reachTool(ctx, 'L: More', { css: 'button', label: 'More' });
  await press(ctx, 'Enter');
  await step(ctx, 'L: after the More menu opens');
  await press(ctx, 'Escape');
  await step(ctx, 'L: after the More menu closes');
}

const OWN = { J: flowJ, K: flowK, L: flowL };

/**
 * Walks one flow with the recorder on: gives its findings `[{ problem, selector }]`, the errors, and the lines of the speech log.
 * @param {import('playwright').Browser} browser @param {string} site
 */
export async function runAnnounceFlow(browser, site, flow, width) {
  const findings = [];
  const lines = [`== Flow ${flow} at ${width} px`];
  const h = hooks(flow, width, findings, lines);
  let page;
  const { errors } = await runFlow(browser, site, flow, width, {
    init: async (p) => {
      page = p;
      await h.init(p);
    },
    afterStep: (step, ok) => h.afterStep(page, step, ok),
    run: OWN[flow],
  });
  return { findings, errors, lines };
}

export const writeLog = (lines) => appendFileSync(logFile(), `${lines.join('\n')}\n\n`);

export { Stop };
