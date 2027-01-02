import type { CSSProperties } from 'react';
import errorFile from 'virtual:icon/error';
import { addIcons, Svg } from '../../icon';
import { SiteCard } from '../../themeUi';

addIcons({ error: errorFile });

const ERROR_COLORS = {
  '--mo-comp-card-icon-color': 'var(--mo-sys-color-error)',
  '--mo-comp-card-supporting-color': 'var(--mo-sys-color-error)',
} as CSSProperties;

/** A card about a block on the page: why it isn't shown, or what's wrong with it. */
export const BlockNote = ({ name, about, isWrong = false }: { name: string; about: string; isWrong?: boolean }) => (
  <SiteCard
    className="mo-is-not-prose mo-is-in-text"
    style={isWrong ? ERROR_COLORS : undefined}
    icon={isWrong && <Svg name="error" size={24} />}
    headline={name}
    supporting={about}
  />
);
