import { useEffect, useState } from 'react';
import { t } from './i18n';
import { blockedUpdate } from './editor/data/save/cmsBlocked.mjs';
import { blockedText, type Blocked } from './editor/data/save/blockedText';
import { CMS_ROUTE } from './CmsPage';
import { Notice } from './ui';
import Button from '@theme/ui/Button';

export function BlockedUpdateNotice() {
  const [blocked, setBlocked] = useState<Blocked | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/cms', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((status) => live && setBlocked(blockedUpdate(status) as Blocked | null))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (!blocked) return null;
  return (
    <div className="mo-editor-blocked-notice">
      <Notice
        title={t.cms.blockedTitle}
        action={
          <Button kind="text" href={`#${CMS_ROUTE}`} aria-label={t.library.readMoreOn(t.cms.blockedTitle)}>
            {t.library.readMore}
          </Button>
        }
      >
        {blockedText(blocked)}
      </Notice>
    </div>
  );
}
