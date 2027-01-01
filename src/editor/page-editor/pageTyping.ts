import { editorStateCtx, editorViewCtx } from '@milkdown/kit/core';
import { createCodeBlockInputRule, insertHrInputRule, insertImageInputRule } from '@milkdown/kit/preset/commonmark';
import { insertTableInputRule } from '@milkdown/kit/preset/gfm';
import { baseKeymap, toggleMark } from '@milkdown/kit/prose/commands';
import { history, redo, undo, undoDepth } from '@milkdown/kit/prose/history';
import { ellipsis, emDash, inputRules, smartQuotes } from '@milkdown/kit/prose/inputrules';
import { keymap } from '@milkdown/kit/prose/keymap';
import { DOMParser as ClipboardParser, type Node } from '@milkdown/kit/prose/model';
import { EditorState, Plugin, Selection, type Transaction } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet, EditorView } from '@milkdown/kit/prose/view';
import checkIcon from 'virtual:icon/check';
import { checkMarks } from '../../checkMarks.mjs';
import { markdownNow } from '../../../lib/markdown';
import { parseMarker } from '../../../lib/section-marker.mjs';
import { startBlocks } from '../components/startBlocks';
import type { Place } from '../hooks/useBeside';
import { pressed } from '../shell/shortcuts';
import { keptIn, pageText, textEditor, TYPED_NODES } from './pageText.mjs';
import { editLink, hasMark, linkAt } from './textLink';

type Mark = 'strong' | 'emphasis';
type Region = ReturnType<typeof pageText>['regions'][number];
/** The post's featured image and date, which are changed where they stand. */
export type PostTop = { image?: Record<string, any>; datePublished?: string };
export type Typed = PostTop & {
  name: string;
  text: string | undefined;
  canUndo: boolean;
  canRedo: boolean;
  /** What is selected, in the frame's window, and which marks it has; null when nothing is. */
  selected: (Place & { marks: string[] }) | null;
  /** The image or the date that is being changed, in the frame's window. */
  picked: { mark: Picked; place: Place } | null;
};
export type Typing = {
  undo: () => void;
  redo: () => void;
  toggle: (mark: Mark) => void;
  link: () => void;
  /** Changes the post's image or date. With `joins`, changes in a row are undone as one. */
  edit: (change: PostTop, joins?: boolean) => void;
  closePicked: () => void;
  destroy: () => void;
};

const PLACES = ['heading', 'lead', 'intro', 'text', 'end'] as const;
type Picked = 'image' | 'date';
type Step = { undo: () => void; redo: () => void; joins?: boolean };

const FRAME_STYLE = `
[contenteditable] { outline: none; white-space: pre-wrap; overflow-wrap: break-word; }
[contenteditable='false']:not(pre) { white-space: normal; }
[contenteditable] :is(ol, ul):not([data-spread='true'], :has(> [data-spread='true'])) > li > p { margin-block: 0; }
[contenteditable] img:not([src]) { display: inline; margin: 0; }
[data-editor='image'], [data-editor='date'] { cursor: pointer; }
`;

function leaveOnly(el: Element, open: Element[]) {
  for (const child of el.children) {
    if (open.includes(child)) continue;
    if (open.some((region) => child.contains(region))) leaveOnly(child, open);
    else (child as HTMLElement).inert = true;
  }
}

const quotes = () => inputRules({ rules: [...smartQuotes, ellipsis, emDash] });

const lowerHeadings = (level: number) =>
  new Plugin({
    appendTransaction: (_, before, { doc, tr }) => {
      if (before.doc.eq(doc)) return null;
      doc.descendants((node, pos, parent, index) => {
        if (node.type.name !== 'heading') return;
        const starts = parent?.type.name === 'section' && (index === 0 || (index === 1 && parent.child(0).type.name === 'eyebrow'));
        const min = parent?.type.name === 'section' && !starts ? 3 : level;
        if (node.attrs.level < min) tr.setNodeAttribute(pos, 'level', min);
      });
      return tr.docChanged ? tr : null;
    },
  });

/** Makes the texts of the drawn page editable. `draw` gives what the site shows for a part of the text that isn't typed in,
 * `isPlaced` whether the page has the block with an ID, `showTop` draws a post's image and date, and `onChange` hears what the page
 * holds after each change. */
