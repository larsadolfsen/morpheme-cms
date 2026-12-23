import { useId, useState } from 'react';
import { boldParts, searchCrumbs } from './editor/data/lists/googleResult.mjs';
import { Tab, TabPanel, Tabs } from '@theme/ui/Tabs';
import { tabKeys } from './editor/shell/transitions';
import { shortDate } from './when';
import { t } from './i18n';
import { Icon } from './icon';

type Device = 'mobile' | 'desktop';

const devices: Device[] = ['mobile', 'desktop'];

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
      <Tabs kind="secondary" scrollable={false} label={t.forms.searchPreview.on} onKeyDown={tabKeys(devices, device, setDevice)}>
        {devices.map((value) => (
          <Tab key={value} id={`${id}-tab-${value}`} data-tab={value} selected={value === device} onClick={() => setDevice(value)}>
            <span className="mo-truncate">{t.forms.searchPreview[value]}</span>
          </Tab>
        ))}
      </Tabs>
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
