import type { ReactNode } from 'react';
import { isExternal } from '../lib/footerLinks.mjs';

export default function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="mo-type-body-medium mo-editor-footer-link"
      {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
}
