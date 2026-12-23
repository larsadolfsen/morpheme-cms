import type { Env } from '../../shell/App';
import type { RepoFile } from '../../data/save/github';
import { useThemeCatalog, themeInstalled, themePending, themeUpdateOf } from '../../../ThemeStore';
import { themes } from '../../data/store/themes';
import { byText } from '../../../schema';
import Screen from '../../shell/Screen';
import { t } from '../../../i18n';
import { backToAppearance, themeStatus } from './themeStatus';
import { Group } from '../../../ui';
import { safeImageSrc } from '../../../../lib/safe-url.mjs';
import { ListItem } from '@theme/ui/List';

export function Themes({ env, files }: { env: Env; files: RepoFile[] }) {
  const catalog = useThemeCatalog(env);
  const store = Array.isArray(catalog) ? catalog : [];
  const rows = [...themes.filter((x) => themeInstalled(x.id)), ...store.filter((x) => themePending(x.id))].sort((a, b) =>
    byText(a.name, b.name),
  );
  return (
    <Screen title={t.common.parts.themes} wide back={backToAppearance}>
      <Group>
        {rows.map((x) => {
          const installed = themes.find((y) => y.id === x.id);
          const status = !installed
            ? t.apps.pending
            : (themeStatus(x.id, files) ?? (themeUpdateOf(installed, catalog) ? t.apps.updateFound : undefined));
          const icon = safeImageSrc(x.icon);
          return (
            <ListItem
              key={x.id}
              href={`#appearance/themes/${x.id}`}
              leadingImage={icon ? { src: icon, alt: '' } : undefined}
              headline={x.name}
              supporting={t.library.themeByline(x.version, x.author)}
              truncate
              trailingSupporting={status}
              trailingIcon="keyboard_arrow_right"
            />
          );
        })}
      </Group>
    </Screen>
  );
}
