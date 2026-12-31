import type { CookiesView } from '@morphemecms/cms/src/standard/cookies/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import DataTable from '@theme/ui/DataTable';

export default function Cookies({ view, headingId }: { view: CookiesView; headingId?: string }) {
  const { texts } = view;
  return (
    <DataTable
      header={[texts.provider, texts.name, texts.purpose, texts.lasts, texts.category]}
      rows={view.cookies.map((c) => [c.provider, <code>{c.name}</code>, c.purpose, c.duration, texts[c.category]])}
      rowHeader={1}
      label={view.label}
      labelledBy={headingId}
      source={view.source}
      template={[
        <span data-table-value="provider" />,
        <code data-table-value="name" />,
        <span data-table-value="purpose" />,
        <span data-table-value="duration" />,
        <span data-table-value="categoryName" />,
      ]}
      className={useInText()}
    />
  );
}
