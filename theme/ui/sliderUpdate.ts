const fractionOf = (value: number, min: number, max: number) => (max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0);

export function sliderPlace(values: number[], min: number, max: number, centered = false) {
  const end = fractionOf(values[values.length - 1], min, max);
  if (centered) return { start: Math.min(0.5, end), end: Math.max(0.5, end) };
  return { start: values.length > 1 ? fractionOf(values[0], min, max) : 0, end };
}

export function stopState(value: number, values: number[], min: number, max: number, centered = false) {
  const last = values[values.length - 1];
  const middle = (min + max) / 2;
  const [from, to] = centered ? [Math.min(middle, last), Math.max(middle, last)] : [values.length > 1 ? values[0] : min, last];
  return { active: value >= from && value <= to, under: values.includes(value) };
}

export function updateSlider(root: HTMLElement, moved?: EventTarget | null) {
  const inputs = [...root.querySelectorAll<HTMLInputElement>('[data-slider-input]')];
  if (!inputs.length) return;
  const first = inputs[0];
  const last = inputs[inputs.length - 1];
  if (first !== last && Number(first.value) > Number(last.value)) {
    if (moved === first) first.value = last.value;
    else last.value = first.value;
  }
  const values = inputs.map((i) => Number(i.value));
  const min = Number(first.min);
  const max = Number(first.max);
  const centered = root.classList.contains('mo-is-centered');
  const { start, end } = sliderPlace(values, min, max, centered);
  root.style.setProperty('--mo-comp-slider-start', String(start));
  root.style.setProperty('--mo-comp-slider-end', String(end));
  root.toggleAttribute('data-start-on-top', first !== last && start > 0.5);
  root.toggleAttribute('data-below-center', centered && values[0] < (min + max) / 2);
  root.querySelectorAll<HTMLElement>('[data-slider-value]').forEach((label, i) => (label.textContent = String(values[i])));
  root.querySelectorAll<HTMLElement>('[data-slider-stop]').forEach((stop) => {
    const { active, under } = stopState(Number(stop.dataset.sliderStop), values, min, max, centered);
    stop.toggleAttribute('data-active', active);
    stop.toggleAttribute('data-under', under);
  });
}
