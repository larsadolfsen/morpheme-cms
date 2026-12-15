let tracking = false;

export default function trackInputModality() {
  if (tracking || typeof document === 'undefined') return;
  tracking = true;
  const root = document.documentElement;
  const set = (mode: 'keyboard' | 'pointer') => {
    if (root.getAttribute('data-mo-input') !== mode) root.setAttribute('data-mo-input', mode);
  };
  document.addEventListener('keydown', (e) => !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key) && set('keyboard'), true);
  document.addEventListener('pointerdown', () => set('pointer'), true);
}
