import { useEffect, useRef } from 'react';
import NavigationSidebar from '@theme/blocks/navigationsidebar/View';
import navigationSidebar from '@theme/blocks/navigationsidebar/script';
import { navigationSidebarViewOf } from '../../../standard/navigationsidebar/view';
import { t } from '../../../i18n';
import { Example } from '../../../PartsShown';

const { parts } = t.common;

const items = [
  { title: parts.company, href: '/company/', icon: 'home' },
  { title: parts.header, href: '/header/', icon: 'web' },
];

export function NavigationSidebarSample() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => navigationSidebar(root.current!), []);
  return (
    <div ref={root} className="mo-editor-nav-demo-row">
      {(['Leading', 'Trailing'] as const).map((side, i) => (
        <Example key={side} label={t.parts.screens.example(i + 1)} flat>
          <NavigationSidebar view={navigationSidebarViewOf({ items, side }, { menu: [], 'mobile-menu': [] }, '/header/')!} />
        </Example>
      ))}
    </div>
  );
}
