import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { SiteSnackbar } from './themeUi';
import { snackbar } from '../lib/snackbar';
import { useBuildState } from './buildState';
import { t } from './i18n';

export default function BuildProgress() {
  const publishing = useBuildState() === 'updating';
  useEffect(() => {
    if (!publishing) return;
    const text = t.app.buildProgress.publishing;
    const host = document.createElement('div');
    const root = createRoot(host);
    flushSync(() => root.render(<SiteSnackbar text={text} progress={t.app.buildProgress.label} />));
    const element = host.firstElementChild!.cloneNode(true) as HTMLElement;
    root.unmount();
    return snackbar({ text, element, ms: 0 });
  }, [publishing]);
  return null;
}
