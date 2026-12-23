import { useState } from 'react';
import { materialIcon, type IconComponent } from '../../../icon';
import { sample } from './texts';
import { listClass } from '../../../ui';
import { ListItem } from '@theme/ui/List';

export function SelectableSample() {
  const [picked, setPicked] = useState<string[]>(['pages']);
  const rows = [
    { key: 'pages', icon: materialIcon('edit') as IconComponent | undefined, label: sample.pages },
    { key: 'media', icon: materialIcon('folder') as IconComponent | undefined, label: sample.media },
    { key: 'text', icon: undefined, label: sample.versionNow },
  ];
  const selecting = picked.length > 0;
  const toggle = (key: string) => setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key]));
  return (
    <ul className={listClass}>
      {rows.map((r) => (
        <ListItem
          key={r.key}
          leadingIcon={r.icon && <r.icon />}
          headline={r.label}
          trailingSupporting={r.icon ? 12 : undefined}
          trailingIcon={r.icon ? 'keyboard_arrow_right' : undefined}
          href="#developer/parts/editor"
          selectable
          selecting={selecting}
          selected={picked.includes(r.key)}
          onSelectedChange={() => toggle(r.key)}
        />
      ))}
    </ul>
  );
}
