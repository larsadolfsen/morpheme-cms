import { useEffect, useState, type ReactNode } from 'react';
import { colorFields } from './editor/data/settings/site';
import Screen from './editor/shell/Screen';
import { Group } from './ui';
import { LeadingToken, type TokenKind } from './editor/components/LeadingToken';
import { locale, t } from './i18n';
import { ListItem } from '@theme/ui/List';

const say = t.parts.tokens;

type Token = { token: string; label: string; fallback?: string };

const shape: Token[] = [
  { token: '--mo-sys-shape-corner-medium', label: say.shape.radius },
  { token: '--mo-sys-shape-corner-large', label: say.shape.radiusSmall },
  { token: '--mo-comp-block-radius', label: say.shape.blockRadius },
  { token: '--mo-comp-block-radius-small', label: say.shape.blockRadiusSmall },
  { token: '--mo-comp-block-control-radius', label: say.shape.blockControlRadius },
  { token: '--mo-comp-theme-picture-radius', label: say.shape.imageRadius },
  { token: '--mo-comp-theme-post-picture-radius', label: say.shape.postImageRadius },
  { token: '--mo-comp-theme-logo-tile-radius', label: say.shape.logoTileRadius },
];

const parts: Token[] = [
  { token: '--mo-comp-button-small-container-shape-round', label: say.parts.button, fallback: '--mo-comp-block-control-radius' },
  { token: '--mo-comp-filter-chip-container-shape', label: say.parts.chip, fallback: '--mo-comp-block-control-radius' },
  { token: '--mo-comp-text-field-radius', label: say.parts.textField, fallback: '--mo-comp-block-control-radius' },
  { token: '--mo-comp-elevated-card-container-shape', label: say.parts.card, fallback: '--mo-comp-block-radius' },
  { token: '--mo-comp-menus-container-shape', label: say.parts.menu, fallback: '--mo-comp-block-radius-small' },
  { token: '--mo-comp-dialog-container-shape', label: say.parts.dialog, fallback: '--mo-comp-block-radius' },
  { token: '--mo-comp-sheet-bottom-docked-container-shape', label: say.parts.bottomSheet, fallback: '--mo-comp-block-radius' },
  { token: '--mo-comp-sheet-side-docked-modal-container-shape', label: say.parts.sideSheet, fallback: '--mo-comp-block-radius' },
  { token: '--mo-comp-fab-container-shape', label: say.parts.fab, fallback: '--mo-comp-block-radius-small' },
  { token: '--mo-comp-snackbar-container-shape', label: say.parts.snackbar, fallback: '1rem' },
  { token: '--mo-comp-search-bar-container-shape', label: say.parts.searchBar, fallback: '--mo-comp-block-control-radius' },
];

const elevationClasses = [
  ...[0, 1, 2, 3].map((n) => ({
    name: `mo-elevation-${n}`,
    surface: true,
    sample: n ? `var(--mo-sys-elevation-level${n}-rest-shadow)` : 'none',
  })),
  ...[1, 2, 3].map((n) => ({ name: `mo-elevated-${n}`, surface: false, sample: `var(--mo-sys-elevation-level${n}-shadow)` })),
];

const LEVELS = [0, 1, 2, 3, 4, 5];

