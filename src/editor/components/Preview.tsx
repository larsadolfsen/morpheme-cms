import type { ReactNode } from 'react';
import { t } from '../../i18n';
import { siteCardClass } from '../../themeUi';
import { InEditor } from '../../standard/view';

export function Preview({ wide, stage, children }: { wide?: boolean; stage?: boolean; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={t.common.preview}
      className={[
        siteCardClass('outlined'),
        'mo-site-block-preview mo-is-not-prose mo-editor-block-preview',
        wide && 'mo-site-block-preview--wide',
        stage && 'mo-site-block-preview--stage',
      ]
        .filter(Boolean)
        .join(' ')}
      tabIndex={wide ? 0 : undefined}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest('a[href]')) e.preventDefault();
      }}
    >
      <InEditor>{children}</InEditor>
    </div>
  );
}
