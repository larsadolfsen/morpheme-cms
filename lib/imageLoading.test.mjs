import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { FRAME, SKELETON_DELAY, frameHtml, frameOf, imageLoadingScript, inPhase, startImageLoading } from './imageLoading.mjs';

/** A page with the frames of the given images, a clock the test moves, and the browser parts jsdom lacks. */
function page({ images = 1, transitions = true, names = {} } = {}) {
  const dom = new JSDOM(
    `<body>${Array.from({ length: images }, (_, i) => `<span class="${FRAME}" id="f${i}"><img id="i${i}" src="/${i}.webp"></span>`).join('')}</body>`,
  );
  const win = dom.window;
  const doc = win.document;
  const state = { running: false, supportChecks: 0, matches: 0, now: 0, timers: [], views: [], observers: [] };
  win.CSS = {
    supports: () => {
      state.supportChecks++;
      return transitions;
    },
  };
  doc.documentElement.matches = (selector) => {
    state.matches++;
    if (!transitions) throw new win.SyntaxError(`${selector} is not a valid selector`);
    return state.running;
  };
  win.getComputedStyle = (element) => ({ viewTransitionName: names[element.id] ?? 'none', animationDuration: '330ms' });
  win.setTimeout = (fn, ms) => {
    const timer = { fn, at: state.now + ms };
    state.timers.push(timer);
    return timer;
  };
  win.clearTimeout = (timer) => (state.timers = state.timers.filter((t) => t !== timer));
  win.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback;
      state.views.push(this);
    }
    observe(target) {
      (this.targets ??= []).push(target);
    }
    unobserve() {}
    disconnect() {}
  };
  win.MutationObserver = class {
    constructor(callback) {
      this.callback = callback;
      state.observers.push(this);
    }
    observe() {}
    disconnect() {}
  };
  const img = (i = 0) => doc.getElementById(`i${i}`);
  const frame = (i = 0) => doc.getElementById(`f${i}`);
  for (let i = 0; i < images; i++) {
    Object.defineProperty(img(i), 'complete', { value: false, writable: true, configurable: true });
    Object.defineProperty(img(i), 'naturalWidth', { value: 0, writable: true, configurable: true });
  }
  const api = {
    dom,
    doc,
    win,
    state,
    img,
    frame,
    start: (options) => startImageLoading({ document: doc, delay: SKELETON_DELAY, ...options }),
    /** The image comes into view. */
    see: (i = 0) => state.views[0].callback([{ isIntersecting: true, target: img(i) }]),
    /** The clock moves on: the timers that fall due run. */
    wait(ms) {
      state.now += ms;
      for (const timer of state.timers.filter((t) => t.at <= state.now)) {
        state.timers = state.timers.filter((t) => t !== timer);
        timer.fn();
      }
    },
    classes: (i = 0) => [...frame(i).classList].filter((c) => c.startsWith('mo-is-')),
  };
  return api;
}

test("the frame has the image's class and its size as an aspect ratio; a part sized by its own tokens has none; an unknown size has no frame", () => {
  assert.deepEqual(frameOf({ className: 'mo-card', width: 800, height: 600 }), {
    className: 'mo-image-frame mo-card',
    aspectRatio: '800 / 600',
  });
  assert.deepEqual(frameOf({ className: 'mo-avatar', sized: false }), { className: 'mo-image-frame mo-avatar' });
  assert.deepEqual(frameOf({ aspect: '3 / 2' }), { className: 'mo-image-frame', aspectRatio: '3 / 2' });
  assert.equal(frameOf({ className: 'x' }), undefined);
  assert.equal(frameOf({ width: 0, height: 10 }), undefined);
});

test('the frame as text wraps the image, or leaves it as it is when it has no frame', () => {
  assert.equal(
    frameHtml('<img>', { className: 'a', width: 4, height: 3 }),
    '<span class="mo-image-frame a" style="aspect-ratio: 4 / 3"><img></span>',
  );
  assert.equal(
    frameHtml('<img>', { className: 'mo-site-picture__crop', sized: false, style: 'aspect-ratio: 16 / 9' }),
    '<span class="mo-image-frame mo-site-picture__crop" style="aspect-ratio: 16 / 9"><img></span>',
  );
  assert.equal(frameHtml('<img>', {}), '<img>');
});