const shadows: Token[] = [
  { token: '--mo-sys-panel-shadow', label: say.elevation.shadow },
  { token: '--mo-comp-block-shadow', label: say.elevation.blockShadow },
  {
    token: '--mo-comp-button-filled-container-elevation',
    label: say.partShadows.buttonFilled,
    fallback: '--mo-sys-elevation-level0-shadow',
  },
  { token: '--mo-comp-button-tonal-shadow', label: say.partShadows.buttonTonal, fallback: '--mo-sys-elevation-level0-shadow' },
  { token: '--mo-comp-button-elevated-shadow', label: say.partShadows.buttonElevated, fallback: '--mo-sys-elevation-level1-shadow' },
  { token: '--mo-comp-chip-elevated-shadow', label: say.partShadows.chipElevated, fallback: '--mo-sys-elevation-level1-shadow' },
  { token: '--mo-comp-card-filled-shadow', label: say.partShadows.cardFilled, fallback: '--mo-sys-elevation-level0-shadow' },
  { token: '--mo-comp-card-outlined-shadow', label: say.partShadows.cardOutlined, fallback: '--mo-sys-elevation-level0-shadow' },
  {
    token: '--mo-comp-elevated-card-container-elevation',
    label: say.partShadows.cardElevated,
    fallback: '--mo-sys-elevation-level1-shadow',
  },
  { token: '--mo-comp-switch-handle-shadow', label: say.partShadows.switchHandle, fallback: '--mo-sys-elevation-level1-shadow' },
  { token: '--mo-comp-slider-handle-shadow', label: say.partShadows.sliderHandle, fallback: '--mo-sys-elevation-level1-shadow' },
  { token: '--mo-comp-menu-container-elevation', label: say.partShadows.menu, fallback: '--mo-sys-elevation-level2-shadow' },
  { token: '--mo-comp-tooltip-rich-shadow', label: say.partShadows.tooltipRich, fallback: '--mo-sys-elevation-level2-shadow' },
  { token: '--mo-comp-dialog-shadow', label: say.partShadows.dialog, fallback: '--mo-sys-elevation-level3-shadow' },
  { token: '--mo-comp-bottom-sheet-shadow', label: say.partShadows.bottomSheet, fallback: '--mo-sys-elevation-level1-shadow' },
  { token: '--mo-comp-bottom-sheet-shadow-large', label: say.partShadows.bottomSheetLarge, fallback: '--mo-sys-elevation-level3-shadow' },
  { token: '--mo-comp-side-sheet-shadow', label: say.partShadows.sideSheet, fallback: '--mo-sys-elevation-level1-shadow' },
  { token: '--mo-comp-navigation-drawer-shadow', label: say.partShadows.navigationDrawer, fallback: '--mo-sys-elevation-level2-shadow' },
  { token: '--mo-comp-navigation-bar-shadow', label: say.partShadows.navigationBar, fallback: '--mo-sys-elevation-level2-shadow' },
  {
    token: '--mo-comp-navigation-rail-modal-shadow',
    label: say.partShadows.navigationRailModal,
    fallback: '--mo-sys-elevation-level2-shadow',
  },
  {
    token: '--mo-comp-app-bar-on-scroll-container-elevation',
    label: say.partShadows.appBarStuck,
    fallback: '--mo-sys-elevation-level2-shadow',
  },
  { token: '--mo-comp-fab-shadow', label: say.partShadows.fab, fallback: '--mo-sys-elevation-level3-shadow' },
  { token: '--mo-comp-toolbar-floating-shadow', label: say.partShadows.toolbarFloating, fallback: '--mo-sys-elevation-level3-shadow' },
  { token: '--mo-comp-search-bar-shadow', label: say.partShadows.searchBar, fallback: '--mo-sys-elevation-level3-shadow' },
  { token: '--mo-comp-search-view-shadow', label: say.partShadows.searchView, fallback: '--mo-sys-elevation-level3-shadow' },
  { token: '--mo-comp-snackbar-shadow', label: say.partShadows.snackbar, fallback: '--mo-sys-elevation-level3-shadow' },
  {
    token: '--mo-comp-button-toggle-selected-shadow',
    label: say.partShadows.buttonToggleSelected,
    fallback: '--mo-sys-elevation-level0-shadow',
  },
  ...[
    ['--button-filled', say.partShadows.buttonFilled, 1],
    ['--button-tonal', say.partShadows.buttonTonal, 1],
    ['--button-elevated', say.partShadows.buttonElevated, 2],
    ['--button-toggle-selected', say.partShadows.buttonToggleSelected, 1],
    ['--chip-elevated', say.partShadows.chipElevated, 2],
    ['--card-filled', say.partShadows.cardFilled, 1],
    ['--card-outlined', say.partShadows.cardOutlined, 1],
    ['--card-elevated', say.partShadows.cardElevated, 2],
    ['--fab', say.partShadows.fab, 4],
  ].map(([part, label, level]) => ({
    token: `${part}-hover-shadow`,
    label: say.partShadows.hovered(label as string),
    fallback: `var(${part}-shadow, var(--mo-sys-elevation-level${level}-shadow))`,
  })),
  {
    token: '--mo-comp-chip-selected-hover-shadow',
    label: say.partShadows.hovered(say.partShadows.chipSelected),
    fallback: '--mo-sys-elevation-level1-shadow',
  },
  {
    token: '--mo-comp-chip-dragged-shadow',
    label: say.partShadows.dragged(say.partShadows.chip),
    fallback: '--mo-sys-elevation-level4-shadow',
  },
  {
    token: '--mo-comp-card-filled-dragged-shadow',
    label: say.partShadows.dragged(say.partShadows.cardFilled),
    fallback: '--mo-sys-elevation-level3-shadow',
  },
  {
    token: '--mo-comp-card-outlined-dragged-shadow',
    label: say.partShadows.dragged(say.partShadows.cardOutlined),
    fallback: '--mo-sys-elevation-level3-shadow',
  },
  {
    token: '--mo-comp-card-elevated-dragged-shadow',
    label: say.partShadows.dragged(say.partShadows.cardElevated),
    fallback: '--mo-sys-elevation-level4-shadow',
  },
];

