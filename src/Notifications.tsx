import { useEffect, useId, useRef, useState } from 'react';
import { EmptyNote, Group } from './ui';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import SelectionBar from './SelectionBar';
import Screen from './editor/shell/Screen';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import NotificationActions from './NotificationActions';
import { SiteSideSheet, siteSheetLeft, siteSideSheet, siteSideSheetDialogClass } from './themeUi';
import { apps } from './editor/data/blocks/registry';
import {
  clearNotifications,
  markSeen,
  notificationKey,
  removeNotifications,
  useNotifications,
  type Notification,
} from './editor/data/notifications/notificationData';
import { closeNotifications, useNotificationsOpen } from './editor/shell/notificationsOpen';
import { useSheetBack } from './editor/hooks/useSheetBack';
import { when } from './when';
import { t } from './i18n';
import { ListItem } from '@theme/ui/List';

type RowProps = Notification & { selection: Record<string, unknown> };

function Row({ text, type, error, at, link, selection }: RowProps) {
  const app = apps.find((a) => type?.startsWith(`${a.id}/`));
  const AppIcon = app?.icon;
  return (
    <ListItem
      {...selection}
      tabIndex={link ? undefined : 0}
      href={link?.href}
      leadingIcon={AppIcon ? <AppIcon /> : error ? 'error' : 'info'}
      headline={text}
      supporting={link ? `${when(new Date(at))} · ${link.text}` : when(new Date(at))}
      trailingIcon={link ? 'keyboard_arrow_right' : undefined}
    />
  );
}

export function NotificationsPage({ siteName }: { siteName: string }) {
  const { items } = useNotifications();
  const selection = useSelection({ order: items.map(notificationKey) });
  useEffect(() => {
    markSeen();
  }, [items]);
  return (
    <Screen
      title={t.library.notifications}
      back={{ href: '#', label: siteName }}
      selection={
        selection.selecting ? (
          <SelectionBar count={selection.keys.length} onClose={selection.clear} kind="icons">
            <Tooltip text={t.library.deleteSelected(selection.keys.length)}>
              <IconButton
                icon="delete"
                label={t.library.deleteSelected(selection.keys.length)}
                onClick={() => {
                  removeNotifications(selection.keys);
                  selection.removed();
                }}
              />
            </Tooltip>
          </SelectionBar>
        ) : undefined
      }
    >
      {items.length ? (
        <Group>
          {items.map((n) => {
            const key = notificationKey(n);
            return <Row key={key} {...n} selection={selection.row(key)} />;
          })}
        </Group>
      ) : (
        <EmptyNote>{t.library.noNotifications}</EmptyNote>
      )}
      <div className="mo-editor-notify-actions">
        <NotificationActions
          selected={0}
          hasItems={items.length > 0}
          onDelete={() => {}}
          onUnselect={() => {}}
          onClear={clearNotifications}
        />
      </div>
    </Screen>
  );
}

export default function Notifications() {
  const open = useNotificationsOpen();
  const { items } = useNotifications();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const controls = useRef<ReturnType<typeof siteSideSheet> | null>(null);
  const [kept, setKept] = useState(false);
  const selection = useSelection({ order: items.map(notificationKey), root: dialog });
  const selected = selection.keys;
  const { clear: unselect } = selection;

  useEffect(() => {
    controls.current = siteSideSheet(dialog.current!, {
      beforeClose: () => {
        closeNotifications();
        return false;
      },
    });
    return () => {
      controls.current = null;
      document.documentElement.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (open) {
      setKept(true);
      controls.current?.open();
      return;
    }
    let reopened = false;
    controls.current?.close();
    if (dialog.current)
      void siteSheetLeft(dialog.current).then(() => {
        if (reopened) return;
        setKept(false);
        unselect();
      });
    return () => {
      reopened = true;
    };
  }, [open]);

  useSheetBack(open, closeNotifications, 'notifications');

  useEffect(() => {
    if (!open) return;
    window.addEventListener('hashchange', closeNotifications);
    return () => window.removeEventListener('hashchange', closeNotifications);
  }, [open]);

  useEffect(() => {
    if (open) markSeen();
  }, [open, items]);

  return (
    <dialog
      ref={dialog}
      className={siteSideSheetDialogClass}
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && selected.length) e.preventDefault();
      }}
    >
      <SiteSideSheet
        kind="modal"
        headline={t.library.notifications}
        headlineId={id}
        closeLabel={t.common.close}
        actions={
          <NotificationActions
            selected={selected.length}
            hasItems={items.length > 0}
            onDelete={() => {
              removeNotifications(selected);
              selection.removed();
            }}
            onUnselect={selection.clear}
            onClear={clearNotifications}
          />
        }
      >
        {(open || kept) &&
          (items.length ? (
            <Group>
              {items.map((n) => {
                const key = notificationKey(n);
                return <Row key={key} {...n} selection={selection.row(key)} />;
              })}
            </Group>
          ) : (
            <EmptyNote>{t.library.noNotifications}</EmptyNote>
          ))}
      </SiteSideSheet>
    </dialog>
  );
}
