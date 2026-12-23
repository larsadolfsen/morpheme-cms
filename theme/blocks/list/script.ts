import { cutMoreRows, showMoreRows } from '../cutRows';

export default function lists() {
  document.querySelectorAll<HTMLElement>('.mo-block-more[data-max]').forEach(cutMoreRows);
  document.addEventListener('click', (e) => {
    const button = (e.target as Element | null)?.closest<HTMLElement>('.mo-block-more__button [aria-controls]');
    const root = button?.closest<HTMLElement>('.mo-block-more');
    if (root) showMoreRows(root);
  });
}
