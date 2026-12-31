import { snackbar } from '@morphemecms/cms/lib/snackbar';

export default function copyTexts() {
  document.querySelectorAll<HTMLButtonElement>('button[data-copy-text]').forEach((button) => {
    button.addEventListener('click', async () => {
      const { copyText = '', copied = '', notCopied = '' } = { ...document.body.dataset, ...button.dataset };
      try {
        await navigator.clipboard.writeText(copyText);
        snackbar({ text: copied });
      } catch {
        snackbar({ text: notCopied, error: true });
      }
    });
  });
}
