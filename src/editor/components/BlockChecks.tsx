import { memo } from 'react';
import { createPortal } from 'react-dom';
import { isTap } from '@theme/behaviors/long-press/longPressRules.mjs';
import { toggleKey } from '@theme/behaviors/selectable/selectionRules.mjs';
import Checkbox from '@theme/ui/Checkbox';
import type { Typed, Typing } from '../page-editor/pageTyping';

const STYLE = `
.mo-editor-block-select {
  --mo-comp-checkbox-container-size: var(--mo-ref-space-250);
  --mo-comp-checkbox-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-checkbox-unselected-outline-color: transparent;
  position: absolute;
  cursor: pointer;
}
.mo-editor-block-select::before {
  content: '';
  position: absolute;
  inset-block-start: calc(-1 * var(--mo-ref-space-50));
  inset-inline-start: 0;
  box-sizing: border-box;
  width: var(--mo-ref-space-300);
  height: var(--mo-ref-space-300);
  border: var(--mo-ref-space-25) solid var(--mo-sys-color-surface-container-highest);
  border-radius: var(--mo-sys-shape-corner-full);
  background: var(--mo-sys-color-surface-container-lowest);
  opacity: 0;
  pointer-events: none;
}
.mo-editor-block-select > .mo-checkbox {
  position: absolute;
  inset-block-start: calc(-1 * var(--mo-ref-space-300));
  inset-inline-start: calc(-1 * var(--mo-ref-space-150));
  opacity: 0;
  pointer-events: none;
}
.mo-editor-block-select:has(:checked) {
  background: color-mix(in srgb, var(--mo-sys-color-primary) calc(var(--mo-sys-state-pressed-state-layer-opacity) * 100%), transparent);
}
[data-editor='blocks']:has(:checked) .mo-editor-block-select, .mo-editor-block-select:focus-within {
  &::before { opacity: 1; }
  & > .mo-checkbox { opacity: 1; pointer-events: auto; }
}
[data-editor='blocks']:has(> [data-dragged]) > .mo-editor-block-select:not([data-dragged]) { visibility: hidden; }
@media (hover: hover) {
  .mo-editor-block-select:hover {
    &::before { opacity: 1; }
    & > .mo-checkbox { opacity: 1; pointer-events: auto; }
    &:not(:has(:checked)) {
      background: color-mix(in srgb, var(--mo-sys-color-primary) calc(var(--mo-sys-state-hover-state-layer-opacity) * 100%), transparent);
    }
  }
}
[data-editor='blocks'] > .mo-editor-block-select[data-dragged] {
  background: var(--mo-sys-state-dragged-state-layer-color);
  box-shadow: var(--mo-sys-elevation-level4-shadow);
}
`;

/** The checkbox and the state layer over each block of the page, which select it. */
export const BlockChecks = memo(function BlockChecks({
  blocks,
  typing,
}: {
  blocks: Typed['blocks'];
  typing: Pick<Typing, 'layer' | 'select'>;
}) {
  const chosen = blocks.flatMap(({ id, selected }) => (selected ? [id] : []));
  const toggle = (id: string) => typing.select(toggleKey(chosen, id));
  return createPortal(
    <>
      <style>{STYLE}</style>
      {blocks.map(({ id, name, selected, dragged, top, left, right, bottom }) => (
        <div
          key={id}
          data-block={id}
          data-dragged={dragged}
          className="mo-editor-block-select"
          style={{ top, left, width: right - left, height: bottom - top }}
          onClick={(e) => {
            const isOnly = selected && chosen.length === 1;
            const starts = !chosen.length && isTap((e.nativeEvent as PointerEvent).pointerType);
            if (e.target === e.currentTarget && !isOnly && !starts) toggle(id);
          }}
        >
          <Checkbox label={name} hideLabel checked={selected} onChange={() => toggle(id)} />
        </div>
      ))}
    </>,
    typing.layer,
  );
});
