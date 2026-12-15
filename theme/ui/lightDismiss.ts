export function lightDismiss(dialog: HTMLDialogElement, close: () => unknown) {
  if ('closedBy' in HTMLDialogElement.prototype) {
    dialog.closedBy = 'any';
    return;
  }
  const outside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressed = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressed = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressed && outside(e)) close();
    pressed = false;
  });
}
