import { snackbar } from '@morphemecms/cms/lib/snackbar';

export default function snackbars() {
  document.querySelectorAll<HTMLTemplateElement>('template[data-snackbar]').forEach((template) => {
    const element = template.content.firstElementChild?.cloneNode(true);
    if (!(element instanceof HTMLElement)) return;
    const text = element.querySelector('.mo-snackbar__supporting-text')?.textContent?.trim() ?? '';
    const ms = Number(template.dataset.ms) || undefined;
    snackbar({ text, element, ms, error: element.getAttribute('role') === 'alert' });
  });
}
