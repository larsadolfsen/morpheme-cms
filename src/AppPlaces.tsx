import { ListItem } from './ui';
import { t } from './i18n';
import type { AppPlaces as Places } from '../lib/appPlaces.mjs';
import { materialIcon, type IconComponent as Icon } from './icon';

const rows: { place: keyof Places; icon: Icon; label: () => string }[] = [
  { place: 'build', icon: materialIcon('hardware'), label: () => t.apps.placeBuild },
  { place: 'editor', icon: materialIcon('edit'), label: () => t.apps.placeEditor },
  { place: 'worker', icon: materialIcon('storage'), label: () => t.apps.placeWorker },
  { place: 'pages', icon: materialIcon('web'), label: () => t.apps.placePages },
];

export default function AppPlaces({ places }: { places: Places }) {
  return (
    <>
      {rows.map(({ place, icon, label }) => (
        <ListItem
          key={place}
          icon={icon}
          headline={label()}
          supporting={places[place] === 'none' ? undefined : t.apps.access[places[place]]}
        />
      ))}
    </>
  );
}
