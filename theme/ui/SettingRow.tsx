import type { ElementType, ReactNode } from 'react';

export default function SettingRow({
  label,
  supporting,
  as: Tag = 'div',
  className,
  children,
}: {
  label: ReactNode;
  supporting?: ReactNode;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Tag className={['mo-setting-row', className].filter(Boolean).join(' ')}>
      {label != null && (
        <span className="mo-setting-row__text">
          <span className="mo-setting-row__label">{label}</span>
          {supporting && <span className="mo-setting-row__supporting">{supporting}</span>}
        </span>
      )}
      {children}
    </Tag>
  );
}
