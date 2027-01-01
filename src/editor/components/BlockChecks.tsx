import { memo } from 'react';
import { createPortal } from 'react-dom';
import { toggleKey } from '@theme/behaviors/selectable/selectionRules.mjs';
import Checkbox from '@theme/ui/Checkbox';
import type { Typed, Typing } from '../page-editor/pageTyping';

const STYLE = `
.mo-editor-block-select { position: absolute; cursor: pointer; }
.mo-editor-block-select::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--mo-sys-color-primary);
  opacity: 0;
  pointer-events: none;
}
.mo-editor-block-select:has(:checked)::before { opacity: var(--mo-sys-state-pressed-state-layer-opacity); }
.mo-editor-block-select > .mo-checkbox {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  margin-block-start: calc(-1 * var(--mo-ref-space-300));
  margin-inline-start: calc(-1 * var(--mo-ref-space-150));
  opacity: 0;
  pointer-events: none;
}
.mo-editor-block-select .mo-checkbox__input {
  box-sizing: border-box;
  width: var(--mo-ref-space-300);
  height: var(--mo-ref-space-300);
  border-color: var(--mo-sys-color-surface-container-highest);
  border-radius: var(--mo-sys-shape-corner-full);
}
.mo-editor-block-select .mo-checkbox__input:not(:checked) { background: var(--mo-sys-color-surface-container-lowest); }
.mo-editor-block-select .mo-checkbox__icon {
  width: var(--mo-comp-checkbox-container-size);
  height: var(--mo-comp-checkbox-container-size);
}
[data-editor='blocks']:has(:checked) .mo-checkbox, .mo-editor-block-select:focus-within > .mo-checkbox { opacity: 1; pointer-events: auto; }
@media (hover: hover) {
  .mo-editor-block-select:not(:has(:checked)):hover::before { opacity: var(--mo-sys-state-hover-state-layer-opacity); }
  .mo-editor-block-select:hover > .mo-checkbox { opacity: 1; pointer-events: auto; }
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
      {blocks.map(({ id, name, selected, top, left, right, bottom }) => (
        <div
          key={id}
          className="mo-editor-block-select"
          style={{ top, left, width: right - left, height: bottom - top }}
          onClick={(e) => {
            const isOnly = selected && chosen.length === 1;
            if (e.target === e.currentTarget && !isOnly) toggle(id);
          }}
        >
          <Checkbox label={name} hideLabel checked={selected} onChange={() => toggle(id)} />
        </div>
      ))}
    </>,
    typing.layer,
  );
});
