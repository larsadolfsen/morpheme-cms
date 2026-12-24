import type { Viewer, RepoFile } from '../../data/save/github';
import Screen from '../../shell/Screen';
import { t, siteText, savedLocale, type Locale, localeName, browserLocale, siteLocale, locales, locale, setLocale } from '../../../i18n';
import { siteName } from '@site/editor';
import { AccountRow } from '../../../AccountRow';
import { ThemePicker } from './ThemePicker';
import { Group } from '../../../ui';
import { ListItem } from '@theme/ui/List';
import { useNotificationChoices, setOn, setDevice, EDITOR_TYPES, appType } from '../../data/notifications/notificationData';
import { activeApps } from '../../../apps';
import Switch from '@theme/ui/Switch';
import { type ChangeEvent, useState } from 'react';
import { snackbar } from '../../../../lib/snackbar';
import { apps } from '../../data/settings/site';
import { savedDensity, type Density, setDensity, saveDensity } from '../../data/settings/density';
import ButtonGroup from '@theme/ui/ButtonGroup';
import Button from '@theme/ui/Button';
import { ChoiceListItem } from '../../components/ChoiceListItem';

export function Account({ user, files, onLogout }: { user: Viewer | null; files: RepoFile[]; onLogout: () => void }) {
  return (
    <Screen title={user ? (user.name ?? user.login) : t.common.parts.account} back={{ href: '#', label: siteName }}>
      {user && (
        <div className="mo-editor-library-section">
          <AccountRow user={user} supporting={t.library.githubAccount(user.login)} />
        </div>
      )}
      <section className="mo-editor-library-section">
        <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.theme}</h2>
        <ThemePicker />
      </section>
      <section className="mo-editor-library-section">
        <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.density}</h2>
        <div data-density-fixed>
          <DensityPicker />
        </div>
      </section>
      <LocalePicker />
      <NotificationChoices files={files} />
      <Group>
        <ListItem onClick={onLogout} leadingIcon="logout" headline={t.library.logOut} />
      </Group>
    </Screen>
  );
}

function NotificationChoices({ files }: { files: RepoFile[] }) {
  const { off, device } = useNotificationChoices();
  const installed = activeApps(files);
  const choice = (type: string, label: string) => (
    <Switch
      key={type}
      label={label}
      icons="both"
      checked={!off.includes(type)}
      onChange={(e: ChangeEvent<HTMLInputElement>) => setOn(type, e.target.checked)}
    />
  );
  return (
    <>
      <section className="mo-editor-library-section">
        <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.notifications}</h2>
        <div className="mo-editor-library-apps">
          <Switch
            label={t.library.onDevice}
            supporting={t.library.onDeviceHint}
            icons="both"
            checked={device}
            onChange={async (e: ChangeEvent<HTMLInputElement>) => {
              if (!(await setDevice(e.target.checked))) snackbar({ text: t.library.deviceBlocked, error: true });
            }}
          />
          {EDITOR_TYPES.map((type) => choice(type, t.library.notificationTypes[type]))}
        </div>
      </section>
      {apps
        .filter((a) => a.notifications && installed.includes(a.id))
        .map((app) => (
          <section key={app.id} className="mo-editor-library-section">
            <h2 className="mo-typescale-label-large mo-editor-group-title">{siteText(app.label)}</h2>
            <div className="mo-editor-library-apps">
              {Object.entries(app.notifications!.types).map(([id, label]) => choice(appType(app.id, id), siteText(label)))}
            </div>
          </section>
        ))}
    </>
  );
}

function DensityPicker() {
  const [density, pick] = useState(savedDensity);
  const choices: { value: Density; label: string; icon: string }[] = [
    { value: 'medium', label: t.library.densities.medium, icon: 'list' },
    { value: 'small', label: t.library.densities.small, icon: 'format_list_bulleted' },
  ];
  return (
    <ButtonGroup
      kind="connected"
      label={t.library.density}
      selection="required"
      value={[density]}
      onChange={([value]) => {
        if (!value) return;
        pick(value as Density);
        setDensity(value as Density);
        saveDensity(value as Density).catch(() => snackbar({ text: t.library.densityNotSaved, error: true }));
      }}
    >
      {choices.map(({ value, label, icon }) => (
        <Button key={value} kind="filled" value={value} icon={icon}>
          {label}
        </Button>
      ))}
    </ButtonGroup>
  );
}

function LocalePicker() {
  const picked = savedLocale();
  const choices: { value: Locale | 'auto'; label: string; lang?: string; words?: string }[] = [
    { value: 'auto', label: t.library.languageAuto(localeName(browserLocale() ?? siteLocale)) },
    ...locales.map((l) => ({ value: l, label: localeName(l), lang: l, words: `${localeName(l, locale)} ${l}` })),
  ];
  return (
    <Group>
      <ChoiceListItem
        title={t.library.language}
        value={picked}
        options={choices}
        search={t.library.languageSearch}
        onChange={(v) => v !== picked && setLocale(v)}
      />
    </Group>
  );
}
