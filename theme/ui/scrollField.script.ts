import { placeScrollField, scrollFieldControl } from '@theme/ui/scrollFieldControl';

export default function scrollFields() {
  if (!document.querySelector('[data-scroll-field]')) return;
  scrollFieldControl(document.body, {
    onChange: (list, value, settled) => {
      if (!settled) return;
      const input = list.closest('.mo-scroll-field')?.parentElement?.querySelector<HTMLInputElement>('input[type="hidden"]');
      if (input && input.value !== value) {
        input.value = value;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    },
  });
  document.querySelectorAll<HTMLElement>('[data-scroll-field-count]').forEach(placeScrollField);
}
