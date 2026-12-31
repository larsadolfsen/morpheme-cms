import { CmsVersion } from '../../components/CmsVersion';
import { SwapText } from '../../components/SwapText';
import { shortVersion } from '../../data/save/cmsVersionView.mjs';
import { version } from '../../../../package.json';
import { t } from '../../../i18n';
import { useAtLeast } from '../../hooks/useAtLeast';
import { when } from '../../../when';

export function StartStatus({ builtAt }: { builtAt: Date | null }) {
  const cms = t.library.cmsVersion(shortVersion(version) as string);
  const time = builtAt ? when(builtAt, { short: true }) : null;
  const updated = time ? t.library.siteUpdated(time) : null;
  const medium = useAtLeast('medium');
  const expanded = useAtLeast('expanded');
  if (expanded)
    return (
      <>
        <CmsVersion />
        {updated && `${t.library.statusSeparator}${updated}`}
      </>
    );
  if (!time || !updated) return cms;
  return medium ? <SwapText text={updated} swapped={cms} /> : <SwapText text={time} swapped={cms} title={updated} />;
}