test('an image that has not arrived 200 ms after it came into view gets the skeleton, and fades in when it loads', () => {
  const p = page();
  p.start();
  p.wait(1000);
  assert.deepEqual(p.classes(), [], 'the clock has not started: the image is not in view');
  p.see();
  p.wait(SKELETON_DELAY - 1);
  assert.deepEqual(p.classes(), []);
  p.wait(1);
  assert.deepEqual(p.classes(), ['mo-is-loading']);
  p.img().dispatchEvent(new p.win.Event('load'));
  assert.deepEqual(p.classes(), ['mo-is-loaded']);
});

test('an image that fails shows no skeleton any more', () => {
  const p = page();
  p.start();
  p.see();
  p.wait(SKELETON_DELAY);
  p.img().dispatchEvent(new p.win.Event('error'));
  assert.deepEqual(p.classes(), ['mo-is-failed']);
});

test('an image that fails before the 200 ms, or before the script ran, gets the failed class and never the skeleton', () => {
  const p = page({ images: 2 });
  // Failed before the script ran.
  p.img(1).complete = true;
  p.start();
  p.see(0);
  p.wait(SKELETON_DELAY - 100);
  p.img(0).dispatchEvent(new p.win.Event('error'));
  assert.deepEqual(p.classes(0), ['mo-is-failed'], 'failed 100 ms into the wait');
  p.wait(SKELETON_DELAY);
  assert.deepEqual(p.classes(0), ['mo-is-failed'], 'the clock does not add the skeleton to a failed image');
  assert.deepEqual(p.classes(1), ['mo-is-failed'], 'already failed when the script ran');
});

test('an image that fails after the skeleton shows loses the skeleton', () => {
  const p = page();
  p.start();
  p.see();
  p.wait(SKELETON_DELAY);
  assert.deepEqual(p.classes(), ['mo-is-loading']);
  p.img().dispatchEvent(new p.win.Event('error'));
  assert.deepEqual(p.classes(), ['mo-is-failed']);
});

test('an image that arrives within 200 ms, or has shown something, is never marked and is marked at most once', () => {
  const p = page({ images: 2 });
  p.start();
  p.see(0);
  p.img(0).complete = true;
  p.wait(SKELETON_DELAY);
  assert.deepEqual(p.classes(0), []);
  p.see(1);
  p.img(1).naturalWidth = 20;
  p.wait(SKELETON_DELAY);
  assert.deepEqual(p.classes(1), [], 'its first pixel is there');
  // A new file for the same image (srcset) never starts a second clock: the image is handled once.
  p.img(0).complete = false;
  p.img(0).naturalWidth = 0;
  p.wait(SKELETON_DELAY * 2);
  assert.deepEqual(p.classes(0), []);
});

test('no image is marked while a view transition runs; it is checked again when the transition ends, under the same rule', () => {
  const p = page({ images: 2 });
  p.start();
  p.state.running = true;
  p.see(0);
  p.see(1);
  p.wait(SKELETON_DELAY);
  assert.deepEqual(p.classes(0), []);
  p.img(1).complete = true; // arrives meanwhile
  p.wait(500);
  assert.deepEqual(p.classes(0), [], 'still running');
  p.state.running = false;
  p.wait(100);
  assert.deepEqual(p.classes(0), ['mo-is-loading']);
  assert.deepEqual(p.classes(1), [], 'it arrived while the transition ran');
});

test('an element with a view transition name is never marked', () => {
  const p = page({ images: 2, names: { i0: 'mo-hero', f1: 'card' } });
  p.start();
  p.see(0);
  p.see(1);
  p.wait(SKELETON_DELAY * 5);
  assert.deepEqual(p.classes(0), []);
  assert.deepEqual(p.classes(1), []);
});

