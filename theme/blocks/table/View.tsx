import type { TableView } from '@morphemecms/cms/src/standard/table/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import Card from '@theme/ui/Card';

export default function Table({ view, headingId }: { view: TableView; headingId?: string }) {
  const [first, ...rest] = view.rows;
  const body = view.header ? rest : view.rows;
  return (
    <Card
      kind="outlined"
      className={useInText('mo-block-table', 'mo-block-table__grid')}
      role="region"
      aria-labelledby={headingId}
      aria-label={headingId ? undefined : view.label}
      tabIndex={0}
      data-striped={view.striped ? 'true' : undefined}
    >
      <table>
        {view.header && (
          <thead>
            <tr>
              {first.map((c, i) => (
                <th key={i} scope="col" className={`mo-block-table__${view.align[i]}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {body.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={`mo-block-table__${view.align[j]}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
