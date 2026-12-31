export const CLEAR_MS = 4000;

type Region = { el: HTMLElement; timer: ReturnType<typeof setTimeout> | undefined; frame: number | undefined };

type Pair = { host: HTMLElement; polite: Region; assertive: Region };

let page: Pair | undefined;
let watch: MutationObserver | undefined;
let listening = false;
const inModals = new WeakMap<Element, Pair>();

function make(role: 'status' | 'alert'): Region {
  const el = document.createElement('div');
  el.setAttribute('role', role);
  el.setAttribute('aria-live', role === 'alert' ? 'assertive' : 'polite');
  el.setAttribute('aria-atomic', 'true');
  return { el, timer: undefined, frame: undefined };
}

function makePair(): Pair {
  const host = document.createElement('div');
  host.className = 'mo-visually-hidden';
  host.dataset.announcer = '';
  const polite = make('status');
  const assertive = make('alert');
  host.append(polite.el, assertive.el);
  return { host, polite, assertive };
}

const isModal = (el: Element) => {
  try {
    return el.tagName === 'DIALOG' && el.matches(':modal');
  } catch {
    return false;
  }
};

function giveModal(dialog: Element) {
  if (inModals.has(dialog) || !isModal(dialog)) return;
  const pair = makePair();
  inModals.set(dialog, pair);
  dialog.append(pair.host);
}

export function openModals(): Element[] {
  return typeof document.querySelectorAll === 'function' ? [...document.querySelectorAll('dialog[open]')].filter(isModal) : [];
}

export function ensureAnnouncer(): HTMLElement {
  if (page?.host.isConnected) return page.host;
  page = makePair();
  document.body.append(page.host);
  if (!watch && typeof MutationObserver !== 'undefined') {
    watch = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'attributes') giveModal(record.target as Element);
        else
          for (const added of record.addedNodes)
            if (added instanceof Element) {
              giveModal(added);
              for (const inner of added.querySelectorAll('dialog[open]')) giveModal(inner);
            }
      }
    });
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    for (const dialog of openModals()) giveModal(dialog);
    if (!listening) {
      listening = true;
      addEventListener('morpheme:announce', (e) => {
        const { text, urgent } = (e as CustomEvent<{ text?: string; urgent?: boolean }>).detail ?? {};
        if (typeof text === 'string') announce(text, { urgent: urgent === true });
      });
    }
  }
  return page.host;
}

function pairNow(): Pair {
  ensureAnnouncer();
  const modal = openModals().at(-1);
  if (modal) {
    giveModal(modal);
    const own = inModals.get(modal);
    if (own) return own;
  }
  return page!;
}

export function announce(text: string, { urgent = false }: { urgent?: boolean } = {}) {
  const said = text.replace(/\s+/g, ' ').trim();
  if (!said) return;
  const pair = pairNow();
  const region = urgent ? pair.assertive : pair.polite;
  clearTimeout(region.timer);
  if (region.frame !== undefined) cancelAnimationFrame(region.frame);
  region.el.textContent = '';
  region.frame = requestAnimationFrame(() => {
    region.frame = undefined;
    region.el.textContent = said;
    region.timer = setTimeout(() => {
      region.el.textContent = '';
    }, CLEAR_MS);
  });
}

export function progressStep(value: number): number {
  const v = Math.min(1, Math.max(0, value));
  return Math.floor(Math.round(v * 100) / 25) * 25;
}

export function resetAnnouncer() {
  watch?.disconnect();
  watch = undefined;
  for (const region of [page?.polite, page?.assertive]) {
    if (!region) continue;
    clearTimeout(region.timer);
    if (region.frame !== undefined) cancelAnimationFrame(region.frame);
  }
  page?.host.remove();
  page = undefined;
}
