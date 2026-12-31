import { useEffect, useRef } from 'react';
import NavigationSidebar from '@theme/blocks/navigationsidebar/View';
import navigationRail from '@theme/ui/navigationRail.script';
import { t } from '../../../i18n';
import { navigationSidebarViewOf } from '../../../standard/navigationsidebar/view';
import { Example } from '../../components/PartsShown';

const { parts } = t.common;

const items = [
  { name: parts.company, url: '#', icon: 'home' },
  {
    name: parts.appearance,
    icon: 'palette',
    hasPart: [
      { name: parts.header, url: '#' },
      { name: parts.apps, url: '#' },
    ],
  },
  { name: parts.seo, url: '#' },
];

export function NavigationSidebarSample() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => navigationRail(root.current!), []);
  return (
    <div className="mo-row mo-row-wrap mo-row-start" ref={root}>
      {[{}, { side: 'Trailing' }, { foldOutFrom: 'compact' }].map((props, i) => (
        <Example key={i} label={t.parts.screens.example(i + 1)} flat>
          <NavigationSidebar view={navigationSidebarViewOf(props, { items }, undefined)!} />
        </Example>
      ))}
    </div>
  );
}
