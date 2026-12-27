import { siteSnackbar } from './siteSnackbar';
import { t } from './i18n';

export function buildFailedSnackbar(buildUrl: string | null) {
  const say = t.app.buildProgress;
  siteSnackbar(
    {
      text: say.notLive,
      error: true,
      longerAction: true,
      action: buildUrl
        ? { label: say.seeBuild, href: buildUrl, target: '_blank', rel: 'noreferrer' }
        : { label: t.footer.status, href: '#status' },
      closeLabel: say.dismiss,
    },
    0,
  );
}
