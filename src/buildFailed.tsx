import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { snackbar } from '../lib/snackbar';
import { SiteSnackbar } from './themeUi';
import { t } from './i18n';

export function buildFailedSnackbar(buildUrl: string | null) {
  const say = t.app.buildProgress;
  const text = say.notLive;
  const host = document.createElement('div');
  const root = createRoot(host);
  flushSync(() =>
    root.render(
      <SiteSnackbar
        text={text}
        error
        longerAction
        action={
          buildUrl
            ? { label: say.seeBuild, href: buildUrl, target: '_blank', rel: 'noreferrer' }
            : { label: t.footer.status, href: '#status' }
        }
        closeLabel={say.dismiss}
      />,
    ),
  );
  const el = host.firstElementChild!.cloneNode(true) as HTMLElement;
  root.unmount();
  snackbar({ text, error: true, ms: 0, element: el });
}
