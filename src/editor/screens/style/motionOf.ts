import type { RepoFile } from '../../data/save/github';
import { type MotionScheme, schemeInUse } from '../../../../lib/motion';
import { config } from '@site/editor';
import { theme, themes } from '../../data/store/themes';
import { STANDARD_THEME } from '../../../store';

export function motionOf(files: RepoFile[]): MotionScheme {
  let scheme: unknown;
  try {
    scheme = JSON.parse(files.find((f) => f.path === config.motion)?.text ?? '{}').scheme;
  } catch {}
  return schemeInUse(scheme, theme.motion, themes.find((x) => x.id === STANDARD_THEME)?.motion);
}
