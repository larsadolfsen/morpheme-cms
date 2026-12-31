import type { TableView } from '@morphemecms/cms/src/standard/table/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import DataTable from '@theme/ui/DataTable';

export default function Table({ view, headingId }: { view: TableView; headingId?: string }) {
  const [first, ...rest] = view.rows;
  return (
    <DataTable
      header={view.header ? first : undefined}
      rows={view.header ? rest : view.rows}
      align={view.align}
      striped={view.striped}
      label={view.label}
      labelledBy={headingId}
      className={useInText()}
    />
  );
}
