import { cellClass, type TableView } from '@morphemecms/cms/src/standard/table/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function Table({ view, headingId }: { view: TableView; headingId?: string }) {
  const [first, ...rest] = view.rows;
  const body = view.header ? rest : view.rows;
  return (
    <div
      className={useInText('mo-data-table')}
      role="region"
      aria-labelledby={headingId}
      aria-label={view.label}
      tabIndex={0}
      data-striped={view.striped || undefined}
    >
      <table>
        {view.header && (
          <thead>
            <tr>
              {first.map((c, i) => (
                <th key={i} scope="col" className={cellClass('header-cell', view.align[i])}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {body.map((r, i) => (
            <tr key={i} className="mo-data-table__row">
              {r.map((c, j) => (
                <td key={j} className={cellClass('cell', view.align[j])}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
