import { updateSlider } from './sliderUpdate';

export default function slider() {
  document.querySelectorAll<HTMLElement>('[data-slider]').forEach((root) => {
    root.addEventListener('input', (e) => updateSlider(root, e.target));
    updateSlider(root);
  });
}
