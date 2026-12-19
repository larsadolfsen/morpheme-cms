import { useState } from 'react';
import NavigationRailBlock, { type NavigationRailEntry } from '@theme/blocks/NavigationRail';
import { NavigationRailItem } from '@theme/ui/NavigationRail';
import Button from '@theme/ui/Button';
import { icons } from './site';
import { t } from './i18n';
import { Example } from './PartsShown';
import { AccountRow } from './AccountRow';
import { materialIcon } from './icon';

const { parts } = t.common;

const sampleUser = { login: 'octocat', name: 'Octo Cat', canSave: true };

const SettingsIcon = materialIcon('settings');

const entries: NavigationRailEntry[] = [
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
    hasPart: [{ id: 'appearance/style', name: parts.apps, url: '', icon: <icons.seo /> }],
  },
];

export function NavigationRailBlockSample() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mo-editor-actions-row">
      <Example label={t.parts.screens.example(1)} flat>
        <Button kind="outlined" onClick={() => setOpen(true)}>
          {t.library.openMenu}
        </Button>
      </Example>
      <NavigationRailBlock
        label={t.library.navigation}
        labels={{
          back: (name) => `${t.common.backTo(t.library.mainMenu)}: ${name}`,
          fold: (name, shown) => (shown ? t.library.hideSubpagesOf(name) : t.library.showSubpagesOf(name)),
        }}
        entries={entries}
        expanded={open}
        modality="modal"
        expandedBehavior="hide"
        menuLabel={t.library.closeMenu}
        menuIcon="left_panel_open"
        onExpandedChange={setOpen}
        header={<AccountRow user={sampleUser} supporting="example.com" href="" />}
        footer={<NavigationRailItem href="" icon={<SettingsIcon />} label={parts.settings} />}
      />
    </div>
  );
}
