import { CmsVersion } from './CmsVersion';
import { SwapText } from './SwapText';
import { shortVersion } from './cmsVersionView.mjs';
import { version } from '../package.json';
import { t } from './i18n';
import { when } from './when';

export function StartStatus({ builtAt }: { builtAt: Date | null }) {
  const cms = t.library.cmsVersion(shortVersion(version) as string);
  const time = builtAt ? when(builtAt, { short: true }) : null;
  const updated = time ? t.library.siteUpdated(time) : null;
  return (
    <>
      <span className="mo-editor-status-wide">
        <CmsVersion />
        {updated && `${t.library.statusSeparator}${updated}`}
      </span>
      <span className="mo-editor-status-medium">{updated ? <SwapText text={updated} swapped={cms} /> : cms}</span>
      <span className="mo-editor-status-phone">{time ? <SwapText text={time} swapped={cms} title={updated ?? undefined} /> : cms}</span>
    </>
  );
}
