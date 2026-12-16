import { useEffect, useState } from 'react';
import { t } from './i18n';
import { blockedUpdate } from './cmsBlocked.mjs';
import { blockedText, type Blocked } from './blockedText';
import { CMS_ROUTE } from './CmsPage';
import { LinkButton, Notice } from './ui';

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
          <LinkButton kind="text" href={`#${CMS_ROUTE}`} aria-label={t.library.readMoreOn(t.cms.blockedTitle)}>
            {t.library.readMore}
          </LinkButton>
        }
      >
        {blockedText(blocked)}
      </Notice>
    </div>
  );
}
