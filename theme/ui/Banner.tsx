import type { ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import IconButton from '@theme/ui/IconButton';

export default function Banner({
  text,
  label,
  closeLabel,
  closes,
  children,
}: {
  text: string;
  label: string;
  closeLabel: string;
  closes?: string;
  children?: ReactNode;
}) {
  return (
    <section className="mo-banner" aria-label={label}>
      <Svg name="info" />
      <p className="mo-banner__text">{text}</p>
      {children}
      <IconButton icon="close" label={closeLabel} command={closes && '--close'} commandfor={closes} />
    </section>
  );
}
