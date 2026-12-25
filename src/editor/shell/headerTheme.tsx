import { LinearProgressIndicator } from '@theme/ui/ProgressIndicator';
import { htmlOf } from '../../pagePreview';
import type { HeaderTheme } from '../data/settings/headerPreview.mjs';

export function headerThemeOf(): HeaderTheme {
  return {
    readingProgress: htmlOf(
      <LinearProgressIndicator label="" value={0} aria-hidden="true" className="mo-app-bar__progress mo-app-bar__reading" />,
    ),
  };
}
