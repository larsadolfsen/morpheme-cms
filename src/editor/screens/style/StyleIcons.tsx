import { iconPacks } from '../../data/store/iconPacks';
import Screen from '../../shell/Screen';
import { t } from '../../../i18n';
import { Group } from '../../../ui';
import { ListItem } from '@theme/ui/List';
import { IconSwatches } from '../../components/IconSwatches';

export function StyleIcons() {
  const material = iconPacks.find((x) => x.id === 'material-symbols');
  return (
    <Screen title={t.common.parts.styleIcons} wide>
      <Group>
        <ListItem
          headline={material?.name ?? t.library.styleIconsName}
          supporting={[t.library.styleIconsHint, material && t.library.iconPackByline(material.author, material.license)]
            .filter(Boolean)
            .join(' · ')}
          trailing={
            material?.samples.length ? (
              <IconSwatches icons={material.samples} label={t.library.iconPackSamples(material.name)} />
            ) : undefined
          }
        />
      </Group>
    </Screen>
  );
}
