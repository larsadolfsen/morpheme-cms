const ZOOMED = 1.01;
const NAMES = [
  '--mo-comp-editor-visual-left',
  '--mo-comp-editor-visual-top',
  '--mo-comp-editor-visual-bottom',
  '--mo-comp-editor-visual-scale',
] as const;

export function visualBox(
  view: { offsetLeft: number; offsetTop: number; width: number; height: number; scale: number },
  layoutHeight: number,
): Record<(typeof NAMES)[number], string> | null {
  if (view.scale <= ZOOMED) return null;
  const px = (n: number) => `${Math.max(0, Math.round(n * 100) / 100)}px`;
  return {
    '--mo-comp-editor-visual-left': px(view.offsetLeft),
    '--mo-comp-editor-visual-top': px(view.offsetTop),
    '--mo-comp-editor-visual-bottom': px(layoutHeight - view.offsetTop - view.height),
    '--mo-comp-editor-visual-scale': String(1 / view.scale),
  };
}

export function followVisualViewport(): () => void {
  const view = window.visualViewport;
  if (!view) return () => {};
  const root = document.documentElement;
  const update = () => {
    const box = visualBox(view, root.clientHeight);
    root.toggleAttribute('data-zoomed', !!box);
    for (const name of NAMES) {
      if (box) root.style.setProperty(name, box[name]);
      else root.style.removeProperty(name);
    }
  };
  update();
  view.addEventListener('resize', update);
  view.addEventListener('scroll', update);
  return () => {
    view.removeEventListener('resize', update);
    view.removeEventListener('scroll', update);
    root.removeAttribute('data-zoomed');
    for (const name of NAMES) root.style.removeProperty(name);
  };
}
