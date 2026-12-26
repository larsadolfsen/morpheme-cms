import type { CookiesView } from '@morphemecms/cms/src/standard/cookies/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function Cookies({ view, headingId }: { view: CookiesView; headingId?: string }) {
  const { texts } = view;
  return (
    <div className={useInText('mo-data-table')} role="region" aria-labelledby={headingId} aria-label={view.label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col" className="mo-data-table__header-cell">
              {texts.provider}
            </th>
            <th scope="col" className="mo-data-table__header-cell">
              {texts.name}
            </th>
            <th scope="col" className="mo-data-table__header-cell">
              {texts.purpose}
            </th>
            <th scope="col" className="mo-data-table__header-cell">
              {texts.lasts}
            </th>
            <th scope="col" className="mo-data-table__header-cell">
              {texts.category}
            </th>
          </tr>
        </thead>
        <tbody>
          {view.cookies.map((c) => (
            <tr key={`${c.name} ${c.provider}`} className="mo-data-table__row">
              <td className="mo-data-table__cell">{c.provider}</td>
              <th scope="row" className="mo-data-table__cell">
                <code>{c.name}</code>
              </th>
              <td className="mo-data-table__cell">{c.purpose}</td>
              <td className="mo-data-table__cell">{c.duration}</td>
              <td className="mo-data-table__cell">{texts[c.category]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
