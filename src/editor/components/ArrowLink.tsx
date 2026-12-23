import type { AnchorHTMLAttributes } from 'react';

export function ArrowLink({ className = '', children, ...rest }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string }) {
  return (
    <a className={`mo-link ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
}
