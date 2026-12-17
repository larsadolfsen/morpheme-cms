import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import Screen from './Screen';
import { useFocusWhile } from './focus';
import {
  SiteButton,
  SiteFab,
  SiteButtonGroup,
  SiteCard,
  SiteChip,
  SiteIconButton,
  SiteList,
  SiteListItem,
  SiteSideSheet,
  SiteSwitch,
  SiteToolbar,
} from './themeUi';
import { Menu, MenuItem, ToolbarButton } from './ui';
import { Glyph, materialIcon } from './icon';
import { t } from './i18n';

const say = t.parts.screens.editorSketch;
const back = { href: '#developer/parts', label: t.common.parts.editorParts };

const ranges = [
  { id: 'compact', min: 320, width: PHONE, height: 852, icon: 'phone_enabled' },
  { id: 'medium', min: 600, width: 720, height: 1024, icon: 'tablet' },
  { id: 'expanded', min: 840, width: 1000, height: 800, icon: 'laptop_mac' },
  { id: 'large', min: 1200, width: 1360, height: 900, icon: 'desktop_windows' },
  { id: 'extraLarge', min: 1600, width: 1760, height: 1080, icon: 'tv' },
] as const;
type Range = (typeof ranges)[number]['id'];
const ZOOMS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
const PHONE = 393;
const MIN = 320;
const MAX = 1920;
const rangeAt = (width: number): Range => [...ranges].reverse().find((r) => width >= r.min)!.id;
const rangeName = (id: Range) => say.ranges[id];
const before = (id: Range) => ranges[Math.max(0, ranges.findIndex((r) => r.id === id) - 1)]!.id;

type Part = 'header' | 'intro' | 'services' | 'hours' | 'aside' | 'footer';
type Values = { columns?: number; shown?: boolean };
type Changes = Record<Part, Partial<Record<Range, Values>>>;
const fieldsOf: Record<Part, { columns?: number[]; shown: boolean }> = {
  header: { shown: false },
  intro: { shown: true },
  services: { columns: [1, 2, 3, 4], shown: true },
  hours: { columns: [1, 2], shown: true },
  aside: { shown: true },
  footer: { columns: [1, 2, 3], shown: true },
};
const blockOrder: Part[] = ['intro', 'services', 'hours'];

const start: Changes = {
  header: {},
  intro: {},
  services: { compact: { columns: 1 }, medium: { columns: 2 }, large: { columns: 4 } },
  hours: { compact: { columns: 1 } },
  aside: { compact: { shown: false }, expanded: { shown: true } },
  footer: { compact: { columns: 1 }, medium: { columns: 2 } },
};

const valueAt = <K extends keyof Values>(changes: Changes, part: Part, range: Range, key: K): { value: Values[K]; from: Range } => {
  const at = ranges.findIndex((r) => r.id === range);
  for (let i = at; i >= 0; i--) {
    const own = changes[part][ranges[i]!.id];
    if (own && own[key] !== undefined) return { value: own[key], from: ranges[i]!.id };
  }
  return { value: undefined, from: 'compact' };
};
const ownAt = (changes: Changes, part: Part, range: Range) => Object.keys(changes[part][range] ?? {}).length;
const countOn = (changes: Changes, range: Range) => (Object.keys(changes) as Part[]).reduce((n, p) => n + ownAt(changes, p, range), 0);

const edgeOf = (i: number) => (ranges[i + 1] ? ranges[i + 1]!.min - 1 : MAX);

const rangeText = (i: number) => {
  const r = ranges[i]!;
  const next = ranges[i + 1];
  if (!next) return say.rangeFrom(rangeName(r.id), r.min);
  if (i === 0) return say.rangeUpTo(rangeName(r.id), next.min - 1);
  return say.rangeBetween(rangeName(r.id), r.min, next.min - 1);
};

