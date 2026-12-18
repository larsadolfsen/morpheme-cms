import { useId, useState } from 'react';
import { boldParts, searchCrumbs } from './googleResult.mjs';
import { TabPanel } from '@theme/ui/Tabs';
import { TabRow } from './ui';
import { shortDate } from './when';
import { t } from './i18n';
import { Icon } from './icon';

type Device = 'mobile' | 'desktop';

export function SearchPreview({
  domain,
  path,
  siteName,
  title,
  description,
  date,
  keyword,
}: {
  domain: string;
  path: string;
  siteName: string;
  title: string;
  description: string;
  date?: string;
  keyword?: string;
}) {
  const id = useId();
  const [device, setDevice] = useState<Device>('mobile');
  const phone = device === 'mobile';
  const menu = <Icon name="more_vert" aria-hidden="true" className="mo-keep mo-editor-search-menu" />;
  return (
    <div className="mo-editor-search-preview">
      <TabRow
        id={id}
        kind="secondary"
        label={t.forms.searchPreview.on}
        value={device}
        options={[
          { value: 'mobile', label: t.forms.searchPreview.mobile },
          { value: 'desktop', label: t.forms.searchPreview.desktop },
        ]}
        onChange={setDevice}
      />
      <TabPanel id={id} value={device}>
        <figure
          aria-label={t.forms.searchPreview.result}
          className={`mo-editor-search-result ${phone ? 'mo-editor-search-result-phone' : 'mo-editor-search-result-desktop'}`}
        >
          <div className="mo-editor-search-site">
            <span aria-hidden="true" className="mo-keep mo-editor-search-icon">
              {[...siteName][0]?.toLocaleUpperCase()}
            </span>
            <span className="mo-editor-search-site-text">
              <span className="mo-truncate mo-editor-search-site-name">{siteName}</span>
              <span className="mo-editor-search-crumbs-row">
                <span className="mo-truncate mo-editor-search-crumbs">{searchCrumbs(domain, path)}</span>
                {!phone && menu}
              </span>
            </span>
            {phone && <span className="mo-editor-search-menu-end">{menu}</span>}
          </div>
          <span
            className={`mo-editor-search-title ${
              phone ? 'mo-clamp-2 mo-editor-search-title-phone' : 'mo-truncate mo-editor-search-title-desktop'
            }`}
          >
            {title}
          </span>
          <p className={`mo-editor-search-description ${phone ? 'mo-editor-search-clamp-phone' : 'mo-clamp-2'}`}>
            {date && <span className="mo-editor-search-date">{shortDate(date)} — </span>}
            {boldParts(description, keyword).map((part, i) =>
              part.bold ? (
                <b key={i} className="mo-editor-search-keyword">
                  {part.text}
                </b>
              ) : (
                part.text
              ),
            )}
          </p>
        </figure>
      </TabPanel>
    </div>
  );
}
