import { shortVersion } from '../../../data/save/cmsVersionView.mjs';
import { version } from '../../../../../package.json';
import { locale, t } from '../../../../i18n';
import { useStartData } from '../../../data/dashboard/startData';
import type { WidgetProps } from '../../../data/dashboard/widgets';

export function StatusWidget(_props: WidgetProps) {
  const { builtAt } = useStartData();
  return (
    <>
      <h2 className="mo-typescale-label-large">{t.library.statusTitle}</h2>
      <div>
        {builtAt ? (
          <>
            <p className="mo-typescale-display-small">{builtAt.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}</p>
            <p className="mo-typescale-body-medium">
              {t.library.lastPublishedAt(builtAt.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' }))}
            </p>
          </>
        ) : (
          <p className="mo-typescale-body-medium">{t.library.publishUnknown}</p>
        )}
        <p className="mo-typescale-body-medium">{t.library.cmsVersion(shortVersion(version) as string)}</p>
      </div>
    </>
  );
}
