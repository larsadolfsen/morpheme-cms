const inputOf = (root: HTMLElement) => root.querySelector<HTMLInputElement | HTMLTextAreaElement>('.mo-text-field__input');

export const counterText = (length: number, max?: number) => (max ? `${length}/${max}` : String(length));

export function updateTextField(root: HTMLElement) {
  const input = inputOf(root);
  if (!input) return;
  const counter = root.querySelector<HTMLElement>('[data-text-field-counter]');
  if (counter) {
    const limit = Number(counter.dataset.limit) || undefined;
    counter.textContent = counterText(input.value.length, input.maxLength > 0 ? input.maxLength : limit);
    counter.classList.toggle('mo-text-field__counter-over', !!limit && input.value.length > limit);
  }
  if (input instanceof HTMLTextAreaElement && input.hasAttribute('data-text-field-grow') && !CSS.supports('field-sizing', 'content')) {
    input.style.height = 'auto';
    input.style.height = `${input.scrollHeight}px`;
  }
}

export function pressTextField(root: HTMLElement, button: HTMLElement) {
  const input = inputOf(root);
  if (!input) return;
  if (button.hasAttribute('data-text-field-clear')) {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    updateTextField(root);
  } else if (button.hasAttribute('data-text-field-visibility') && input instanceof HTMLInputElement) {
    const shown = input.type === 'password';
    input.type = shown ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(shown));
  }
  input.focus();
}

export function syncInvalid(root: HTMLElement) {
  const input = inputOf(root);
  const errorId = input?.dataset.error;
  if (!input || !errorId) return;
  const invalid = input.matches(':user-invalid');
  if (!input.hasAttribute('data-marked')) input.setAttribute('aria-invalid', String(invalid));
  const ids = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== errorId);
  if (invalid) ids.push(errorId);
  if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
  else input.removeAttribute('aria-describedby');
}