function Ruler({
  width,
  scale,
  avail,
  onWidth,
  changes,
}: {
  width: number;
  scale: number;
  avail: number;
  onWidth: (w: number) => void;
  changes: Changes;
}) {
  const centre = avail / 2;
  const reach = (px: number) => Math.min(centre, (px / 2) * scale);
  return (
    <div className="mo-editor-sketch-ruler" role="group" aria-label={say.ruler}>
      <span className="mo-editor-sketch-range">
        <button
          type="button"
          className="mo-editor-sketch-band"
          style={{ insetInlineStart: centre - reach(PHONE), inlineSize: reach(PHONE) * 2 }}
          aria-label={say.phone(PHONE)}
          onClick={() => onWidth(PHONE)}
        />
        <span className="mo-editor-sketch-range-label mo-type-label-medium">{say.phone(PHONE)}</span>
      </span>
      {ranges.map((r, i) => {
        const inner = reach(i === 0 ? PHONE : r.min);
        const outer = reach(ranges[i + 1]?.min ?? MAX);
        const n = countOn(changes, r.id);
        if (outer <= inner) return null;
        const side = (edge: 'start' | 'end') => (
          <button
            type="button"
            className="mo-editor-sketch-band"
            style={{
              insetInlineStart: edge === 'start' ? centre - outer : centre + inner,
              inlineSize: outer - inner,
            }}
            aria-label={`${rangeText(i)}${n ? `, ${say.changes(n)}` : ''}`}
            tabIndex={edge === 'start' ? 0 : -1}
            onClick={() => onWidth(edgeOf(i))}
          />
        );
        return (
          <span key={r.id} className="mo-editor-sketch-range">
            {i > 0 && <span className="mo-editor-sketch-inner" style={{ insetInlineStart: centre - inner, inlineSize: inner * 2 }} />}
            {side('start')}
            {side('end')}
            <span className="mo-editor-sketch-range-label mo-type-label-medium">{rangeText(i)}</span>
            <span className="mo-editor-sketch-tick" style={{ insetInlineStart: centre - inner }} />
            <span className="mo-editor-sketch-tick" style={{ insetInlineStart: centre + inner }} />
          </span>
        );
      })}
    </div>
  );
}

function Handle({ width, scale, onWidth }: { width: number; scale: number; onWidth: (w: number) => void }) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const clamp = (w: number) => Math.min(MAX, Math.max(MIN, Math.round(w / 10) * 10));
  return (
    <div
      className="mo-editor-sketch-handle mo-editor-sketch-ruler-only"
      role="slider"
      tabIndex={0}
      aria-label={say.ruler}
      aria-orientation="horizontal"
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={width}
      aria-valuetext={say.rulerLabel(rangeName(rangeAt(width)), width)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, width };
      }}
      onPointerMove={(e) => {
        if (drag.current) onWidth(clamp(drag.current.width + (e.clientX - drag.current.x) / scale));
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onKeyDown={(e) => {
        const step = e.key === 'ArrowRight' ? 10 : e.key === 'ArrowLeft' ? -10 : 0;
        if (!step) return;
        e.preventDefault();
        onWidth(clamp(width + step));
      }}
    >
      <span className="mo-editor-sketch-handle-grip" aria-hidden="true" />
    </div>
  );
}

function SizeSwitch({ width, onWidth, changes }: { width: number; onWidth: (w: number) => void; changes: Changes }) {
  const current = rangeAt(width);
  return (
    <SiteButtonGroup
      kind="connected"
      label={say.ruler}
      selection="required"
      value={[current]}
      onChange={([id]) => {
        const r = ranges.find((x) => x.id === id);
        if (r) onWidth(r.width);
      }}
    >
      {ranges.map((r) => {
        const n = countOn(changes, r.id);
        return (
          <SiteIconButton
            key={r.id}
            kind="tonal"
            value={r.id}
            icon={r.icon}
            label={`${rangeName(r.id)}${n ? `, ${say.changes(n)}` : ''}`}
            title={rangeName(r.id)}
            badge={n > 0 || undefined}
            selected={r.id === current}
          />
        );
      })}
    </SiteButtonGroup>
  );
}

