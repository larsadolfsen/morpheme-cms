import { test } from 'node:test';
import assert from 'node:assert/strict';
import trackOnScroll, { barsAbove } from './onScroll.ts';

globalThis.ResizeObserver = class {
  observe() {}
  disconnect() {}
};

function bar(height, previousElementSibling = null, behavior = 'Sticky') {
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
    offsetHeight: height,
    matches: (selector) => !selector.includes('scroll-behavior') || selector.includes(`'${behavior}'`),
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
    getComputedStyle: () => ({ position: 'sticky', top: '0px', marginBlockEnd: '0px', gridTemplateRows: '64px 88px' }),
  });
  const element = bar(152, bar(64));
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

test('with a scroll timeline the bar shrinks as the page scrolls, over the height it loses, and grows back on the way up', () => {
  let scroll;
  let running = 0;
  const ranges = [];
  const animate = (frames, options) => {
    ranges.push([options.rangeStart, options.rangeEnd]);
    running++;
    return { cancel: () => running-- };
  };
  Object.assign(globalThis, {
    scrollY: 0,
    innerWidth: 390,
    ScrollTimeline: class {},
    document: { documentElement: {} },
    matchMedia: () => ({ matches: false }),
    addEventListener: (type, listener) => type === 'scroll' && (scroll = listener),
    removeEventListener: () => {},
    getComputedStyle: () => ({ position: 'sticky', top: '0px', marginBlockEnd: '0px', gridTemplateRows: '64px 88px' }),
  });
  const element = Object.assign(bar(152), {
    animate,
    querySelector: () => ({ offsetHeight: 60, animate }),
    getBoundingClientRect: () => ({ top: 0, height: 152 }),
  });
  const stop = trackOnScroll(element);
  const scrollTo = (y) => {
    globalThis.scrollY = y;
    scroll();
  };

  scrollTo(1);
  assert.deepEqual(ranges, [
    ['0px', '88px'],
    ['0px', '88px'],
  ]);
  scrollTo(88);
  assert.equal(element.attributes.has('data-collapsed'), true);
  assert.equal(element.style.marginBlockEnd, '88px');
  scrollTo(40);
  assert.equal(element.attributes.has('data-collapsed'), false);
  assert.equal(element.style.marginBlockEnd, '');
  assert.equal(running, 2);
  scrollTo(0);
  assert.equal(running, 0);
  stop();
  delete globalThis.ScrollTimeline;
});

test('what sits under the bars is under the lowest one, and a sticky bar covers a hide-on-scroll bar above it', () => {
  assert.equal(barsAbove(bar(40, bar(64, bar(64, null, 'HideOnScroll')))), 64);
  assert.equal(barsAbove(bar(40, bar(64, bar(64), 'HideOnScroll'))), 128);
});
