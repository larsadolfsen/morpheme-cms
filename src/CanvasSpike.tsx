import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { baseKeymap } from '@milkdown/kit/prose/commands';
import { keymap } from '@milkdown/kit/prose/keymap';
import { Schema } from '@milkdown/kit/prose/model';
import { EditorState, TextSelection } from '@milkdown/kit/prose/state';
import { EditorView } from '@milkdown/kit/prose/view';
import LinkCards from '@theme/blocks/cards/LinkCards';
import type { LinkCard } from './standard/cards/view';
import { InEditor, OnSite } from './standard/view';
import Screen from './Screen';

type Card = { title: string; subhead: string; text: string };
type Entry = { path: string; before: string; after: string; at: number };
type Page = { cards: Card[]; undo: Entry[]; redo: Entry[] };

const COALESCE_MS = 800;

function createStore(count: number) {
  let page: Page = {
    cards: Array.from({ length: count }, (_, i) => ({
      title: `Card ${i + 1} headline`,
      subhead: `Subhead ${i + 1}`,
      text: `Supporting text of card ${i + 1}, long enough to wrap onto a second line on a narrow screen.`,
    })),
    undo: [],
    redo: [],
  };
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());
  const read = (path: string) => {
    const [i, name] = path.split('.');
    return page.cards[Number(i)]![name as keyof Card];
  };
  const write = (path: string, value: string) => {
    const [i, name] = path.split('.');
    page = {
      ...page,
      cards: page.cards.map((c, j) => (j === Number(i) ? { ...c, [name!]: value } : c)),
    };
  };
  return {
    subscribe: (l: () => void) => (listeners.add(l), () => listeners.delete(l)),
    get: () => page,
    read,
    set(path: string, after: string) {
      const before = read(path);
      if (before === after) return;
      const last = page.undo.at(-1);
      const now = performance.now();
      const merge = last && last.path === path && now - last.at < COALESCE_MS;
      write(path, after);
      page = {
        ...page,
        undo: merge ? [...page.undo.slice(0, -1), { ...last, after, at: now }] : [...page.undo, { path, before, after, at: now }],
        redo: [],
      };
      emit();
    },
    undo(): string | undefined {
      const entry = page.undo.at(-1);
      if (!entry) return;
      write(entry.path, entry.before);
      page = { ...page, undo: page.undo.slice(0, -1), redo: [...page.redo, entry] };
      emit();
      return entry.path;
    },
    redo(): string | undefined {
      const entry = page.redo.at(-1);
      if (!entry) return;
      write(entry.path, entry.after);
      page = { ...page, redo: page.redo.slice(0, -1), undo: [...page.undo, entry] };
      emit();
      return entry.path;
    },
  };
}
type Store = ReturnType<typeof createStore>;

const schema = new Schema({
  nodes: { doc: { content: 'text*' }, text: { group: 'inline' } },
});

const docOf = (text: string) => schema.node('doc', null, text ? [schema.text(text)] : []);
const fields = (from: HTMLElement) => [...from.closest('[data-spike-root]')!.querySelectorAll<HTMLElement>('[data-mo-field]')];

function focusField(el: HTMLElement | undefined, where: 'start' | 'end') {
  if (!el) return false;
  const view = (el as HTMLElement & { pmView?: EditorView }).pmView;
  if (!view) return false;
  view.focus();
  const at = where === 'start' ? 0 : view.state.doc.content.size;
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
  return true;
}

