import { useState } from 'react';
import { icons } from '../data/settings/site';
import { t } from '../../i18n';
import { Example } from '../components/PartsShown';
import { AccountRow } from '../../AccountRow';
import { MainDrawer } from '../components/MainDrawer';
import { MainDrawerBack } from '../components/MainDrawerBack';
import { MainDrawerFold } from '../components/MainDrawerFold';
import { MainDrawerItem } from '../components/MainDrawerItem';
import { MainDrawerLevel } from '../components/MainDrawerLevel';
import { MainDrawerSectionItem } from '../components/MainDrawerSectionItem';
import { MainDrawerSubitem } from '../components/MainDrawerSubitem';
import { MenuButton } from '../components/MenuButton';
import Button from '@theme/ui/Button';
import { materialIcon } from '../../icon';

const { parts } = t.common;

const sampleUser = { login: 'octocat', name: 'Octo Cat', canSave: true };

export function MainDrawerSample() {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  return (
    <div className="mo-editor-actions-row">
      <Example label={t.parts.screens.example(1)} flat>
        <Button kind="outlined" onClick={() => setOpen(true)}>
          {t.library.openMenu}
        </Button>
      </Example>
      <Example label={t.parts.screens.example(2)} flat>
        <MenuButton label={t.library.openMenu} onClick={() => setOpen(true)} />
      </Example>
      <MenuButton label={t.library.closeMenu} open onClick={() => setOpen(false)} />
      <MainDrawer
        label={t.library.navigation}
        open={open}
        onOpenChange={setOpen}
        onEscape={() => {
          const inList = section !== null;
          setSection(null);
          return inList;
        }}
        variant="modal"
        footer={section === null ? <MainDrawerItem href="" icon={materialIcon('settings')} label={parts.settings} /> : undefined}
        header={
          section === null ? (
            (close) => <AccountRow user={sampleUser} supporting="example.com" href="" actions={close} />
          ) : (
            <MainDrawerBack label={t.library.back} name={t.common.backTo(t.library.mainMenu)} onClick={() => setSection(null)} />
          )
        }
      >
        {section === null ? (
          <MainDrawerLevel>
            <MainDrawerItem href="" icon={icons.home} label={parts.company} />
            <MainDrawerSectionItem icon={icons.global} label={parts.header} selected onClick={() => setSection('global')} />
            <MainDrawerSectionItem icon={icons.appearance} label={parts.appearance} onClick={() => setSection('appearance')} />
          </MainDrawerLevel>
        ) : (
          <MainDrawerLevel focus="list">
            <MainDrawerFold href="" icon={icons.header} label={parts.header} open>
              <MainDrawerSubitem href="" label={parts.apps} selected />
            </MainDrawerFold>
            <MainDrawerItem href="" icon={icons.seo} label={parts.seo} count={3} />
          </MainDrawerLevel>
        )}
      </MainDrawer>
    </div>
  );
}
