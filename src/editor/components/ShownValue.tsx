import type { IconComponent as Icon } from '../../icon';
import type { ReactNode } from 'react';
import { ListItemLeadingIcon } from '@theme/ui/List';

export function ShownValue({ id, icon: Glyph, muted, children }: { id?: string; icon?: Icon; muted?: boolean; children: ReactNode }) {
  return (
    <p id={id} className={`mo-row mo-editor-choice-row ${muted ? 'mo-editor-muted-text' : ''}`}>
      {Glyph && <ListItemLeadingIcon icon={<Glyph />} />}
      <span className="mo-fill">{children}</span>
    </p>
  );
}
