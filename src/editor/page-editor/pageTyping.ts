import { editorStateCtx, editorViewCtx } from '@milkdown/kit/core';
import { createCodeBlockInputRule, insertHrInputRule, insertImageInputRule } from '@milkdown/kit/preset/commonmark';
import { insertTableInputRule } from '@milkdown/kit/preset/gfm';
import { baseKeymap, toggleMark } from '@milkdown/kit/prose/commands';
import { closeHistory, history, redo, redoNoScroll, undo, undoDepth, undoNoScroll } from '@milkdown/kit/prose/history';
import { ellipsis, emDash, inputRules, smartQuotes } from '@milkdown/kit/prose/inputrules';
import { keymap } from '@milkdown/kit/prose/keymap';
import { DOMParser as ClipboardParser, type Node } from '@milkdown/kit/prose/model';
import { EditorState, Plugin, Selection, type Transaction } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet, EditorView } from '@milkdown/kit/prose/view';
import checkIcon from 'virtual:icon/check';
import { isTap } from '@theme/behaviors/long-press/longPressRules.mjs';
import { dragGesture, type DragOptions } from '@theme/behaviors/sortable/dragGesture';
import { announce } from '../../../lib/announce';
import { blockIdsOf, isBlockRow } from '../../../lib/blocks.mjs';
import { isHeldRow } from '../../../lib/storage/markdownExport.mjs';
import { placesIn, withInside, withOwnBlocks } from '../../../lib/storage/ownBlocks.mjs';
import { editorTypeOf } from '../../../lib/storage/pageFileBlocks.mjs';
import { checkMarks } from '../../checkMarks.mjs';
import { markdownNow } from '../../../lib/markdown';
import { parseMarker } from '../../../lib/section-marker.mjs';
import { startBlocks } from '../components/startBlocks';
import type { Place } from '../hooks/useBeside';
import { pressed } from '../shell/shortcuts';
import { allowsAnother, removal } from './blockActionRules.mjs';
import { copiedBlocks, keepCopied } from './copiedBlocks';
import { liftParts } from './liftParts';
import { newId, newRowsOf } from './newRows.mjs';
import { keptIn, makeChange, pageText, textEditor, TYPED_NODES } from './pageText.mjs';
import { t } from '../../i18n';
import type { Template } from '../../schema';
import { editLink, hasMark, linkAt } from './textLink';

type Mark = 'strong' | 'emphasis';
type Region = ReturnType<typeof pageText>['regions'][number];
type Change = Parameters<typeof makeChange>[0];
type Kind = { type?: string; name: string; hidden: boolean };
/** The post's featured image and date, which are changed where they stand. */
export type PostTop = { image?: Record<string, any>; datePublished?: string };
/** What a person changes outside the page's text. */
export type PageFields = PostTop & { description?: string };
export type Typed = PageFields & {
  name: string;
  text: string | undefined;
  canUndo: boolean;
  canRedo: boolean;
  /** What is selected, in the frame's window, and which marks it has; null when nothing is. */
  selected: (Place & { marks: string[] }) | null;
  /** The image or the date that is being changed, in the frame's window. */
  picked: { mark: Picked; place: Place } | null;
  /** The page's blocks, where each stands in `Typing`'s `layer`. */
  blocks: (Place & { id: string; name: string; selected: boolean; dragged?: true })[];
  /** Whether a block is in the air. */
  dragging: boolean;
  /** Where the selected blocks stand together, in the frame's window, why they can't move, or can't move up or down, whether they can be copied and cut, whether
   * they are one block that the page may have another of, and the names of those that can be removed and of those the page needs. */
  chosen:
    | (Place & {
        stuck?: string;
        up?: string;
        down?: string;
        canCopy: boolean;
        canCut: boolean;
        canDuplicate: boolean;
        removed: string[];
        kept: string[];
      })
    | null;
};
export type Typing = {
  undo: () => void;
  redo: () => void;
  toggle: (mark: Mark) => void;
  link: () => void;
  /** Changes the page's fields. Changes in a row with the same `joins` are undone as one. */
  edit: (change: PageFields, joins?: boolean | number) => void;
  /** Puts `row` in the place of the page's block with its ID. Changes in a row with one `group` are undone as one. */
  change: (row: Record<string, any>, group: number) => void;
  closePicked: () => void;
  /** Selects these blocks, and no others. */
  select: (ids: string[]) => void;
  /** Moves the selected blocks past the part above (-1) or below (1) them. */
  move: (by: -1 | 1) => void;
  /** Lets a button outside the page drag the selected blocks. */
  handle: (button: HTMLElement) => () => void;
  /** Ends a drag at once. */
  land: () => void;
  /** Puts a copy of the selected block right after it. */
  duplicate: () => Promise<void>;
  /** Puts the selected blocks on the clipboard, and with `cuts` takes them out of the page, except those it needs. */
  copy: (cuts?: boolean) => Promise<void>;
  /** Whether the page may have one of the copied blocks. */
  canPaste: () => boolean;
  /** Puts the copied blocks after the selected ones, else after the part with the caret, else last. */
  paste: () => Promise<void>;
  /** Puts a new block after the selected ones, else after the part with the caret, else last. Without it the page has no place for one. */
  insert?: (block: Record<string, any>) => Promise<boolean>;
  /** The types of the page's blocks. */
  types: () => string[];
  /** Takes the selected blocks out of the page, except those it needs. */
  remove: () => void;
  /** The element over the page that the blocks' checkboxes are drawn in. */
  layer: HTMLElement;
  destroy: () => void;
};

