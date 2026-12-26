import type { CookiesView } from '@morphemecms/cms/src/standard/cookies/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import Card from '@theme/ui/Card';

export default function Cookies({ view, headingId }: { view: CookiesView; headingId?: string }) {
  const { texts } = view;
  return (
    <Card
      kind="outlined"
      className={useInText('mo-block-table', 'mo-block-table__grid')}
      role="region"
      aria-labelledby={headingId}
      aria-label={headingId ? undefined : view.label}
      tabIndex={0}
    >
      <table>
        <thead>
          <tr>
            <th scope="col">{texts.provider}</th>
            <th scope="col">{texts.name}</th>
            <th scope="col">{texts.purpose}</th>
            <th scope="col">{texts.lasts}</th>
            <th scope="col">{texts.category}</th>
          </tr>
        </thead>
        <tbody>
          {view.cookies.map((c) => (
            <tr key={`${c.name} ${c.provider}`}>
              <td>{c.provider}</td>
              <th scope="row">
                <code>{c.name}</code>
              </th>
              <td>{c.purpose}</td>
              <td>{c.duration}</td>
              <td>{texts[c.category]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
