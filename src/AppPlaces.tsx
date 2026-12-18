import { t } from './i18n';
import type { AppPlaces as Places } from '../lib/appPlaces.mjs';
import type { IconRef } from './icon';
import { ListItem } from '@theme/ui/List';

const rows: { place: keyof Places; icon: IconRef; label: () => string }[] = [
  { place: 'build', icon: 'hardware', label: () => t.apps.placeBuild },
  { place: 'editor', icon: 'edit', label: () => t.apps.placeEditor },
  { place: 'worker', icon: 'storage', label: () => t.apps.placeWorker },
  { place: 'pages', icon: 'web', label: () => t.apps.placePages },
];

export default function AppPlaces({ places }: { places: Places }) {
  return (
    <>
      {rows.map(({ place, icon, label }) => (
        <ListItem
          key={place}
          leadingIcon={icon}
          headline={label()}
          supporting={places[place] === 'none' ? undefined : t.apps.access[places[place]]}
        />
      ))}
    </>
  );
}
