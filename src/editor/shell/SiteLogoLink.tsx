import type { MouseEventHandler } from 'react';
import { siteName } from '@site/editor';

export function SiteLogoLink({ onClick, className = '' }: { onClick?: MouseEventHandler<HTMLAnchorElement>; className?: string }) {
  return (
    <a href="#" onClick={onClick} className={`mo-editor-logo-link ${className}`}>
      <img src="/editor/icon-192.png" alt="" className="mo-editor-logo-image" />
      <span className="mo-typescale-title-large mo-editor-logo-name">{siteName}</span>
    </a>
  );
}