const typefaces: Token[] = [
  { token: '--mo-ref-typeface-brand', label: say.type.typefaceBrand },
  { token: '--mo-ref-typeface-plain', label: say.type.typefacePlain },
];

type Role = keyof typeof say.type.roles;
type Size = keyof typeof say.type.sizes;
const typeScale: { role: Role; size: Size; token: string }[] = (Object.keys(say.type.roles) as Role[]).flatMap((role) =>
  (Object.keys(say.type.sizes) as Size[]).map((size) => ({ role, size, token: `--mo-sys-typescale-${role}-${size}` })),
);

function inPixels(value: string, rootSize: number) {
  const length = /^(-?[\d.]+)(rem|px)$/.exec(value);
  return length ? `${+(parseFloat(length[1]) * (length[2] === 'rem' ? rootSize : 1)).toFixed(2)}px` : value || '–';
}

function typeValues(token: string, style: CSSStyleDeclaration, rootSize: number) {
  const read = (part: string) => style.getPropertyValue(`${token}-${part}`).trim();
  return say.type.values(
    `${token}-*`,
    inPixels(read('size'), rootSize),
    inPixels(read('line-height'), rootSize),
    read('weight') || '–',
    inPixels(read('tracking'), rootSize),
  );
}

const colors: Token[] = colorFields.map((f) => ({ token: `--mo-sys-color-${f.name}`, label: f.label }));

const groups: { kind: TokenKind; title: string; tokens: Token[] }[] = [{ kind: 'color', title: say.groups.color, tokens: colors }];

const SPACE_STEPS = [0, 25, 50, 75, 100, 125, 150, 175, 200, 250, 300, 400, 450, 500, 600, 700, 800, 900];

const DENSITY_LEVELS = [0, -1, -2, -3];

function useLookChanges() {
  const [changes, setChanges] = useState(0);
  useEffect(() => {
    const changed = () => setChanges((n) => n + 1);
    const observer = new MutationObserver(changed);
    observer.observe(document.documentElement, { attributes: true });
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    const dark = matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', changed);
    return () => {
      observer.disconnect();
      dark.removeEventListener('change', changed);
    };
  }, []);
  return changes;
}

function withPixels(value: string, rootSize: number) {
  const rem = /^(-?[\d.]+)rem$/.exec(value);
  return rem ? `${value} (${+(parseFloat(rem[1]) * rootSize).toFixed(2)}px)` : value;
}

function described({ token, fallback }: Token, style: CSSStyleDeclaration, rootSize: number) {
  const read = (name: string) => withPixels(style.getPropertyValue(name).trim(), rootSize);
  const own = read(token);
  if (own || !fallback) return say.value(token, own || '–');
  return fallback.startsWith('--') ? say.from(token, read(fallback), fallback) : say.value(token, withPixels(fallback, rootSize));
}

