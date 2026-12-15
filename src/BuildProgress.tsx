import { useEffect } from 'react';
import { SiteLinearProgressIndicator } from './themeUi';
import { ArrowLink, Button } from './ui';
import { materialIcon } from './icon';
import { setBuildState, useBuildProgress } from './buildState';
import { t } from './i18n';

const LIVE_SHOWN = 4000;

export default function BuildProgress() {
  const progress = useBuildProgress();
  const live = progress.step === 'live';
  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => setBuildState('idle'), LIVE_SHOWN);
    return () => clearTimeout(timer);
  }, [live]);
  if (progress.step === 'idle') return null;
  const text = t.app.buildProgress;
  const failed = progress.step === 'not-live';
  const Glyph = materialIcon(failed ? 'error' : live ? 'check_circle' : 'cloud_upload');
  return (
    <div className="mo-editor-build-progress" data-step={progress.step} role="status">
      <div className="mo-editor-build-progress__row">
        <Glyph aria-hidden="true" size={24} />
        <p className="mo-type-body-medium">{failed ? text.notLive : live ? text.live : text.publishing}</p>
        {failed && progress.buildUrl && (
          <ArrowLink href={progress.buildUrl} target="_blank" rel="noreferrer">
            {text.seeBuild}
          </ArrowLink>
        )}
        {failed && (
          <Button kind="text" onClick={() => setBuildState('idle')}>
            {text.dismiss}
          </Button>
        )}
      </div>
      {!failed && <SiteLinearProgressIndicator label={text.label} value={live ? 1 : undefined} />}
    </div>
  );
}
