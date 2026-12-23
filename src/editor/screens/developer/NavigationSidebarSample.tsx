import NavigationSidebar from '@theme/blocks/NavigationSidebar';
import type { NavigationEntry } from '@theme/blocks/navigationEntry';
import { NavigationRailItem } from '@theme/ui/NavigationRail';
import { icons } from '../../data/settings/site';
import { t } from '../../../i18n';
import { Example } from '../../../PartsShown';
import { AccountRow } from '../../../AccountRow';
import { materialIcon } from '../../../icon';

const { parts } = t.common;

const sampleUser = { login: 'octocat', name: 'Octo Cat', canSave: true };

const SettingsIcon = materialIcon('settings');

const entries: NavigationEntry[] = [
  { id: 'home', name: parts.company, url: '', icon: <icons.home /> },
  {
    id: 'global',
    name: parts.header,
    icon: <icons.global />,
    within: true,
    hasPart: [
      {
        id: 'global/header',
        name: parts.header,
        url: '',
        icon: <icons.header />,
        within: true,
        hasPart: [{ id: 'global/header/apps', name: parts.apps, url: '', selected: true }],
      },
      { id: 'global/seo', name: parts.seo, url: '', icon: <icons.seo />, count: 3 },
    ],
  },
  {
    id: 'appearance',
    name: parts.appearance,
    icon: <icons.appearance />,
    hasPart: [{ id: 'appearance/apps', name: parts.apps, url: '', icon: <icons.seo /> }],
  },
];

export function NavigationSidebarSample() {
  return (
    <div className="mo-editor-nav-demo-row">
      {(['leading', 'trailing'] as const).map((side, i) => (
        <Example key={side} label={t.parts.screens.example(i + 1)} flat>
          <NavigationSidebar
            label={t.library.navigation}
            menuLabel={t.library.mainMenu}
            side={side}
            labels={{
              back: (name) => `${t.common.backTo(t.library.mainMenu)}: ${name}`,
              fold: (name, shown) => (shown ? t.library.hideSubpagesOf(name) : t.library.showSubpagesOf(name)),
            }}
            entries={entries}
            header={<AccountRow user={sampleUser} supporting="example.com" href="" />}
            footer={<NavigationRailItem href="" icon={<SettingsIcon />} label={parts.settings} />}
          />
        </Example>
      ))}
    </div>
  );
}