const steps: [px: number, name: keyof typeof say.steps][] = [
  [0, 'none'],
  [4, 'extraSmall'],
  [8, 'small'],
  [12, 'medium'],
  [16, 'large'],
  [20, 'largeIncreased'],
  [28, 'extraLarge'],
  [32, 'extraLargeIncreased'],
  [48, 'extraExtraLarge'],
];

const FULL = 999;

function pixels(value: string, rootSize: number) {
  const length = /^(-?[\d.]+)(rem|px)?$/.exec(value);
  if (!length || (!length[2] && parseFloat(length[1]) !== 0)) return undefined;
  return parseFloat(length[1]) * (length[2] === 'rem' ? rootSize : 1);
}

const inList = (label: string, first: boolean) =>
  first || /^\p{Lu}{2}/u.test(label) ? label : label.charAt(0).toLocaleLowerCase(locale) + label.slice(1);

type Corner = { key: string; px?: number; value: string; uses: string[] };

function corners(style: CSSStyleDeclaration, rootSize: number): Corner[] {
  const bySize = new Map<string, Corner>();
  for (const x of [...shape, ...parts]) {
    const own = style.getPropertyValue(x.token).trim();
    const value = own || (x.fallback?.startsWith('--') ? style.getPropertyValue(x.fallback).trim() : (x.fallback ?? ''));
    if (!value) continue;
    const measured = pixels(value, rootSize);
    const px = measured === undefined ? undefined : Math.min(measured, FULL);
    const key = px === undefined ? value : String(px);
    const corner = bySize.get(key) ?? { key, px, value: px === undefined ? value : `${px}px`, uses: [] };
    corner.uses.push(x.label);
    bySize.set(key, corner);
  }
  return [...bySize.values()].sort((a, b) => (a.px ?? Infinity) - (b.px ?? Infinity));
}

function cornerName({ px, value }: Corner) {
  if (px === undefined) return value;
  if (px >= FULL) return say.steps.full;
  const step = steps.find(([size]) => size === px);
  const size = `${+px.toFixed(2)}px`;
  return step ? say.step(say.steps[step[1]], size) : size;
}

const cssValue = (x: Token) => (x.fallback ? `var(${x.token}, ${cssOf(x.fallback)})` : `var(${x.token})`);

function shadowRows() {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  document.body.append(probe);
  const drawn = (css: string) => {
    probe.style.boxShadow = css;
    return getComputedStyle(probe).boxShadow;
  };
  const levels = LEVELS.map((n) => drawn(`var(--mo-sys-elevation-level${n}-shadow)`));
  const none = drawn('none');
  const own = new Map<string, Token[]>();
  const onLevel: Token[][] = LEVELS.map(() => []);
  for (const x of shadows) {
    const value = drawn(cssValue(x));
    const level = value === none ? 0 : levels.indexOf(value);
    if (level >= 0) onLevel[level].push(x);
    else own.set(value, [...(own.get(value) ?? []), x]);
  }
  probe.remove();
  return [
    ...LEVELS.map((n) => ({
      key: `--mo-sys-elevation-level${n}-shadow`,
      sample: `var(--mo-sys-elevation-level${n}-shadow)`,
      title: say.elevation.level(n),
      uses: onLevel[n].map((x) => x.label),
    })),
    ...[...own].map(([value, tokens]) => ({
      key: value,
      sample: value,
      title: say.elevation.own,
      uses: tokens.map((x) => x.label),
    })),
  ];
}

export type StyleKind = 'elevation' | 'shape' | 'typography' | 'spacing';