export async function startTyping(
  doc: Document,
  page: Record<string, any>,
  isPlaced: (id: string) => boolean,
  draw: (source: string) => Promise<DocumentFragment>,
  showTop: (top: PostTop) => void,
  onChange: (typed: Typed) => void,
): Promise<Typing> {
  startBlocks(doc.body);
  const editor = textEditor().use(checkMarks(checkIcon));
  await editor.remove([createCodeBlockInputRule, insertHrInputRule, insertImageInputRule, insertTableInputRule].flat());
  await editor.create();
  const { ctx } = editor;
  const placeOf = (mark: string) => doc.querySelector<HTMLElement>(`[data-editor="${mark}"]`);
  const text = pageText(page, new Set(PLACES.filter(placeOf)), isPlaced, ctx, markdownNow);
  const regions = placeOf('text') ? text.regions : [];

  const drawn = new Map<string, DocumentFragment>();
  await Promise.all(
    [...new Set(regions.flatMap((region) => keptIn(region.doc)))].map(async (source) =>
      drawn.set(source, await draw(parseMarker(source) ? source : [source, ...text.definitions].join('\n\n'))),
    ),
  );
  const copyOf = (source: string) => doc.importNode(drawn.get(source)!, true);
  const fixed = ({ attrs }: Node) => {
    const nodes = copyOf(attrs.source);
    const only =
      nodes.childElementCount === 1 &&
      nodes.textContent!.trim() === nodes.firstElementChild!.textContent!.trim() &&
      nodes.firstElementChild;
    const dom = (only || doc.createElement('div')) as HTMLElement;
    if (!only) {
      dom.style.display = 'contents';
      dom.append(nodes);
    }
    dom.inert = true;
    queueMicrotask(() => startBlocks(dom));
    return { dom, ignoreMutation: () => true };
  };
  const sectionImages = new Plugin({
    props: {
      decorations: (state) => {
        const images: Decoration[] = [];
        state.doc.forEach((node, pos) => {
          if (node.type.name === 'section' && drawn.get(node.attrs.source)?.firstChild)
            images.push(Decoration.widget(pos + 1, () => copyOf(node.attrs.source).firstChild!, { side: -1, key: node.attrs.source }));
        });
        return DecorationSet.create(state.doc, images);
      },
    },
  });
  const { schema, plugins } = ctx.get(editorStateCtx);
  const clipboardParser = new ClipboardParser(
    schema,
    ClipboardParser.fromSchema(schema).rules.filter((rule) => !('node' in rule) || !rule.node || TYPED_NODES.has(rule.node)),
  );
  const shared = plugins.filter((plugin) => !(plugin as unknown as { key: string }).key.startsWith('MILKDOWN'));
  const shortcuts = plugins.filter((plugin) => plugin.spec.isInputRules && !shared.includes(plugin));
  const pluginsOf = ({ mark, topLevel }: Region) =>
    mark === 'heading'
      ? [quotes(), keymap(baseKeymap), history()]
      : [quotes(), ...shared, ...(mark === 'lead' ? [] : [...shortcuts, lowerHeadings(topLevel), sectionImages]), history()];

  const views: EditorView[] = [];
  const done: Step[] = [];
  const undone: Step[] = [];
  let active: EditorView | null = null;
  let replays = false;
  let selected: Typed['selected'] = null;
  let picked: Picked | null = null;
  let now: { name: string; text: string | undefined };
  let top: PostTop = { image: page.image, datePublished: page.datePublished };

  const selectedIn = (view: EditorView) => {
    const { selection } = view.state;
    const link = linkAt(view.state);
    if (
      regions[views.indexOf(view)].mark === 'heading' ||
      !view.hasFocus() ||
      !selection.$from.parent.isTextblock ||
      (selection.empty && !link)
    )
      return null;
    const { from, to } = selection;
    const ends = [view.coordsAtPos(from), view.coordsAtPos(to)];
    const box = (side: 'top' | 'bottom' | 'left' | 'right', of: (...all: number[]) => number) => of(...ends.map((end) => end[side]));
    return {
      top: box('top', Math.min),
      bottom: box('bottom', Math.max),
      left: box('left', Math.min),
      right: box('right', Math.max),
      marks: [...['strong', 'emphasis'].filter((mark) => hasMark(view.state, mark)), ...(link ? ['link'] : [])],
    };
  };
  const read = () => {
    const { name, text: typed } = text.page(Object.fromEntries(regions.map(({ mark }, at) => [mark, views[at].state.doc])));
    now = { name, text: typed };
  };
  const tell = () => {
    if (doc.body.inert) return;
    selected = active && selectedIn(active);
    onChange({
      ...now,
      ...top,
      canUndo: done.length > 0,
      canRedo: undone.length > 0,
      selected,
      picked: picked && { mark: picked, place: placeOf(picked)!.getBoundingClientRect() },
    });
  };
  const change = (view: EditorView, allows: Region['allows'], tr: Transaction) => {
    const { state } = view.state.applyTransaction(tr);
    if (!state.doc.eq(view.state.doc) && !allows(state.doc)) return view.updateState(view.state);
    const before = view.state;
    view.updateState(state);
    if (views.length < regions.length) return;
    if (!replays && undoDepth(state) !== undoDepth(before)) {
      done.push({ undo: () => replay(view, undo), redo: () => replay(view, redo) });
      undone.length = 0;
    }
    if (!state.doc.eq(before.doc)) read();
    tell();
  };
  const replay = (view: EditorView, run: typeof undo) => {
    replays = true;
    run(view.state, view.dispatch);
    replays = false;
    view.focus();
  };
  const step = (from: Step[], to: Step[], run: 'undo' | 'redo') => {
    const last = from.pop();
    if (!last) return;
    last[run]();
    to.push(last);
    tell();
  };
  const onUndo = () => step(done, undone, 'undo');
  const onRedo = () => step(undone, done, 'redo');
  const undoes = (e: KeyboardEvent) => {
    const redoes = pressed(e, 'Mod+Shift+Z') || pressed(e, 'Mod+Y');
    if (!redoes && !pressed(e, 'Mod+Z')) return false;
    e.preventDefault();
    if (redoes) onRedo();
    else onUndo();
    return true;
  };
  const putTop = (next: PostTop) => {
    top = next;
    showTop(top);
  };
  const edit = (change: PostTop, joins = false) => {
    const before = top;
    const redoes = () => putTop({ ...before, ...change });
    const last = done.at(-1);
    if (joins && last?.joins) last.redo = redoes;
    else done.push({ joins, undo: () => putTop(before), redo: redoes });
    undone.length = 0;
    redoes();
    tell();
  };
  const pick = (mark: Picked | null) => {
    if (picked === mark) return;
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
    picked = mark;
    const last = done.at(-1);
    if (last) last.joins = false;
    tell();
  };

  const keys = (at: number) => (view: EditorView, e: KeyboardEvent) => {
    if (undoes(e)) return true;
    const { mark } = regions[at];
    const enters = e.key === 'Enter' && !e.isComposing && (mark === 'heading' || mark === 'lead');
    const by = e.key === 'ArrowUp' ? -1 : enters || e.key === 'ArrowDown' ? 1 : 0;
    const next = views[at + by];
    if (!by || e.shiftKey) return enters;
    if (!enters) {
      const { $head, empty } = view.state.selection;
      const edge = by < 0 ? Selection.atStart(view.state.doc) : Selection.atEnd(view.state.doc);
      if (!next || !empty || $head.parent !== edge.$head.parent || !view.endOfTextblock(by < 0 ? 'up' : 'down')) return false;
    }
    if (next) {
      const to = by < 0 ? Selection.atEnd(next.state.doc) : Selection.atStart(next.state.doc);
      next.dispatch(next.state.tr.setSelection(to).scrollIntoView());
      next.focus();
    }
    return true;
  };

  const style = doc.createElement('style');
  style.textContent = FRAME_STYLE;
  doc.head.append(style);
  const mounts = regions.map(({ mark }) => (mark === 'lead' ? (placeOf(mark)!.firstElementChild as HTMLElement) : placeOf(mark)!));
  const picks = page['@type'] === 'BlogPosting' ? (['image', 'date'] as const).filter(placeOf) : [];
  leaveOnly(doc.body, [...mounts, ...picks.map((mark) => placeOf(mark)!)]);
  const plain = () => ({ dom: doc.createElement('span') });
  regions.forEach((region, at) => {
    const view: EditorView = new EditorView(
      { mount: mounts[at] },
      {
        state: EditorState.create({ doc: region.doc, plugins: pluginsOf(region) }),
        nodeViews: { fixed },
        markViews: region.mark === 'heading' ? { strong: plain, emphasis: plain, link: plain, inlineCode: plain } : {},
        clipboardParser,
        handleKeyDown: keys(at),
        dispatchTransaction: (tr) => change(view, region.allows, tr),
        handleDOMEvents: {
          focus: () => {
            active = view;
            ctx.set(editorViewCtx, view);
            tell();
          },
          blur: () => tell(),
          beforeinput: (_, e) => {
            if (e.inputType !== 'historyUndo' && e.inputType !== 'historyRedo') return false;
            e.preventDefault();
            if (e.inputType === 'historyUndo') onUndo();
            else onRedo();
            return true;
          },
        },
      },
    );
    views.push(view);
  });
  for (const mark of picks) placeOf(mark)!.addEventListener('click', () => pick(mark));
  doc.addEventListener('pointerdown', ({ target }) => picked && !placeOf(picked)!.contains(target as Element) && pick(null));
  const moved = () => (selected || picked) && tell();
  doc.addEventListener('scroll', moved, { passive: true });
  doc.addEventListener('load', moved, { capture: true });
  const sizes = new ResizeObserver(moved);
  for (const mark of picks) sizes.observe(placeOf(mark)!);
  const onKey = (e: KeyboardEvent) => {
    if (
      e.defaultPrevented ||
      doc.body.inert ||
      !doc.defaultView!.frameElement!.checkVisibility() ||
      (e.target as Element).closest('input, textarea, dialog')
    )
      return;
    if (e.key === 'Escape') pick(null);
    else undoes(e);
  };
  for (const place of [doc, document]) place.addEventListener('keydown', onKey);
  read();
  tell();

  return {
    undo: onUndo,
    redo: onRedo,
    toggle: (mark) => {
      if (!active) return;
      toggleMark(schema.marks[mark])(active.state, active.dispatch);
      active.focus();
    },
    link: () => void (active && editLink(active)),
    edit,
    closePicked: () => pick(null),
    destroy: () => {
      sizes.disconnect();
      document.removeEventListener('keydown', onKey);
      views.forEach((view) => view.destroy());
      void editor.destroy();
    },
  };
}