function Bar({
  part,
  range,
  changes,
  place,
  moveBy,
  toggleShown,
  reset,
  openSettings,
}: {
  part: Part;
  range: Range;
  changes: Changes;
  place: number;
  moveBy: (steps: number) => void;
  toggleShown: () => void;
  reset: () => void;
  openSettings: () => void;
}) {
  const [moreAt, setMoreAt] = useState<HTMLElement | null>(null);
  const name = say.parts[part];
  const shown = valueAt(changes, part, range, 'shown').value !== false;
  const own = ownAt(changes, part, range);
  const moves = blockOrder.includes(part);
  return (
    <SiteToolbar label={say.toolsOf(name)} kind="floating" className="mo-editor-sketch-bar">
      {moves && (
        <>
          <ToolbarButton
            icon={materialIcon('keyboard_arrow_up') as never}
            label={say.moveUp(name)}
            disabled={place === 0}
            onClick={() => moveBy(-1)}
          />
          <ToolbarButton
            icon={materialIcon('keyboard_arrow_down') as never}
            label={say.moveDown(name)}
            disabled={place === blockOrder.length - 1}
            onClick={() => moveBy(1)}
          />
        </>
      )}
      <ToolbarButton icon={materialIcon('tune') as never} label={say.settings(name)} onClick={openSettings} />
      {fieldsOf[part].shown && (
        <ToolbarButton
          icon={materialIcon(shown ? 'visibility_off' : 'visibility') as never}
          label={shown ? say.hide(rangeName(range)) : say.show(rangeName(range))}
          onClick={toggleShown}
        />
      )}
      {own > 0 && range !== 'compact' && (
        <ToolbarButton icon={materialIcon('restart_alt') as never} label={say.reset(rangeName(before(range)))} onClick={reset} />
      )}
      <ToolbarButton
        icon={materialIcon('more_vert') as never}
        label={say.more}
        popup={!!moreAt}
        onClick={(e) => setMoreAt(moreAt ? null : e.currentTarget)}
      />
      <span className="mo-editor-sketch-menu" onClick={(e) => e.stopPropagation()}>
        <Menu popup="end" anchor={moreAt} label={say.more} onClose={() => setMoreAt(null)}>
          <MenuItem icon={materialIcon('content_copy') as never} onClick={() => setMoreAt(null)}>
            {say.duplicate}
          </MenuItem>
          <MenuItem icon={materialIcon('delete') as never} onClick={() => setMoreAt(null)}>
            {say.remove}
          </MenuItem>
        </Menu>
      </span>
    </SiteToolbar>
  );
}

function Settings({
  part,
  range,
  changes,
  setValue,
  reset,
  goTo,
  onClose,
}: {
  part: Part;
  range: Range;
  changes: Changes;
  setValue: (key: keyof Values, value: number | boolean) => void;
  reset: (key: keyof Values) => void;
  goTo: (range: Range) => void;
  onClose: () => void;
}) {
  const name = say.parts[part];
  const fields = fieldsOf[part];
  const also = ranges.filter((r) => r.id !== range && ownAt(changes, part, r.id) > 0);
  const note = (key: keyof Values) => {
    const { from } = valueAt(changes, part, range, key);
    const mine = changes[part][range]?.[key] !== undefined;
    return (
      <p className="mo-type-body-small mo-editor-sketch-note" data-changed={mine || undefined}>
        {mine ? say.ownValue(rangeName(range)) : say.inheritedFrom(rangeName(from))}
        {mine && range !== 'compact' && (
          <SiteButton kind="text" size="xsmall" onClick={() => reset(key)}>
            {say.reset(rangeName(before(range)))}
          </SiteButton>
        )}
      </p>
    );
  };
  return (
    <SiteSideSheet
      kind="standard"
      headline={say.settings(name)}
      closeLabel={say.closeSettings}
      onClose={onClose}
      className="mo-editor-sketch-sheet"
    >
      <p className="mo-type-body-medium">{say.editingFor(rangeName(range))}</p>
      {fields.columns && (
        <div className="mo-editor-sketch-field">
          <span className="mo-type-label-large">{say.columns}</span>
          <SiteButtonGroup
            kind="connected"
            label={say.columns}
            selection="required"
            value={[String(valueAt(changes, part, range, 'columns').value ?? 1)]}
            onChange={([v]) => v && setValue('columns', Number(v))}
          >
            {fields.columns.map((n) => (
              <SiteButton key={n} kind="tonal" value={String(n)}>
                {n}
              </SiteButton>
            ))}
          </SiteButtonGroup>
          {note('columns')}
        </div>
      )}
      {fields.shown && (
        <div className="mo-editor-sketch-field">
          <SiteSwitch
            label={say.shown}
            checked={valueAt(changes, part, range, 'shown').value !== false}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setValue('shown', e.target.checked)}
          />
          {note('shown')}
        </div>
      )}
      {also.length > 0 && (
        <div className="mo-editor-sketch-field">
          <span className="mo-type-label-large">{say.changedIn}</span>
          <div className="mo-editor-sketch-variants">
            {also.map((r) => (
              <SiteChip key={r.id} kind="assist" label={rangeName(r.id)} icon={r.icon} onClick={() => goTo(r.id)} />
            ))}
          </div>
        </div>
      )}
    </SiteSideSheet>
  );
}

