import { useEffect, useState, type ReactNode } from 'react';
import { avatarOf, initialsOf } from '../lib/account.mjs';
import type { Viewer } from './editor/data/save/github';
import { segmentedListClass } from './ui';
import { ListItem } from '@theme/ui/List';

export function AccountRow({ user, supporting, href, actions }: { user: Viewer; supporting?: string; href?: string; actions?: ReactNode }) {
  const initials = initialsOf(user.name, user.login);
  const src = user.login && avatarOf(user.login, 80);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
    if (!src) return;
    const image = new Image();
    image.onload = () => setLoaded(true);
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [src]);
  return (
    <ul className={segmentedListClass}>
      <ListItem
        href={href}
        leadingAvatar={loaded ? { src } : initials}
        headline={user.name ?? user.login}
        supporting={supporting}
        actions={actions}
        truncate
      />
    </ul>
  );
}
