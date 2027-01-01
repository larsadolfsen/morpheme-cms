import type { Item, Branch } from './listItems';
import { safeImageSrc } from '../../../../lib/safe-url.mjs';
import { SiteAvatar } from '../../../themeUi';
import { initials } from '../../../../lib/initials.mjs';
import { t } from '../../../i18n';
import { shownAt } from '../../../images';
import { Icon as MaterialIcon } from '../../../icon';
import { type ReactNode, Fragment } from 'react';
import { saved } from '../../data/save/savedTimes';
import { capital } from '../style/capital';
import { when } from '../../../when';
import { useAtLeast } from '../../hooks/useAtLeast';
import { ListItem } from '@theme/ui/List';
import Tooltip from '@theme/ui/Tooltip';
import IconButton from '@theme/ui/IconButton';

export function pictureOf(item: Item): Record<string, unknown> {
  if (!item.file) return {};
  const src = item.image ? safeImageSrc(shownAt(item.image)) : '';
  if (src) return { leadingImage: { src } };
  return {
    leadingMedia: (
      <span aria-hidden="true">
        <SiteAvatar className="mo-avatar-placeholder">{initials(item.title)}</SiteAvatar>
      </span>
    ),
  };
}

export function versionLine(item: Item, address?: boolean) {
  if (!item.versions) return under(item, { address, text: '' });
  const { text, title } = item.versions;
  return under(item, {
    address,
    text: (
      <span className="mo-editor-library-under-status" title={title}>
        {text}
      </span>
    ),
    plain: true,
  });
}

export const hiddenIcon = (item: Item) =>
  item.hidden ? (
    <span role="img" aria-label={t.library.status.unlisted} title={t.library.status.unlisted} className="mo-editor-library-hidden">
      <MaterialIcon name="visibility_off" />
    </span>
  ) : undefined;

export function under(item: Item, { address, text, plain }: { address?: boolean; text?: ReactNode; plain?: boolean }) {
  const status = item.status && !plain ? item.status : null;
  const line = text === false || text === '' || text == null ? null : text;
  if (!address && !status && !line) return undefined;
  const parts: ReactNode[] = [
    address && item.path,
    status && <span className="mo-editor-library-under-status">{status}</span>,
    line,
  ].filter((part): part is ReactNode => !!part);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && ' · '}
      {part}
    </Fragment>
  ));
}

export const savedTime = (item: Item) => (item.file && saved.has(item.file.path) ? capital(when(saved.get(item.file.path)!.date)) : '');

export function TreeRows({
  branches,
  depth,
  open,
  toggle,
  ring,
}: {
  branches: Branch[];
  depth: number;
  open: Set<string>;
  toggle: (href: string) => void;
  ring?: (item: Item) => ReactNode;
}) {
  const wide = useAtLeast('expanded');
  return (
    <>
      {branches.map(({ key, item, children }) => {
        const shown = open.has(key);
        return (
          <Fragment key={key}>
            <ListItem
              href={item.href || undefined}
              disabled={!item.href}
              style={
                depth ? { paddingInlineStart: `calc(var(--mo-comp-list-list-item-leading-space, 0px) + ${depth * 1.25}rem)` } : undefined
              }
              leading={ring?.(item)}
              {...(!ring && item.versions ? pictureOf(item) : {})}
              headline={item.title}
              supporting={item.href ? versionLine(item, wide) : t.library.pageGone}
              truncate
              actions={
                item.href && (
                  <span className="mo-editor-library-row-trail">
                    {hiddenIcon(item)}
                    <span className="mo-editor-library-row-unfold">
                      {children.length > 0 && (
                        <Tooltip text={shown ? t.library.hideSubpagesOf(item.title) : t.library.showSubpagesOf(item.title)}>
                          <IconButton
                            kind="tonal"
                            icon={shown ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                            aria-expanded={shown}
                            label={shown ? t.library.hideSubpagesOf(item.title) : t.library.showSubpagesOf(item.title)}
                            onClick={() => toggle(key)}
                          />
                        </Tooltip>
                      )}
                    </span>
                  </span>
                )
              }
            />
            {shown && <TreeRows branches={children} depth={depth + 1} open={open} toggle={toggle} ring={ring} />}
          </Fragment>
        );
      })}
    </>
  );
}