const PLACES = ['heading', 'lead', 'intro', 'text', 'end'] as const;
type Picked = 'image' | 'date';
type Step = { undo: () => void; redo: () => void; joins?: boolean | number };

const FRAME_STYLE = `
[contenteditable] { outline: none; white-space: pre-wrap; overflow-wrap: break-word; }
[contenteditable='false']:not(pre) { white-space: normal; }
[contenteditable] :is(ol, ul):not([data-spread='true'], :has(> [data-spread='true'])) > li > p { margin-block: 0; }
[contenteditable] img:not([src]) { display: inline; margin: 0; }
[data-editor='image'], [data-editor='date'] { cursor: pointer; }
[data-editor='image'], [data-editor='blocks'] { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
[data-editor='blocks'] { position: absolute; top: 0; left: 0; z-index: 1; }
[data-dragged], section:has([data-dragged]) { position: relative; z-index: 1; overflow: visible; }
`;

const boxesOf = (dom: HTMLElement): HTMLElement[] =>
  dom.style.display === 'contents' ? [...dom.children].flatMap((child) => boxesOf(child as HTMLElement)) : dom.offsetHeight ? [dom] : [];

const around = (places: Place[]): Place => ({
  top: Math.min(...places.map(({ top }) => top)),
  bottom: Math.max(...places.map(({ bottom }) => bottom)),
  left: Math.min(...places.map(({ left }) => left)),
  right: Math.max(...places.map(({ right }) => right)),
});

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
 * `rows` the page's blocks by ID, which get the copies that are made, `kindOf` what a block is, `template` which blocks the page needs, `showTop` draws a post's image and date, `onChange` hears what the page
 * holds after each change, `notify` shows a message, and `keepImages` puts the new images in copied blocks in the site's files. */
