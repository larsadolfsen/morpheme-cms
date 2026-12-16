import type { FocusEvent, ReactNode } from 'react';

export const chipSetLayouts = ['wrap', 'scroll'] as const;
export type ChipSetLayout = (typeof chipSetLayouts)[number];

export const chipSetClass = (layout: ChipSetLayout = 'wrap') => `mo-chip__set mo-chip__set-${layout}`;

function showFocused(event: FocusEvent<HTMLElement>) {
  const row = event.currentTarget;
  if (row.scrollWidth <= row.clientWidth) return;
  const chip = (event.target as HTMLElement).getBoundingClientRect();
  const box = row.getBoundingClientRect();
  const style = getComputedStyle(row);
  const before = parseFloat(style.scrollPaddingLeft) || 0;
  const after = parseFloat(style.scrollPaddingRight) || 0;
  const move =
    chip.left < box.left + before ? chip.left - (box.left + before) : chip.right > box.right - after ? chip.right - (box.right - after) : 0;
  if (move) row.scrollBy({ left: move, behavior: 'instant' });
}

export default function ChipSet({
  layout,
  label,
  className,
  children,
  ...rest
}: { layout?: ChipSetLayout; label: string; className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={[chipSetClass(layout), className].filter(Boolean).join(' ')}
      onFocus={showFocused}
      {...rest}
    >
      {children}
    </div>
  );
}
