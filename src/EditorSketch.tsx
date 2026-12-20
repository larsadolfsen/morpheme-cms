import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import Screen from './Screen';
import { useFocusWhile } from './focus';
import {
  SiteButton,
  SiteCard,
  SiteCheckbox,
  SiteIconButton,
  SiteList,
  SiteListItem,
  SiteMenuItem,
  SiteSideSheet,
  SiteToolbar,
} from './themeUi';
import { ConnectedButtons, Menu, MenuDivider, SharePreview, SwitchRow, TabRow, TextArea, TextField, ToolbarButton, useAtLeast } from './ui';
import { Glyph, materialIcon } from './icon';
import { choose } from './ask';
import './editor-sketch.css';

const icon = (name: string) => materialIcon(name) as never;

function darkTokens(): CSSProperties {
  const base: Record<string, string> = {};
  const dark: Record<string, string> = {};
  const read = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        const parts = rule.selectorText.split(',').map((x) => x.trim().replace(/^:where\((.*)\)$/, '$1'));
        const into = parts.some((x) => x.startsWith(':root') && x.includes('data-theme="dark"'))
          ? dark
          : parts.includes(':root')
            ? base
            : null;
        if (into) for (const name of Array.from(rule.style)) if (name.startsWith('--')) into[name] = rule.style.getPropertyValue(name);
      } else if (rule instanceof CSSMediaRule) {
        if (matchMedia(rule.conditionText).matches) read(rule.cssRules);
      } else if ('cssRules' in rule) read((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      read(sheet.cssRules);
    } catch {
      continue;
    }
  }
  const out: Record<string, string> = { ...dark };
  for (const [name, value] of Object.entries(base)) if (value.includes('var(') && !(name in dark)) out[name] = value;
  return out as CSSProperties;
}

const SIZES = [
  { id: 'phone', name: 'Compact - Phone', device: 'iPhone SE', width: 375, height: 667 },
  { id: 'compact', name: 'Compact', device: 'iPhone 16 Pro Max', width: 440, height: 956 },
  { id: 'medium', name: 'Medium', device: 'iPad Mini', width: 768, height: 1024 },
  { id: 'expanded', name: 'Expanded', device: 'iPad Mini, landscape', width: 1024, height: 768 },
  { id: 'large', name: 'Large', device: 'Surface Pro 10, landscape', width: 1440, height: 960 },
  { id: 'xl', name: 'Extra-large', device: 'Desktop', width: 1920, height: 1080 },
] as const;
type SizeId = (typeof SIZES)[number]['id'];
const ORDER: SizeId[] = ['phone', 'compact', 'medium', 'expanded', 'large', 'xl'];

type Part = 'header' | 'intro' | 'services' | 'hours' | 'aside' | 'footer';
type Selection = { part: Part; item: number | null };
const BLOCKS: Part[] = ['intro', 'services', 'hours'];
const NAMES: Record<Part, string> = {
  header: 'Header',
  intro: 'Introduction',
  services: 'Services',
  hours: 'Opening hours',
  aside: 'Aside',
  footer: 'Footer',
};
const SERVICES = [
  ['Haircut', 'content_cut', 'Wash, cut and style, 45 minutes.'],
  ['Colour', 'palette', 'Full colour or highlights, 2 hours.'],
  ['Styling', 'star', 'For a party or a photo, 30 minutes.'],
] as const;
const HOURS = [
  ['Monday to Friday', '9:00 to 17:00'],
  ['Saturday', '10:00 to 14:00'],
  ['Sunday', 'Closed'],
] as const;
const ITEMS: Record<Part, number> = { header: 0, intro: 0, services: SERVICES.length, hours: HOURS.length, aside: 0, footer: 0 };
const START_COLUMNS: Partial<Record<SizeId, number>> = { phone: 1, medium: 2, expanded: 3 };

type Tab = 'page' | 'block' | 'item';
type PageTab = 'page' | 'search' | 'social' | 'history';

function Item({
  children,
  ...rest
}: {
  children: ReactNode;
  selected?: boolean;
  supporting?: ReactNode;
  trailingSupporting?: ReactNode;
  icon?: string;
  onClick: () => void;
}) {
  return (
    <SiteMenuItem {...rest} tabIndex={-1} onMouseDown={(e: MouseEvent) => e.preventDefault()}>
      {children}
    </SiteMenuItem>
  );
}

