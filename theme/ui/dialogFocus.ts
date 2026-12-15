export function openModal(el: HTMLDialogElement) {
  el.showModal();
  if (el.querySelector('[autofocus], .mo-is-full-screen')) return;
  el.tabIndex = -1;
  el.focus();
}
