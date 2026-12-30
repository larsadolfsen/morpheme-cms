export const columnSpanStyle = (span?: number | string) =>
  span === undefined ? undefined : { gridColumn: `span min(${span}, var(--mo-comp-grid-columns, 4))` };
