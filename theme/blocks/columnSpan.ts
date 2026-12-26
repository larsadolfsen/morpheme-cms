export const columnSpanStyle = (span: number | 'full') =>
  span === 'full' ? undefined : { gridColumn: `span min(${span}, var(--mo-comp-grid-columns, 4))` };
