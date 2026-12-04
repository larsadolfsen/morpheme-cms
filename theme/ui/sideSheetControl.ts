// What a side sheet (SideSheet.tsx) does in a browser, for the page script (sideSheet.script.ts) and the editor:
// sideSheet(dialog) for a modal one, standardSideSheet(aside) for a standard one; each gives its open() and close().
// Modal (<dialog> with sideSheetClass): native <dialog>, so focus moves into it and back, Escape closes it, and screen
// readers know it is modal. Its enter and exit are CSS (side-sheet.css: it slides along the line's axis on the site's motion
// scheme, the scrim fading on its own spring; reduced motion fades it only), so close() takes effect at once: focus goes back, and the
// sheet leaves the page when its exit has ended. The page under it does not scroll while it is open.
// Standard (<aside>): not modal, the page stays usable. open() shows it and gives the sheet itself the focus (no control shows a focus ring
// from the start); close() hides it (it slides out when it has data-side-sheet-moves) and
// gives the focus back to what opened it. Both: the close button, Escape and (modal) a tap on the scrim ask
// `beforeClose` first, and stay open when it answers false. close() itself never asks.
// left(sheet) says when the exit has ended, for a screen that removes the sheet from the page after it.

export type SideSheetOptions = {
  /** Called before a close by the X, Escape or the scrim. false (or a promise of false) keeps the sheet open. */
  beforeClose?: () => boolean | Promise<boolean>;
};
export type SideSheetControls = { open: (opener?: HTMLElement) => void; close: () => void };

/** Resolves when what a sheet that was just closed is still doing on its way out (its transitions, and its scrim's) has ended; at once when it
 * is not moving. Nothing waits for it: close() has already taken effect (focus is back, input is not held). */
export function left(sheet: HTMLElement): Promise<void> {
  return Promise.allSettled(sheet.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => undefined);
}

/** A close the owner asked for (the X, Escape, the scrim): one at a time, and only when beforeClose allows it. */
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

/** The focus goes to the sheet's container, not to a control in it: a control would show its focus ring from the start. */
function focusSheet(container: HTMLElement) {
  container.tabIndex = -1;
  container.focus({ preventScroll: true });
}

/** Modal side sheet: the <dialog> with sideSheetClass. */
export function sideSheet(sheet: HTMLDialogElement, options?: SideSheetOptions): SideSheetControls {
  const panel = sheet.querySelector<HTMLElement>('[data-side-sheet-container]')!;

  function open() {
    if (sheet.open) return;
    sheet.showModal();
    // No control has a visible focus when it opens (owner rule): the sheet itself has it, and Tab goes to its first control.
    focusSheet(panel);
    document.documentElement.style.overflow = 'hidden';
  }

  function close() {
    if (sheet.open) sheet.close();
  }

  const ask = asking(options, close);
  sheet.querySelector('[data-side-sheet-close]')?.addEventListener('click', ask);
  // However it closed (close(), Escape that beforeClose allowed), the page scrolls again.
  sheet.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
  });
  // Escape: ask first, instead of the dialog's instant close.
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    void ask();
  });
  // A tap on the scrim (outside the sheet) closes it.
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) void ask();
  });

  return { open, close };
}

/** Standard side sheet: the <aside> of SideSheet kind 'standard', shown with open() and hidden with close(). */
export function standardSideSheet(sheet: HTMLElement, options?: SideSheetOptions): SideSheetControls {
  let opener: HTMLElement | undefined;
  let opened = false;

  function open(from?: HTMLElement) {
    if (opened) return;
    opened = true;
    opener = from;
    sheet.hidden = false;
    // No control has a visible focus when it opens (owner rule): the sheet itself has it, and Tab goes to its first control.
    focusSheet(sheet);
  }

  function close() {
    if (!opened) return;
    opened = false;
    sheet.hidden = true;
    if (opener?.isConnected) opener.focus();
    opener = undefined;
  }

  const ask = asking(options, close);
  sheet.querySelector('[data-side-sheet-close]')?.addEventListener('click', ask);
  // Escape from inside the sheet (not one meant for a dialog in it).
  sheet.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const dialog = (e.target as Element).closest('dialog');
    if (dialog && sheet.contains(dialog)) return;
    e.preventDefault();
    void ask();
  });

  return { open, close };
}
