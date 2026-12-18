import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { t } from './i18n';
import { useAnnounce } from './useAnnounce';
import { apps } from './site';
import { activeApps } from './apps';
import { allWidgets, sizeClass, type WidgetDefinition } from './widgets';
import { cmsWidgets } from './cmsWidgets';
import { DashboardSaveError, loadDashboard, placementsOf, saveDashboard } from './dashboardStore';
import { addWidget, removeWidget, setSettings as setPlacementSettings, withoutMissing } from './dashboard.mjs';
import type { Placement, StoredDashboard } from './dashboard.mjs';
import { cardAt, moveBy, moveOnto } from './dashboardMoves.mjs';
import type { RepoFile } from './github';
import { SiteCard, SiteMenuDivider, siteCardClass } from './themeUi';
import { Menu } from '@theme/ui/Menu';
import { MenuItem } from './ui';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import { materialIcon } from './icon';

type Load = { status: 'loading' } | { status: 'error' } | { status: 'ready'; dashboard: StoredDashboard };

export function useDashboard(files: RepoFile[]) {
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<StoredDashboard | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<DashboardSaveError['kind'] | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [focus, setFocus] = useState<{ id: string } | null>(null);

  useEffect(() => {
    let live = true;
    setLoad({ status: 'loading' });
    loadDashboard().then(
      (dashboard) => live && setLoad({ status: 'ready', dashboard }),
      () => live && setLoad({ status: 'error' }),
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  const installed = activeApps(files).join();
  const widgets = useMemo(() => allWidgets(apps, installed ? installed.split(',') : [], cmsWidgets), [installed]);
  const dashboard = draft ?? (load.status === 'ready' ? load.dashboard : null);
  const shown = dashboard ? placementsOf(dashboard, widgets) : [];
  const shownIds = shown.map((s) => s.placement.id);

  const change = (next: StoredDashboard, id: string, said?: { position: number; total: number }) => {
    setDraft(next);
    setFocus({ id });
    if (said) setAnnouncement(t.dashboard.moved(said.position, said.total));
  };
  const handoff = useRef<'done' | 'edit' | null>(null);
  const editing = draft !== null;
  useEffect(() => {
    const to = handoff.current;
    if (!to) return;
    handoff.current = null;
    document.querySelector<HTMLElement>(`[data-dashboard-handoff="${to}"]`)?.focus();
  }, [editing]);
  return {
    load,
    reload: () => setAttempt((n) => n + 1),
    widgets,
    dashboard,
    shown,
    editing: draft !== null,
    draft,
    saving,
    error,
    announcement,
    focus,
    startEdit() {
      if (load.status !== 'ready') return;
      handoff.current = 'done';
      setDraft(load.dashboard);
      setError(null);
      setAnnouncement('');
    },
    async done() {
      if (!draft || saving) return;
      const layout = withoutMissing(draft, widgets.keys());
      setSaving(true);
      setError(null);
      try {
        await saveDashboard(layout);
        setLoad({ status: 'ready', dashboard: layout });
        handoff.current = 'edit';
        setDraft(null);
      } catch (e) {
        setError(e instanceof DashboardSaveError ? e.kind : 'failed');
      } finally {
        setSaving(false);
      }
    },
    add(widget: string) {
      if (!draft) return;
      const next = addWidget(draft, widget, () => crypto.randomUUID());
      change(next, next.widgets.at(-1)!.id);
    },
    moveBy(id: string, delta: number) {
      const moved = draft && moveBy(draft, shownIds, id, delta);
      if (moved) change(moved.dashboard, id, moved);
    },
    moveOnto(id: string, ontoId: string) {
      const moved = draft && moveOnto(draft, shownIds, id, ontoId);
      if (moved) change(moved.dashboard, id, moved);
    },
    setSettings(id: string, settings: Record<string, unknown>) {
      if (!draft) return;
      change(setPlacementSettings(draft, id, settings), id);
    },
    remove(id: string) {
      if (!draft) return;
      const at = shownIds.indexOf(id);
      const next = shownIds[at + 1] ?? shownIds[at - 1];
      setDraft(removeWidget(draft, id));
      if (next) setFocus({ id: next });
    },
  };
}

export type DashboardEditing = ReturnType<typeof useDashboard>;

export function DashboardAction({ dash }: { dash: DashboardEditing }) {
  if (dash.load.status !== 'ready' || !dash.editing) return null;
  return (
    <Button kind="text" busy={dash.saving} data-dashboard-handoff="done" onClick={() => void dash.done()}>
      {t.dashboard.done}
    </Button>
  );
}

export const saveErrorText = {
  'no-storage': t.dashboard.notSavedNoStorage,
  invalid: t.dashboard.notSavedInvalid,
  'too-big': t.dashboard.notSavedTooBig,
  failed: t.dashboard.notSavedFailed,
} satisfies Record<DashboardSaveError['kind'], string>;

export function WidgetTile({ definition, children }: { definition: WidgetDefinition; children: ReactNode }) {
  return (
    <section
      aria-label={definition.label}
      data-tone={definition.tone}
      className={`${siteCardClass('filled')} mo-editor-widget mo-editor-widget-slot ${sizeClass(definition.size)}`}
    >
      {children}
    </section>
  );
}

type Drag = { id: string; dx: number; dy: number; over: string | null };

export function EditableCards({
  dash,
  draw,
  onSettings,
}: {
  dash: DashboardEditing;
  draw: (placement: Placement, definition: WidgetDefinition) => ReactNode;
  onSettings?: (placement: Placement) => void;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const [drag, setDrag] = useState<Drag | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const { shown, focus } = dash;
  useAnnounce(dash.announcement);

  useEffect(() => {
    if (focus) grid.current?.querySelector<HTMLElement>(`[data-card-menu="${CSS.escape(focus.id)}"]`)?.focus();
  }, [focus]);

  const overAt = (id: string, x: number, y: number) => {
    const frames = [...(grid.current?.querySelectorAll<HTMLElement>('[data-card]') ?? [])].filter((f) => f.dataset.card !== id);
    return (
      frames[
        cardAt(
          frames.map((f) => f.getBoundingClientRect()),
          x,
          y,
        )
      ]?.dataset.card ?? null
    );
  };
  const handle = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { x: e.clientX, y: e.clientY };
      setDrag({ id, dx: 0, dy: 0, over: null });
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (drag?.id === id)
        setDrag({ id, dx: e.clientX - start.current.x, dy: e.clientY - start.current.y, over: overAt(id, e.clientX, e.clientY) });
    },
    onPointerUp: () => {
      const over = drag?.id === id ? drag.over : null;
      setDrag(null);
      if (over) dash.moveOnto(id, over);
    },
    onPointerCancel: () => setDrag(null),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Escape') setDrag(null);
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMenu({ id, anchor: e.currentTarget });
      }
    },
  });

  const at = menu ? shown.findIndex((s) => s.placement.id === menu.id) : -1;
  const open = at === -1 ? null : shown[at];
  return (
    <>
      <div ref={grid} className="mo-editor-widgets mo-editor-settings-dashboard-grid">
        {shown.map(({ placement, definition }) => {
          const dragging = drag?.id === placement.id;
          return (
            <SiteCard
              key={placement.id}
              kind="elevated"
              dragged={dragging}
              role="group"
              aria-label={definition.label}
              data-card={placement.id}
              style={dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : undefined}
              className={`${sizeClass(definition.size)} mo-editor-widget-card ${
                drag?.over === placement.id ? 'mo-editor-widget-target' : ''
              }`}
            >
              <div className="mo-editor-widget-bar">
                <Tooltip text={t.dashboard.dragCard(definition.label)}>
                  <IconButton
                    icon="drag_indicator"
                    label={t.dashboard.dragCard(definition.label)}
                    className="mo-editor-grab"
                    {...handle(placement.id)}
                  />
                </Tooltip>
                <Tooltip text={t.dashboard.cardMenu(definition.label)}>
                  <IconButton
                    icon="more_vert"
                    label={t.dashboard.cardMenu(definition.label)}
                    aria-haspopup="menu"
                    aria-expanded={menu?.id === placement.id}
                    data-card-menu={placement.id}
                    onClick={(e: MouseEvent<HTMLButtonElement>) =>
                      setMenu(menu?.id === placement.id ? null : { id: placement.id, anchor: e.currentTarget })
                    }
                  />
                </Tooltip>
              </div>
              <div className="mo-editor-widget-body">
                <WidgetTile definition={definition}>{draw(placement, definition)}</WidgetTile>
              </div>
            </SiteCard>
          );
        })}
      </div>
      <Menu
        anchor={menu?.anchor ?? null}
        label={open ? t.dashboard.cardMenu(open.definition.label) : t.dashboard.edit}
        onClose={() => setMenu(null)}
      >
        {open && (
          <>
            <MenuItem icon={materialIcon('arrow_upward')} disabled={at === 0} onClick={() => dash.moveBy(open.placement.id, -1)}>
              {t.dashboard.moveUp}
            </MenuItem>
            <MenuItem
              icon={materialIcon('arrow_downward')}
              disabled={at === shown.length - 1}
              onClick={() => dash.moveBy(open.placement.id, 1)}
            >
              {t.dashboard.moveDown}
            </MenuItem>
            {open.definition.settings && onSettings && (
              <MenuItem icon={materialIcon('settings')} onClick={() => onSettings(open.placement)}>
                {t.dashboard.settings}
              </MenuItem>
            )}
            <SiteMenuDivider />
            <MenuItem icon={materialIcon('delete')} onClick={() => dash.remove(open.placement.id)}>
              {t.dashboard.remove}
            </MenuItem>
          </>
        )}
      </Menu>
    </>
  );
}