export function StylePage({ page }: { page: StyleKind }) {
  useLookChanges();
  const style = getComputedStyle(document.documentElement);
  const rootSize = parseFloat(style.fontSize) || 16;
  const list = new Intl.ListFormat(locale, { type: 'conjunction' });
  const title = {
    elevation: t.common.parts.styleElevation,
    shape: t.common.parts.styleShape,
    typography: t.common.parts.styleTypography,
    spacing: t.common.parts.styleSpacing,
  }[page];
  return (
    <Screen title={title}>
      <p className="mo-editor-group mo-editor-muted">{say.intro}</p>
      {page === 'shape' && (
        <Group title={say.groups.shape}>
          {corners(style, rootSize).map((c) => (
            <ListItem
              key={c.key}
              leadingMedia={<LeadingToken kind="shape" value={c.value} />}
              headline={cornerName(c)}
              supporting={list.format(c.uses.map((label, i) => inList(label, i === 0)))}
            />
          ))}
        </Group>
      )}
      {page === 'elevation' && (
        <>
          <Group title={say.groups.elevation}>
            {shadowRows().map((r) => (
              <ListItem
                key={r.key}
                leadingMedia={<LeadingToken kind="elevation" value={r.sample} />}
                headline={r.title}
                supporting={r.uses.length ? list.format(r.uses.map((label, i) => inList(label, i === 0))) : say.elevation.unused}
              />
            ))}
          </Group>
          <Group title={say.groups.elevationClasses}>
            {elevationClasses.map((c) => (
              <ListItem
                key={c.name}
                leadingMedia={<LeadingToken kind="elevation" value={c.sample} />}
                headline={c.name}
                supporting={c.surface ? say.elevation.classSurface : say.elevation.classElevated}
              />
            ))}
          </Group>
        </>
      )}
      {page === 'typography' && (
        <Group title={say.groups.type}>
          {typefaces.map((x) => (
            <TokenRow key={x.token} kind="font" value={cssValue(x)} label={x.label}>
              {described(x, style, rootSize)}
            </TokenRow>
          ))}
          {typeScale.map(({ role, size, token }) => (
            <TokenRow
              key={token}
              kind="font"
              value={`var(${token}-font)`}
              weight={`var(${token}-weight)`}
              label={say.type.step(say.type.roles[role], say.type.sizes[size])}
            >
              {typeValues(token, style, rootSize)}
            </TokenRow>
          ))}
        </Group>
      )}
      {page === 'spacing' && <Spacing style={style} rootSize={rootSize} />}
    </Screen>
  );
}

function Spacing({ style, rootSize }: { style: CSSStyleDeclaration; rootSize: number }) {
  const read = (name: string) => pixels(style.getPropertyValue(name).trim(), rootSize);
  const step = read('--mo-sys-density-step') ?? 4;
  const inUse = parseFloat(style.getPropertyValue('--mo-sys-density').trim()) || 0;
  return (
    <>
      <Group title={say.groups.spacing}>
        {SPACE_STEPS.flatMap((n) => {
          const token = `--mo-ref-space-${n}`;
          const px = read(token);
          return px === undefined ? [] : [<ListItem key={token} headline={say.spacing.step(+px.toFixed(2))} supporting={token} />];
        })}
      </Group>
      <Group title={say.groups.density}>
        {DENSITY_LEVELS.map((level) => (
          <ListItem
            key={level}
            headline={`${say.spacing.density(level)} · ${say.spacing.densityName[String(level)]}`}
            supporting={
              level === inUse
                ? `${say.spacing.densityValue(-level * step)} · ${say.spacing.inUse(level)}`
                : say.spacing.densityValue(-level * step)
            }
          />
        ))}
      </Group>
    </>
  );
}

export function ColorTokens() {
  useLookChanges();
  const style = getComputedStyle(document.documentElement);
  const rootSize = parseFloat(style.fontSize) || 16;
  return (
    <>
      {groups.map((g) => (
        <Group key={g.title} title={g.title}>
          {g.tokens.map((x) => (
            <TokenRow key={x.token} kind={g.kind} value={cssValue(x)} label={x.label}>
              {described(x, style, rootSize)}
            </TokenRow>
          ))}
        </Group>
      ))}
    </>
  );
}

function TokenRow({
  kind,
  value,
  weight,
  label,
  children,
}: {
  kind: TokenKind;
  value: string;
  weight?: string;
  label: string;
  children: ReactNode;
}) {
  return <ListItem leadingMedia={<LeadingToken kind={kind} value={value} weight={weight} />} headline={label} supporting={children} />;
}

const cssOf = (fallback: string) => (fallback.startsWith('--') ? `var(${fallback})` : fallback);
