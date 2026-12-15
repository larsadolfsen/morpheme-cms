import { animate } from 'motion';
import { motionSpring } from '@morphemecms/cms/lib/motion';

export type SideSheetOptions = {
  beforeClose?: () => boolean | Promise<boolean>;
};
export type SideSheetControls = { open: (opener?: HTMLElement) => void; close: () => Promise<void> };

function asking(options: SideSheetOptions | undefined, close: () => Promise<void>) {
  let waiting = false;
  return async () => {
    if (waiting) return;
    waiting = true;
    try {
      if ((await options?.beforeClose?.()) === false) return;
      await close();
    } finally {
      waiting = false;
    }
  };
}

function focusSheet(container: HTMLElement) {
  container.tabIndex = -1;
  container.focus({ preventScroll: true });
}

export function sideSheet(sheet: HTMLDialogElement, options?: SideSheetOptions): SideSheetControls {
  const panel = sheet.querySelector<HTMLElement>('[data-side-sheet-container]')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const out = () => (getComputedStyle(sheet).direction === 'rtl' ? '-100%' : '100%');
  let closing = false;

  function open() {
    if (sheet.open) return;
    sheet.showModal();
    focusSheet(panel);
    document.documentElement.style.overflow = 'hidden';
    if (!reduce) animate(panel, { x: [out(), '0%'] }, motionSpring('spatial'));
  }

  async function close() {
    if (!sheet.open || closing) return;
    closing = true;
    if (!reduce) await animate(panel, { x: out() }, motionSpring('spatial', 'fast'));
    sheet.close();
    panel.style.transform = '';
    document.documentElement.style.overflow = '';
    closing = false;
  }

  const ask = asking(options, close);
  sheet.querySelector('[data-side-sheet-close]')?.addEventListener('click', ask);
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    void ask();
  });
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) void ask();
  });

  return { open, close };
}

export function standardSideSheet(sheet: HTMLElement, options?: SideSheetOptions): SideSheetControls {
  let opener: HTMLElement | undefined;
  let opened = false;

  function open(from?: HTMLElement) {
    if (opened) return;
    opened = true;
    opener = from;
    sheet.hidden = false;
    focusSheet(sheet);
  }

  async function close() {
    if (!opened) return;
    opened = false;
    sheet.hidden = true;
    if (opener?.isConnected) opener.focus();
    opener = undefined;
  }

  const ask = asking(options, close);
  sheet.querySelector('[data-side-sheet-close]')?.addEventListener('click', ask);
  sheet.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const dialog = (e.target as Element).closest('dialog');
    if (dialog && sheet.contains(dialog)) return;
    e.preventDefault();
    void ask();
  });

  return { open, close };
}
