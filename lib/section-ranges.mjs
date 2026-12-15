export function partKind(typeName, level) {
  if (typeName === 'heading') return level === 1 ? 'h1' : level === 2 ? 'h2' : 'other';
  return typeName === 'eyebrow' ? 'label' : 'other';
}

const startsSection = (kind) => kind === 'h1' || kind === 'h2';

export function sectionRanges(parts) {
  const ranges = [];
  let from = -1;
  const close = (to) => {
    if (from >= 0 && to >= from) ranges.push({ from, to });
    from = -1;
  };
  parts.forEach((part, i) => {
    const starts = part.kind === 'label' ? startsSection(parts[i + 1]?.kind) : startsSection(part.kind) && parts[i - 1]?.kind !== 'label';
    if (!starts) return;
    close(i - 1);
    from = i;
  });
  close(parts.length - 1);
  return ranges;
}

export function sectionPart(index, { from, to }) {
  if (from === to) return 'only';
  return index === from ? 'start' : index === to ? 'end' : 'middle';
}
