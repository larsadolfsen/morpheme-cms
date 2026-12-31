import type { SiteBlock } from '../../../blocks';
import {
  contextGroupsOf,
  iconProblems,
  matchAction,
  orderGroups,
  paletteState,
  placeProblems,
  rankActions,
  shortcutConflicts,
} from '../../../../lib/actionRules.mjs';

export type ActionGroup =
  'go' | 'pages' | 'files' | 'page' | 'text' | 'section' | 'insert' | 'block' | 'image' | 'table' | 'list' | 'setting' | 'app';

export type Ctx = {
  route: string;
  text?: boolean;
  section?: boolean;
  block?: string | null;
  image?: boolean;
  table?: boolean;
  list?: boolean;
  selection?: boolean;
  hasSelection?: boolean;
  active?: string[];
  levels?: number[];
  canUndo?: boolean;
  canRedo?: boolean;
};

export type ActionState = 'enabled' | 'disabled' | 'hidden';

type BarPlace = { context: 'text' | 'block' | 'image' | 'table' | 'list' | 'section' | 'fixed'; order: number };

export type EditorAction = {
  id: string;
  label: string;
  icon?: string;
  meaning?: string;
  group: ActionGroup;
  words?: string[];
  path?: string;
  shortcut?: { key: string };
  handledBy?: 'registry' | 'text';
  where: {
    bar?: BarPlace;
    more?: BarPlace;
    row?: { order: number };
    palette?: boolean | { rank?: number };
  };
  state?: (ctx: Ctx) => ActionState;
  reason?: (ctx: Ctx) => string | undefined;
  pressed?: (ctx: Ctx) => boolean;
  run: (ctx: Ctx) => void;
  kind?: 'action' | 'page' | 'image' | 'file';
  thumb?: string;
};

export type ActionProvider = (query: string, ctx: Ctx) => EditorAction[];

export type PaletteItem = { action: EditorAction; disabled: boolean; reason?: string; pressed?: boolean; score: number };

export function ctxGroups(ctx: Ctx): ActionGroup[] {
  return contextGroupsOf({
    text: ctx.text,
    section: ctx.section,
    block: !!ctx.block,
    image: ctx.image,
    table: ctx.table,
    list: ctx.list,
  }) as ActionGroup[];
}

const stateOf = (action: EditorAction, ctx: Ctx): ActionState => action.state?.(ctx) ?? 'enabled';
const inPalette = (action: EditorAction) => action.where.palette !== false;

export function createRegistry() {
  const actions = new Map<string, EditorAction>();
  const providers = new Set<ActionProvider>();
  const listeners = new Set<() => void>();
  const changed = () => listeners.forEach((fn) => fn());

  function register(list: EditorAction | EditorAction[]): () => void {
    const entries = Array.isArray(list) ? list : [list];
    for (const a of entries) {
      const problem = placeProblems(a);
      if (problem) throw new Error(problem);
      if (actions.has(a.id)) throw new Error(`${a.id} is registered already`);
    }
    for (const a of entries) actions.set(a.id, a);
    changed();
    return () => {
      for (const a of entries) if (actions.get(a.id) === a) actions.delete(a.id);
      changed();
    };
  }

  function provide(provider: ActionProvider): () => void {
    providers.add(provider);
    changed();
    return () => {
      providers.delete(provider);
      changed();
    };
  }

  const all = () => [...actions.values()];

  const problems = () => {
    const list = all();
    return [...shortcutConflicts(list), ...iconProblems(list)];
  };

  function inPlace(place: 'bar' | 'more' | 'row', ctx: Ctx, context?: BarPlace['context']) {
    return all()
      .filter((a) => {
        const p = a.where[place];
        if (!p) return false;
        if (context && 'context' in p && p.context !== context) return false;
        return stateOf(a, ctx) !== 'hidden';
      })
      .sort((a, b) => (a.where[place]?.order ?? 0) - (b.where[place]?.order ?? 0));
  }

  function search(
    query: string,
    ctx: Ctx,
    opts: {
      recent?: string[];
      counts?: Record<string, number>;
      groupLabels?: Partial<Record<ActionGroup, string>>;
      cap?: number;
      only?: (action: EditorAction) => boolean;
    } = {},
  ) {
    const context = ctxGroups(ctx);
    const given = [...providers].flatMap((p) => p(query, ctx));
    const shown = new Map<string, PaletteItem>();
    for (const action of [...all(), ...given]) {
      if (!inPalette(action) || shown.has(action.id) || (opts.only && !opts.only(action))) continue;
      const how = paletteState(stateOf(action, ctx), action.group, context);
      if (how === 'left-out') continue;
      const disabled = how === 'disabled';
      shown.set(action.id, {
        action,
        disabled,
        reason: disabled ? action.reason?.(ctx) : undefined,
        pressed: action.pressed?.(ctx),
        score: 0,
      });
    }
    const entries = [...shown.values()].map((item) => ({ ...item.action, item }));
    const ranked = rankActions(entries, query, {
      context,
      recent: opts.recent,
      counts: opts.counts,
      groupLabels: opts.groupLabels,
      cap: opts.cap,
    }).map(({ entry, score }) => ({
      entry,
      item: { ...(entry as (typeof entries)[number]).item, score },
    }));
    return orderGroups(ranked, context).map(({ group, items }) => ({ group, items: items.map((r) => r.item) }));
  }

  function subscribe(fn: () => void) {
    listeners.add(fn);
    return () => void listeners.delete(fn);
  }

  return { register, provide, all, problems, inPlace, search, subscribe, get: (id: string) => actions.get(id) };
}

