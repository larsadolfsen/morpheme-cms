import type { MouseEvent } from 'react';
import { t } from './i18n';
import { SiteBadge } from './themeUi';
import { ArrowLink } from './ui';
import { FOOTER_LINKS, isExternal, visibleLinks } from '../lib/footerLinks.mjs';
import type { ServiceState } from '../lib/serviceStatus.mjs';

function openOutside(e: MouseEvent<HTMLElement>) {
  const href = (e.target as Element).closest('a')?.getAttribute('href');
  if (!href || !isExternal(href) || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  window.open(href, '_blank', 'noopener,noreferrer');
}

export default function FooterLinks({ state }: { state: ServiceState }) {
  return (
    <nav aria-label={t.footer.label} onClick={openOutside}>
      <ul className="mo-footer__legal">
        {visibleLinks(FOOTER_LINKS).map(({ id, href }) => (
          <li key={id}>
            <ArrowLink href={href}>
              {id === 'licenses' ? t.common.parts.licenses : t.footer[id]}
              {id === 'status' && <SiteBadge tone={state} label={t.footer.state[state]} />}
            </ArrowLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
