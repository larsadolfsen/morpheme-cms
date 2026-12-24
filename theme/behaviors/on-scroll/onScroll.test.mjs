import { test } from 'node:test';
import assert from 'node:assert/strict';
import trackOnScroll from './onScroll.ts';

function bar(full, small, previousElementSibling = null) {
  const attributes = new Set();
  const styles = {};
  return {
    attributes,
    styles,
    previousElementSibling,
    style: {
      marginBlockEnd: '',
      setProperty: (name, value) => (styles[name] = value),
      removeProperty: (name) => delete styles[name],
    },
    get offsetHeight() {
      return attributes.has('data-collapsed') ? small : full;
    },
    matches: () => true,
    hasAttribute: (name) => attributes.has(name),
    setAttribute: (name) => attributes.add(name),
    removeAttribute: (name) => attributes.delete(name),
    toggleAttribute: (name, on) => (on ? attributes.add(name) : attributes.delete(name)),
    getBoundingClientRect: () => ({ top: 0 }),
  };
}

test('a flexible bar folds after scrolling the height it loses, keeps that height, and unfolds at the top', () => {
  let scroll;
  Object.assign(globalThis, {
    scrollY: 0,
    innerWidth: 390,
    addEventListener: (type, listener) => type === 'scroll' && (scroll = listener),
    removeEventListener: () => {},
    getComputedStyle: () => ({ position: 'sticky', top: '0px', marginBlockEnd: '0px' }),
  });
  const element = bar(152, 64, bar(64, 64));
  const stop = trackOnScroll(element);
  const scrollTo = (y) => {
    globalThis.scrollY = y;
    scroll();
  };

  scrollTo(87);
  assert.equal(element.attributes.has('data-collapsed'), false);
  scrollTo(88);
  assert.equal(element.attributes.has('data-collapsed'), true);
  assert.equal(element.style.marginBlockEnd, '88px');
  assert.equal(element.styles['--mo-comp-app-bar-stack-offset'], '64px');
  scrollTo(10);
  assert.equal(element.attributes.has('data-collapsed'), true);
  scrollTo(0);
  assert.equal(element.attributes.has('data-collapsed'), false);
  assert.equal(element.style.marginBlockEnd, '');
  stop();
});