export type Registry = ReturnType<typeof createRegistry>;

export const actions: Registry = createRegistry();

type MenuSection = {
  id: string;
  label: string;
  href?: string;
  items: { id: string; label: string; href: string; children?: { id: string; label: string; href: string }[] }[];
};

export function goActions(
  tree: MenuSection[],
  navigate: (href: string) => void,
  settings: { id: string; label: string; href: string }[] = [],
  settingsLabel = '',
): EditorAction[] {
  const out = new Map<string, EditorAction>();
  const add = (id: string, label: string, href: string, group: ActionGroup, path?: string) => {
    const key = `go.${id}`;
    if (out.has(key)) return;
    out.set(key, { id: key, label, group, path, where: {}, run: () => navigate(href) });
  };
  for (const section of tree) {
    const group: ActionGroup = section.id === 'apps' ? 'app' : 'go';
    if (section.href !== undefined) add(section.id, section.label, section.href, group);
    for (const item of section.items) {
      add(item.id, item.label, item.href, group, section.label);
      for (const child of item.children ?? []) add(child.id, child.label, child.href, group, `${section.label} › ${item.label}`);
    }
  }
  for (const s of settings) add(s.id, s.label, s.href, 'setting', settingsLabel || undefined);
  return [...out.values()];
}

type BlockInfo = Pick<SiteBlock, 'type' | 'label' | 'group' | 'written' | 'former' | 'headerOnly' | 'promotion'>;

export const isInsertable = ({ written, former, headerOnly, promotion }: BlockInfo) => !(written || former || headerOnly || promotion);

export function insertActions(
  blocks: BlockInfo[],
  insert: (type: string) => void,
  labelOf: (block: BlockInfo) => string,
  groupLabel: (group: string | undefined) => string | undefined = () => undefined,
): EditorAction[] {
  return blocks.filter(isInsertable).map((b) => ({
    id: `insert.${b.type}`,
    label: labelOf(b),
    words: [b.label],
    group: 'insert' as const,
    path: groupLabel(b.group),
    where: {},
    run: () => insert(b.type),
  }));
}

export function changeToActions(
  to: { type: string; label: string }[],
  change: (type: string, label: string) => void,
  labelOf: (name: string) => string,
  words: string[] = [],
): EditorAction[] {
  return to.map((b) => ({
    id: `block.change-to-${b.type}`,
    label: labelOf(b.label),
    icon: 'swap_horiz',
    meaning: 'change-to',
    words: [...words, b.label],
    group: 'block' as const,
    where: {},
    run: () => change(b.type, b.label),
  }));
}

type PageInfo = { path: string; title: string; href: string; list?: string; icon?: string };

export function pagesProvider(pages: () => PageInfo[], open: (href: string) => void): ActionProvider {
  return (query) => {
    if (!query.trim()) return [];
    return pages()
      .map((p): EditorAction => ({
        id: `go.page:${p.path}`,
        label: p.title,
        words: [p.path],
        path: p.list,
        icon: p.icon,
        group: 'pages',
        kind: 'page',
        where: {},
        run: () => open(p.href),
      }))
      .filter((a) => matchAction(a, query));
  };
}

type FileInfo = { path: string; name: string; src: string; kind: 'image' | 'file'; icon: string; what: string };

export function filesProvider(files: () => FileInfo[], open: () => void): ActionProvider {
  return (query) => {
    if (!query.trim()) return [];
    return files()
      .map((f): EditorAction => ({
        id: `go.file:${f.path}`,
        label: f.name,
        words: [f.path],
        path: f.what,
        icon: f.icon,
        thumb: f.kind === 'image' ? f.src : undefined,
        group: 'files',
        kind: f.kind,
        where: {},
        run: open,
      }))
      .filter((a) => matchAction(a, query));
  };
}