export default function EditorSketch() {
  useFocusWhile(true);
  const [width, setWidth] = useState(window.innerWidth >= 600 ? PHONE : 393);
  const [changes, setChanges] = useState(start);
  const [order, setOrder] = useState<Part[]>(blockOrder);
  const [selected, setSelected] = useState<Part | null>(null);
  const [sheet, setSheet] = useState(false);
  const range = rangeAt(width);
  const deviceHeight = ranges.find((r) => r.id === range)!.height;
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(0);
  const [fit, setFit] = useState(1);
  const [zoom, setZoom] = useState<number | null>(null);
  const scale = zoom ?? fit;
  const [height, setHeight] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const measure = () => {
      const s = stage.current;
      const f = frame.current;
      if (!s || !f) return;
      const k = Math.min(1, (s.clientWidth - 48) / width);
      setAvail(s.clientWidth);
      setFit(k);
      setHeight(f.offsetHeight * (zoom ?? k));
    };
    measure();
    const watch = new ResizeObserver(measure);
    if (stage.current) watch.observe(stage.current);
    if (frame.current) watch.observe(frame.current);
    return () => watch.disconnect();
  }, [width, sheet, zoom]);
  const [zoomAt, setZoomAt] = useState<HTMLElement | null>(null);

  const set = (part: Part, key: keyof Values, value: number | boolean | undefined) =>
    setChanges((was) => {
      const own = { ...(was[part][range] ?? {}) } as Record<string, unknown>;
      if (value === undefined) delete own[key];
      else own[key] = value;
      return { ...was, [part]: { ...was[part], [range]: own } };
    });
  const toggleShown = (part: Part) => set(part, 'shown', !(valueAt(changes, part, range, 'shown').value !== false));
  const resetAll = (part: Part) => setChanges((was) => ({ ...was, [part]: { ...was[part], [range]: {} } }));
  const moveBy = (part: Part, steps: number) =>
    setOrder((was) => {
      const from = was.indexOf(part);
      const to = Math.max(0, Math.min(was.length - 1, from + steps));
      const next = [...was];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  const open = (part: Part) => {
    setSelected(part);
    setSheet(true);
  };

  const wrap = (part: Part, children: React.ReactNode, className = '') => {
    const shown = valueAt(changes, part, range, 'shown').value !== false;
    const own = ownAt(changes, part, range);
    const isSelected = selected === part;
    return (
      <div
        key={part}
        className={`mo-editor-sketch-part ${className}`}
        role="group"
        aria-label={say.parts[part]}
        data-selected={isSelected || undefined}
        data-hidden={!shown || undefined}
        onClick={(e) => {
          e.stopPropagation();
          setSelected(part);
        }}
      >
        {isSelected && (
          <Bar
            part={part}
            range={range}
            changes={changes}
            place={order.indexOf(part)}
            moveBy={(n) => moveBy(part, n)}
            toggleShown={() => toggleShown(part)}
            reset={() => resetAll(part)}
            openSettings={() => setSheet(true)}
          />
        )}
        {own > 0 && (
          <span className="mo-editor-sketch-mark mo-type-label-small" data-own>
            {say.changedOn(rangeName(range))}
          </span>
        )}
        {shown ? children : <p className="mo-editor-sketch-ghost mo-type-label-large">{say.hiddenOn(rangeName(range))}</p>}
      </div>
    );
  };

  const cols = (part: Part) => valueAt(changes, part, range, 'columns').value ?? 1;
  const content: Record<Part, React.ReactNode> = {
    header: null,
    aside: null,
    footer: null,
    intro: (
      <>
        <h2 className="mo-type-headline-small">{say.heading}</h2>
        <p className="mo-type-body-large">{say.paragraph}</p>
      </>
    ),
    services: (
      <div className="mo-editor-sketch-grid" style={{ '--sketch-cols': cols('services') } as React.CSSProperties}>
        {say.services.map(([name, icon]) => (
          <SiteCard key={name} kind="filled" headline={name} icon={<Glyph icon={icon!} />}>
            {say.itemText}
          </SiteCard>
        ))}
      </div>
    ),
    hours: (
      <SiteList className="mo-editor-sketch-grid" style={{ '--sketch-cols': cols('hours') } as React.CSSProperties}>
        {say.hours.map(([name, text]) => (
          <SiteListItem key={name} headline={name} supporting={text} leadingIcon={'schedule'} />
        ))}
      </SiteList>
    ),
  };
  const asideShown = valueAt(changes, 'aside', range, 'shown').value !== false;

  return (
    <Screen
      full
      title={say.title}
      status={say.status}
      back={back}
      actions={
        <>
          <span className="mo-editor-sketch-bar-size">
            <SizeSwitch width={width} onWidth={setWidth} changes={changes} />
          </span>
          <span className="mo-editor-sketch-zoom" onClick={(e) => e.stopPropagation()}>
            <SiteButton
              kind="text"
              trailingIcon="arrow_drop_down"
              aria-haspopup="menu"
              onClick={(e) => setZoomAt(zoomAt ? null : e.currentTarget)}
            >
              {Math.round(scale * 100)}%
            </SiteButton>
            <Menu popup="end" anchor={zoomAt} label={say.zoom} onClose={() => setZoomAt(null)}>
              <MenuItem onClick={() => (setZoom(null), setZoomAt(null))}>{say.zoomFit}</MenuItem>
              {ZOOMS.map((z) => (
                <MenuItem key={z} onClick={() => (setZoom(z), setZoomAt(null))}>
                  {`${z * 100}%`}
                </MenuItem>
              ))}
            </Menu>
          </span>
          <SiteIconButton icon={'save'} label={say.save} />
          <SiteIconButton icon={'publish'} label={say.publish} kind="filled" />
        </>
      }
    >
      <div className="mo-editor-sketch" data-sheet={sheet && selected ? '' : undefined}>
        <div className="mo-editor-sketch-ruler-only">
          <Ruler width={width} scale={scale} avail={avail} onWidth={setWidth} changes={changes} />
        </div>
        <div className="mo-editor-sketch-layout">
          <div ref={stage} className="mo-editor-sketch-stage" onClick={() => setSelected(null)}>
            <div className="mo-editor-sketch-viewport" style={{ inlineSize: width * scale }} onClick={(e) => e.stopPropagation()}>
              <div className="mo-editor-sketch-scaler" style={{ height, inlineSize: width * scale }}>
                <div
                  ref={frame}
                  className="mo-editor-sketch-frame"
                  style={{ inlineSize: width, minBlockSize: deviceHeight, transform: `scale(${scale})` }}
                >
                  {wrap(
                    'header',
                    <div className="mo-editor-sketch-header">
                      <span className="mo-type-title-medium">{say.site}</span>
                      <nav className="mo-editor-sketch-nav" aria-label={say.menu}>
                        {say.nav.map((n) => (
                          <span key={n} className="mo-type-label-large">
                            {n}
                          </span>
                        ))}
                      </nav>
                      <SiteIconButton className="mo-editor-sketch-menu-button" icon={'menu'} label={say.menu} />
                    </div>,
                  )}
                  <div className="mo-editor-sketch-main" data-aside={asideShown || undefined}>
                    <div className="mo-editor-sketch-content">{order.map((p) => wrap(p, content[p]))}</div>
                    {wrap(
                      'aside',
                      <SiteSideSheet kind="standard" headline={say.asideTitle}>
                        <p className="mo-type-body-medium">{say.asideText}</p>
                      </SiteSideSheet>,
                      'mo-editor-sketch-aside',
                    )}
                  </div>
                  {wrap(
                    'footer',
                    <div className="mo-editor-sketch-footer" style={{ '--sketch-cols': cols('footer') } as React.CSSProperties}>
                      <p className="mo-type-body-medium">{say.footerText}</p>
                      <p className="mo-type-body-medium">{say.footerLinks.join(' · ')}</p>
                    </div>,
                  )}
                </div>
              </div>
              <Handle width={width} scale={scale} onWidth={setWidth} />
            </div>
          </div>
          {sheet && selected && (
            <Settings
              part={selected}
              range={range}
              changes={changes}
              setValue={(key, value) => set(selected, key, value)}
              reset={(key) => set(selected, key, undefined)}
              goTo={(r) => setWidth(ranges.find((x) => x.id === r)!.width)}
              onClose={() => setSheet(false)}
            />
          )}
        </div>
      </div>
      <SiteToolbar
        label={say.dockedLabel}
        kind="docked"
        className="mo-editor-sketch-docked mo-editor-sketch-docked-compact"
        primary={<SiteIconButton icon="add" label={say.add} kind="filled" shape="square" />}
      >
        <ToolbarButton icon={materialIcon('undo') as never} label={say.undo} onClick={() => undefined} />
        <ToolbarButton icon={materialIcon('redo') as never} label={say.redo} onClick={() => undefined} />
        <SizeSwitch width={width} onWidth={setWidth} changes={changes} />
      </SiteToolbar>
      <SiteToolbar
        label={say.dockedLabel}
        kind="docked"
        className="mo-editor-sketch-docked mo-editor-sketch-docked-wide"
        primary={<SiteIconButton icon="add" label={say.add} kind="filled" shape="square" />}
      >
        <ToolbarButton icon={materialIcon('undo') as never} label={say.undo} onClick={() => undefined} />
        <ToolbarButton icon={materialIcon('redo') as never} label={say.redo} onClick={() => undefined} />
        <ToolbarButton icon={materialIcon('format_list_bulleted') as never} label={say.outline} onClick={() => undefined} />
        <ToolbarButton icon={materialIcon('more_vert') as never} label={say.more} onClick={() => undefined} />
      </SiteToolbar>
    </Screen>
  );
}
