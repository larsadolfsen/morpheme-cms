import { t } from './i18n';
import FooterLink from './FooterLink';
import FooterCopyright from './FooterCopyright';
import { SiteBadge } from './themeUi';
import { FOOTER_LINKS, visibleLinks } from '../lib/footerLinks.mjs';
import type { ServiceState } from '../lib/serviceStatus.mjs';

export default function FooterLinks({ state }: { state: ServiceState }) {
  return (
    <nav aria-label={t.footer.label} className="mo-editor-footer-links">
      {visibleLinks(FOOTER_LINKS).map(({ id, href }) => (
        <FooterLink key={id} href={href}>
          {id === 'licenses' ? t.common.parts.licenses : t.footer[id]}
          {id === 'status' && <SiteBadge tone={state} label={t.footer.state[state]} />}
        </FooterLink>
      ))}
      <FooterCopyright />
    </nav>
  );
}
