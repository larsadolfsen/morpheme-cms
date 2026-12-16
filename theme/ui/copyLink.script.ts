import { snackbar } from '@morphemecms/cms/lib/snackbar';

export default function copyLinks() {
  document.querySelectorAll<HTMLButtonElement>('button[data-copy-link]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copyLink ?? '');
      } catch {
        return;
      }
      snackbar({ text: button.dataset.copied ?? '' });
    });
  });
}