function Editable({ path, store, placeholder }: { path: string; store: Store; placeholder: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const view = useRef<EditorView>(null);
  const value = useSyncExternalStore(store.subscribe, () => store.read(path));

  useLayoutEffect(() => {
    const el = host.current!;
    const move = (dir: 1 | -1, at: 'start' | 'end') => () => {
      const all = fields(el);
      return focusField(all[all.indexOf(el) + dir], at);
    };
    const v = new EditorView(
      { mount: el },
      {
        state: EditorState.create({
          doc: docOf(store.read(path)),
          plugins: [
            keymap({
              Enter: move(1, 'start'),
              ArrowDown: (_s, _d, view) => (view?.endOfTextblock('down') ? move(1, 'start')() : false),
              ArrowUp: (_s, _d, view) => (view?.endOfTextblock('up') ? move(-1, 'end')() : false),
              Backspace: (s) => (s.selection.empty && s.selection.from === 0 && s.doc.content.size === 0 ? move(-1, 'end')() : false),
              'Mod-z': () => {
                const p = store.undo();
                p && requestAnimationFrame(() => focusField(document.querySelector(`[data-mo-field="${p}"]`) as HTMLElement, 'end'));
                return true;
              },
              'Mod-Shift-z': () => {
                const p = store.redo();
                p && requestAnimationFrame(() => focusField(document.querySelector(`[data-mo-field="${p}"]`) as HTMLElement, 'end'));
                return true;
              },
            }),
            keymap(baseKeymap),
          ],
        }),
        attributes: { 'aria-label': placeholder, role: 'textbox' },
        dispatchTransaction(tr) {
          const next = v.state.apply(tr);
          v.updateState(next);
          el.toggleAttribute('data-empty', next.doc.content.size === 0);
          if (tr.docChanged && !tr.getMeta('external')) store.set(path, next.doc.textContent);
        },
      },
    );
    (el as HTMLElement & { pmView?: EditorView }).pmView = v;
    el.toggleAttribute('data-empty', v.state.doc.content.size === 0);
    view.current = v;
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current!;
    if (v.state.doc.textContent === value) return;
    const tr = v.state.tr.replaceWith(0, v.state.doc.content.size, value ? schema.text(value) : []).setMeta('external', true);
    v.dispatch(tr);
  }, [value]);

  return <span ref={host} data-mo-field={path} data-placeholder={placeholder} />;
}

const css = `
[data-mo-field]:empty::before, [data-mo-field][data-empty]::before { content: attr(data-placeholder); opacity: 0.5; }
[data-mo-field]:focus { outline: var(--mo-sys-state-focus-indicator-thickness) solid var(--mo-sys-state-focus-indicator-color); outline-offset: var(--mo-sys-state-focus-indicator-outer-offset); }
`;

type Mode = 'site' | 'plain' | 'editable';

function Blocks({ store, mode }: { store: Store; mode: Mode }) {
  const page = useSyncExternalStore(store.subscribe, store.get);
  const items = page.cards.map((c, i): LinkCard => {
    const slot = (name: keyof Card, label: string) =>
      mode === 'editable' ? ((<Editable path={`${i}.${name}`} store={store} placeholder={label} />) as unknown as string) : c[name];
    return {
      media: 'none',
      title: slot('title', 'Headline'),
      subhead: slot('subhead', 'Subhead'),
      text: slot('text', 'Supporting text'),
      buttons: [],
    };
  });
  const Where = mode === 'site' ? OnSite : InEditor;
  return (
    <Where>
      <LinkCards items={items} more="Read more" design="outlined" />
    </Where>
  );
}

declare global {
  interface Window {
    __spike?: { load: (mode: Mode, count: number) => Promise<number>; store: () => Store };
  }
}

export default function CanvasSpike() {
  const [config, setConfig] = useState<{ mode: Mode; count: number; key: number }>({ mode: 'editable', count: 3, key: 0 });
  const store = useMemo(() => createStore(config.count), [config.count, config.key]);
  const current = useRef(store);
  current.current = store;
  useEffect(() => {
    window.__spike = {
      load: (mode, count) =>
        new Promise((done) => {
          const start = performance.now();
          setConfig((c) => ({ mode, count, key: c.key + 1 }));
          requestAnimationFrame(() => requestAnimationFrame(() => done(performance.now() - start)));
        }),
      store: () => current.current,
    };
    return () => void delete window.__spike;
  }, []);
  return (
    <Screen title="Canvas spike (E0)">
      <style>{css}</style>
      <div data-spike-root>
        <Blocks key={`${config.mode}-${config.key}`} store={store} mode={config.mode} />
      </div>
    </Screen>
  );
}
