export type SideSheetOptions = {
  beforeClose?: () => boolean | Promise<boolean>;
};
export type SideSheetControls = { open: (opener?: HTMLElement) => void; close: () => void };

export function left(sheet: HTMLElement): Promise<void> {
  return Promise.allSettled(sheet.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => undefined);
}

function asking(options: SideSheetOptions | undefined, close: () => void) {
  let waiting = false;
  return async () => {
    if (waiting) return;
    waiting = true;
    try {
      if ((await options?.beforeClose?.()) === false) return;
      close();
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

  function open() {
    if (sheet.open) return;
    sheet.showModal();
    focusSheet(panel);
    document.documentElement.style.overflow = 'hidden';
  }

  function close() {
    if (sheet.open) sheet.close();
  }

  const ask = asking(options, close);
  sheet.querySelector('[data-side-sheet-close]')?.addEventListener('click', ask);
  sheet.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
  });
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

  function close() {
    if (!opened) return;
    opened = false;
    const at = document.activeElement;
    const focused = at === document.body || sheet.contains(at);
    sheet.hidden = true;
    if (focused && opener?.isConnected) opener.focus();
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