test('a browser that does not know :active-view-transition is asked once and never has matches() called', () => {
  const p = page({ transitions: false, names: {} });
  p.start();
  p.see();
  p.wait(SKELETON_DELAY);
  assert.equal(p.state.supportChecks, 1);
  assert.equal(p.state.matches, 0);
  assert.deepEqual(p.classes(), ['mo-is-loading']);
  // The view transition name still applies.
  const named = page({ transitions: false, names: { i0: 'mo-hero' } });
  named.start();
  named.see();
  named.wait(SKELETON_DELAY);
  assert.deepEqual(named.classes(), []);
});

test('the frame is marked and its listeners attached in one step: an error while marking leaves no hidden frame and no listener', () => {
  const p = page();
  const listeners = [];
  const add = p.img().addEventListener.bind(p.img());
  p.img().addEventListener = (type, fn, options) => {
    listeners.push(type);
    add(type, fn, options);
  };
  p.frame().classList.add = () => {
    throw new Error('no');
  };
  p.start();
  p.see();
  p.wait(SKELETON_DELAY);
  assert.deepEqual(listeners, ['error', 'load']);
  assert.deepEqual(p.classes(), []);
  // A load now has no listener of ours to run.
  p.img().dispatchEvent(new p.win.Event('load'));
  assert.deepEqual(p.classes(), []);
});

test('an image added to the page later is watched the same way', () => {
  const p = page({ images: 0 });
  p.start();
  const span = p.doc.createElement('span');
  span.className = FRAME;
  span.innerHTML = '<img id="late" src="/late.webp">';
  p.doc.body.append(span);
  const late = p.doc.getElementById('late');
  Object.defineProperty(late, 'complete', { value: false });
  Object.defineProperty(late, 'naturalWidth', { value: 0 });
  p.state.observers[0].callback([{ addedNodes: [span] }]);
  p.state.views[0].callback([{ isIntersecting: true, target: late }]);
  p.wait(SKELETON_DELAY);
  assert.ok(span.classList.contains('mo-is-loading'));
});

test('an image outside a frame is left as it is', () => {
  const p = page({ images: 0 });
  p.doc.body.innerHTML = '<img id="bare" src="/a.webp">';
  Object.defineProperty(p.doc.getElementById('bare'), 'complete', { value: false });
  Object.defineProperty(p.doc.getElementById('bare'), 'naturalWidth', { value: 0 });
  p.start();
  assert.equal(p.state.views[0].targets, undefined);
});

test("the pulse of a frame stands where the page's timeline has it", () => {
  const p = page();
  Object.defineProperty(p.doc, 'timeline', { value: { currentTime: 1000 } });
  inPhase(p.frame());
  assert.equal(p.frame().style.animationDelay, `${-(1000 % 330)}ms`);
  // Reduced motion: no animation, nothing to set.
  const still = page();
  Object.defineProperty(still.doc, 'timeline', { value: { currentTime: 1000 } });
  still.win.getComputedStyle = () => ({ animationDuration: '0s' });
  inPhase(still.frame());
  assert.equal(still.frame().style.animationDelay, '');
});

test('the script of a built page runs alone, with nothing of this module around it', () => {
  const p = page();
  const context = vm.createContext({ document: p.doc });
  vm.runInContext(imageLoadingScript(), context);
  p.see();
  p.wait(SKELETON_DELAY);
  assert.deepEqual(p.classes(), ['mo-is-loading']);
  assert.ok(!imageLoadingScript().includes('SKELETON_DELAY'));
});

test("with a host, the clock and the mutation observer are the host's (a frame that runs no script never runs its own window's callbacks)", () => {
  const p = page();
  const calls = [];
  const { setTimeout, clearTimeout } = p.win;
  const host = {
    setTimeout: (fn, ms) => (calls.push(['setTimeout', ms]), setTimeout(fn, ms)),
    clearTimeout,
    MutationObserver: class {
      observe() {
        calls.push(['observe']);
      }
      disconnect() {}
    },
  };
  p.win.setTimeout = () => assert.fail("the document's own window clock is used");
  p.start({ host });
  p.see();
  assert.deepEqual(calls, [['observe'], ['setTimeout', SKELETON_DELAY]]);
});
