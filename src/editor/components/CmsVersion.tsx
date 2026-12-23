import { version } from '../../../package.json';
import { shortVersion } from '../data/save/cmsVersionView.mjs';
import { SwapText } from './SwapText';
import { t } from '../../i18n';

export function CmsVersion() {
  const short = shortVersion(version) as string;
  if (short === version) return <>{t.library.cmsVersion(version)}</>;
  return <SwapText text={t.library.cmsVersion(short)} swapped={t.library.cmsVersion(version)} title={version} />;
}
