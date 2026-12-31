import type { ReactNode } from 'react';

export type DataTableAlign = 'left' | 'center' | 'right';

export const dataTableClass = (striped?: boolean) => (striped ? 'mo-data-table mo-data-table--striped' : 'mo-data-table');

export const dataTableCellClass = (element: 'header-cell' | 'cell', align: DataTableAlign = 'left') => {
  const name = `mo-data-table__${element}`;
  return align === 'left' ? name : `${name} ${name}--${align === 'right' ? 'numeric' : align}`;
};

export default function DataTable({
  header,
  rows,
  align = [],
  rowHeader,
  striped,
  label,
  labelledBy,
  source,
  template,
  className,
}: {
  header?: ReactNode[];
  rows: ReactNode[][];
  align?: readonly DataTableAlign[];
  rowHeader?: number;
  striped?: boolean;
  label: string;
  labelledBy?: string;
  source?: string;
  template?: ReactNode[];
  className?: string;
}) {
  const cellsOf = (row: ReactNode[]) =>
    row.map((cell, column) => {
      const Cell = column === rowHeader ? 'th' : 'td';
      return (
        <Cell key={column} scope={column === rowHeader ? 'row' : undefined} className={dataTableCellClass('cell', align[column])}>
          {cell}
        </Cell>
      );
    });
  return (
    <div
      className={[dataTableClass(striped), className].filter(Boolean).join(' ')}
      role="region"
      aria-labelledby={labelledBy}
      aria-label={label}
      tabIndex={0}
      data-table-source={source}
    >
      <table>
        {header && (
          <thead>
            <tr>
              {header.map((cell, column) => (
                <th key={column} scope="col" className={dataTableCellClass('header-cell', align[column])}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="mo-data-table__row">
              {cellsOf(row)}
            </tr>
          ))}
        </tbody>
      </table>
      {source && template && (
        <template data-table-template="">
          <tr className="mo-data-table__row">{cellsOf(template)}</tr>
        </template>
      )}
    </div>
  );
}
