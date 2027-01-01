type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const SECRET = /password|one-time/;
const LEFT_OUT = ['password', 'file', 'hidden'];

const isChoice = (field: Field): field is HTMLInputElement => field.type === 'checkbox' || field.type === 'radio';
const keyOf = (field: Field) => (isChoice(field) ? `${field.name}=${field.value}` : field.name);

/** Keeps what a visitor types in a promotion until they are done with it or close the tab, without passwords and one-time codes. */
export function keepTyped(promotion: HTMLElement) {
  const key = `promotion-typed-${promotion.id}`;
  const fields = [...promotion.querySelectorAll<Field>('input, select, textarea')].filter(
    (field) => field.name && !LEFT_OUT.includes(field.type) && !SECRET.test(field.getAttribute('autocomplete') ?? ''),
  );
  const fill = () => {
    try {
      const typed = JSON.parse(sessionStorage.getItem(key) ?? '{}');
      for (const field of fields) {
        const value = typed[keyOf(field)];
        if (value === undefined) continue;
        if (isChoice(field)) field.checked = value;
        else field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch {}
  };
  fill();
  addEventListener('pageshow', ({ persisted }) => {
    if (!persisted) return;
    for (const form of promotion.querySelectorAll('form')) form.reset();
    fill();
  });
  promotion.addEventListener('input', () => {
    const typed = fields.map((field) => [keyOf(field), isChoice(field) ? field.checked : field.value]);
    try {
      sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(typed)));
    } catch {}
  });
  promotion.addEventListener('promotion:done', () => {
    try {
      sessionStorage.removeItem(key);
    } catch {}
  });
}
