import { t } from '../../i18n';
import { SiteBadge } from '../../themeUi';
import { ArrowLink } from '../components/ArrowLink';
import { FOOTER_LINKS, isExternal, visibleLinks } from '../../../lib/footerLinks.mjs';
import type { ServiceState } from '../../../lib/serviceStatus.mjs';

export default function FooterLinks({ state }: { state: ServiceState }) {
  return (
    <nav aria-label={t.footer.label}>
      <ul className="mo-footer__legal">
        {visibleLinks(FOOTER_LINKS).map(({ id, href }) => (
          <li key={id}>
            <ArrowLink href={href} {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {id === 'licenses' ? t.common.parts.licenses : t.footer[id]}
              {id === 'status' && <SiteBadge tone={state} label={t.footer.state[state]} />}
            </ArrowLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
