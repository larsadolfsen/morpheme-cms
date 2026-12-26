import { useEffect, useLayoutEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { t } from './i18n';
import { InlineField } from './InlineItems';
import type { InlineViewProps } from './inlineViews';
import { addRowAt, setCell } from './inlineGrid.mjs';
import { gridFromPaste } from './inlineRows.mjs';
import { alignOf, rectangle } from './standard/table/logic.mjs';
import { cellClass } from './standard/table/view';
import { oneLine } from '../lib/one-line.mjs';

const fits = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content');

export default function InlineTable({ items, props, active, col, focus, onChange }: InlineViewProps) {
  const root = useRef<HTMLDivElement>(null);
  const rows = rectangle(items);
  const width = rows[0].length;
  const header = props.header !== false;
  const align = alignOf(rows, header, props.columns);
  const saved = items as unknown as string[][];
  useEffect(() => {
    if (!focus) return;
    const field = root.current?.querySelector<HTMLTextAreaElement>(`[data-row="${focus.row}"] [data-field="${focus.field}"]`);
    field?.focus();
    field?.setSelectionRange(field.value.length, field.value.length);
  }, [focus]);
  useLayoutEffect(() => {
    if (fits) return;
    for (const f of root.current?.querySelectorAll<HTMLTextAreaElement>('textarea') ?? []) {
      f.style.height = '0';
      f.style.height = `${f.scrollHeight}px`;
    }
  });
  const grid = (): string[][] => (saved.length ? saved : [['']]);
  const type = (r: number, c: number, v: string) => onChange({ items: setCell(grid(), r, c, oneLine(v)) as never, active: r, col: c });
  const keys = (r: number, c: number, e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const last = r === rows.length - 1;
    if (last && !rows[r][c].trim() && rows[r].every((v) => !v.trim())) return;
    onChange({
      items: (last ? addRowAt(grid(), r + 1) : grid()) as never,
      active: r + 1,
      col: c,
      focus: { row: r + 1, field: String(c) },
    });
  };
  const pasted = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (rows.some((row) => row.some((v) => v.trim()))) return;
    const made = gridFromPaste(e.clipboardData.getData('text/plain'), e.clipboardData.getData('text/html'));
    if (!made) return;
    e.preventDefault();
    const [r, c] = [made.length - 1, made[0].length - 1];
    onChange({ items: made as never, props: { columns: undefined }, active: r, col: c, focus: { row: r, field: String(c) }, step: true });
  };
  const cell = (r: number, c: number) => {
    const here = r === active && c === col;
    const Tag = header && r === 0 ? 'th' : 'td';
    const text = rows[r]?.[c] ?? '';
    return (
      <Tag
        key={c}
        scope={Tag === 'th' ? 'col' : undefined}
        className={[
          cellClass(Tag === 'th' ? 'header-cell' : 'cell', align[c]),
          'mo-editor-inline-table-cell',
          here && 'mo-editor-inline-table-cell-active',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <InlineField
          name={String(c)}
          value={text}
          label={t.blocks.table.cellOf(r + 1, c + 1)}
          placeholder=""
          onType={(v) => type(r, c, v)}
          onFocus={() => (active !== r || col !== c) && onChange({ active: r, col: c })}
          onKeys={(e) => keys(r, c, e)}
          onPaste={pasted}
        />
      </Tag>
    );
  };
  const line = (r: number) => (
    <tr
      key={r}
      data-row={r}
      className={
        [!(header && r === 0) && 'mo-data-table__row', r === active && 'mo-editor-inline-table-row-active'].filter(Boolean).join(' ') ||
        undefined
      }
    >
      {Array.from({ length: width }, (_, c) => cell(r, c))}
    </tr>
  );
  const all = Array.from({ length: rows.length }, (_, r) => r);
  return (
    <div ref={root} className="mo-editor-inline-list-host mo-editor-inline-table-host">
      <div
        className="mo-data-table mo-editor-inline-table-box"
        role="region"
        aria-label={t.blocks.table.label}
        data-striped={props.striped === true || undefined}
      >
        <table>
          {header && <thead>{line(0)}</thead>}
          <tbody>{all.slice(header ? 1 : 0).map(line)}</tbody>
        </table>
      </div>
    </div>
  );
}
