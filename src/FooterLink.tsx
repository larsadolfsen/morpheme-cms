import type { ReactNode } from 'react';
import { isExternal } from '../lib/footerLinks.mjs';
import { SiteButton } from './themeUi';

export default function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SiteButton kind="text" href={href} {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </SiteButton>
  );
}
