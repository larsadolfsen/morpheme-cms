import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<dialog open><dialog open></dialog></dialog>');
globalThis.HTMLDialogElement = window.HTMLDialogElement;
const { lightDismiss } = await import('./lightDismiss.ts');

test('without closedby, a dialog closes on the click outside it, so the press never reaches the page', () => {
  const dialog = window.document.querySelector('dialog');
  dialog.getBoundingClientRect = () => ({ left: 100, right: 200, top: 0, bottom: 100 });
  let closed = 0;
  lightDismiss(dialog, () => closed++);
  const fire = (type, clientX, on = dialog) => on.dispatchEvent(new window.MouseEvent(type, { clientX, clientY: 50, bubbles: true }));

  fire('pointerdown', 50);
  fire('pointerup', 50);
  assert.equal(closed, 0, 'it waits for the click');
  fire('click', 50);
  assert.equal(closed, 1);

  fire('pointerdown', 150);
  fire('click', 50);
  assert.equal(closed, 1, 'a press that starts inside keeps it open');

  const inner = dialog.querySelector('dialog');
  fire('pointerdown', 50, inner);
  fire('click', 50, inner);
  assert.equal(closed, 1, 'a press outside a dialog in it keeps it open');
});