export default function EditorSketch() {
  useFocusWhile(true);
  const medium = useAtLeast('medium');
  const expandedUp = useAtLeast('expanded');
  const large = useAtLeast('large');
  const phone = !medium;

  const [size, setSize] = useState<SizeId>('phone');
  const [view, setView] = useState<'full' | 'fixed'>('full');
  const [scheme, setScheme] = useState<'light' | 'dark' | 'system'>('light');
  const [helpers, setHelpers] = useState(true);
  const [columns, setColumns] = useState<Partial<Record<SizeId, number>>>(START_COLUMNS);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [tab, setTab] = useState<Tab>('page');
  const [pageTab, setPageTab] = useState<PageTab>('page');
  const [want, setWant] = useState({ blocks: true, settings: true });
  const [modal, setModal] = useState<'blocks' | 'settings' | null>(null);
  const [menuAt, setMenuAt] = useState<HTMLElement | null>(null);
  const [saveAt, setSaveAt] = useState<HTMLElement | null>(null);
  const [publishAt, setPublishAt] = useState<HTMLElement | null>(null);
  const [moreAt, setMoreAt] = useState<HTMLElement | null>(null);
  const [layout, setLayout] = useState<'sidebar' | 'wide' | 'narrow'>('sidebar');
  const [component, setComponent] = useState('filled');
  const [content, setContent] = useState('written');
  const [order, setOrder] = useState<Part[]>(BLOCKS);
  const pointer = useRef('mouse');
  const asked = useRef(false);
  const sizeNow = SIZES.find((s) => s.id === size)!;

  const columnsAt = (id: SizeId) => {
    for (let i = ORDER.indexOf(id); i >= 0; i--) {
      const own = columns[ORDER[i]!];
      if (own !== undefined) return { value: own, from: ORDER[i]! };
    }
    return { value: 1, from: 'phone' as SizeId };
  };
  const changesAt = (id: SizeId) => (columns[id] !== undefined && id !== 'phone' ? 1 : 0);

  const standard = expandedUp;
  const standardBlocks = standard && (large ? want.blocks : want.blocks && !want.settings);
  const standardSettings = standard && want.settings;
  const modalBlocks = !standard && modal === 'blocks';
  const modalSettings = !standard && modal === 'settings';
  const blocksShown = standardBlocks || modalBlocks;
  const settingsShown = standardSettings || modalSettings;

  const openPanel = (which: 'blocks' | 'settings') => {
    if (!standard) return setModal(which);
    setWant((w) => ({ ...w, [which]: true }));
  };
  const closePanel = (which: 'blocks' | 'settings') => {
    if (!standard) return setModal(null);
    setWant((w) => ({ ...w, [which]: false }));
  };
  const togglePanel = (which: 'blocks' | 'settings') =>
    (which === 'blocks' ? blocksShown : settingsShown) ? closePanel(which) : openPanel(which);

  const select = (next: Selection | null) => {
    setSelection(next);
    setTab(next ? (next.item !== null ? 'item' : 'block') : 'page');
  };
  const pick = (part: Part, item: number | null) => (e: MouseEvent) => {
    e.stopPropagation();
    if (!helpers) return;
    const touch = pointer.current === 'touch' || pointer.current === 'pen';
    if (touch && item !== null && selection?.part !== part) return select({ part, item: null });
    select({ part, item });
  };
  const move = (part: Part, by: number) =>
    setOrder((was) => {
      const from = was.indexOf(part);
      const to = Math.max(0, Math.min(was.length - 1, from + by));
      const next = [...was];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const [frameHeight, setFrameHeight] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const s = stage.current;
      const f = frame.current;
      if (!s || !f) return;
      const k = Math.min(1, (s.clientWidth - 32) / sizeNow.width);
      setFit(k);
      setFrameHeight(f.offsetHeight * k);
    };
    measure();
    const watch = new ResizeObserver(measure);
    if (stage.current) watch.observe(stage.current);
    if (frame.current) watch.observe(frame.current);
    return () => watch.disconnect();
  }, [size, view, blocksShown, settingsShown, columns, order, layout]);

  const [bar, setBar] = useState<{ top: number; left: number; below: boolean } | null>(null);
  useLayoutEffect(() => {
    if (!selection || !helpers) return setBar(null);
    const place = () => {
      const s = stage.current?.parentElement;
      const el = frame.current?.querySelector<HTMLElement>(
        selection.item !== null ? `[data-part="${selection.part}"] [data-item="${selection.item}"]` : `[data-part="${selection.part}"]`,
      );
      if (!s || !el) return setBar(null);
      const a = s.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const below = r.top - a.top < 72;
      setBar({
        top: below ? r.bottom - a.top + 8 : r.top - a.top - 8,
        left: Math.max(16, Math.min(r.left - a.left, a.width - 16 - 300)),
        below,
      });
    };
    place();
    const s = stage.current;
    s?.addEventListener('scroll', place);
    const watch = new ResizeObserver(place);
    if (stage.current) watch.observe(stage.current);
    if (frame.current) watch.observe(frame.current);
    return () => {
      s?.removeEventListener('scroll', place);
      watch.disconnect();
    };
  }, [selection, helpers, size, fit, view, blocksShown, settingsShown, columns, order, layout]);

  const cols = columnsAt(size).value;
  const grid = { '--sketch-cols': Math.min(cols, 4) } as CSSProperties;
  const asideShown = layout === 'sidebar' && sizeNow.width >= 840;

  const part = (name: Part, children: ReactNode, className = '') => {
    const on = helpers && selection?.part === name;
    return (
      <div
        key={name}
        data-part={name}
        data-selected={on && selection?.item === null ? '' : undefined}
        data-grow={on ? '' : undefined}
        className={`mo-editor-sketch-part ${className}`}
        onClick={pick(name, null)}
      >
        {helpers && (
          <span className="mo-editor-sketch-check" onClick={(e) => e.stopPropagation()}>
            <SiteCheckbox
              hideLabel
              label={`Select ${NAMES[name]}`}
              checked={on && selection?.item === null}
              onChange={() => select({ part: name, item: null })}
            />
          </span>
        )}
        {children}
      </div>
    );
  };
  const itemProps = (name: Part, n: number) => ({
    'data-item': n,
    'data-selected': helpers && selection?.part === name && selection.item === n ? '' : undefined,
    onClick: pick(name, n),
  });

  const content_ = {
    intro: (
      <>
        <h1 className="mo-type-headline-large">Opening hours</h1>
        <p className="mo-type-body-large">
          Come by for a cut, a new colour or a quiet hour with a coffee. We are on the harbour, next to the bakery.
        </p>
      </>
    ),
    services: (
      <div className="mo-editor-sketch-grid" style={grid}>
        {SERVICES.map(([name, glyph, text], n) => (
          <div key={name} className="mo-editor-sketch-item" {...itemProps('services', n)}>
            <SiteCard kind="filled" headline={name} icon={<Glyph icon={glyph} />}>
              {text}
            </SiteCard>
          </div>
        ))}
      </div>
    ),
    hours: (
      <SiteList>
        {HOURS.map(([name, text], n) => (
          <div key={name} className="mo-editor-sketch-item" {...itemProps('hours', n)}>
            <SiteListItem headline={name} supporting={text} leadingIcon="schedule" />
          </div>
        ))}
      </SiteList>
    ),
  };

  const title = selection ? (selection.item !== null ? 'Item settings' : `${NAMES[selection.part]} settings`) : 'Page settings';
  const tabs: { value: Tab; label: string }[] = [
    { value: 'page', label: 'Page' },
    ...(selection ? [{ value: 'block' as Tab, label: 'Block' }] : []),
    ...(selection?.item !== null && selection ? [{ value: 'item' as Tab, label: 'Item' }] : []),
  ];
  const activeTab = tabs.some((x) => x.value === tab) ? tab : 'page';

  const own = columns[size] !== undefined && size !== 'phone';
  const settings = (
    <SiteSideSheet
      kind={standard ? 'standard' : 'modal'}
      headline={title}
      closeLabel="Close settings"
      onClose={() => closePanel('settings')}
      className="mo-editor-sketch-settings"
    >
      {tabs.length > 1 && <TabRow id="sketch-tabs" label="Settings level" value={activeTab} options={tabs} onChange={setTab} />}
      <div className="mo-editor-sketch-fields">
        {activeTab === 'page' && (
          <>
            <TabRow
              id="sketch-page"
              label="Page settings"
              kind="secondary"
              value={pageTab}
              options={[
                { value: 'page', label: 'Page' },
                { value: 'search', label: 'Search' },
                { value: 'social', label: 'Social' },
                { value: 'history', label: 'History' },
              ]}
              onChange={setPageTab}
            />
            {pageTab === 'page' && (
              <>
                <p className="mo-type-label-large">Layout</p>
                <ConnectedButtons
                  label="Layout"
                  value={layout}
                  onChange={setLayout}
                  options={[
                    { value: 'sidebar', label: 'With sidebar', icon: materialIcon('view_sidebar') },
                    { value: 'wide', label: 'Full width', icon: materialIcon('crop_landscape') },
                    { value: 'narrow', label: 'Narrow', icon: materialIcon('view_column') },
                  ]}
                />
                <TextField label="URL" defaultValue="/opening-hours/" />
                <TextArea label="Excerpt" defaultValue="When the salon is open, and how to find us." />
                <TextField label="Tags" defaultValue="salon, harbour" />
                <TextField label="Publish date" defaultValue="2026-12-18" />
                <SwitchRow label="For review" selected={false} onChange={() => undefined} />
                <SiteButton kind="outlined" icon="delete">
                  Delete page
                </SiteButton>
              </>
            )}
            {pageTab === 'search' && (
              <>
                <TextField
                  label="Meta title"
                  defaultValue="Opening hours - Harbour Studio"
                  hint="Typed into the Google preview on the page in the full design"
                />
                <TextArea label="Meta description" defaultValue="Opening hours for cuts, colour and styling at Harbour Studio." />
                <TextField label="Focus keyword" defaultValue="salon opening hours" />
                <TextField label="Other keywords" defaultValue="hairdresser, harbour" />
                <TextField label="Canonical URL" defaultValue="" />
                <SwitchRow label="No index" selected={false} onChange={() => undefined} />
                <SwitchRow label="No follow" selected={false} onChange={() => undefined} />
              </>
            )}
            {pageTab === 'social' && (
              <>
                <TextField label="Share title" defaultValue="Opening hours" />
                <TextArea label="Share description" defaultValue="When the salon is open." />
                <SharePreview image="" domain="harbour.example" title="Opening hours" description="When the salon is open." />
              </>
            )}
            {pageTab === 'history' && (
              <SiteList>
                {['Today, 14:02, Lars', 'Yesterday, 09:40, Sara', '15 December, 16:12, Lars'].map((x) => (
                  <SiteListItem key={x} headline={x} supporting="Restore" leadingIcon="history" />
                ))}
              </SiteList>
            )}
          </>
        )}
        {activeTab === 'block' && selection && (
          <>
            <ConnectedButtons
              label="Content"
              value={content}
              onChange={setContent}
              options={[
                { value: 'written', label: 'Written here' },
                { value: 'data', label: 'Filled from data' },
              ]}
            />
            <p className="mo-type-label-large">Component</p>
            <ConnectedButtons
              label="Component"
              value={component}
              onChange={setComponent}
              options={[
                { value: 'filled', label: 'Filled card' },
                { value: 'outlined', label: 'Outlined card' },
                { value: 'table', label: 'Data table' },
              ]}
            />
            {selection.part === 'services' && (
              <div>
                <p className="mo-type-label-large">Columns</p>
                <ConnectedButtons
                  label="Columns"
                  value={String(cols)}
                  onChange={async (v) => {
                    if (!asked.current) {
                      const answer = await choose({
                        title: 'Edit the template or just this block?',
                        text: 'This block is a copy of the template Service cards. Edit the template to change every copy, or change only this block.',
                        choices: [
                          { value: 'here', label: 'Just this block' },
                          { value: 'template', label: 'Edit template' },
                        ],
                      });
                      if (!answer) return;
                      asked.current = true;
                    }
                    setColumns((c) => ({ ...c, [size]: Number(v) }));
                  }}
                  options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))}
                />
                <p className="mo-type-body-small mo-editor-sketch-note" data-changed={own || undefined}>
                  {own ? `Changed at ${sizeNow.name}.` : `From ${SIZES.find((s) => s.id === columnsAt(size).from)!.name}.`}
                  {own && (
                    <SiteButton kind="text" size="xsmall" onClick={() => setColumns((c) => ({ ...c, [size]: undefined }))}>
                      Reset to the size below
                    </SiteButton>
                  )}
                </p>
              </div>
            )}
            <div className="mo-editor-sketch-template">
              <p className="mo-type-label-large">{selection.part === 'services' ? 'Template: Service cards' : 'Template'}</p>
              {selection.part === 'services' && <SiteButton kind="text">Unlink</SiteButton>}
              <SiteButton kind="tonal" icon="bookmark_add">
                Save as template
              </SiteButton>
            </div>
          </>
        )}
        {activeTab === 'item' && selection && selection.item !== null && (
          <>
            <ConnectedButtons
              label="Item type"
              value="Service"
              onChange={() => undefined}
              options={[
                { value: 'Service', label: 'Service' },
                { value: 'Product', label: 'Product' },
                { value: 'Event', label: 'Event' },
              ]}
            />
            <SwitchRow label="Hide this item" selected={false} onChange={() => undefined} />
            <p className="mo-type-body-medium">Text, icon and link are edited on the page.</p>
          </>
        )}
      </div>
    </SiteSideSheet>
  );

  const blocks = (
    <SiteSideSheet
      kind={standard ? 'standard' : 'modal'}
      headline="Blocks"
      closeLabel="Close blocks"
      onClose={() => closePanel('blocks')}
      className="mo-editor-sketch-blocks"
    >
      <SiteList>
        <SiteListItem
          headline="Page"
          supporting="Opening hours"
          leadingIcon="description"
          selected={!selection}
          onClick={() => (select(null), !standard && setModal('settings'))}
        />
        {(['header', ...order, ...(asideShown ? ['aside'] : []), 'footer'] as Part[]).map((p) => (
          <div key={p}>
            <SiteListItem
              headline={NAMES[p]}
              supporting={ITEMS[p] ? `${ITEMS[p]} items` : undefined}
              leadingIcon={
                materialIcon(p === 'services' ? 'view_module' : p === 'hours' ? 'list' : 'article') &&
                (p === 'services' ? 'view_module' : p === 'hours' ? 'list' : 'article')
              }
              selected={selection?.part === p && selection.item === null}
              onClick={() => {
                select({ part: p, item: null });
                if (!standard) setModal(null);
              }}
            />
            {selection?.part === p &&
              ITEMS[p] > 0 &&
              Array.from({ length: ITEMS[p] }, (_, n) => (
                <SiteListItem
                  key={n}
                  className="mo-editor-sketch-nested"
                  headline={p === 'services' ? SERVICES[n]![0] : HOURS[n]![0]}
                  selected={selection.item === n}
                  onClick={() => {
                    select({ part: p, item: n });
                    if (!standard) setModal(null);
                  }}
                />
              ))}
          </div>
        ))}
      </SiteList>
    </SiteSideSheet>
  );

  const dialogs = useRef<Record<string, HTMLDialogElement | null>>({});
  useEffect(() => {
    for (const [name, shown] of [
      ['blocks', modalBlocks],
      ['settings', modalSettings],
    ] as const) {
      const d = dialogs.current[name];
      if (!d) continue;
      if (shown && !d.open) d.showModal();
      if (!shown && d.open) d.close();
    }
  }, [modalBlocks, modalSettings]);
  const asDialog = (name: 'blocks' | 'settings', body: ReactNode) => (
    <dialog
      ref={(el) => void (dialogs.current[name] = el)}
      className={`mo-sheet mo-is-side mo-editor-sketch-dialog mo-editor-sketch-dialog-${name}`}
      aria-label={name}
      onClose={() => modal === name && setModal(null)}
    >
      {body}
    </dialog>
  );

  const barActions = (
    <SiteToolbar
      label="Selection tools"
      kind="floating"
      className="mo-editor-sketch-bar"
      style={bar ? ({ top: bar.top, left: bar.left, transform: bar.below ? 'none' : 'translateY(-100%)' } as CSSProperties) : undefined}
    >
      {selection && selection.part !== 'intro' && selection.item !== null && (
        <ToolbarButton icon={icon('select_all')} label="Select block" onClick={() => select({ part: selection.part, item: null })} />
      )}
      <ToolbarButton icon={icon('drag_indicator')} label="Drag" onClick={() => undefined} />
      {selection?.part === 'intro' && selection ? (
        <>
          <ToolbarButton icon={icon('format_bold')} label="Bold" onClick={() => undefined} />
          <ToolbarButton icon={icon('format_italic')} label="Italic" onClick={() => undefined} />
          <ToolbarButton icon={icon('link')} label="Link" onClick={() => undefined} />
        </>
      ) : (
        <>
          <ToolbarButton icon={icon('keyboard_arrow_up')} label="Move up" onClick={() => selection && move(selection.part, -1)} />
          <ToolbarButton icon={icon('keyboard_arrow_down')} label="Move down" onClick={() => selection && move(selection.part, 1)} />
        </>
      )}
      <ToolbarButton
        icon={icon('tune')}
        label="Settings"
        onClick={() => (setTab(selection?.item !== null ? 'item' : 'block'), openPanel('settings'))}
      />
      <ToolbarButton icon={icon('more_vert')} label="More" popup={!!moreAt} onClick={(e) => setMoreAt(moreAt ? null : e.currentTarget)} />
    </SiteToolbar>
  );

  const systemDark = useMemo(() => matchMedia('(prefers-color-scheme: dark)').matches, []);
  const dark = scheme === 'dark' || (scheme === 'system' && systemDark);
  const tokens = useMemo(() => (dark ? darkTokens() : {}), [dark]);
  const bg = dark ? 'dark' : 'light';

  return (
    <Screen
      full
      title="Opening hours"
      status="Draft, saved 14:02"
      back={{ href: '#developer/parts', label: 'Parts' }}
      selection={
        <>
          {phone ? (
            <>
              <SiteIconButton
                icon="save"
                label="Save"
                aria-haspopup="menu"
                onClick={(e: MouseEvent<HTMLElement>) => setSaveAt(saveAt ? null : e.currentTarget)}
              />
              <Menu popup="end" anchor={saveAt} label="Save" onClose={() => setSaveAt(null)}>
                <Item onClick={() => setSaveAt(null)}>Save</Item>
                <Item onClick={() => setSaveAt(null)}>Save and close</Item>
              </Menu>
            </>
          ) : (
            <SiteButton kind="text">Save</SiteButton>
          )}
          <span className="mo-editor-sketch-split">
            <SiteButton kind="filled">Publish</SiteButton>
            <SiteIconButton
              kind="filled"
              icon="arrow_drop_down"
              label="More ways to publish"
              aria-haspopup="menu"
              onClick={(e: MouseEvent<HTMLElement>) => setPublishAt(publishAt ? null : e.currentTarget)}
            />
            <Menu popup="end" anchor={publishAt} label="Publish" onClose={() => setPublishAt(null)}>
              <Item icon="schedule" onClick={() => setPublishAt(null)}>
                Schedule change
              </Item>
            </Menu>
          </span>
        </>
      }
    >
      <div
        className="mo-editor-sketch"
        data-helpers={helpers || undefined}
        onPointerDownCapture={(e) => void (pointer.current = e.pointerType)}
      >
        {blocksShown && standard && blocks}
        <div className="mo-editor-sketch-centre">
          {medium && !blocksShown && (
            <SiteIconButton
              className="mo-editor-sketch-expand mo-is-blocks"
              icon="left_panel_open"
              label="Open blocks"
              onClick={() => openPanel('blocks')}
            />
          )}
          {medium && !settingsShown && (
            <SiteIconButton
              className="mo-editor-sketch-expand mo-is-settings"
              icon="right_panel_open"
              label="Open settings"
              onClick={() => openPanel('settings')}
            />
          )}
          <SiteToolbar
            label="View"
            kind="floating"
            color="vibrant"
            className="mo-editor-sketch-pill"
            data-clear={medium && !settingsShown ? '' : undefined}
          >
            <SiteButton
              kind="text"
              trailingIcon="arrow_drop_down"
              aria-haspopup="menu"
              onClick={(e: MouseEvent<HTMLElement>) => setMenuAt(menuAt ? null : e.currentTarget)}
            >
              {sizeNow.name}
            </SiteButton>
            <ToolbarButton
              icon={icon(helpers ? 'visibility' : 'visibility_off')}
              label={helpers ? 'Hide helpers' : 'Show helpers'}
              selected={helpers}
              onClick={() => (setHelpers((h) => !h), setSelection(null))}
            />
          </SiteToolbar>
          <Menu popup="end" anchor={menuAt} label="View" onClose={() => setMenuAt(null)}>
            {SIZES.map((s) => (
              <Item
                key={s.id}
                selected={s.id === size}
                supporting={`${s.device}, ${s.width} by ${s.height}`}
                trailingSupporting={helpers && changesAt(s.id) ? `${changesAt(s.id)} change` : undefined}
                onClick={() => (setSize(s.id), setMenuAt(null))}
              >
                {s.name}
              </Item>
            ))}
            <MenuDivider />
            <Item selected={view === 'full'} onClick={() => (setView('full'), setMenuAt(null))}>
              Full length
            </Item>
            <Item selected={view === 'fixed'} onClick={() => (setView('fixed'), setMenuAt(null))}>
              Fixed screen
            </Item>
            <MenuDivider />
            {(['light', 'dark', 'system'] as const).map((x) => (
              <Item key={x} selected={scheme === x} onClick={() => (setScheme(x), setMenuAt(null))}>
                {x === 'system' ? 'System' : x === 'light' ? 'Light' : 'Dark'}
              </Item>
            ))}
          </Menu>
          <div ref={stage} className="mo-editor-sketch-stage" onClick={() => select(null)}>
            <div
              className="mo-editor-sketch-viewport"
              style={{ inlineSize: sizeNow.width * fit, blockSize: view === 'fixed' ? sizeNow.height * fit : frameHeight }}
            >
              <div
                ref={frame}
                className="mo-editor-sketch-frame"
                data-view={view}
                style={{
                  inlineSize: sizeNow.width,
                  [view === 'fixed' ? 'blockSize' : 'minBlockSize']: sizeNow.height,
                  transform: `scale(${fit})`,
                  colorScheme: bg,
                  ...tokens,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {part(
                  'header',
                  <div className="mo-editor-sketch-header">
                    <span className="mo-type-title-medium">Harbour Studio</span>
                    {sizeNow.width >= 600 ? (
                      <nav className="mo-editor-sketch-nav" aria-label="Menu">
                        {['Services', 'About', 'Contact'].map((n) => (
                          <span key={n} className="mo-type-label-large">
                            {n}
                          </span>
                        ))}
                      </nav>
                    ) : (
                      <Glyph icon="menu" />
                    )}
                  </div>,
                )}
                <div className="mo-editor-sketch-main" data-aside={asideShown || undefined}>
                  <div className="mo-editor-sketch-content">{order.map((p) => part(p, content_[p as 'intro' | 'services' | 'hours']))}</div>
                  {asideShown &&
                    part(
                      'aside',
                      <SiteSideSheet kind="standard" headline="Find us">
                        <p className="mo-type-body-medium">Harbour Road 4. Free parking at the bakery.</p>
                      </SiteSideSheet>,
                      'mo-editor-sketch-aside',
                    )}
                </div>
                {part(
                  'footer',
                  <div className="mo-editor-sketch-footer">
                    <p className="mo-type-body-medium">Harbour Studio, Harbour Road 4</p>
                    <p className="mo-type-body-medium">Privacy · Contact</p>
                  </div>,
                )}
              </div>
            </div>
          </div>
          {helpers && selection && bar && <div className="mo-editor-sketch-bar-layer">{barActions}</div>}
          <Menu popup="end" anchor={moreAt} label="More" onClose={() => setMoreAt(null)}>
            {(selection?.item !== null
              ? ['Hide', 'Remove']
              : selection?.part === 'intro'
                ? ['Text style', 'List', 'Align', 'Text color', 'Duplicate', 'Remove']
                : ['Duplicate', 'Hide', 'Copy style', 'Paste style', 'Remove']
            ).map((x) => (
              <Item key={x} onClick={() => setMoreAt(null)}>
                {x}
              </Item>
            ))}
          </Menu>
        </div>
        {standard && settingsShown && settings}
      </div>
      {!standard && asDialog('blocks', blocks)}
      {!standard && asDialog('settings', settings)}
      <SiteToolbar
        label="Page tools"
        kind="docked"
        page
        allSizes
        hideOnScroll={false}
        className="mo-editor-sketch-docked"
        primary={<SiteIconButton icon="add" label="Insert" kind="filled" shape="square" />}
      >
        <ToolbarButton icon={icon('format_list_bulleted')} label="Blocks" selected={blocksShown} onClick={() => togglePanel('blocks')} />
        <ToolbarButton icon={icon('undo')} label="Undo" onClick={() => undefined} />
        <ToolbarButton icon={icon('redo')} label="Redo" onClick={() => undefined} />
        <ToolbarButton icon={icon('tune')} label="Settings" selected={settingsShown} onClick={() => togglePanel('settings')} />
      </SiteToolbar>
    </Screen>
  );
}