export async function startTyping(
  doc: Document,
  page: Record<string, any>,
  rows: Map<string, Record<string, any>>,
  kindOf: (id: string) => Kind,
  template: Template | undefined,
  draw: (source: string) => Promise<DocumentFragment>,
  showTop: (top: PostTop) => void,
  onChange: (typed: Typed) => void,
  notify: (message: { text: string; error?: boolean }) => void,
  keepImages: (copied: Record<string, any>[]) => Promise<void>,
): Promise<Typing> {
  startBlocks(doc.body);
  const editor = textEditor().use(checkMarks(checkIcon));
  await editor.remove([createCodeBlockInputRule, insertHrInputRule, insertImageInputRule, insertTableInputRule].flat());
  await editor.create();
  const { ctx } = editor;
  const placeOf = (mark: string) => doc.querySelector<HTMLElement>(`[data-editor="${mark}"]`);
  const text = pageText(page, new Set(PLACES.filter(placeOf)), (id) => isHeldRow(rows.get(id)), ctx, markdownNow);
  const regions = placeOf('text') ? text.regions : [];
  const docsAtStart = Object.fromEntries(regions.map(({ mark, doc }) => [mark, doc]));
  const kinds = new Map(text.blocks(docsAtStart).map(({ id }) => [id!, kindOf(id!)]));
  const nameOf = (id: string) => kinds.get(id)!.name;

  const drawn = new Map<string, DocumentFragment>();
  const partOf = (source: string) => draw(parseMarker(source) ? source : [source, ...text.definitions].join('\n\n'));
  const drawPart = async (source: string) => drawn.set(source, await partOf(source));
  await Promise.all([...new Set(regions.flatMap((region) => keptIn(region.doc)))].map(drawPart));
  const copyOf = (source: string) => doc.importNode(drawn.get(source)!, true);
  const fixed = (node: Node) => {
    const { source } = node.attrs;
    const shown = drawn.get(source);
    const nodes = copyOf(source);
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
    startBlocks(dom);
    return { dom, ignoreMutation: () => true, update: (next: Node) => next.sameMarkup(node) && drawn.get(source) === shown };
  };
  const drawnParts = new Plugin({
    props: {
      decorations: (state) => {
        const parts: Decoration[] = [];
        state.doc.descendants((node, pos) => {
          const { source } = node.attrs;
          if (node.type.name === 'section' && drawn.get(source)?.firstChild)
            parts.push(Decoration.widget(pos + 1, () => copyOf(source).firstChild!, { side: -1, key: source }));
          if (node.type.name === 'fixed') parts.push(Decoration.node(pos, pos + node.nodeSize, {}, { drawn: drawn.get(source) }));
          return node.type.name === 'section';
        });
        return DecorationSet.create(state.doc, parts);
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
      : [quotes(), ...shared, ...(mark === 'lead' ? [] : [...shortcuts, lowerHeadings(topLevel), drawnParts]), history()];

  const views: EditorView[] = [];
  const done: Step[] = [];
  const undone: Step[] = [];
  let active: EditorView | null = null;
  let replays = false;
  let selected: Typed['selected'] = null;
  let picked: Picked | null = null;
  let chosen: string[] = [];
  let blocks: Typed['blocks'] = [];
  let lift: (ReturnType<typeof liftParts> & { ids: string[]; by: number; isDropped?: boolean }) | null = null;
  let stands: Typed['chosen'] = null;
  let actions: ReturnType<typeof actionsNow> | null = null;
  let now: { name: string; text: string | undefined };
  let top: PageFields = { image: page.image, datePublished: page.datePublished, description: page.description };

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
    return {
      ...around([view.coordsAtPos(from), view.coordsAtPos(to)]),
      marks: [...['strong', 'emphasis'].filter((mark) => hasMark(view.state, mark)), ...(link ? ['link'] : [])],
    };
  };
  const layer = doc.createElement('div');
  layer.dataset.editor = 'blocks';
  const viewOf = (mark: string) => views[regions.findIndex((region) => region.mark === mark)];
  const docs = () => Object.fromEntries(regions.map(({ mark }, at) => [mark, views[at].state.doc]));
  const boxesOfBlock = ({ mark, to }: { mark: string; to: number }) => boxesOf(viewOf(mark).nodeDOM(to - 1) as HTMLElement);
  const blocksNow = (): Typed['blocks'] => {
    const from = layer.getBoundingClientRect();
    return text.blocks(docs()).flatMap((block) => {
      const { id } = block;
      const boxes = boxesOfBlock(block);
      if (!boxes.length) return [];
      const { top, bottom, left, right } = around(boxes.map((el) => el.getBoundingClientRect()));
      const place = { top: top - from.top, bottom: bottom - from.top, left: left - from.left, right: right - from.left };
      return [{ id: id!, name: nameOf(id!), selected: chosen.includes(id!), ...place }];
    });
  };
  const typesNow = () => blockIdsOf(text.page(docs())).map((id) => (kinds.get(id) ?? kindOf(id)).type);
  const onPage = () => text.blocks(docs()).map(({ id }) => ({ id: id!, ...kinds.get(id!)! }));
  const copyable = () =>
    onPage()
      .map(({ id }) => id)
      .filter((id) => chosen.includes(id) && isBlockRow(rows.get(id)));
  const cuttable = () => removal(onPage(), copyable(), template).removed;
  const isLocked = (id: string) => !!template?.locked?.includes(kinds.get(id)!.type!);
  const planOf = (ids: string[], by: number) => text.move(docs(), ids, by, isLocked);
  const whyNot = (by: -1 | 0 | 1) => {
    const plan = planOf(chosen, by);
    if (plan.ok) return undefined;
    if (plan.why === 'edge') return t.text[by < 0 ? 'moveAtTop' : 'moveAtBottom'];
    if (plan.why === 'apart') return t.text.moveApart;
    return chosen.some(isLocked) ? t.text.stuckLocked : t.text.moveLocked;
  };
  const actionsNow = () => {
    const here = onPage();
    const { removed, kept } = removal(here, chosen, template);
    return {
      stuck: whyNot(0),
      up: whyNot(-1),
      down: whyNot(1),
      canCopy: copyable().length > 0,
      canCut: cuttable().length > 0,
      canDuplicate: chosen.length === 1 && copyable().length === 1 && allowsAnother(typesNow(), kinds.get(chosen[0])!.type, template),
      removed: removed.map(nameOf),
      kept: kept.map(nameOf),
    };
  };
  const chosenIn = (): Typed['chosen'] => {
    const all = blocks.filter((block) => block.selected);
    if (!all.length || !actions) return null;
    const from = layer.getBoundingClientRect();
    const { top, bottom, left, right } = around(all);
    return {
      top: from.top + top,
      bottom: from.top + bottom,
      left: from.left + left,
      right: from.left + right,
      ...actions,
    };
  };
  const read = () => {
    const { name, text: typed } = text.page(docs());
    now = { name, text: typed };
  };
  const tellPlaces = () => {
    if (doc.body.inert) return;
    selected = active && selectedIn(active);
    if (!lift) stands = chosenIn();
    onChange({
      ...now,
      ...top,
      canUndo: done.length > 0,
      canRedo: undone.length > 0,
      selected,
      picked: picked && { mark: picked, place: placeOf(picked)!.getBoundingClientRect() },
      blocks,
      dragging: !!lift,
      chosen: stands,
    });
  };
  const tell = () => {
    if (doc.body.inert) return;
    if (!lift) {
      blocks = blocksNow();
      actions = chosen.length ? actionsNow() : null;
    }
    tellPlaces();
  };
  const change = (view: EditorView, allows: Region['allows'], tr: Transaction) => {
    const { state } = view.state.applyTransaction(tr);
    if (!replays && !state.doc.eq(view.state.doc) && !allows(state.doc, view.state.doc)) return view.updateState(view.state);
    const before = view.state;
    view.updateState(state);
    if (replays || views.length < regions.length) return;
    if (undoDepth(state) !== undoDepth(before)) {
      record({ undo: () => replay(view, undo), redo: () => replay(view, redo) });
    }
    if (!state.doc.eq(before.doc)) read();
    tell();
  };
  const quietly = (run: () => void) => {
    replays = true;
    run();
    replays = false;
  };
  const replay = (view: EditorView, run: typeof undo) => {
    quietly(() => run(view.state, view.dispatch));
    view.focus();
  };
  const tellNotMoved = (ids: string[]) =>
    announce(ids.length === 1 ? t.text.blockNotMoved(nameOf(ids[0])) : t.text.blocksNotMoved(ids.length));
  /** Ends a drag at once. Gives whether that put back blocks that weren't dropped yet. */
  const land = () => {
    if (!lift || !doc.defaultView) return false;
    const { ids, isDropped } = lift;
    lift.land();
    lift = null;
    tell();
    if (!isDropped) tellNotMoved(ids);
    return !isDropped;
  };
  const step = (from: Step[], to: Step[], run: 'undo' | 'redo') => {
    if (land()) return;
    const last = from.pop();
    if (!last) return;
    last[run]();
    to.push(last);
    const here = onPage().map(({ id }) => id);
    chosen = chosen.filter((id) => here.includes(id));
    read();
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
  const putTop = (next: PageFields) => {
    top = next;
    showTop(top);
  };
  const record = (step: Step) => {
    const last = done.at(-1);
    if (step.joins && last?.joins === step.joins) last.redo = step.redo;
    else done.push(step);
    undone.length = 0;
  };
  const edit = (change: PageFields, joins: boolean | number = false) => {
    const before = top;
    const redoes = () => putTop({ ...before, ...change });
    record({ joins, undo: () => putTop(before), redo: redoes });
    redoes();
    tell();
  };
  const pick = (mark: Picked | null) => {
    if (picked === mark) return;
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
    picked = mark;
    if (mark) chosen = [];
    const last = done.at(-1);
    if (last) last.joins = false;
    tell();
  };

  const select = (ids: string[]) => {
    if (!ids.length && !chosen.length) return;
    chosen = ids;
    if (ids.length) {
      pick(null);
      active?.dom.blur();
    }
    tell();
  };
  const show = (ids: string[], block: ScrollLogicalPosition = 'nearest') => {
    const first = text.blocks(docs()).find(({ id }) => ids.includes(id!));
    if (!first) return;
    const dom = viewOf(first.mark).nodeDOM(first.to - 1) as HTMLElement;
    (dom.style.display === 'contents' ? dom.firstElementChild : dom)?.scrollIntoView({ block });
  };
  const make = (plan: Change, ids: string[]) => {
    const marks = [...plan.cuts.map(({ mark }) => mark), ...(plan.into ? [plan.into] : [])];
    const changes = Object.fromEntries(marks.map((mark) => [mark, viewOf(mark).state.tr]));
    makeChange(plan, changes);
    const again = (run: typeof undo) => () => {
      quietly(() => Object.keys(changes).forEach((mark) => run(viewOf(mark).state, viewOf(mark).dispatch)));
      show(ids);
    };
    quietly(() =>
      Object.entries(changes).forEach(([mark, tr]) => {
        const view = viewOf(mark);
        view.dispatch(closeHistory(tr));
        view.dispatch(closeHistory(view.state.tr));
      }),
    );
    record({ undo: again(undoNoScroll), redo: again(redoNoScroll) });
    show(ids);
    read();
    tell();
  };
  const isOff = () => doc.body.inert || !doc.defaultView;
  let drawing: Promise<unknown> = Promise.resolve();
  const drawRow = async (row: Record<string, any>) => {
    const id = row['@id'];
    const source = `::block{#${id}}`;
    rows.set(id, row);
    kinds.set(id, kindOf(id));
    const turn = drawing.catch(() => {}).then(() => (rows.get(id) === row ? partOf(source) : null));
    drawing = turn;
    const part = await turn;
    if (!part || !doc.defaultView || rows.get(id) !== row) return;
    land();
    drawn.set(source, part);
    views.forEach((view) => view.updateState(view.state));
    tell();
  };
  const putRow = (row: Record<string, any>) => void drawRow(row).catch((e: Error) => notify({ text: e.message, error: true }));
  const changeBlock = (row: Record<string, any>, joins: number) => {
    const before = rows.get(row['@id'])!;
    const again = (each: Record<string, any>) => () => {
      putRow(each);
      show([each['@id']]);
    };
    record({ joins, undo: again(before), redo: again(row) });
    putRow(row);
    tellPlaces();
  };
  const tellMoved = (ids: string[], by: number, { place, of }: { place: number; of: number }) =>
    announce(ids.length === 1 ? t.text.blockMoved(nameOf(ids[0]), place, of) : t.text.blocksMoved(ids.length, by < 0));
  const move = (by: -1 | 1) => {
    if (land()) return;
    const plan = planOf(chosen, by);
    if (!plan.ok) return;
    make(plan, chosen);
    tellMoved(chosen, by, plan);
  };
  const homeAt = (mark: string, pos: number) => {
    if (mark === 'intro') return placeOf('intro')!.closest('section') ?? undefined;
    const $pos = viewOf(mark).state.doc.resolve(pos);
    return $pos.depth ? (viewOf(mark).nodeDOM($pos.before()) as HTMLElement) : undefined;
  };
  const partsNow = () =>
    text.places(docs()).map(({ mark, from, to, id, gap }) => {
      const view = viewOf(mark);
      const boxes: HTMLElement[] = [];
      view.state.doc.nodesBetween(from, to, (_, pos) => {
        if (pos >= from) boxes.push(...boxesOf(view.nodeDOM(pos) as HTMLElement));
        return pos < from;
      });
      return { boxes, home: homeAt(mark, to), gap, locked: !!id && isLocked(id) };
    });
  const pickUp = (ids: string[]) => {
    if (isOff()) return;
    const plan = planOf(ids, 0);
    if (!plan.ok) return;
    active?.dom.blur();
    lift = { ...liftParts(partsNow(), plan.first, plan.last, layer), ids, by: 0 };
    blocks = blocks.map((block) => ({ ...block, dragged: ids.includes(block.id) || undefined }));
    tellPlaces();
  };
  const follow = (dy: number) => {
    if (!lift) return;
    lift.follow(dy);
    const by = lift.steps(dy);
    if (by === lift.by) return;
    const plan = planOf(lift.ids, by);
    if (!plan.ok) return;
    lift.by = by;
    lift.makeRoom(plan.after, homeAt(plan.into, plan.at));
  };
  const drop = async (cancelled: boolean) => {
    if (!lift) return;
    const own = lift;
    own.isDropped = true;
    const { ids, by, settle } = own;
    const plan = planOf(ids, by);
    if (cancelled) tellNotMoved(ids);
    const moves = !cancelled && by && plan.ok;
    await settle(
      moves
        ? () => {
            make(plan, ids);
            select(ids);
            tellMoved(ids, by, plan);
            return text
              .blocks(docs())
              .filter(({ id }) => ids.includes(id!))
              .flatMap(boxesOfBlock);
          }
        : undefined,
    );
    if (lift === own) land();
  };
  /** Lets blocks be dragged by `root`, in the page or around its frame, which can be drawn smaller than the page is. */
  const drags = (root: HTMLElement, grip: DragOptions['grip'], idsOf: (id: string) => string[]) => {
    const view = doc.defaultView!;
    const frame = view.frameElement as HTMLElement;
    const isInside = root.ownerDocument === doc;
    let scale = 1;
    return dragGesture(
      root,
      {
        grip: (target) => {
          land();
          return isOff() ? null : grip(target);
        },
        lift: (id) => {
          pickUp(idsOf(id));
          if (!isInside) scale = frame.getBoundingClientRect().width / frame.offsetWidth;
          return {
            at: () => view.scrollY * scale,
            by: (step) => lift && view.scrollBy(0, step / scale),
            bounds: () => (isInside ? { top: 0, bottom: view.innerHeight } : frame.getBoundingClientRect()),
          };
        },
        follow: (_, dy) => follow(dy / scale),
        drop,
      },
      [window, view],
    );
  };
  const handle = (button: HTMLElement) =>
    drags(
      button,
      () => ({ id: chosen[0], handle: true }),
      () => chosen,
    );
  const remove = (ids = chosen) => {
    land();
    const { removed } = removal(onPage(), ids, template);
    if (isOff() || !removed.length) return;
    chosen = chosen.filter((id) => !removed.includes(id));
    make(text.remove(docs(), removed), removed);
    announce(removed.length === 1 ? t.text.blockRemoved(nameOf(removed[0])) : t.text.blocksRemoved(removed.length));
  };
  const keepRows = (made: Record<string, any>[]) => made.forEach((row) => rows.set(row['@id'], row));
  /** Puts the blocks `ids` after those that `behind` gives, and selects them. */
  const put = async (ids: string[], behind: () => string[] | null) => {
    ids.forEach((id) => kinds.set(id, kindOf(id)));
    await Promise.all(ids.map((id) => drawPart(`::block{#${id}}`)));
    land();
    const after = behind();
    if (isOff() || !after) return false;
    const caret = active && { mark: regions[views.indexOf(active)].mark, pos: active.state.selection.head };
    const plan = text.insert(docs(), ids, after, caret ?? undefined);
    make(plan, ids);
    show(ids, 'start');
    select(ids);
    const all = onPage();
    announce(
      ids.length === 1
        ? t.text.blockAdded(nameOf(ids[0]), all.findIndex(({ id }) => id === ids[0]) + 1, all.length)
        : t.text.blocksAdded(ids.length),
    );
    return true;
  };
  const duplicate = async () => {
    const [id] = chosen;
    const [, ...made] = withOwnBlocks([{ text: `::block{#${id}}`, creativeWorkStatus: page.creativeWorkStatus }], {
      own: new Set(),
      rowOf: (each) => rows.get(each),
      newId,
    });
    keepRows(made);
    await put([made.at(-1)!['@id']], () => (onPage().some((block) => block.id === id) ? [id] : null));
  };
  const copy = async (write: (text: string) => void | Promise<void>, cuts = false) => {
    const ids = cuts ? cuttable() : copyable();
    const lines = ids.map((id) => `::block{#${id}}`).join('\n\n');
    const copied = { text: lines, rows: newRowsOf({ text: lines }, {}, rows, rows) };
    try {
      await write(lines);
      await keepImages(copied.rows);
      keepCopied(copied);
    } catch {
      return notify({ text: t.text.blocksNotCopied, error: true });
    }
    const here = onPage().map(({ id }) => id);
    if (cuts) remove(ids.filter((id) => here.includes(id)));
    if (ids.every((id) => chosen.includes(id))) notify({ text: t.text.blocksCopied(ids.length) });
  };
  const canPaste = () => {
    const copied = copiedBlocks();
    if (!copied) return false;
    const types = typesNow();
    const ids = blockIdsOf({ text: copied.text });
    return copied.rows.some((row) => ids.includes(row['@id']) && allowsAnother(types, editorTypeOf(row), template));
  };
  const pasteNow = async () => {
    const copied = copiedBlocks();
    if (!copied) return;
    const held = new Map(copied.rows.map((row) => [row['@id'], row]));
    const places = placesIn([...rows.values()]);
    const here = withInside(blockIdsOf(text.page(docs())), places);
    const [placed, ...made] = withOwnBlocks([{ text: copied.text, creativeWorkStatus: page.creativeWorkStatus }], {
      own: new Set([...withInside([...kinds.keys()], places)].filter((id) => !here.has(id))),
      rowOf: (id) => rows.get(id) ?? held.get(id),
      newId,
    });
    keepRows([...copied.rows.filter((row) => !isBlockRow(row) && !rows.has(row['@id'])), ...made]);
    const types = typesNow();
    const refused: string[] = [];
    const ids = blockIdsOf(placed).filter((id) => {
      const { type, name } = kindOf(id);
      const fits = allowsAnother(types, type, template);
      if (fits) types.push(type);
      else refused.push(name);
      return fits;
    });
    if (ids.length) await put(ids, () => chosen);
    if (refused.length) notify({ text: t.text.blocksNotPasted([...new Set(refused)]), error: true });
  };
  let pasting = Promise.resolve();
  const paste = () => (pasting = pasting.then(pasteNow).catch((e: Error) => notify({ text: e.message, error: true })));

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
  doc.body.append(layer);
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
            chosen = [];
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
  for (const mark of picks)
    placeOf(mark)!.addEventListener('click', (e) => {
      if (mark !== 'image' || !isTap((e as PointerEvent).pointerType)) pick(mark);
    });
  const endHold =
    picks.includes('image') &&
    dragGesture(placeOf('image')!, {
      grip: () => (isOff() || picked === 'image' ? null : { id: 'image', handle: false }),
      lift: () => {
        pick('image');
        return { at: () => 0, by: () => {}, bounds: () => ({ top: -Infinity, bottom: Infinity }) };
      },
      follow: () => {},
      drop: () => {},
    });
  doc.addEventListener('pointerdown', ({ target }) => picked && !placeOf(picked)!.contains(target as Element) && pick(null));
  const moved = () => !lift && (selected || picked || chosen.length) && tellPlaces();
  doc.addEventListener('scroll', moved, { passive: true });
  doc.addEventListener('load', tell, { capture: true });
  const sizes = new ResizeObserver(() => lift || tell());
  for (const place of [doc.body, ...mounts, ...picks.map((mark) => placeOf(mark)!)]) sizes.observe(place);
  const isForPage = (e: Event) =>
    !e.defaultPrevented &&
    !doc.body.inert &&
    doc.defaultView!.frameElement!.checkVisibility() &&
    !(e.target as Element).closest('input:not([type=checkbox]), textarea, dialog, [data-side-sheet-container]');
  const onClipboard = (e: ClipboardEvent) => {
    const { clipboardData } = e;
    if (!clipboardData || !isForPage(e)) return;
    if (e.type === 'paste') {
      const lines = clipboardData.getData('text/plain').replaceAll('\r', '');
      if (lines === copiedBlocks()?.text) void paste();
      else if (/^(::block\{#[^}]+\}\s*)+$/.test(lines)) notify({ text: t.text.blocksNotHere, error: true });
      else return;
    } else {
      const cuts = e.type === 'cut';
      if (!(cuts ? cuttable() : copyable()).length) return;
      void copy((lines) => clipboardData.setData('text/plain', lines), cuts);
    }
    e.preventDefault();
  };
  const onKey = (e: KeyboardEvent) => {
    if (!isForPage(e)) return;
    const by = pressed(e, 'Alt+ArrowUp') ? -1 : pressed(e, 'Alt+ArrowDown') ? 1 : 0;
    if (e.key === 'Escape') {
      pick(null);
      select([]);
    } else if (by && chosen.length) {
      e.preventDefault();
      move(by);
    } else undoes(e);
  };
  const endPress = drags(
    layer,
    (target) => {
      const id = target.closest<HTMLElement>('[data-block]')?.dataset.block;
      return id ? { id, handle: false } : null;
    },
    (id) => {
      const moved = chosen.includes(id) && planOf(chosen, 0).ok ? chosen : [id];
      if (!chosen.includes(id)) select([...chosen, id]);
      return moved;
    },
  );
  const clipboardEvents = regions.length ? (['copy', 'cut', 'paste'] as const) : [];
  for (const place of [doc, document]) {
    place.addEventListener('keydown', onKey);
    for (const type of clipboardEvents) place.addEventListener(type, onClipboard, { capture: true });
  }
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
    change: changeBlock,
    closePicked: () => pick(null),
    select,
    move,
    handle,
    land,
    duplicate,
    copy: (cuts) => copy((lines) => navigator.clipboard.writeText(lines), cuts),
    canPaste,
    paste,
    insert: regions.length
      ? (block) => {
          keepRows([block]);
          return put([block['@id']], () => chosen);
        }
      : undefined,
    types: () => typesNow().flatMap((type) => type ?? []),
    remove: () => remove(),
    layer,
    destroy: () => {
      sizes.disconnect();
      endPress();
      if (endHold) endHold();
      document.removeEventListener('keydown', onKey);
      for (const type of clipboardEvents) document.removeEventListener(type, onClipboard, { capture: true });
      views.forEach((view) => view.destroy());
      void editor.destroy();
    },
  };
}
