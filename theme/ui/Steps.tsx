import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export default function Steps({ className, children, ...rest }: ComponentPropsWithoutRef<'ol'>) {
  return (
    <ol className={['mo-steps', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </ol>
  );
}

export function Step({
  number,
  title,
  text,
  className,
  ...rest
}: { number: number; title?: ReactNode; text?: ReactNode } & Omit<ComponentPropsWithoutRef<'li'>, 'title' | 'children'>) {
  return (
    <li className={['mo-steps__step', className].filter(Boolean).join(' ')} {...rest}>
      <span aria-hidden="true" className="mo-steps__step-number">
        {number}
      </span>
      <div className="mo-steps__step-body">
        {title && <h3 className="mo-steps__step-title">{title}</h3>}
        {text && <p className="mo-steps__step-text">{text}</p>}
      </div>
    </li>
  );
}
