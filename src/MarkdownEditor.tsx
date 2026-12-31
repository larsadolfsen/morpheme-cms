import {
  type CSSProperties,
  forwardRef,
  type MouseEvent as ReactMouseEvent,
  type Ref,
  useEffect,
  useLayoutEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { editorViewCtx, type Editor } from '@milkdown/kit/core';
import type { CmdKey } from '@milkdown/kit/core';
import type { Ctx } from '@milkdown/kit/ctx';
import {
  hrSchema,
  imageSchema,
  insertImageCommand,
  toggleEmphasisCommand,
  toggleStrongCommand,
  turnIntoTextCommand,
  wrapInBlockquoteCommand,
  wrapInBulletListCommand,
  wrapInHeadingCommand,
  wrapInOrderedListCommand,
} from '@milkdown/kit/preset/commonmark';
import { history, redoCommand, undoCommand } from '@milkdown/kit/plugin/history';
import { closeHistory, undo as undoHistory } from '@milkdown/kit/prose/history';
import { clipboard } from '@milkdown/kit/plugin/clipboard';
import { $prose, $view, callCommand } from '@milkdown/kit/utils';
import { Fragment } from '@milkdown/kit/prose/model';
import type { Mark, Node } from '@milkdown/kit/prose/model';
import { Decoration, DecorationSet, type EditorView } from '@milkdown/kit/prose/view';
import { NodeSelection, Plugin, PluginKey, Selection, TextSelection, type EditorState } from '@milkdown/kit/prose/state';
import { liftListItem } from '@milkdown/kit/prose/schema-list';
import { lift } from '@milkdown/kit/prose/commands';
import { listKindOf, styleOf } from './editor/data/settings/styleKind.mjs';
import { listRows, styleRows } from './editor/data/settings/styleMenu.mjs';
import { planBar } from './textBar.mjs';
import { sizeListText, sizeOfList } from './editor/data/lists/listSize.mjs';
import { copyOfBlock, pastedCopies } from './blockCopy';
import { HTML, insertBlock, makeEditor, markdownOf, partsOf, siteBlockSchema, spacing } from './markdown.mjs';
import { firstHeading, topHeadings } from './editor/page-editor/firstHeading.mjs';
import { h1Of, h1TextOf, h1Written } from './editor/page-editor/titleH1.mjs';
import { headingChoices } from '../lib/heading-levels.mjs';
import { TEXT_COLORS, colorClass } from '../lib/text-colors.mjs';
import { sectionAttrs, sectionHeading, sectionSettingsOf, setSection } from './sectionState.mjs';
import { checkMarks } from './checkMarks.mjs';
import { sectionFrame } from './sectionFrame';
import { IMAGE, reachField, type BlockAsk, type EditFocus, type LiveBlock, type RowSpec, type SheetTarget } from './BlockDialog';
import { cropView } from './editor/blocks/fields/CropView';
import { Icon } from './icon';
import { aspectProp, layoutOf, ratioProp } from './standard/carousel/view';
import { entryMediaOf } from './standard/cardItems/logic.mjs';
import { askLink } from './editor/blocks/fields/LinkSheet';
import { Menu, MenuDivider, MenuItem } from '@theme/ui/Menu';
import Toolbar from '@theme/ui/Toolbar';
import Button from '@theme/ui/Button';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import { atLeastNow } from './editor/components/atLeastNow';
import { ariaShortcut, shortcutText } from './editor/shell/shortcuts';
import { editsInPanel, liveSheet } from './editor/shell/sheetPlacement.mjs';
import { mapRange, stepOf } from './liveSheet.mjs';
import { shownAt } from './images';
import { cropStyle, joinPicture, splitPicture } from '../lib/crop.mjs';
import { describe, htmlBlock, type BlockData, type BlockProps } from './blocks';
import { FromLine, RowsFromList } from './InlineList';
import { columnSpanOf } from './standard/columnSpan';
import { typedInPlace } from './typedInPlace.mjs';
import type { Change, Focus, Item as Row } from './InlineItems';
import { leaveOut } from './pageEmptyRows';
import { addAt, isEmptyRow, moveBy, setField, withoutEmpty } from './inlineRows.mjs';
import { addColumnAt, addRowAt, removeColumnAt, removeRowAt, trimmed } from './inlineGrid.mjs';
import { chosenAlign, columnAddedAt, columnRemovedAt, columnsCut, withAlign } from './standard/table/logic.mjs';
import { editorRows } from './standard/rows/view';
import { hasEntryMode } from './standard/dynamicFields';
import { fromLine, listPageOf } from './standard/rows/fields';
import { sourceOf, withPart } from './standard/rows/rows.mjs';
import { rowParts } from './standard/rows/view';
import { barIcons, type BarAction } from './contextualMenu';
import { blockBar, blockToolIds, splitRow, type BlockBarState, type CardRow } from './blockBar';
import './blockRow';
import { aboutUnknown, preview } from './editor/data/blocks/registry';
import { leaveTo } from './editor/shell/FormFrame';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { announce } from '../lib/announce';
import { actions, changeToActions } from './editor/data/settings/actions';
import { editorCtx } from './editor/shell/editorCtx';
import { textActions, type TextApi, type TextLabels } from './textActions';
import { siteSnackbar } from './siteSnackbar';
import { changeTo, targets } from '../lib/changeTo.mjs';
import { t } from './i18n';
import { inTransition, motionReduced, motionTiming } from '../lib/motion';
import { barSlideKind } from './editor/shell/barMotion.mjs';
import { caretScrollStep } from './caretScroll.mjs';
import { dragSteps, limitSteps } from '@theme/behaviors/sortable/blockDrag.mjs';
import { blockHandleIcon, blockMarkIcon, blockSettingsIcon, changeToIcon, duplicateIcon, selectAllBlocksIcon } from './blockHandleIcon';
import { blockSelection } from '@theme/behaviors/selectable/blockSelection';
import { allOf, range } from '@theme/behaviors/selectable/blockSelectionRules.mjs';
import { groupMove, hideChoice, removeChoice } from './editor/page-editor/blockActionRules.mjs';
import { ask } from './ask';
import { canPress, edgeScroll, movedAway } from '@theme/behaviors/long-press/longPressRules.mjs';
import { canLabel, toggleLabel } from './eyebrowState.mjs';
import { AaIcon, CloseIcon, MoreVertIcon, PreviewIcon, SvgFile, ViewOnSiteIcon, materialIcon, type IconComponent } from './icon';
import { editElsewhereIcon, settingsHereIcon } from './editor/data/settings/meaningIcons';
import eyeIcon from 'virtual:icon/visibility';
import eyeSlashIcon from 'virtual:icon/visibility_off';
import arrowUpIcon from 'virtual:icon/arrow_upward';
import arrowDownIcon from 'virtual:icon/arrow_downward';
import trashIcon from 'virtual:icon/delete';
import checkIcon from 'virtual:icon/check';
import { AddBlockIcon, BodyA1Icon, BodyA2Icon, BodyA3Icon, TextLargeIcon, TextMediumIcon, TextSmallIcon } from './editor/icons';
import '@milkdown/kit/prose/view/style/prosemirror.css';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { svgHtml } from '../lib/svg.mjs';

export type MarkdownHandle = {
  markdown: () => string | null;
  parts: () => ReturnType<typeof partsOf> | null;
  h1: () => string | null | undefined;
  setH1: (text: string) => void;
  bare: () => boolean;
  showBlock: (at: number) => void;
  removeEmptyRows: (at?: number) => void;
};

type Props = {
  value: string;
  onChange: () => void;
  addImage?: () => Promise<string | null>;
  blocks?: BlockAsk;
  sheet?: BlockAsk;
  short?: boolean;
  h1?: boolean;
  startFocused?: boolean;
  onH1?: (now: string | null, before: string | null) => void;
  looks?: (items: LookItem[]) => (string | null)[];
  sections?: boolean;
  frame?: boolean;
  onPreview?: () => void;
  viewOnSite?: string;
};

export type LookItem = { kind: 'block'; type: string } | { kind: 'heading' | 'gap' | 'other' } | { kind: 'p'; image: boolean };

const lookItem = (node: Node): LookItem =>
  node.type.name === 'siteBlock'
    ? { kind: 'block', type: node.attrs.type }
    : node.type.name === 'heading' && node.attrs.level === 2
      ? { kind: 'heading' }
      : node.type.name !== 'paragraph'
        ? { kind: 'other' }
        : node.content.size === 0
          ? { kind: 'gap' }
          : { kind: 'p', image: node.content.content.some((n) => n.type.name === 'image') };

const isGap = (node: Node) => node.type.name === 'paragraph' && node.content.size === 0;

const isCard = (node: Node | null | undefined) => !!node && (node.type.name === 'siteBlock' || node.type.name === 'image');

function nextToCard(state: EditorState, back: boolean) {
  const { selection } = state;
  if (selection instanceof NodeSelection) return isCard(selection.node);
  if (!selection.empty) return false;
  const $pos = selection.$from;
  if (isCard(back ? $pos.nodeBefore : $pos.nodeAfter)) return true;
  if ($pos.parentOffset !== (back ? 0 : $pos.parent.content.size)) return false;
  const next = $pos.node(-1).maybeChild($pos.index(-1) + (back ? -1 : 1));
  return isCard(next) || isCard(back ? next?.lastChild : next?.firstChild);
}

const cardDeletes = $prose(
  () =>
    new Plugin({
      props: {
        handleDOMEvents: {
          beforeinput: (view, event) => {
            const back = /^delete\w*Backward$/.test(event.inputType);
            if (!back && !/^delete\w*Forward$/.test(event.inputType)) return false;
            if (!nextToCard(view.state, back)) return false;
            event.preventDefault();
            const key = new KeyboardEvent('keydown', { key: back ? 'Backspace' : 'Delete', keyCode: back ? 8 : 46 });
            view.someProp('handleKeyDown', (f) => f(view, key));
            return true;
          },
        },
      },
    }),
);

const gapHere = $prose(
  () =>
    new Plugin({
      props: {
        decorations: ({ doc, selection: { $from, empty } }) =>
          empty && $from.depth === 1 && isGap($from.parent)
            ? DecorationSet.create(doc, [Decoration.node($from.before(), $from.after(), { class: 'mo-editor-gap-here' })])
            : null,
      },
    }),
);

const keepCaret = $prose(
  () =>
    new Plugin({
      props: {
        handleScrollToSelection: (view) => {
          const { selection } = view.state;
          const node = selection instanceof NodeSelection ? view.nodeDOM(selection.from) : null;
          if (!(selection instanceof TextSelection) && !(node instanceof HTMLElement)) return false;
          for (let box = view.dom.parentElement; box && box !== document.body && box !== document.documentElement; box = box.parentElement)
            if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return false;
          const rect = node instanceof HTMLElement ? node.getBoundingClientRect() : view.coordsAtPos(selection.head);
          if (!rect.top && !rect.bottom) return false;
          const tools = document.querySelector<HTMLElement>('.mo-editor-tools-bar')?.getBoundingClientRect();
          const save = document.querySelector<HTMLElement>('.mo-editor-save-bar')?.getBoundingClientRect();
          const top = tools && tools.bottom > 0 ? tools.bottom : 0;
          const screen = window.visualViewport?.height ?? window.innerHeight;
          const bottom = save && save.top > top ? Math.min(save.top, screen) : screen;
          const by = caretScrollStep({ rectTop: rect.top, rectBottom: rect.bottom, top, bottom });
          if (by) window.scrollBy({ top: by, behavior: 'instant' });
          return true;
        },
      },
    }),
);

const tapBelow = $prose(
  () =>
    new Plugin({
      props: {
        handleDOMEvents: {
          click: (view, event) => {
            if (event.target !== view.dom) return false;
            const { doc, schema } = view.state;
            const y = (event as MouseEvent).clientY;
            const sections = (node: Node) => node.type.name === 'heading' && node.attrs.level <= 2;
            let hit: { node: Node; pos: number; next: Node | null } | null = null;
            doc.forEach((node, pos, i) => {
              const dom = view.nodeDOM(pos);
              if (dom instanceof HTMLElement && dom.getBoundingClientRect().bottom <= y) hit = { node, pos, next: doc.maybeChild(i + 1) };
            });
            const at = hit as { node: Node; pos: number; next: Node | null } | null;
            if (!at) return false;
            let h2 = false;
            doc.forEach((node) => void (h2 ||= node.type.name === 'heading' && node.attrs.level === 2));
            if (at.next ? !sections(at.next) : !h2) {
              if (at.next || !at.node.isTextblock) return false;
              view.dispatch(
                view.state.tr.setSelection(Selection.near(view.state.doc.resolve(at.pos + at.node.nodeSize - 1), -1)).scrollIntoView(),
              );
              view.focus();
              event.preventDefault();
              return true;
            }
            let tr = view.state.tr;
            let free = at.pos + 1;
            if (!isGap(at.node)) {
              free = at.pos + at.node.nodeSize + 1;
              tr = tr.insert(at.pos + at.node.nodeSize, schema.nodes.paragraph.create()).setMeta('addToHistory', false);
            }
            view.dispatch(tr.setSelection(Selection.near(tr.doc.resolve(free), -1)).scrollIntoView());
            view.focus();
            event.preventDefault();
            return true;
          },
        },
      },
    }),
);

type CardItem = {
  icon: string;
  label: string;
  action: (keyboard: boolean) => void;
  danger?: boolean;
  row?: 'up' | 'down' | 'visibility' | 'settings';
};

function neighbour(doc: Node, i: number, by: -1 | 1) {
  let j = i + by;
  while (doc.maybeChild(j) && isGap(doc.child(j))) j += by;
  const next = doc.maybeChild(j);
  return next && !(next.type.name === 'heading' && next.attrs.level === 1) ? j : null;
}

const placeOf = (view: EditorView, pos: number | undefined) => (pos === undefined ? null : view.state.doc.resolve(pos).index(0));

const partDOM = (view: EditorView, k: number) => view.nodeDOM(view.state.doc.resolve(0).posAtIndex(k)) as HTMLElement | null;

function move(view: EditorView, i: number, by: -1 | 1): number | null {
  const { doc } = view.state;
  const j = neighbour(doc, i, by);
  if (j === null) return null;
  const node = doc.child(i);
  const [first, last] = by < 0 ? [j, i] : [i, j];
  const nodes: Node[] = [];
  for (let k = first; k <= last; k++) nodes.push(doc.child(k));
  const tops = new Map<Node, number>();
  doc.forEach((child, _, k) => {
    const top = partDOM(view, k)?.getBoundingClientRect().top;
    if (top !== undefined) tops.set(child, top);
  });
  const $start = doc.resolve(0);
  const from = $start.posAtIndex(first);
  const to = $start.posAtIndex(last) + doc.child(last).nodeSize;
  const tr = view.state.tr.replaceWith(from, to, Fragment.from([nodes[nodes.length - 1], ...nodes.slice(1, -1), nodes[0]]));
  view.dispatch(tr.setSelection(Selection.near(tr.doc.resolve(by < 0 ? from + node.nodeSize : to))));
  let at = -1;
  view.state.doc.forEach((child, _, k) => {
    if (child === node) at = k;
    const was = tops.get(child);
    const el = partDOM(view, k);
    const dy = was === undefined || !el ? 0 : was - el.getBoundingClientRect().top;
    if (el && Math.abs(dy) > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], motionTiming('spatial'));
  });
  if (at < 0) return null;
  const moved = partDOM(view, at);
  requestAnimationFrame(() => moved?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
  return at;
}

type CardHost = HTMLElement & {
  select?: () => void;
  leave?: () => void;
  refresh?: () => void;
  describe?: (focus?: EditFocus) => void;
  activeRow?: () => number | null;
  blockSelected?: () => boolean;
};
function reopen(view: EditorView, k: number) {
  const el = partDOM(view, k);
  const host = (el?.matches('.mo-site-block') ? el : el?.querySelector('.mo-site-block')) as CardHost | null;
  (host?.select ?? host?.refresh)?.call(host);
}

function moveGroup(view: EditorView, plan: Extract<ReturnType<typeof groupMove>, { ok: true }>, by: -1 | 1) {
  const { doc } = view.state;
  const { first, last, past } = plan;
  const [a, b] = by < 0 ? [past, last] : [first, past];
  const nodes: Node[] = [];
  for (let k = a; k <= b; k++) nodes.push(doc.child(k));
  const tops = new Map<Node, number>();
  doc.forEach((child, _, k) => {
    const top = partDOM(view, k)?.getBoundingClientRect().top;
    if (top !== undefined) tops.set(child, top);
  });
  const span = nodes.slice(first - a, last - a + 1);
  const rest = by < 0 ? nodes.slice(0, first - a) : nodes.slice(last - a + 1);
  const $start = doc.resolve(0);
  const from = $start.posAtIndex(a);
  const to = $start.posAtIndex(b) + doc.child(b).nodeSize;
  const before = blockPlaces(doc);
  const ranks = blockSelection.places().map((p) => before.indexOf(p) + (doc.child(past).type.name === 'siteBlock' ? by : 0));
  blockSelection.own(() =>
    view.dispatch(view.state.tr.replaceWith(from, to, Fragment.from(by < 0 ? [...span, ...rest] : [...rest, ...span]))),
  );
  const after = blockPlaces(view.state.doc);
  blockSelection.set(ranks.every((r) => after[r] !== undefined) ? ranks.map((r) => after[r]) : plan.places);
  announce(t.text.blocksMoved(plan.places.length, by < 0));
  view.state.doc.forEach((child, _, k) => {
    const was = tops.get(child);
    const el = partDOM(view, k);
    const dy = was === undefined || !el ? 0 : was - el.getBoundingClientRect().top;
    if (el && Math.abs(dy) > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], motionTiming('spatial'));
  });
}

const blocksOf = (doc: Node) => {
  const blocks: { type: string; hidden: boolean }[] = [];
  doc.forEach((n) => void (n.type.name === 'siteBlock' && blocks.push({ type: n.attrs.type, hidden: n.attrs.props?.hidden === true })));
  return blocks;
};

const moves = (view: EditorView, place: () => number | null, locked: string[] = []): CardItem[] => {
  if (place() === null) return [];
  const step = (by: -1 | 1) => (keyboard: boolean) => {
    const i = place();
    if (i === null) return;
    const name = cardName(view, i);
    const part = partDOM(view, i);
    const host = (part?.matches('.mo-site-block') ? part : part?.querySelector('.mo-site-block')) as CardHost | null;
    const was = host?.activeRow?.() ?? null;
    const props = view.state.doc.child(i).attrs.props;
    if (was !== null && props) fresh.set(props, was);
    else if (props && host?.blockSelected?.()) pickedBlocks.add(props);
    const at = move(view, i, by);
    if (props) {
      fresh.delete(props);
      pickedBlocks.delete(props);
    }
    if (at === null) return;
    reopen(view, at);
    const spot = spotOf(view.state.doc, at);
    announce(spot && name ? t.text.blockMoved(name, spot.place, spot.of) : name || t.common[by < 0 ? 'moveUp' : 'moveDown']);
    if (keyboard) {
      let tries = 0;
      const put = () => {
        const part = partDOM(view, at);
        const card =
          part?.querySelector<HTMLElement>('.mo-site-block-card-button') ??
          part?.querySelector<HTMLElement>('button.mo-site-block-card') ??
          part?.querySelector<HTMLElement>('.mo-site-block-inline :is(textarea, input, [contenteditable=true], [role=textbox])');
        if (card) card.focus();
        if ((!card || document.activeElement !== card) && ++tries < 20) requestAnimationFrame(put);
      };
      put();
    }
  };
  const why = (by: -1 | 1) => {
    const i = place();
    if (i === null) return undefined;
    const j = neighbour(view.state.doc, i, by);
    if (j === null) return by < 0 ? t.text.moveAtTop : t.text.moveAtBottom;
    const next = view.state.doc.child(j);
    return next.type.name === 'siteBlock' && locked.includes(next.attrs.type) ? t.text.moveLocked : undefined;
  };
  const item = (by: -1 | 1): CardItem => {
    const reason = why(by);
    return {
      icon: by < 0 ? arrowUpIcon : arrowDownIcon,
      label: by < 0 ? t.common.moveUp : t.common.moveDown,
      action: step(by),
      row: by < 0 ? 'up' : 'down',
      ...(reason ? { disabled: { reason } } : {}),
    };
  };
  return [item(-1), item(1)];
};

const blockPlaces = (doc: Node) => {
  const places: number[] = [];
  doc.forEach((child, _, index) => void (child.type.name === 'siteBlock' && places.push(index)));
  return places;
};

const spotOf = (doc: Node, k: number | null) => {
  if (k === null) return null;
  const places: number[] = [];
  doc.forEach(
    (child, _, index) =>
      void ((isCard(child) || (child.isTextblock && child.content.content.some((n) => n.type.name === 'image'))) && places.push(index)),
  );
  const i = places.indexOf(k);
  return i < 0 ? null : { place: i + 1, of: places.length };
};
const partOf = (view: EditorView, dom: HTMLElement) => {
  let found: number | null = null;
  view.state.doc.forEach((_, __, k) => void (found === null && partDOM(view, k)?.contains(dom) && (found = k)));
  return found;
};
const cardName = (view: EditorView, k: number) => {
  const card = partDOM(view, k)?.querySelector<HTMLElement>('.mo-site-block-card-button, .mo-site-block-inline');
  return card?.dataset.base || card?.getAttribute('aria-label') || '';
};
function announceRemoved(text: string) {
  setTimeout(() => {
    const at = document.activeElement;
    const where = at?.closest('[role=toolbar]') ? t.text.focusInTools : at?.closest('.mo-editor-text-box') ? t.text.focusInText : '';
    announce(where ? `${text}. ${where}` : text);
  }, 150);
}

let lastPicked: number | null = null;

function blockSelectable(view: EditorView, dom: HTMLElement, card: HTMLElement, top: () => number | null, inline: boolean) {
  const mark = dom.appendChild(document.createElement('span'));
  mark.className = 'mo-site-block-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.innerHTML = `<span class="mo-site-block-mark-dot">${blockMarkIcon}</span>`;
  const sync = () => {
    const places = blockSelection.places();
    const here = top();
    const on = here !== null && places.includes(here);
    dom.classList.toggle('mo-site-block-marks', places.length > 0);
    dom.classList.toggle('mo-site-block-selected', on);
    mark.dataset.mark = on ? 'on' : 'off';
    dimHandle(dom.querySelector(':scope > .mo-site-block-handle'));
    if (places.length > 0) {
      card.setAttribute('role', 'checkbox');
      card.setAttribute('aria-checked', String(on));
    } else {
      if (inline) card.setAttribute('role', 'group');
      else card.removeAttribute('role');
      card.removeAttribute('aria-checked');
    }
  };
  const toggle = (extend = false) => {
    const here = top();
    if (here === null) return;
    if (extend && lastPicked !== null && blockSelection.places().length)
      blockSelection.set(range(blockSelection.places(), blockPlaces(view.state.doc), lastPicked, here));
    else blockSelection.toggle(here);
    lastPicked = here;
  };
  const start = () => {
    const here = top();
    if (here === null) return;
    lastPicked = here;
    blockSelection.set([here]);
  };
  const off = blockSelection.subscribe(sync);
  sync();
  const picking = (e: Event) =>
    blockSelection.places().length > 0 && !(e.target instanceof Element && e.target.closest('.mo-site-block-handle'));
  dom.addEventListener('mousedown', (e) => picking(e) && e.preventDefault(), true);
  dom.addEventListener('pointerdown', (e) => picking(e) && e.preventDefault(), true);
  let swallow = false;
  dom.addEventListener(
    'click',
    (e) => {
      if (swallow) {
        swallow = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!picking(e)) return;
      e.preventDefault();
      e.stopPropagation();
      toggle(e.shiftKey);
    },
    true,
  );
  mark.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle(e.shiftKey);
  });
  card.addEventListener('keydown', (e) => {
    if (e.key !== ' ' || e.target !== card) return;
    e.preventDefault();
    if (blockSelection.places().length) toggle(e.shiftKey);
    else start();
  });
  card.addEventListener('keydown', (e) => {
    if (!e.shiftKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || e.target !== card) return;
    const here = top();
    const blocks = blockPlaces(view.state.doc);
    const next = here === null ? undefined : blocks[blocks.indexOf(here) + (e.key === 'ArrowUp' ? -1 : 1)];
    if (here === null || next === undefined) return;
    e.preventDefault();
    const now = blockSelection.places();
    blockSelection.set(range(now.length ? now : [here], blocks, here, next));
    lastPicked = next;
    partDOM(view, next)?.querySelector<HTMLElement>('.mo-site-block-card-button, .mo-site-block-card')?.focus();
  });
  card.addEventListener('keyup', (e) => e.key === ' ' && e.target === card && e.preventDefault());
  let press: { id: number; x: number; y: number; timer: number } | null = null;
  const typed = (target: EventTarget | null) =>
    target instanceof Element &&
    !!target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], .mo-site-block-handle, .mo-site-block-mark');
  const release = () => {
    if (press) clearTimeout(press.timer);
    press = null;
  };
  dom.addEventListener('pointerdown', (e) => {
    release();
    swallow = false;
    if (!canPress(e.pointerType, e.isPrimary) || blockSelection.places().length || typed(e.target)) return;
    const id = e.pointerId;
    press = {
      id,
      x: e.clientX,
      y: e.clientY,
      timer: window.setTimeout(() => {
        press = null;
        swallow = true;
        navigator.vibrate?.(10);
        start();
      }, 500),
    };
  });
  dom.addEventListener('pointermove', (e) => {
    if (press?.id === e.pointerId && movedAway(press, e.clientX, e.clientY)) release();
  });
  for (const type of ['pointerup', 'pointercancel']) dom.addEventListener(type, release);
  dom.addEventListener('contextmenu', (e) => press && e.preventDefault());
  return {
    toggle,
    start,
    destroy: () => {
      release();
      off();
    },
  };
}

const blockSelecting = $prose(
  () =>
    new Plugin({
      props: { editable: () => blockSelection.places().length === 0 },
      view: (view) => {
        let was = view.state.doc;
        const off = blockSelection.subscribe(() => {
          view.setProps({});
          const active = document.activeElement as HTMLElement | null;
          if (blockSelection.places().length && !active?.matches('.mo-site-block-card, .mo-site-block-card-button')) active?.blur?.();
        });
        return {
          update: (next) => {
            if (next.state.doc === was) return;
            was = next.state.doc;
            if (blockSelection.owned()) blockSelection.refresh();
            else blockSelection.clear();
          },
          destroy: off,
        };
      },
    }),
);

function selectionBar(view: EditorView, sheet: BlockAsk | undefined, places: number[]): BlockBarState | null {
  const doc = view.state.doc;
  const rules = sheet?.template;
  const all = blocksOf(doc);
  const infos = places.flatMap((place) => {
    const node = doc.maybeChild(place);
    if (!node || node.type.name !== 'siteBlock') return [];
    const type: string = node.attrs.type;
    const block = type === HTML ? htmlBlock : sheet?.list.find((b) => b.type === type);
    const hidden = node.attrs.props?.hidden === true;
    const locked = !!rules?.locked?.includes(type);
    const shownOfType = all.filter((b) => b.type === type && !b.hidden).length;
    const last = !hidden && !!rules?.required?.includes(type) && shownOfType <= 1;
    const max = rules?.max?.[type];
    return [
      {
        place,
        node,
        hidden,
        locked,
        stays: locked || last,
        noHide: !!block?.shown,
        more: max === undefined || all.filter((b) => b.type === type).length < max,
        name: String(block?.nameOf?.(node.attrs.props) ?? block?.label ?? t.blocks.unknown.label),
      },
    ];
  });
  if (!infos.length) return null;
  const at = (place: number) => doc.resolve(0).posAtIndex(place);
  const rows: CardRow[] = [];
  const one = infos.length === 1 ? infos[0] : null;
  if (one && !one.locked && one.more)
    rows.push({
      icon: duplicateIcon,
      label: t.text.duplicateBlock,
      action: () => blockSelection.own(() => view.dispatch(view.state.tr.insert(at(one.place) + one.node.nodeSize, copyOfBlock(one.node)))),
    });
  const hide = hideChoice(infos.map((i) => ({ place: i.place, hidden: i.hidden, stays: i.stays || (i.noHide && !i.hidden) })));
  if (hide.targets.length)
    rows.push({
      icon: hide.action === 'hide' ? eyeSlashIcon : eyeIcon,
      label: hide.action === 'hide' ? t.text.hideOnPage : t.text.showOnPage,
      action: () => {
        const tr = view.state.tr;
        for (const place of hide.targets) {
          const node = doc.child(place);
          const { hidden: _, ...props } = node.attrs.props;
          tr.setNodeMarkup(at(place), undefined, { ...node.attrs, props: hide.action === 'hide' ? { ...props, hidden: true } : props });
        }
        blockSelection.own(() => view.dispatch(tr));
      },
    });
  const remove = removeChoice(infos);
  if (remove.targets.length)
    rows.push({
      icon: trashIcon,
      label: t.common.remove,
      danger: true,
      action: async () => {
        const named = (list: number[]) => infos.filter((i) => list.includes(i.place)).map((i) => i.name);
        if (!(await ask(t.text.removeBlocks(remove.targets.length, named(remove.targets), named(remove.skipped)), t.common.remove))) return;
        const tr = view.state.tr;
        for (const place of [...remove.targets].reverse()) tr.delete(at(place), at(place) + doc.child(place).nodeSize);
        blockSelection.own(() => view.dispatch(tr));
        announceRemoved(t.text.blocksRemoved(remove.targets.length));
        blockSelection.set(remove.skipped.map((p) => p - remove.targets.filter((d) => d < p).length));
      },
    });
  rows.push({ icon: selectAllBlocksIcon, label: t.text.selectAllBlocks, action: () => blockSelection.set(allOf(blockPlaces(doc))) });
  const parts: { gap: boolean; locked: boolean }[] = [];
  doc.forEach((child) =>
    parts.push({ gap: isGap(child), locked: child.type.name === 'siteBlock' && !!rules?.locked?.includes(child.attrs.type) }),
  );
  const moveAction = (by: -1 | 1): BarAction => {
    const plan = groupMove(parts, places, by);
    const why = plan.ok
      ? ''
      : plan.why === 'apart'
        ? t.text.moveApart
        : plan.why === 'locked'
          ? t.text.moveLocked
          : by < 0
            ? t.text.moveAtTop
            : t.text.moveAtBottom;
    return {
      label: by < 0 ? t.common.moveUp : t.common.moveDown,
      kind: by < 0 ? 'up' : 'down',
      disabled: !plan.ok,
      reason: why || undefined,
      action: () => plan.ok && moveGroup(view, plan, by),
    };
  };
  return {
    name: t.text.blocksSelected(infos.length),
    actions: [moveAction(-1), moveAction(1)],
    count: { n: infos.length, label: t.text.clearBlockSelection(infos.length), action: () => blockSelection.clear() },
    menu: rows,
  };
}

function dimHandle(handle: Element | null) {
  if (!handle) return;
  const off = blockSelection.places().length > 1;
  handle.toggleAttribute('aria-disabled', off);
  if (off) {
    handle.setAttribute('aria-description', t.text.dragOff);
    handle.setAttribute('title', t.text.dragOff);
  } else {
    handle.removeAttribute('aria-description');
    handle.removeAttribute('title');
  }
}

function numberBlocks(root: HTMLElement) {
  const found: { card: HTMLElement; handle: Element | null; base: string }[] = [];
  for (const dom of root.querySelectorAll<HTMLElement>('.mo-site-block:not(.mo-site-picture)')) {
    const card = dom.querySelector<HTMLElement>('.mo-site-block-card-button, .mo-site-block-inline');
    if (!card) continue;
    const label = card.getAttribute('aria-label') ?? '';
    const base = label && label === card.dataset.numbered ? (card.dataset.base ?? label) : label;
    found.push({ card, handle: dom.querySelector(':scope > .mo-site-block-handle'), base });
  }
  const total = new Map<string, number>();
  for (const { base } of found) total.set(base, (total.get(base) ?? 0) + 1);
  const place = new Map<string, number>();
  for (const { card, handle, base } of found) {
    const at = (place.get(base) ?? 0) + 1;
    place.set(base, at);
    const of = total.get(base)!;
    const name = of > 1 ? t.text.blockOf(base, at, of) : base;
    card.dataset.base = base;
    card.dataset.numbered = name;
    if (card.getAttribute('aria-label') !== name) card.setAttribute('aria-label', name);
    if (handle && handle.getAttribute('aria-label') !== t.text.dragBlock(name)) handle.setAttribute('aria-label', t.text.dragBlock(name));
  }
}

function blockHandle(
  view: EditorView,
  dom: HTMLElement,
  name: string,
  top: () => number | null,
  locked: string[] = [],
  select?: { tap: () => void; long: () => void },
) {
  const handle = dom.appendChild(document.createElement('button'));
  handle.type = 'button';
  handle.className = 'mo-site-block-handle';
  handle.tabIndex = -1;
  handle.setAttribute('aria-label', t.text.dragBlock(name));
  handle.innerHTML = blockHandleIcon;
  const several = () => blockSelection.places().length > 1;
  dimHandle(handle);
  const parts = () => {
    const found: { index: number; el: HTMLElement; locked: boolean }[] = [];
    view.state.doc.forEach((child, _, index) => {
      const el = partDOM(view, index);
      if (el && !isGap(child)) found.push({ index, el, locked: child.type.name === 'siteBlock' && locked.includes(child.attrs.type) });
    });
    return found;
  };
  let run: { id: number; startY: number; y: number; scroll: number; frame: number } | null = null;
  const scroller = () => {
    for (let box = dom.parentElement; box && box !== document.body; box = box.parentElement)
      if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box;
    return null;
  };
  const marked: HTMLElement[] = [];
  const unmark = () => {
    for (const el of marked.splice(0)) el.classList.remove('mo-site-part-drop-above', 'mo-site-part-drop-below');
  };
  const plan = () => {
    const i = top();
    const list = parts();
    const self = list.findIndex((p) => p.index === i);
    if (!run || self < 0) return { steps: 0, list, self };
    const steps = limitSteps(
      list.map((p) => p.locked),
      self,
      dragSteps(
        list.map((p) => {
          const r = p.el.getBoundingClientRect();
          return r.top + r.height / 2;
        }),
        self,
        run.y,
      ),
    );
    return { steps, list, self };
  };
  const follow = () => {
    if (!run) return;
    dom.style.transform = `translateY(${run.y - run.startY + (scrollNow() - run.scroll)}px)`;
    unmark();
    const { steps, list, self } = plan();
    const next = list[self + steps];
    if (steps && next) {
      next.el.classList.add(steps < 0 ? 'mo-site-part-drop-above' : 'mo-site-part-drop-below');
      marked.push(next.el);
    }
  };
  const scrollNow = () => (scroller()?.scrollTop ?? 0) + window.scrollY;
  const tick = () => {
    if (!run) return;
    const box = scroller();
    const bounds = box ? box.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
    const step = edgeScroll(run.y, bounds.top, bounds.bottom);
    if (step) (box ?? window).scrollBy(0, step);
    follow();
    run.frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    settle();
    if (run) cancelAnimationFrame(run.frame);
    run = null;
    dom.style.transform = '';
    dom.classList.remove('mo-site-block-dragging');
    unmark();
  };
  let pending: { id: number; x: number; y: number; timer: number; long: boolean } | null = null;
  const settle = () => {
    if (pending) clearTimeout(pending.timer);
    pending = null;
  };
  const lift = () => {
    if (!pending) return;
    const { id, y } = pending;
    settle();
    run = { id, startY: y, y, scroll: scrollNow(), frame: 0 };
    dom.classList.add('mo-site-block-dragging');
    run.frame = requestAnimationFrame(tick);
  };
  handle.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (several()) return;
    handle.setPointerCapture(e.pointerId);
    settle();
    pending = { id: e.pointerId, x: e.clientX, y: e.clientY, long: false, timer: 0 };
    if (select && canPress(e.pointerType, e.isPrimary))
      pending.timer = window.setTimeout(() => {
        if (!pending) return;
        pending.long = true;
        navigator.vibrate?.(10);
        select.long();
      }, 500);
  });
  handle.addEventListener('pointermove', (e) => {
    if (pending?.id === e.pointerId && !pending.long && !several() && movedAway(pending, e.clientX, e.clientY)) lift();
    if (run?.id === e.pointerId) run.y = e.clientY;
  });
  handle.addEventListener('pointerup', (e) => {
    if (pending?.id === e.pointerId) {
      const tapped = !pending.long;
      settle();
      if (tapped && blockSelection.places().length) select?.tap();
      return;
    }
    if (run?.id !== e.pointerId) return;
    const { steps } = plan();
    stop();
    let at = top();
    for (let n = 0; n < Math.abs(steps) && at !== null; n++) at = move(view, at, steps < 0 ? -1 : 1);
  });
  handle.addEventListener('pointercancel', stop);
  handle.addEventListener('keydown', (e) => e.key === 'Escape' && stop());
  return handle;
}

function cardBar(
  view: EditorView,
  dom: HTMLElement,
  card: HTMLElement,
  name: string,
  items: () => (CardItem | undefined | false | '')[],
  tap?: () => void,
  own: { tools?: () => BarAction[]; remove?: () => void } = {},
) {
  const owner = {};
  let selected = false;
  const removal =
    own.remove ??
    (() =>
      items()
        .find((it): it is CardItem => !!it && it.label === t.common.remove)
        ?.action(true));
  const show = () => {
    const all = items().filter((it): it is CardItem => !!it);
    const split = splitRow(all);
    blockBar.show(owner, {
      name,
      actions: own.tools?.() ?? [],
      row: { host: dom, items: split.row },
      menu: split.menu,
    });
  };
  const away = (e: Event) => {
    const target = e.target;
    if (
      target instanceof Element &&
      (dom.contains(target) ||
        target.closest('.mo-editor-tools, .mo-menu[popover="manual"], .mo-editor-side-sheet, dialog[open], [data-keeps-block]'))
    )
      return;
    leave();
  };
  const escape = (e: KeyboardEvent) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && document.activeElement === card) {
      e.preventDefault();
      leave();
      removal();
      return;
    }
    if (e.key !== 'Escape') return;
    leave();
    card.focus();
  };
  function leave() {
    if (!selected) return;
    selected = false;
    blockBar.hide(owner);
    card.setAttribute('aria-pressed', 'false');
    document.removeEventListener('pointerdown', away, true);
    document.removeEventListener('keydown', escape, true);
  }
  function select() {
    if (!selected) {
      selected = true;
      card.setAttribute('aria-pressed', 'true');
      const spot = spotOf(view.state.doc, partOf(view, dom));
      announce(spot ? t.text.blockSelected(name, spot.place, spot.of) : t.text.selected(name));
      document.addEventListener('pointerdown', away, true);
      document.addEventListener('keydown', escape, true);
    }
    show();
  }
  (dom as CardHost).select = select;
  (dom as CardHost).leave = leave;
  (dom as CardHost).refresh = () => selected && show();
  card.setAttribute('aria-pressed', 'false');
  card.addEventListener('mousedown', (e) => e.preventDefault());
  card.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || view.props.editable?.(view.state) === false) return;
    const before = view.props.editable;
    view.setProps({ editable: () => false });
    let timer = 0;
    const unlock = () => {
      clearTimeout(timer);
      card.removeEventListener('click', later);
      document.removeEventListener('pointercancel', unlock, true);
      view.setProps({ editable: before });
    };
    const later = () => setTimeout(unlock);
    card.addEventListener('click', later, { once: true });
    document.addEventListener('pointercancel', unlock, { capture: true, once: true });
    timer = window.setTimeout(unlock, 1000);
  });
  card.addEventListener('keydown', (e) => {
    if ((e.key !== 'Delete' && e.key !== 'Backspace') || e.defaultPrevented || document.activeElement !== card) return;
    e.preventDefault();
    leave();
    removal();
  });
  card.addEventListener('click', () => {
    card.focus({ preventScroll: true });
    tap?.();
    select();
  });
  return () => {
    leave();
    blockBar.hide(owner);
  };
}

const liveKey = new PluginKey<{ from: number; to: number } | null>('liveSheet');
const liveWatch = new WeakMap<EditorView, () => void>();
const liveTracking = $prose(
  () =>
    new Plugin({
      key: liveKey,
      state: {
        init: () => null,
        apply: (tr, was) => {
          const set = tr.getMeta(liveKey);
          if (set !== undefined) return set;
          return was && tr.docChanged ? mapRange(was, tr.mapping) : was;
        },
      },
      view: () => ({ update: (view) => liveWatch.get(view)?.() }),
    }),
);

function liveLink(
  view: EditorView,
  pos: number,
  read: (node: Node) => BlockProps | null,
  attrsOf: (node: Node, props: BlockProps) => Record<string, unknown> | null,
): LiveBlock | null {
  const first = view.state.doc.nodeAt(pos);
  if (!first) return null;
  view.dispatch(view.state.tr.setMeta(liveKey, { from: pos, to: pos + first.nodeSize }).setMeta('addToHistory', false));
  let seen = JSON.stringify(first.attrs);
  let follower: ((props: BlockProps | null) => void) | null = null;
  const here = () => {
    const range = liveKey.getState(view.state);
    const node = range && view.state.doc.nodeAt(range.from);
    return range && node && range.from + node.nodeSize === range.to ? { pos: range.from, node } : null;
  };
  const watch = () => {
    if (!follower) return;
    const now = here();
    const props = now && read(now.node);
    if (!now || !props) return follower(null);
    const attrs = JSON.stringify(now.node.attrs);
    if (attrs === seen) return;
    seen = attrs;
    follower(props);
  };
  liveWatch.set(view, watch);
  return {
    write: (props, step) => {
      const now = here();
      const attrs = now && attrsOf(now.node, props);
      if (!now || !attrs) return;
      const made = now.node.type.create(attrs).attrs;
      if (JSON.stringify(made) === JSON.stringify(now.node.attrs)) return void (step.fresh && view.dispatch(closeHistory(view.state.tr)));
      seen = JSON.stringify(made);
      view.dispatch(stepOf(view.state.tr.setNodeMarkup(now.pos, undefined, attrs), step));
    },
    follow: (to) => void (follower = to),
    end: () => {
      if (liveWatch.get(view) !== watch) return;
      liveWatch.delete(view);
      if (!view.isDestroyed) view.dispatch(closeHistory(view.state.tr).setMeta(liveKey, null).setMeta('addToHistory', false));
    },
    target: () => {
      const now = here();
      const dom = now && view.nodeDOM(now.pos);
      return dom instanceof HTMLElement
        ? (dom.querySelector<HTMLElement>('.mo-site-block-card-button, .mo-site-block-card') ?? null)
        : null;
    },
  };
}

const liveBlock = (view: EditorView, pos: number, type: string) =>
  liveLink(
    view,
    pos,
    (node) => (node.type.name === 'siteBlock' && node.attrs.type === type ? (node.attrs.props as BlockProps) : null),
    (node, props) => {
      const { hidden: _, ...shown } = props;
      return { ...node.attrs, props: node.attrs.props?.hidden === true ? { ...shown, hidden: true } : shown };
    },
  );
const liveImage = (view: EditorView, pos: number) =>
  liveLink(
    view,
    pos,
    (node) => (node.type.name === 'image' ? imageProps(node) : null),
    (node, props) => ({ ...node.attrs, src: imageSrc(props), alt: String(props.alt ?? '').trim() }),
  );
const liveSection = (view: EditorView, pos: number) =>
  liveLink(
    view,
    pos,
    (node) => (node.type.name === 'heading' && node.attrs.level <= 2 ? (sectionSettingsOf(node) as BlockProps) : null),
    (node, props) => sectionAttrs(node.attrs, props as Parameters<typeof sectionAttrs>[1]),
  );

const imageSrc = (props: BlockProps) =>
  joinPicture(
    String(props.src),
    String(props.format ?? ''),
    (props.crop as number[] | null | undefined) ?? null,
    props.decorative === true,
  );
const imageProps = (node: Node): BlockProps => {
  const { src, format, crop, decorative } = splitPicture(node.attrs.src);
  return { src, alt: node.attrs.alt ?? '', format, crop, decorative };
};

const imagePropsOf = (node: Node): BlockProps => {
  const { src, format, crop, decorative } = splitPicture(node.attrs.src);
  return { src, alt: node.attrs.alt ?? '', format, crop, decorative };
};
const sheetPartOf = (node: Node): { type: string; props: BlockProps } | null =>
  node.type.name === 'siteBlock'
    ? { type: node.attrs.type, props: node.attrs.props }
    : node.type.name === 'image'
      ? { type: IMAGE, props: imagePropsOf(node) }
      : null;
const sheetIndexAt = (doc: Node, pos: number) => {
  let index = 0;
  doc.nodesBetween(0, pos, (n, at) => void (at < pos && sheetPartOf(n) && index++));
  return index;
};
const reopens = new WeakMap<object, (values: BlockProps) => void>();
function sheetTarget(view: EditorView, index: number): SheetTarget | null {
  let found: { pos: number; type: string; props: BlockProps } | null = null;
  let i = 0;
  view.state.doc.descendants((n, pos) => {
    if (found) return false;
    const part = sheetPartOf(n);
    if (part && i++ === index) found = { pos, ...part };
  });
  if (!found) return null;
  const { pos, type, props } = found;
  const dom = view.nodeDOM(pos);
  const open = dom && reopens.get(dom);
  return open ? { index, type, props, open } : null;
}

function mediaPreview(row: Record<string, unknown>, kind: string) {
  if (['image', 'avatar', 'square', 'landscape'].includes(kind)) {
    const src = safeImageSrc(shownAt(splitPicture(String(row.image ?? '')).src));
    return src ? <img src={src} alt="" className="mo-keep" /> : undefined;
  }
  if (kind === 'video') return <Icon name="videocam" size={48} />;
  return row.icon ? <Icon name={String(row.icon)} size={48} /> : undefined;
}

function imageCard(
  node: Node,
  view: EditorView,
  getPos: () => number | undefined,
  sheet: () => BlockAsk | undefined,
  pick: () => (() => Promise<string | null>) | undefined,
) {
  const dom = document.createElement('span');
  dom.className = 'mo-site-block mo-site-picture';
  dom.contentEditable = 'false';
  const card = dom.appendChild(document.createElement('button'));
  card.type = 'button';
  card.className = 'mo-site-block-card';
  card.setAttribute('aria-label', t.text.image);
  const { src, format, crop, decorative } = splitPicture(node.attrs.src);
  if (node.attrs.alt && !decorative) card.setAttribute('aria-description', node.attrs.alt);
  const cut = format ? cropStyle(format, crop) : null;
  const box = cut?.box ? card.appendChild(document.createElement('span')) : card;
  if (cut?.box) {
    box.className = 'mo-site-picture__crop';
    box.style.cssText = cut.box;
  }
  const img = box.appendChild(document.createElement('img'));
  const safeSrc = safeImageSrc(shownAt(src));
  if (safeSrc) img.src = safeSrc;
  img.alt = '';
  if (cut) img.style.cssText = cut.img;
  if (node.attrs.title) img.title = node.attrs.title;
  const describe = async (focus?: EditFocus, start?: BlockProps) => {
    const at = getPos();
    const live = () => (at === undefined ? null : liveImage(view, at));
    const keep = at === undefined ? undefined : { at: sheetIndexAt(view.state.doc, at), start };
    const props = await sheet()?.edit(IMAGE, imagePropsOf(node), false, live, focus, keep, remove);
    const pos = getPos();
    if (!props || pos === undefined) return;
    view.dispatch(
      view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, src: imageSrc(props), alt: String(props.alt ?? '').trim() }),
    );
  };
  const remove = () => {
    const pos = getPos();
    if (pos === undefined) return;
    view.dispatch(view.state.tr.delete(pos, pos + node.nodeSize));
    view.focus();
    announceRemoved(t.text.blockRemoved(t.text.image));
  };
  (dom as CardHost).describe = (focus) => void describe(focus);
  reopens.set(dom, (values) => void describe(undefined, values));
  const inPanelNow = () => editsInPanel(atLeastNow('medium'), true);
  const close = cardBar(
    view,
    dom,
    card,
    t.text.image,
    () => {
      return [
        !inPanelNow() && { icon: blockSettingsIcon, label: t.common.edit, action: () => void describe(), row: 'settings' as const },
        ...moves(view, () => placeOf(view, getPos()), sheet()?.template?.locked),
      ];
    },
    () => void describe(),
    { remove },
  );
  return { dom, update: () => false, stopEvent: () => true, ignoreMutation: () => true, destroy: close };
}

const dividerArrows = $prose(
  () =>
    new Plugin({
      props: {
        handleKeyDown: (view, e) => {
          const dir = { ArrowDown: 'down', ArrowRight: 'right', ArrowUp: 'up', ArrowLeft: 'left' }[e.key] as
            'down' | 'right' | 'up' | 'left' | undefined;
          if (!dir || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return false;
          const { selection } = view.state;
          if (!selection.empty || selection.$from.depth !== 1 || !selection.$from.parent.isTextblock) return false;
          const forward = dir === 'down' || dir === 'right';
          if (!view.endOfTextblock(dir)) return false;
          const index = selection.$from.index(0) + (forward ? 1 : -1);
          if (view.state.doc.maybeChild(index)?.type.name !== 'hr') return false;
          const card = partDOM(view, index)?.querySelector<HTMLElement>('.mo-site-block-card');
          if (!card) return false;
          e.preventDefault();
          card.focus();
          card.click();
          return true;
        },
      },
    }),
);

function dividerCard(node: Node, view: EditorView, getPos: () => number | undefined) {
  const dom = document.createElement('div');
  dom.className = 'mo-site-block mo-editor-divider';
  dom.contentEditable = 'false';
  const card = dom.appendChild(document.createElement('button'));
  card.type = 'button';
  card.className = 'mo-site-block-card';
  card.setAttribute('aria-label', t.text.divider);
  const rule = card.appendChild(document.createElement('span'));
  rule.className = 'mo-editor-divider__rule';
  rule.setAttribute('aria-hidden', 'true');
  const remove = () => {
    const pos = getPos();
    if (pos === undefined) return;
    view.dispatch(view.state.tr.delete(pos, pos + node.nodeSize));
    announceRemoved(t.text.blockRemoved(t.text.divider));
    view.focus();
  };
  const add = (below: boolean) => () => {
    const pos = getPos();
    if (pos === undefined) return;
    const at = below ? pos + node.nodeSize : pos;
    const tr = view.state.tr.insert(at, view.state.schema.nodes.paragraph.create());
    view.dispatch(tr.setSelection(TextSelection.create(tr.doc, at + 1)).scrollIntoView());
    view.focus();
  };
  card.addEventListener('click', () => card.focus());
  card.addEventListener('keydown', (e) => {
    const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    if (!forward && e.key !== 'ArrowUp' && e.key !== 'ArrowLeft') return;
    if (e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    const pos = getPos();
    if (pos === undefined) return;
    e.preventDefault();
    (dom as CardHost).leave?.();
    const $at = view.state.doc.resolve(forward ? pos + node.nodeSize : pos);
    view.dispatch(view.state.tr.setSelection(Selection.near($at, forward ? 1 : -1)).scrollIntoView());
    view.focus();
  });
  const tools = (): BarAction[] => [
    { kind: 'below', label: t.text.dividerAddBelow, action: add(true) },
    { kind: 'above', label: t.text.dividerAddAbove, action: add(false) },
    { kind: 'remove', label: t.common.remove, action: remove },
  ];
  const close = cardBar(
    view,
    dom,
    card,
    t.text.divider,
    () => {
      return moves(view, () => placeOf(view, getPos()));
    },
    undefined,
    { tools, remove },
  );
  return { dom, update: () => false, stopEvent: () => true, ignoreMutation: () => true, destroy: close };
}

function linkAt(state: EditorView['state']) {
  const type = state.schema.marks.link;
  const { from, to, empty, $from } = state.selection;
  if (!empty) {
    let href = '';
    state.doc.nodesBetween(from, to, (n) => void (href ||= type.isInSet(n.marks)?.attrs.href ?? ''));
    return href ? { from, to, href } : null;
  }
  type Run = { from: number; to: number; mark: Mark };
  const start = $from.start();
  let run: Run | null = null;
  let found = null as Run | null;
  $from.parent.forEach((child, offset) => {
    const mark = type.isInSet(child.marks);
    const a = start + offset;
    const b = a + child.nodeSize;
    if (mark && run && run.mark.eq(mark) && run.to === a) run.to = b;
    else run = mark ? { from: a, to: b, mark } : null;
    if (run && run.from < from && from < run.to) found = { ...run };
  });
  return found && { from: found.from, to: found.to, href: String(found.mark.attrs.href) };
}

async function editLink(view: EditorView) {
  const link = linkAt(view.state);
  const answer = await askLink(link?.href ?? '');
  view.focus();
  if (!answer) return;
  const { state } = view;
  const type = state.schema.marks.link;
  const { from, to } = link ?? state.selection;
  if (from === to) {
    if (answer.href)
      view.dispatch(state.tr.insertText(answer.text, from).addMark(from, from + answer.text.length, type.create({ href: answer.href })));
    return;
  }
  const tr = state.tr.removeMark(from, to, type);
  view.dispatch(answer.href ? tr.addMark(from, to, type.create({ href: answer.href })) : tr);
}

export function activeOf(state: EditorView['state']): Set<string> {
  const { selection, storedMarks, schema } = state;
  const { $from, from, to, empty } = selection;
  const on = new Set<string>();
  for (const name of ['strong', 'emphasis', 'link', 'textColor']) {
    const mark = schema.marks[name];
    if (empty ? mark.isInSet(storedMarks ?? $from.marks()) : state.doc.rangeHasMark(from, to, mark)) on.add(name);
  }
  const color = colorAt(state);
  if (color) on.add(colorClass(color));
  const ancestors = Array.from({ length: $from.depth }, (_, i) => $from.node(i + 1).type.name);
  if ($from.parent.type.name === 'heading') on.add(`h${$from.parent.attrs.level}`);
  if (canLabel(state)) on.add('labelable');
  if (['bodyLarge', 'bodyMedium', 'bodySmall'].includes($from.parent.type.name))
    on.add({ bodyLarge: 'large', bodyMedium: 'medium', bodySmall: 'small' }[$from.parent.type.name as 'bodyLarge']);
  if ($from.parent.type.name === 'eyebrow') on.add('label');
  if ($from.depth === 1 && alignable($from.parent)) {
    on.add('alignable');
    if ($from.parent.attrs.align === 'center' || $from.parent.attrs.align === 'right') on.add(`align-${$from.parent.attrs.align}`);
  }
  if (ancestors.includes('bullet_list')) on.add(isCheckItem(state) ? 'check' : 'bullet');
  if (inListItem(state)) {
    const size = sizeOfList(state);
    on.add(size ?? 'medium');
  }
  if (ancestors.includes('ordered_list')) on.add('ordered');
  if (ancestors.includes('blockquote')) on.add('quote');
  if ($from.parent.type.name === 'paragraph' && !on.has('bullet') && !on.has('check') && !on.has('ordered') && !on.has('quote'))
    on.add('medium');
  const section = sectionHeading(state);
  if (section) {
    on.add('section');
    on.add(`section-h${section.level}`);
    if (section.color) on.add(`section-${section.color}`);
  }
  return on;
}

function inListItem(state: EditorView['state']) {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) if ($from.node(d).type.name === 'list_item') return true;
  return false;
}

function isCheckItem(state: EditorView['state']) {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) {
    const node = $from.node(d);
    if (node.type.name === 'list_item') return node.attrs.checked != null;
  }
  return false;
}

function colorAt(state: EditorView['state']): string | null {
  const type = state.schema.marks.textColor;
  const { from, to, empty, $from } = state.selection;
  if (empty) return type.isInSet(state.storedMarks ?? $from.marks())?.attrs.color ?? null;
  let color: string | null = null;
  state.doc.nodesBetween(from, to, (n) => void (color ??= type.isInSet(n.marks)?.attrs.color ?? null));
  return color;
}

export function paint(view: EditorView, color: string | null) {
  const { state } = view;
  const type = state.schema.marks.textColor;
  const { from, to } = state.selection;
  if (from === to) return view.focus();
  const tr = state.tr.removeMark(from, to, type);
  view.dispatch(color ? tr.addMark(from, to, type.create({ color })) : tr);
  view.focus();
}

const textWidths = new Map<string, number>();
function textButtonWidth(label: string): number {
  let width = textWidths.get(label);
  if (width === undefined) {
    const ctx = document.createElement('canvas').getContext('2d');
    const root = getComputedStyle(document.body);
    const given = root.getPropertyValue('--mo-sys-typescale-label-large-size').trim();
    const px = given.endsWith('rem') ? parseFloat(given) * 16 : parseFloat(given) || 14;
    if (ctx) ctx.font = `500 ${px}px ${root.fontFamily}`;
    width = Math.ceil((ctx?.measureText(label).width ?? label.length * 8) + 24);
    textWidths.set(label, width);
  }
  return width;
}
const glyph = (Face: IconComponent) => <Face />;
const rawIcons = new Map<string, IconComponent>();
function rawIcon(svg: string): IconComponent {
  let icon = rawIcons.get(svg);
  if (!icon) {
    icon = (() => (
      <span className="mo-editor-inline-icon">
        <SvgFile file={svg} />
      </span>
    )) as unknown as IconComponent;
    rawIcons.set(svg, icon);
  }
  return icon;
}

const KIND_ICONS = {
  large: { node: TextLargeIcon },
  medium: { node: TextMediumIcon },
  small: { node: TextSmallIcon },
  label: { node: materialIcon('sell') },
  quote: { node: materialIcon('format_quote') },
  bullet: { node: materialIcon('format_list_bulleted') },
  check: { node: materialIcon('checklist') },
  ordered: { node: materialIcon('format_list_numbered') },
};

const GENERIC_ICONS = {
  text: { node: materialIcon('text_fields') },
  list: { node: materialIcon('format_list_bulleted') },
};

const ALIGN_FACES = {
  left: { node: materialIcon('format_align_left') },
  center: { node: materialIcon('format_align_center') },
  right: { node: materialIcon('format_align_right') },
};
type Align = keyof typeof ALIGN_FACES;
function ToolbarButton({
  ref,
  icon: Glyph,
  label,
  selected,
  menu,
  popup,
  count,
  text,
  disabled,
  reason,
  shortcutKey,
  onClick,
}: {
  ref?: Ref<HTMLButtonElement>;
  icon?: IconComponent;
  label: string;
  shortcutKey?: string;
  text?: { width: number };
  count?: number;
  selected?: boolean;
  menu?: boolean;
  popup?: boolean;
  disabled?: boolean;
  reason?: string;
  onClick: (e: ReactMouseEvent<HTMLButtonElement>) => void;
}) {
  const tip = shortcutKey ? `${label}  ${shortcutText(shortcutKey)}` : label;
  const own = {
    'aria-keyshortcuts': shortcutKey ? ariaShortcut(shortcutKey) : undefined,
    'aria-pressed': selected,
    'aria-expanded': menu ?? popup,
    'aria-haspopup': popup === undefined && menu === undefined ? undefined : ('menu' as const),
    disabled,
    ...(disabled && reason ? { 'aria-description': reason, title: reason } : {}),
    onMouseDown: (e: ReactMouseEvent) => e.preventDefault(),
    onClick,
  };
  if (text)
    return (
      <Tooltip text={tip}>
        <Button
          ref={ref}
          kind="text"
          size="xsmall"
          aria-label={label}
          className="mo-toolbar__text-button"
          style={{ ...toolbarTextSize, width: `${text.width / 16}rem` }}
          {...own}
        >
          {label}
        </Button>
      </Tooltip>
    );
  if (count !== undefined)
    return (
      <Tooltip text={tip}>
        <Button
          kind="text"
          size="xsmall"
          icon={Glyph && <Glyph />}
          aria-label={label}
          className="mo-toolbar__count-button"
          style={toolbarMenuSize}
          {...own}
        >
          {count}
        </Button>
      </Tooltip>
    );
  return (
    <Tooltip text={tip}>
      {menu === undefined ? (
        <IconButton ref={ref} icon={Glyph ? <Glyph /> : <></>} label={label} selected={selected} {...own} />
      ) : (
        <Button
          kind="text"
          size="xsmall"
          icon={Glyph && <Glyph />}
          trailingIcon={<Icon name="keyboard_arrow_down" size={18} />}
          aria-label={label}
          className="mo-toolbar__menu-button"
          style={toolbarMenuSize}
          {...own}
        >
          {null}
        </Button>
      )}
    </Tooltip>
  );
}

const toolbarTextSize = { minHeight: '2.5rem', justifyContent: 'center', paddingInline: '0', whiteSpace: 'nowrap' } as CSSProperties;
const toolbarMenuSize = { width: '3rem', minHeight: '2.5rem', justifyContent: 'center', paddingInline: '0', gap: '0' } as CSSProperties;

const TOOL_KEYS: Record<string, string | undefined> = { bold: 'Mod+B', italic: 'Mod+I', undo: 'Mod+Z', redo: 'Mod+Shift+Z' };

const alignLabel = (align: Align) => ({ left: t.text.alignLeft, center: t.text.alignCenter, right: t.text.alignRight })[align];

const alignIn = (active: Iterable<string>): Align => {
  const on = new Set(active);
  return on.has('align-center') ? 'center' : on.has('align-right') ? 'right' : 'left';
};

const alignable = (node: Node) =>
  ['paragraph', 'bodyLarge', 'bodyMedium', 'bodySmall'].includes(node.type.name) || (node.type.name === 'heading' && node.attrs.level >= 3);

export function alignSelection(view: EditorView, align: Align) {
  const { state } = view;
  const { from, to } = state.selection;
  const tr = state.tr;
  state.doc.forEach((node, offset) => {
    if (offset + node.nodeSize <= from || offset > to || !alignable(node)) return;
    const next = align === 'left' ? null : align;
    if ((node.attrs.align ?? null) !== next) tr.setNodeMarkup(offset, undefined, { ...node.attrs, align: next });
  });
  if (tr.docChanged) view.dispatch(tr);
  view.focus();
}

type KindGroup = 'style' | 'list';

const levelsOf = (doc: EditorView['state']['doc']): number[] => topHeadings(doc).map(({ node }) => node.attrs.level);

function inSectionHeading(state: EditorView['state']) {
  let found = false;
  const { from, to } = state.selection;
  state.doc.nodesBetween(from, to, (n) => void (found ||= n.type.name === 'heading' && n.attrs.level <= 2));
  return found;
}

const inLabel = (state: EditorView['state']) =>
  ['eyebrow', 'bodyLarge', 'bodyMedium', 'bodySmall'].includes(state.selection.$from.parent.type.name);

let changeToRegistered: { owner: object; key: string; dispose: () => void } | null = null;
function setChangeToActions(owner: object, list: ReturnType<typeof changeToActions> | null) {
  const key = list?.map((a) => a.id).join() ?? '';
  if (!list) {
    if (changeToRegistered?.owner !== owner) return;
  } else if (changeToRegistered?.owner === owner && changeToRegistered.key === key) {
    return;
  }
  changeToRegistered?.dispose();
  changeToRegistered = list?.length ? { owner, key, dispose: actions.register(list) } : null;
}

function undoSnackbar(text: string, undo: () => void) {
  const el = siteSnackbar({ text, action: { label: t.text.undo } });
  el.querySelector('.mo-snackbar__action')?.addEventListener('click', () => {
    undo();
    el.remove();
  });
}

const fresh = new WeakMap<object, number>();
const pickedBlocks = new WeakSet<object>();

function blockCard(
  first: Node,
  view: EditorView,
  getPos: () => number | undefined,
  asker: () => BlockAsk | undefined,
  cards: Set<() => void>,
  pick: () => (() => Promise<string | null>) | undefined,
) {
  let node = first;
  const ask = asker();
  const block = node.attrs.type === HTML ? htmlBlock : ask?.list.find((b) => b.type === node.attrs.type);
  let hidden = node.attrs.props.hidden === true;
  const over = !!block?.over?.(node.attrs.props);
  const inline = typedInPlace(block) && node.attrs.type !== HTML;
  const spec = block?.inline;
  const Inline = block?.inlineView!;
  const dom = document.createElement('div');
  dom.className = hidden || over ? 'mo-site-block mo-site-block-hidden' : 'mo-site-block';
  dom.contentEditable = 'false';
  const frame = dom.appendChild(document.createElement('div'));
  frame.className = inline ? 'mo-site-block-card mo-site-block-inline' : 'mo-site-block-card';
  const card = inline ? frame : document.createElement('button');
  if (card instanceof HTMLButtonElement) {
    card.type = 'button';
    card.className = 'mo-site-block-card-button';
  } else card.setAttribute('role', 'group');
  const name = block?.nameOf?.(node.attrs.props) ?? block?.label ?? t.blocks.unknown.label;
  card.setAttribute('aria-label', name);
  const paintHidden = () => {
    dom.classList.toggle('mo-site-block-hidden', hidden || over);
    frame.querySelector(':scope > .mo-site-block-hidden-badge')?.remove();
    if (!hidden) return;
    const badge = frame.insertBefore(document.createElement('span'), frame.firstChild);
    badge.className = 'mo-site-block-hidden-badge';
    badge.innerHTML = svgHtml(eyeSlashIcon, 18);
  };
  paintHidden();
  const shown = frame.appendChild(document.createElement('div'));
  shown.className = ask?.data.page
    ? 'mo-site-block-preview mo-site-block-section mo-is-not-prose'
    : 'mo-site-block-preview mo-is-not-prose';
  if (!inline) {
    shown.setAttribute('aria-hidden', 'true');
    shown.inert = true;
    frame.appendChild(card);
  }
  const root = createRoot(shown);
  let active: number | null = null;
  let focus: Focus | null = null;
  let col: number | null = null;
  const folds: Record<number, boolean> = {};
  let bar: { refresh: (shown: boolean) => void; destroy: () => void } | null = null;
  let syncRow: (open: boolean) => void = () => {};
  let mediaIsSet: (row: number) => boolean = () => true;
  let linkTo: ((row: number) => void) | null = null;
  let iconOf: number | null = null;
  let typeOf: number | null = null;
  let rowProps: BlockProps | null = null;
  const openRow = (spec: RowSpec, open: boolean, closesOnChange = false) => {
    rowProps = closesOnChange ? node.attrs.props : null;
    asker()?.row(spec, open);
  };
  let mediaMode: 'panel' | 'kinds' | 'pick' | 'alt' = 'panel';
  const settings = () => {
    iconOf = null;
    typeOf = null;
    dynOpen = false;
    syncRow(true);
  };
  let dynSelected = false;
  let level: 'item' | 'block' = 'block';
  let dynOpen = false;
  let dropped = false;
  let stopAway = () => {};
  let syncDynamic: () => void = () => {};
  let undoDynamic: () => void = () => {};
  let pickPart: (part: string) => void = () => {};
  const single = !!spec?.single;
  const rows = () => (single ? [node.attrs.props as Row] : ((node.attrs.props[spec?.item ?? 'items'] as Row[] | undefined) ?? []));
  const setItems = (items: Row[], patch?: Record<string, unknown>, step = false) => {
    const here = at();
    if (here && single) {
      const props: BlockProps = { ...node.attrs.props };
      for (const [name, value] of Object.entries(items[0] ?? {})) {
        if (value === '' || value === undefined) delete props[name];
        else props[name] = value;
      }
      return void view.dispatch(view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props }));
    }
    if (here) {
      const props: BlockProps = { ...node.attrs.props, [spec?.item ?? 'items']: items };
      for (const [name, value] of Object.entries(patch ?? {})) {
        if (value === undefined) delete props[name];
        else props[name] = value;
      }
      const tr = view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props });
      view.dispatch(step ? closeHistory(tr) : tr);
      if (step) view.dispatch(closeHistory(view.state.tr));
    }
  };
  const change = (c: Change) => {
    if ('active' in c) {
      if ((c.active ?? null) !== typeOf) typeOf = null;
      active = c.active ?? null;
    }
    if (active !== null) dynOpen = false;
    if ('focus' in c) focus = c.focus ?? null;
    if ('col' in c) col = c.col ?? null;
    if (c.items && c.items.length !== rows().length) for (const k of Object.keys(folds)) delete folds[Number(k)];
    if (c.items || c.props) setItems(c.items ?? rows(), c.props, c.step);
    else draw();
  };
  const linesOf = (data: BlockData) => (block ? describe(block, node.attrs.props, data) : [name, aboutUnknown(node.attrs.type)]);
  const draw = () => {
    const ask = asker();
    if (!ask) return;
    if (inline) {
      card.setAttribute('aria-description', hidden ? t.text.hiddenOnPage : '');
      card.setAttribute('aria-label', block?.nameOf?.(node.attrs.props) ?? block?.label ?? node.attrs.type);
      const entries = hasEntryMode(block?.fields) && node.attrs.props.entryMode === 'dynamic';
      shown.inert = entries;
      if (block && entries) {
        active = null;
        focus = null;
        flushSync(() =>
          root.render(
            <>
              <FromLine>{describe(block, node.attrs.props, ask.data).join('. ') || t.blocks.rows.empty}</FromLine>
              {preview(node.attrs.type, node.attrs.props, ask.data)}
            </>,
          ),
        );
        bar?.refresh(dynSelected);
        return;
      }
      const dynamic = hasEntryMode(block?.fields) ? undefined : editorRows(node.attrs.props, ask.data);
      if (dynamic) {
        active = null;
        focus = null;
        flushSync(() =>
          root.render(
            <RowsFromList
              undo={dropped ? { note: t.blocks.rows.typedHidden, label: t.text.undo, run: undoDynamic } : undefined}
              parts={rowParts(node.attrs.props)?.map((p) => ({
                part: p.part,
                text: `${t.blocks.rows.parts[p.part]}: ${p.removed ? t.blocks.rows.removedField : p.nowLabel || t.blocks.rows.noField}`,
              }))}
              onPart={rowParts(node.attrs.props) ? (part) => pickPart(part) : undefined}
              rows={dynamic.rows}
              columnSpan={
                columnSpanOf(node.attrs.props).columnSpan ??
                (node.attrs.type === 'expand' ? 'var(--mo-comp-list-expand-item-column-span)' : undefined)
              }
              line={fromLine(node.attrs.props, ask.data)[0] ?? ''}
              empty={dynamic.rows.length === 0}
              editList={listPageOf(node.attrs.props) ? () => (location.hash = listPageOf(node.attrs.props)!) : undefined}
            />,
          ),
        );
        syncDynamic();
        bar?.refresh(dynSelected);
        return;
      }
      dropped = false;
      flushSync(() =>
        root.render(
          <Inline
            items={rows()}
            props={node.attrs.props}
            data={ask.data}
            active={active}
            col={col}
            focus={focus}
            onChange={change}
            folds={{ ...folds }}
            onFold={(row, open) => {
              if (open === null) delete folds[row];
              else folds[row] = open;
              draw();
            }}
            onSettings={(row) => (linkTo ? linkTo(row) : settings())}
            onEdit={() => void edit()}
            onRow={(spec) => {
              iconOf = null;
              typeOf = null;
              const onChange = (value: BlockProps) => {
                rowProps = null;
                spec.onChange(value);
                rowProps = node.attrs.props;
              };
              openRow({ ...spec, onChange }, true, true);
            }}
            onPick={(field, value, title) => asker()?.page(field, value, title) ?? Promise.resolve(null)}
            onProps={(patch) => {
              const here = at();
              if (here)
                view.dispatch(
                  view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props: { ...node.attrs.props, ...patch } }),
                );
            }}
            onIcon={(row) => {
              iconOf = row;
              typeOf = null;
              mediaMode = mediaIsSet(row) ? 'panel' : 'kinds';
              if (active !== row) change({ active: row, focus: null });
              syncRow(true);
            }}
          />,
        ),
      );
      if (rowProps && rowProps !== node.attrs.props) {
        rowProps = null;
        asker()?.row(null);
      }
      syncRow(false);
      bar?.refresh(active !== null || dynSelected);
      return;
    }
    const lines = linesOf(ask.data);
    card.setAttribute('aria-description', [hidden ? t.text.hiddenOnPage : '', ...lines].filter(Boolean).join('. '));
    const image = preview(node.attrs.type, node.attrs.props, ask.data) ?? (
      <div className="mo-site-block-lines">
        {lines.map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </div>
    );
    flushSync(() => root.render(image));
  };
  const startAt = inline ? fresh.get(node.attrs.props) : undefined;
  let stopStart = () => {};
  if (startAt !== undefined) {
    fresh.delete(node.attrs.props);
    const start = () => {
      const row = Math.max(0, Math.min(startAt, rows().length - 1));
      change({ active: row, ...(spec!.grid ? { col: 0 } : {}), focus: { row, field: spec!.fields[0] } });
    };
    const waiting = () => !!document.querySelector('dialog[open]');
    const check = () => {
      if (waiting()) return;
      stopStart();
      start();
    };
    if (waiting()) {
      const watcher = new MutationObserver(check);
      watcher.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
      document.addEventListener('close', check, true);
      stopStart = () => {
        watcher.disconnect();
        document.removeEventListener('close', check, true);
        stopStart = () => {};
      };
    } else setTimeout(start);
  }
  draw();
  cards.add(draw);

  const at = () => {
    const pos = getPos();
    return pos === undefined ? null : { pos, $pos: view.state.doc.resolve(pos) };
  };
  const top = () => {
    const pos = getPos();
    return pos === undefined ? null : view.state.doc.resolve(pos).index(0);
  };
  const keeps = () => {
    const rules = asker()?.template;
    const type = node.attrs.type;
    const locked = !!rules?.locked?.includes(type);
    const shownOfType = blocksOf(view.state.doc).filter((b) => b.type === type && b.hidden === false).length;
    const last = hidden === false && !!rules?.required?.includes(type) && shownOfType <= 1;
    return { rules, locked, stays: locked || last };
  };
  const edit = async (values?: BlockProps) => {
    const start = at();
    const live = () => (start ? liveBlock(view, start.pos, node.attrs.type) : null);
    const keep = start ? { at: sheetIndexAt(view.state.doc, start.pos), start: values } : undefined;
    const props = await asker()?.edit(node.attrs.type, node.attrs.props, false, live, undefined, keep);
    const here = at();
    if (props && here)
      view.dispatch(
        view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props: hidden ? { ...props, hidden: true } : props }),
      );
  };
  const toggle = () => {
    const here = at();
    if (!here) return;
    const { hidden: _, ...props } = node.attrs.props;
    view.dispatch(view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props: hidden ? props : { ...props, hidden: true } }));
  };
  const remove = () => {
    const here = at();
    if (!here) return;
    view.dispatch(view.state.tr.delete(here.pos, here.pos + node.nodeSize));
    announceRemoved(t.text.blockRemoved(name));
  };
  const changeBlock = (to: string, label: string) => {
    const here = at();
    if (!here) return;
    const byPath = new Map((asker()?.data.site.pages ?? []).map((p) => [p.path, p.title]));
    const before = node.attrs.props;
    const props = changeTo(node.attrs.type, to, before, (item) => (typeof item.href === 'string' ? byPath.get(item.href) : undefined));
    const item = Math.max(0, (active ?? 0) - (node.attrs.type === 'table' && before.header !== false ? 1 : 0));
    fresh.set(props, item + (to === 'table' && props.header !== false ? 1 : 0));
    fresh.set(before, active ?? 0);
    view.dispatch(closeHistory(view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, type: to, props })));
    view.dispatch(closeHistory(view.state.tr));
    undoSnackbar(t.text.changedTo(label), () => undoHistory(view.state, view.dispatch));
  };
  const changeTargets = () => {
    const { rules, stays } = keeps();
    const have: Record<string, number> = {};
    for (const b of blocksOf(view.state.doc)) have[b.type] = (have[b.type] ?? 0) + 1;
    return targets(node.attrs.type, node.attrs.props, { ...rules, have, stays }).flatMap((type) => {
      const target = asker()?.list.find((b) => b.type === type);
      return target ? [{ type, label: target.label, icon: target.icon }] : [];
    });
  };
  const changeRow = (): CardRow | undefined => {
    const submenu = changeTargets().map((b) => ({ icon: b.icon, label: b.label, action: () => changeBlock(b.type, b.label) }));
    return submenu.length ? { icon: changeToIcon, label: t.text.changeTo, action: () => {}, submenu } : undefined;
  };

  const inPanelNow = () => !inline && editsInPanel(atLeastNow('medium'), !!block?.fields.length);
  const menuItems = () => {
    const { rules, locked, stays } = keeps();
    return [
      block?.fields.length
        ? (!inline || (typeof spec?.blockSettings === 'function' ? spec.blockSettings(node.attrs.props) : spec?.blockSettings)) &&
          !inPanelNow() && { icon: blockSettingsIcon, label: t.text.blockSettings, action: () => edit(), row: 'settings' as const }
        : block?.edit && { icon: editElsewhereIcon, label: block.edit.text, action: () => leaveTo(`#${block.edit!.to}`) },
      inline && block?.fields.length && block.edit
        ? { icon: editElsewhereIcon, label: block.edit.text, action: () => leaveTo(`#${block.edit!.to}`) }
        : undefined,
      changeRow(),
      block?.shown || (stays && hidden === false)
        ? undefined
        : {
            icon: hidden ? eyeIcon : eyeSlashIcon,
            label: hidden ? t.text.showOnPage : t.text.hideOnPage,
            action: toggle,
            row: 'visibility' as const,
          },
      ...(locked ? [] : moves(view, top, rules?.locked)),
      { icon: selectAllBlocksIcon, label: t.text.selectBlock, action: () => selectable.start() },
      stays ? undefined : { icon: trashIcon, label: t.common.remove, action: remove, danger: true },
    ];
  };
  const selectable = blockSelectable(view, dom, card, top, inline);
  if (!keeps().locked) blockHandle(view, dom, name, top, keeps().rules?.locked, { tap: () => selectable.toggle(), long: selectable.start });
  if (inline) {
    const rowFieldsOf = (names: string[]) =>
      (single ? block!.fields : (block?.fields.find((f) => f.name === spec!.item)?.fields ?? [])).filter((f) => names.includes(f.name));
    const itemNames = spec!.settings ?? [];
    const linkName = spec!.settings ? undefined : spec!.link;
    const slotNames = spec!.media ?? (spec!.icon ? [spec!.icon] : []);
    const itemFields = rowFieldsOf(itemNames);
    const typedNames = spec!.typed ?? [];
    const typedFields = rowFieldsOf(typedNames);
    const iconFields = rowFieldsOf(slotNames.filter((n) => n !== spec!.itemMedia)).map((f) => ({ ...f, iconsOpen: true }));
    const blockNames = spec!.blockMedia ?? [];
    const blockFields = (block?.fields ?? []).filter((f) => blockNames.includes(f.name));
    const blockValue = () => ({
      ...Object.fromEntries(blockNames.map((n) => [n, node.attrs.props[n] ?? blockFields.find((f) => f.name === n)?.default ?? ''])),
      ...(spec!.itemMedia
        ? layoutOf(node.attrs.props) === 'multi-aspect-ratio'
          ? { layout: 'uncontained', multiAspectRatio: 'true' }
          : { layout: layoutOf(node.attrs.props) }
        : {}),
    });
    const valueOf = (row: Row, names: string[]) => ({
      ...blockValue(),
      ...row,
      ...Object.fromEntries(
        names.map((n) => {
          const field = rowFieldsOf([n])[0];
          return [n, row[n] ?? field?.default ?? (field?.type === 'list' ? [] : field?.type === 'boolean' ? false : '')];
        }),
      ),
    });
    const setFields = (list: Row[], i: number, names: string[], v: BlockProps) =>
      single
        ? [
            {
              ...list[0],
              ...Object.fromEntries(names.map((n) => [n, typeof v[n] === 'boolean' || Array.isArray(v[n]) ? v[n] : String(v[n] ?? '')])),
            },
          ]
        : names.reduce(
            (items, n) =>
              setField(items, i, n, typeof v[n] === 'boolean' || Array.isArray(v[n]) ? v[n] : String(v[n] ?? ''), spec!.fields[0]),
            list,
          );
    const pickLink = async (i: number) => {
      const field = linkName ? rowFieldsOf([linkName])[0] : undefined;
      if (!field || !linkName) return;
      const picked = await asker()?.page(field, String(rows()[i]?.[linkName] ?? ''), field.label);
      if (picked === null || picked === undefined) return;
      setItems(setFields(rows(), i, [linkName], { [linkName]: picked }));
    };
    if (linkName) linkTo = (row) => void pickLink(row);
    const setBlockAndItems = (items: Row[], v: BlockProps) => {
      const here = at();
      if (!here) return;
      const own = Object.fromEntries(blockNames.map((n) => [n, v[n]]));
      const props = { ...node.attrs.props, ...own, [spec!.item]: items };
      view.dispatch(view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props }));
    };
    const compact = () => !atLeastNow('medium');
    const gridActions = (g: NonNullable<typeof spec>['grid'] & object, saved: string[][]): BarAction[] => {
      if (active === null) return [];
      const list = saved.length ? saved : [['']];
      const [r, c] = [active, col ?? 0];
      const width = list[0]?.length ?? 1;
      const own = node.attrs.props.columns;
      const go = (cells: string[][], row: number, column: number, columns: unknown = own) =>
        change({ items: cells as unknown as Row[], props: { columns }, active: row, col: column, focus: { row, field: String(column) } });
      const chosen = c < width ? chosenAlign(own, width)[c] : null;
      const aligned = (value: 'left' | 'center' | 'right' | null, kind: BarAction['kind'], label: string): BarAction => ({
        kind,
        label,
        pressed: chosen === value,
        action: () => go(list, r, c, withAlign(own, width, c, value)),
      });
      return [
        { kind: 'above', label: spec!.texts.addAbove, action: () => go(addRowAt(list, r), r, c) },
        { kind: 'below', label: spec!.texts.addBelow, action: () => go(addRowAt(list, r + 1), r + 1, c) },
        { kind: 'column-before', label: g.addColumnBefore, action: () => go(addColumnAt(list, c), r, c, columnAddedAt(own, width, c)) },
        {
          kind: 'column-after',
          label: g.addColumnAfter,
          action: () => go(addColumnAt(list, c + 1), r, c + 1, columnAddedAt(own, width, c + 1)),
        },
        ...(list.length > 1 && r < list.length
          ? [{ kind: 'delete-row' as const, label: g.deleteRow, action: () => go(removeRowAt(list, r), Math.min(r, list.length - 2), c) }]
          : []),
        ...((list[0]?.length ?? 1) > 1 && c < (list[0]?.length ?? 1)
          ? [
              {
                kind: 'delete-column' as const,
                label: g.deleteColumn,
                action: () => go(removeColumnAt(list, c), r, Math.min(c, width - 2), columnRemovedAt(own, width, c)),
              },
            ]
          : []),
        ...(c < width
          ? [
              aligned('left', 'align-left', g.alignLeft),
              aligned('center', 'align-center', g.alignCenter),
              aligned('right', 'align-right', g.alignRight),
              aligned(null, 'align-auto', g.alignAuto),
            ]
          : []),
      ];
    };
    const pickBlock = () => {
      level = 'block';
      active = null;
      col = null;
      focus = null;
      iconOf = null;
      dynSelected = true;
      (document.activeElement as HTMLElement | null)?.blur?.();
      draw();
    };
    dom.addEventListener(
      'pointerdown',
      (e) => {
        const target = e.target;
        if (!(target instanceof Element) || target.closest('.mo-site-block-row, .mo-site-block-handle, .mo-site-block-mark')) return;
        if (single || !card.contains(target)) return;
        if (!target.closest('[data-row]')) {
          if (target.closest('button, a, input, textarea, select')) return;
          return pickBlock();
        }
        level = 'item';
        setTimeout(() => bar?.refresh(active !== null || dynSelected));
      },
      true,
    );
    let tabbed = false;
    const tabbing = (e: KeyboardEvent) => void (tabbed = e.key === 'Tab');
    const pointing = () => void (tabbed = false);
    document.addEventListener('keydown', tabbing, true);
    document.addEventListener('pointerdown', pointing, true);
    dom.addEventListener('focusin', (e) => {
      const target = e.target;
      if (!tabbed || single || !(target instanceof Element) || !target.closest('[data-row]') || level === 'item') return;
      level = 'item';
      setTimeout(() => bar?.refresh(active !== null || dynSelected));
    });
    if (pickedBlocks.has(node.attrs.props)) {
      pickedBlocks.delete(node.attrs.props);
      setTimeout(pickBlock);
    }
    const rowActions = (): BarAction[] => itemActions();
    const itemActions = (): BarAction[] => {
      const list = rows();
      if (spec!.grid) return gridActions(spec!.grid, list as unknown as string[][]);
      if (
        !single &&
        !isDynamic() &&
        active !== null &&
        spec!.settings &&
        spec!.barLink !== false &&
        (active >= list.length || isEmptyRow(list[active]))
      )
        return [{ kind: 'link', label: spec!.texts.link ?? '', action: settings }];
      if (single && spec!.texts.changeLink && active !== null)
        return [
          {
            kind: 'change-link',
            label: spec!.texts.changeLink,
            action: () => {
              settings();
              reachField(spec!.texts.settings ?? '');
            },
          },
        ];
      if (single || isDynamic() || active === null || active >= list.length || isEmptyRow(list[active])) return [];
      const i = active;
      const go = (items: Row[], to: number) => change({ items, active: to, focus: { row: to, field: spec!.fields[0] } });
      return [
        ...((itemNames.length || linkName) && spec!.barLink !== false
          ? [{ kind: 'link' as const, label: spec!.texts.link ?? '', action: itemNames.length ? settings : () => void pickLink(i) }]
          : []),
        ...(typedNames.length
          ? [
              {
                kind: 'type' as const,
                label: spec!.texts.type ?? '',
                action: () => {
                  iconOf = null;
                  typeOf = i;
                  dynOpen = false;
                  syncRow(true);
                },
              },
            ]
          : []),
        ...(spec!.max === undefined || list.length < spec!.max
          ? [
              { kind: 'above' as const, label: spec!.texts.addAbove, action: () => go(addAt(list, i, spec!.fields[0]), i) },
              { kind: 'below' as const, label: spec!.texts.addBelow, action: () => go(addAt(list, i + 1, spec!.fields[0]), i + 1) },
            ]
          : []),
        ...(i > 0 ? [{ kind: 'up' as const, label: t.common.moveUp, action: () => go(moveBy(list, i, -1), i - 1) }] : []),
        ...(i < list.length - 1 ? [{ kind: 'down' as const, label: t.common.moveDown, action: () => go(moveBy(list, i, 1), i + 1) }] : []),
      ];
    };
    const dynamicNames = ['dynamic', 'from', 'tags', 'howMany', 'button'];
    const dynamicFields = (block?.fields ?? []).filter((f) => dynamicNames.includes(f.name));
    const entries = hasEntryMode(block?.fields);
    const canDynamic = !entries && dynamicFields.some((f) => f.name === 'from');
    const isDynamic = () => !entries && !!sourceOf(node.attrs.props.from);
    const setProps = (props: BlockProps) => {
      const here = at();
      if (here) view.dispatch(view.state.tr.setNodeMarkup(here.pos, undefined, { ...node.attrs, props }));
    };
    const dynamicSpec = () => {
      const props = node.attrs.props;
      return {
        headline: block?.nameOf?.(props) ?? block?.label ?? node.attrs.type,
        fields: dynamicFields,
        value: Object.fromEntries(dynamicFields.map((f) => [f.name, props[f.name] ?? (f.multiple ? [] : '')])),
        onChange: (v: BlockProps) => {
          const now_ = node.attrs.props;
          const was = sourceOf(now_.from);
          const next = { ...now_ };
          for (const f of dynamicFields) {
            const value = v[f.name];
            if (value === undefined || value === '' || (Array.isArray(value) && !value.length)) delete next[f.name];
            else next[f.name] = value;
          }
          const now = sourceOf(next.from);
          if (was !== now) {
            delete next.tags;
            delete next.map;
          }
          if (!was && now) dropped = rows().some((r) => !isEmptyRow(r));
          if (!now) dropped = false;
          setProps(next);
        },
      };
    };
    syncDynamic = () => {
      if (dynOpen) openRow(dynamicSpec(), false);
    };
    const openDynamic = () => {
      iconOf = null;
      typeOf = null;
      active = null;
      focus = null;
      dynSelected = true;
      dynOpen = true;
      openRow(dynamicSpec(), true);
      draw();
    };
    undoDynamic = () => {
      dropped = false;
      const { from: _from, tags: _tags, howMany: _howMany, map: _map, ...rest } = node.attrs.props;
      setProps(rest);
      syncDynamic();
    };
    pickPart = (part: string) => {
      const info = rowParts(node.attrs.props)?.find((p) => p.part === part);
      if (!info) return;
      const none = part !== 'title' ? [{ label: t.blocks.rows.noField, value: '' }] : [];
      iconOf = null;
      typeOf = null;
      dynSelected = true;
      dynOpen = false;
      openRow(
        {
          headline: t.blocks.rows.parts[part as keyof typeof t.blocks.rows.parts],
          fields: [
            {
              name: 'field',
              label: t.blocks.rows.fieldShown,
              type: 'select',
              options: [...none, ...info.choices.map((c) => ({ label: c.label, value: c.name }))],
            },
          ],
          value: { field: info.now ?? '' },
          closes: true,
          onChange: (v: BlockProps) => {
            const map = withPart(info.asRows, node.attrs.props.map, part as 'title', String(v.field ?? ''));
            const { map: _old, ...rest } = node.attrs.props;
            setProps(map ? { ...rest, map } : rest);
          },
        },
        true,
      );
      draw();
    };
    if (canDynamic)
      dom.addEventListener('pointerdown', () => {
        if (!isDynamic() || dynSelected) return;
        dynSelected = true;
        draw();
      });
    const gear = () =>
      !compact()
        ? undefined
        : isDynamic()
          ? openDynamic
          : itemNames.length
            ? settings
            : spec!.blockSettings === true
              ? () => void edit()
              : undefined;
    const owner = {};
    bar = {
      refresh(shown) {
        setChangeToActions(owner, shown ? changeToActions(changeTargets(), changeBlock, t.text.changeToBlock, [t.text.changeTo]) : null);
        if (!shown) return blockBar.hide(owner);
        const action = gear();
        const split = splitRow(menuItems().filter((it): it is CardItem => !!it));
        const state: BlockBarState = {
          name,
          actions: single || level === 'item' ? rowActions() : [],
          level: single ? 'item' : level,
          item: () => dom.querySelector<HTMLElement>(`[data-row="${active}"]`),
          selectBlock: single ? undefined : { label: t.text.selectThisBlock, action: pickBlock },
          edit: action && { label: t.common.edit, action },
          dynamic: canDynamic ? { label: t.blocks.rows.dynamicTip, on: isDynamic(), action: openDynamic } : undefined,
          row: { host: dom, items: split.row },
          menu: split.menu,
        };
        blockBar.show(owner, state);
      },
      destroy: () => {
        setChangeToActions(owner, null);
        blockBar.hide(owner);
      },
    };
    (dom as CardHost).refresh = () => bar?.refresh(active !== null || dynSelected);
    (dom as CardHost).activeRow = () => active;
    (dom as CardHost).blockSelected = () => dynSelected && active === null && level === 'block';
    syncRow = (open) => {
      if (active !== null && !dynOpen && (itemNames.length || (slotNames.length && iconOf !== null) || typeOf === active))
        openRow(specOf(active), open || !compact());
    };
    const kindField = spec!.itemMedia ? rowFieldsOf([spec!.itemMedia])[0] : blockFields[0];
    const imageByDefault = !!kindField?.options?.some((o) => o.value === '');
    const kindOf = (i = 0) =>
      spec!.itemMedia
        ? String(
            rows()[i]?.[spec!.itemMedia] ||
              (!imageByDefault && entryMediaOf(rows()[i] ?? {}, node.attrs.props.media) === 'video' ? 'video' : 'image'),
          )
        : String(node.attrs.props[kindField?.name ?? ''] ?? kindField?.default ?? '');
    const isImageKind = (k: string) => ['image', 'avatar', 'square', 'landscape'].includes(k);
    mediaIsSet = (i) => {
      const r = rows()[i] ?? {};
      const k = kindOf(i);
      return k === 'none' ? false : k === 'video' ? !!r.video : isImageKind(k) ? !!r.image : !!r.icon;
    };
    const putRow = (i: number, patch: Row) =>
      setItems(
        rows().map((r, j) =>
          j === i ? (Object.fromEntries(Object.entries({ ...r, ...patch }).filter(([, v]) => v !== '' && v !== undefined)) as Row) : r,
        ),
      );
    const mediaSpecOf = (i: number): RowSpec => {
      const r = rows()[i] ?? {};
      const k = kindOf(i);
      const again = () => {
        syncRow(true);
      };
      const own = splitPicture(String(r.image ?? ''));
      const reopen = (mode: typeof mediaMode) => {
        mediaMode = mode;
        again();
      };
      const kinds = {
        label: t.forms.mediaKind,
        name: 'mo-media-kind',
        value: k,
        options: (kindField.options ?? [])
          .map((o) => ({ label: o.label, value: spec!.itemMedia && o.value === '' ? 'image' : o.value }))
          .filter((o) => !spec!.itemMedia || r.card === true || (o.value !== 'icon' && o.value !== 'none')),
        onChange: (value: string) => {
          if (spec!.itemMedia)
            setItems(setFields(rows(), i, [spec!.itemMedia], { [spec!.itemMedia]: imageByDefault && value === 'image' ? '' : value }));
          else setItems(rows(), { [kindField.name]: value });
          mediaMode = value === 'none' ? 'panel' : 'pick';
          again();
        },
      };
      const value = { ...valueOf(r, slotNames), ...blockValue(), ...(imageByDefault ? {} : { [kindField.name]: k }) };
      const base = { headline: spec!.texts.icon ?? '', value };
      if (mediaMode === 'kinds') return { ...base, fields: [], onChange: () => {}, media: { kinds } };
      if (mediaMode === 'pick' || !mediaIsSet(i))
        return {
          ...base,
          fields: iconFields,
          onChange: (v: BlockProps) => {
            setItems(setFields(rows(), i, slotNames, v));
            if (v.image || v.video) mediaMode = 'panel';
            if (mediaMode === 'panel') again();
          },
          media: { actions: [{ label: t.forms.changeMedia, action: () => reopen('kinds') }] },
        };
      const image = isImageKind(k);
      const ratioNow =
        k !== 'image' || spec!.grid
          ? ''
          : !spec!.itemMedia
            ? ratioProp(node.attrs.props)
            : layoutOf(node.attrs.props) === 'multi-aspect-ratio'
              ? r.card === true
                ? aspectProp(r.aspect)
                : ''
              : r.card === true
                ? ratioProp(node.attrs.props)
                : '';
      const altView = mediaMode === 'alt';
      return {
        ...base,
        fields: altView ? iconFields.filter((f) => f.name === 'alt' || (!!spec!.itemMedia && f.name === 'aspect')) : [],
        onChange: altView ? (v: BlockProps) => setItems(setFields(rows(), i, slotNames, v)) : () => {},
        media: {
          preview: mediaPreview(r, k),
          actions: [
            { label: t.forms.changeMedia, action: () => reopen('kinds') },
            image
              ? {
                  label: t.forms.changeImage,
                  action: async () => {
                    const chosen = await pick()?.();
                    if (!chosen) return;
                    putRow(i, { image: chosen, alt: '' });
                    reopen('alt');
                  },
                }
              : k === 'video'
                ? { label: t.blocks.video.changeUrl, action: () => reopen('pick') }
                : { label: t.forms.changeIcon, action: () => reopen('pick') },
            ...(image && ratioNow
              ? [
                  {
                    label: t.text.crop,
                    action: async () => {
                      const next = await cropView({
                        src: own.src,
                        format: ratioNow,
                        crop: own.format === ratioNow ? own.crop : null,
                        ratios: [ratioNow],
                      });
                      if (next) putRow(i, { image: joinPicture(own.src, next.format, next.crop) });
                    },
                  },
                ]
              : []),
            ...(image || (k === 'video' && !!r.thumbnail) ? [{ label: t.blocks.picture.alt, action: () => reopen('alt') }] : []),
            ...(image ? [{ label: t.common.remove, kind: 'text' as const, action: () => putRow(i, { image: '', alt: '' }) }] : []),
          ],
        },
      };
    };
    const specOf = (i: number) => {
      const row = rows()[i] ?? {};
      if (typeOf === i)
        return {
          headline: spec!.texts.type ?? '',
          fields: typedFields,
          value: valueOf(row, typedNames),
          onChange: (v: BlockProps) => setItems(setFields(rows(), i, typedNames, v)),
        };
      if (iconOf === i && spec!.media && kindField) return mediaSpecOf(i);
      if (iconOf === i)
        return {
          headline: spec!.texts.icon ?? '',
          fields: i === 0 ? [...blockFields, ...iconFields] : iconFields,
          value: valueOf(row, slotNames),
          closes: !spec!.media,
          onChange: (v: BlockProps) => {
            if (!spec!.media) iconOf = null;
            if (i === 0 && blockNames.length) setBlockAndItems(setFields(rows(), i, slotNames, v), v);
            else setItems(setFields(rows(), i, slotNames, v));
          },
        };
      return {
        headline: spec!.texts.settings ?? '',
        fields: itemFields,
        value: valueOf(row, itemNames),
        onChange: (v: BlockProps) => setItems(setFields(rows(), i, itemNames, v)),
      };
    };
    const inside = (target: EventTarget | null) =>
      target instanceof Element &&
      (dom.contains(target) ||
        !!target.closest('.mo-editor-tools, .mo-menu[popover="manual"], .mo-editor-side-sheet, dialog[open], [data-keeps-block]'));
    const away = (e: Event) => {
      if ((active === null && !dynSelected) || inside(e.target)) return;
      if (e.type === 'focusin' && active === null) return;
      active = null;
      col = null;
      iconOf = null;
      typeOf = null;
      focus = null;
      dynSelected = false;
      level = 'block';
      dynOpen = false;
      asker()?.row(null);
      const list = rows();
      const kept = spec!.grid ? (trimmed(list as unknown as string[][]) as unknown as Row[]) : single ? list : withoutEmpty(list);
      const cut = spec!.grid ? columnsCut(node.attrs.props.columns, (kept as unknown as string[][])[0].length) : undefined;
      if (
        spec!.grid
          ? JSON.stringify(kept) !== JSON.stringify(list) || JSON.stringify(cut) !== JSON.stringify(node.attrs.props.columns)
          : kept !== list
      )
        setItems(kept, spec!.grid ? { columns: cut } : undefined);
      else draw();
    };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('focusin', away, true);
    stopAway = () => {
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('focusin', away, true);
      document.removeEventListener('keydown', tabbing, true);
      document.removeEventListener('pointerdown', pointing, true);
    };
  }
  const pointer = {};
  dom.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || dom.classList.contains('mo-site-block-dragging') || blockSelection.places().length) return;
    const split = splitRow(
      menuItems()
        .filter((it): it is CardItem => !!it)
        .map((it) => (it.row === 'settings' ? { ...it, icon: blockSettingsIcon } : it)),
    );
    blockBar.point(pointer, { host: dom, items: split.row });
  });
  dom.addEventListener('pointerleave', () => blockBar.unpoint(pointer));
  const close = inline ? () => {} : cardBar(view, dom, card, name, menuItems, () => inPanelNow() && void edit());
  reopens.set(dom, (values) => void edit(values));
  return {
    dom,
    update: (next: Node) => {
      if (next.type !== node.type || next.attrs.type !== node.attrs.type) return false;
      if (!inline) {
        const { hidden: was, ...before } = node.attrs.props ?? {};
        const { hidden: now, ...after } = next.attrs.props ?? {};
        if ((was === true) === (now === true) || JSON.stringify(before) !== JSON.stringify(after)) return false;
        node = next;
        hidden = now === true;
        paintHidden();
        card.setAttribute('aria-description', [hidden ? t.text.hiddenOnPage : '', ...linesOf(asker()!.data)].filter(Boolean).join('. '));
        (dom as CardHost).refresh?.();
        return true;
      }
      node = next;
      if ((next.attrs.props.hidden === true) !== hidden) {
        hidden = !hidden;
        paintHidden();
      }
      draw();
      return true;
    },
    stopEvent: () => true,
    ignoreMutation: () => true,
    destroy: () => {
      stopStart();
      close();
      blockBar.unpoint(pointer);
      selectable.destroy();
      stopAway();
      bar?.destroy();
      if (inline) asker()?.row(null);
      cards.delete(draw);
      queueMicrotask(() => root.unmount());
    },
  };
}

export default forwardRef<MarkdownHandle, Props>(function MarkdownEditor(
  { value, onChange, addImage, blocks, sheet: sheetProp, short, h1, startFocused, onH1, looks, sections, frame, onPreview, viewOnSite },
  ref,
) {
  const spaced = !!blocks;
  const framed = frame ?? !sections;
  const root = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const editor = useRef<Editor | null>(null);
  const changed = useRef(onChange);
  changed.current = onChange;
  const h1Changed = useRef(onH1);
  h1Changed.current = onH1;
  const sheeted = useRef(blocks ?? sheetProp);
  sheeted.current = blocks ?? sheetProp;
  const [ready, setReady] = useState(false);
  const copyKey = (blocks ?? sheetProp)?.copy;
  useEffect(() => {
    const view = ready && editor.current?.action((ctx) => ctx.get(editorViewCtx));
    if (view && copyKey) sheeted.current?.offer((index) => sheetTarget(view, index));
  }, [ready, copyKey]);
  const picking = useRef(addImage);
  picking.current = addImage;
  const looked = useRef(looks);
  looked.current = looks;
  const [active, setActive] = useState<string[]>([]);
  const [inText, setInText] = useState(false);
  const [choices, setChoices] = useState<number[]>([1]);
  const [noColor, setNoColor] = useState(false);
  const [holding, setHolding] = useState(false);
  const [inBar, setInBar] = useState(false);
  const [kindsAt, setKindsAt] = useState<{ at: HTMLElement; group: KindGroup } | null>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const [moreAt, setMoreAt] = useState<HTMLElement | null>(null);
  const [colorAt, setColorAt] = useState<HTMLElement | null>(null);
  const [barWidth, setBarWidth] = useState(0);
  const [iconSize, setIconSize] = useState(40);
  const [alignAt, setAlignAt] = useState<HTMLElement | null>(null);
  useEffect(() => {
    alignAt?.setAttribute('aria-expanded', 'true');
    return () => alignAt?.setAttribute('aria-expanded', 'false');
  }, [alignAt]);
  const cards = useRef(new Set<() => void>());
  const data = blocks?.data;
  useEffect(
    () => queueMicrotask(() => cards.current.forEach((draw) => draw())),
    [data?.lists, data?.testimonials, data?.site, data?.path, data?.page?.values],
  );

  useEffect(() => {
    let cancelled = false;
    let loaded = false;
    const marking = $prose(
      () =>
        new Plugin({
          view: (view) => {
            const focus = () => setInText(view.hasFocus());
            view.dom.addEventListener('focus', focus);
            view.dom.addEventListener('blur', focus);
            return {
              destroy: () => {
                view.dom.removeEventListener('focus', focus);
                view.dom.removeEventListener('blur', focus);
              },
              update: (view) => {
                focus();
                const next = headingChoices(levelsOf(view.state.doc));
                setChoices((was) => (was.join() === next.join() ? was : next));
                const now = [...activeOf(view.state)].map((name) => (h1 && name === 'h1' ? 'h2' : name)).sort();
                setActive((was) => (was.join() === now.join() ? was : now));
                setNoColor(inLabel(view.state) || (!!sections && inSectionHeading(view.state)));
              },
            };
          },
        }),
    );
    const onEdit = $prose(
      () =>
        new Plugin({
          view: () => ({
            update: (view, prev) => {
              if (!loaded || view.state.doc.eq(prev.doc)) return;
              changed.current();
              if (!h1) return;
              const [before, now] = [h1TextOf(prev.doc), h1TextOf(view.state.doc)];
              if (now !== before) h1Changed.current?.(now, before);
            },
          }),
        }),
    );
    const imageView = $view(
      imageSchema.node,
      () => (node, view, getPos) =>
        imageCard(
          node,
          view,
          getPos,
          () => sheeted.current,
          () => picking.current,
        ),
    );
    const dividerView = $view(hrSchema.node, () => (node, view, getPos) => dividerCard(node, view, getPos));
    const cardView = $view(
      siteBlockSchema.node,
      () => (node, view, getPos) =>
        blockCard(
          node,
          view,
          getPos,
          () => sheeted.current,
          cards.current,
          () => picking.current,
        ),
    );
    const looking = $prose(
      () =>
        new Plugin({
          props: {
            decorations: (state) => {
              const looks = looked.current;
              if (!looks) return null;
              const nodes: { node: Node; pos: number }[] = [];
              state.doc.forEach((node, pos) => void nodes.push({ node, pos }));
              const marks = looks(nodes.map(({ node }) => lookItem(node)));
              return DecorationSet.create(
                state.doc,
                nodes.flatMap(({ node, pos }, i) =>
                  marks[i] ? [Decoration.node(pos, pos + node.nodeSize, { 'data-look': marks[i]! })] : [],
                ),
              );
            },
          },
        }),
    );
    const numbering = $prose(
      () =>
        new Plugin({
          view: (view) => {
            const watch = new MutationObserver(() => numberBlocks(view.dom));
            watch.observe(view.dom, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label'] });
            numberBlocks(view.dom);
            return { update: () => numberBlocks(view.dom), destroy: () => watch.disconnect() };
          },
        }),
    );
    let hinted = false;
    const naming = $prose(
      () =>
        new Plugin({
          props: {
            attributes: () => ({ 'aria-label': t.text.textField, ...(hinted ? {} : { 'aria-description': t.text.toolsHint }) }),
            handleDOMEvents: {
              blur: (view) => {
                if (!hinted) {
                  hinted = true;
                  view.dom.removeAttribute('aria-description');
                }
                return false;
              },
            },
          },
        }),
    );
    let made = makeEditor(root.current, value)
      .use(naming)
      .use(cardView)
      .use(imageView)
      .use(dividerView)
      .use(dividerArrows)
      .use(cardDeletes)
      .use(marking)
      .use(blockSelecting)
      .use(onEdit)
      .use(looking)
      .use(numbering)
      .use(sectionFrame(framed, sections))
      .use(gapHere)
      .use(keepCaret)
      .use(tapBelow)
      .use(checkMarks(checkIcon))
      .use(history)
      .use(liveTracking)
      .use(pastedCopies)
      .use(clipboard);
    if (h1) made = made.use(firstHeading);
    (spaced ? made.use(spacing) : made).create().then((created) => {
      if (cancelled) return created.destroy();
      editor.current = created;
      if (spaced)
        created.action((ctx) => {
          const view = ctx.get(editorViewCtx);
          view.dispatch(view.state.tr.setMeta('addToHistory', false));
          view.dispatch(view.state.tr.setSelection(Selection.atStart(view.state.doc)).setMeta('addToHistory', false));
        });
      if (startFocused)
        created.action((ctx) => {
          const view = ctx.get(editorViewCtx);
          view.dispatch(view.state.tr.setSelection(Selection.atStart(view.state.doc)).setMeta('addToHistory', false));
          view.focus();
        });
      loaded = true;
      setReady(true);
    });
    return () => {
      cancelled = true;
      editor.current?.destroy();
      editor.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({
    markdown: () => editor.current?.action(markdownOf) ?? null,
    parts: () => editor.current?.action(partsOf) ?? null,
    h1: () => editor.current?.action((ctx) => h1TextOf(ctx.get(editorViewCtx).state.doc)),
    bare: () =>
      !!editor.current?.action((ctx) => {
        let bare = true;
        const h1Node = h1Of(ctx.get(editorViewCtx).state.doc)?.node;
        ctx.get(editorViewCtx).state.doc.forEach((node) => {
          if (node !== h1Node && node.type.name !== 'siteBlock' && node.textContent.trim()) bare = false;
        });
        return bare;
      }),
    showBlock: (at) =>
      editor.current?.action((ctx) => {
        const view = ctx.get(editorViewCtx);
        let n = -1;
        view.state.doc.forEach((node, pos) => {
          if (node.type.name !== 'siteBlock' || ++n !== at) return;
          const el = view.nodeDOM(pos);
          if (!(el instanceof HTMLElement)) return;
          for (const old of view.dom.querySelectorAll('.mo-editor-wrong')) old.classList.remove('mo-editor-wrong');
          void el.offsetWidth;
          el.classList.add('mo-editor-wrong');
          el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        });
      }),
    removeEmptyRows: (at) =>
      editor.current?.action((ctx) => {
        const view = ctx.get(editorViewCtx);
        let tr = view.state.tr;
        let n = -1;
        const blocks: { pos: number; node: Node; at: number }[] = [];
        view.state.doc.forEach((node, pos) => node.type.name === 'siteBlock' && blocks.push({ pos, node, at: ++n }));
        for (const { pos, node, at: i } of blocks.reverse()) {
          if (node.attrs.props?.hidden || (at !== undefined && at !== i)) continue;
          const left = leaveOut(node.attrs.type, node.attrs.props);
          if (left === undefined) continue;
          tr = left === null ? tr.delete(pos, pos + node.nodeSize) : tr.setNodeMarkup(pos, undefined, { ...node.attrs, props: left });
        }
        if (tr.docChanged) view.dispatch(tr);
      }),
    setH1: (text) =>
      editor.current?.action((ctx) => {
        const view = ctx.get(editorViewCtx);
        const tr = h1Written(view.state, text);
        if (tr) view.dispatch(tr.setMeta('addToHistory', false));
      }),
  }));

  function run<T>(command: { key: CmdKey<T> }, payload?: T) {
    editor.current?.action(callCommand(command.key, payload));
  }

  function setKind(kind: string) {
    editor.current?.action((ctx) => {
      const view = ctx.get(editorViewCtx);
      const { schema, selection } = view.state;
      const is = (k: string) => activeOf(view.state).has(k);
      const outOfLists = () => {
        for (
          let i = 0;
          i < 10 && (is('bullet') || is('check') || is('ordered')) && liftListItem(schema.nodes.list_item)(view.state, view.dispatch);
          i++
        );
      };
      const outOfQuotes = () => {
        for (let i = 0; i < 10 && is('quote') && lift(view.state, view.dispatch); i++);
      };
      if (['small', 'medium', 'large'].includes(kind) && (is('bullet') || is('check') || is('ordered'))) {
        sizeListText(view, kind);
        return view.focus();
      }
      if (kind === 'label') {
        toggleLabel(view);
        return view.focus();
      }
      const ownBlocks = ['bodyLarge', 'bodyMedium', 'bodySmall', 'eyebrow'];
      if (kind === 'large' || kind === 'small') {
        outOfLists();
        outOfQuotes();
        if (is('h1') || is('h2') || is('h3')) callCommand(turnIntoTextCommand.key)(ctx);
        const { $from } = view.state.selection;
        if ($from.parent.type.name !== 'heading') {
          const align = $from.parent.attrs.align ?? null;
          view.dispatch(view.state.tr.setNodeMarkup($from.before(), schema.nodes[kind === 'small' ? 'bodySmall' : 'bodyLarge'], { align }));
        }
        return view.focus();
      }
      if (ownBlocks.includes(view.state.selection.$from.parent.type.name)) {
        const { $from } = view.state.selection;
        view.dispatch(view.state.tr.setNodeMarkup($from.before(), schema.nodes.paragraph, { align: $from.parent.attrs.align ?? null }));
        if (kind === 'medium') return view.focus();
      }
      const mark = (checked: boolean | null) => {
        const { state } = view;
        const { $from } = state.selection;
        for (let d = $from.depth; d > 0; d--) {
          if ($from.node(d).type.name === 'bullet_list') {
            const tr = state.tr;
            const list = $from.node(d);
            const start = $from.before(d);
            list.forEach((item, offset) => tr.setNodeMarkup(start + 1 + offset, undefined, { ...item.attrs, checked }));
            view.dispatch(tr);
            return;
          }
        }
      };
      if (kind === 'check' || kind === 'bullet' || kind === 'ordered') {
        if (is(kind)) {
          outOfLists();
          return view.focus();
        }
      }
      if (kind === 'check') {
        if (!is('bullet')) setKind('bullet');
        mark(false);
        return view.focus();
      }
      if (kind === 'quote') {
        if (!is('quote')) {
          outOfLists();
          if (is('h1') || is('h2') || is('h3')) callCommand(turnIntoTextCommand.key)(ctx);
          callCommand(wrapInBlockquoteCommand.key)(ctx);
        }
        return view.focus();
      }
      if (kind === 'bullet' && is('check')) {
        mark(null);
        return view.focus();
      }
      if (kind === 'bullet' || kind === 'ordered') {
        const list = schema.nodes[kind === 'bullet' ? 'bullet_list' : 'ordered_list'];
        const { $from } = view.state.selection;
        for (let d = $from.depth; d > 0; d--) {
          const node = $from.node(d);
          if (node.type.name !== 'bullet_list' && node.type.name !== 'ordered_list') continue;
          if (node.type !== list) view.dispatch(view.state.tr.setNodeMarkup($from.before(d), list, { spread: node.attrs.spread }));
          return view.focus();
        }
        outOfQuotes();
        if (is('h1') || is('h2') || is('h3')) callCommand(turnIntoTextCommand.key)(ctx);
        callCommand((kind === 'bullet' ? wrapInBulletListCommand : wrapInOrderedListCommand).key)(ctx);
        return view.focus();
      }
      outOfLists();
      outOfQuotes();
      if (kind === 'medium') callCommand(turnIntoTextCommand.key)(ctx);
      else callCommand(wrapInHeadingCommand.key, Number(kind.slice(1)))(ctx);
      view.focus();
    });
  }

  function link() {
    editor.current?.action((ctx) => void holdWhile(editLink(ctx.get(editorViewCtx))));
  }

  function color(name: string | null) {
    editor.current?.action((ctx) => paint(ctx.get(editorViewCtx), name));
  }

  async function holdWhile<T>(task: Promise<T>) {
    setHolding(true);
    try {
      return await task;
    } finally {
      setHolding(false);
    }
  }

  async function sectionSettings() {
    let current: ReturnType<typeof sectionHeading> = null;
    editor.current?.action((ctx) => void (current = sectionHeading(ctx.get(editorViewCtx).state)));
    const at = current as ReturnType<typeof sectionHeading>;
    if (!at) return;
    const view = editor.current?.action((ctx) => ctx.get(editorViewCtx));
    const live = view && (() => liveSection(view, at.pos));
    const answered = await holdWhile(Promise.resolve((blocks ?? sheetProp)?.section(at, { image: at.level === 2, width: true, live })));
    if (!answered) return;
    editor.current?.action((ctx) => {
      const view = ctx.get(editorViewCtx);
      setSection(view, answered);
      view.focus();
    });
  }

  async function image() {
    const src = await holdWhile(addImage!());
    if (!src) return;
    const sheet = blocks ?? sheetProp;
    if (sheet && liveSheet('fields', atLeastNow('medium'))) {
      run(insertImageCommand, { src, alt: '' });
      const view = editor.current?.action((ctx) => ctx.get(editorViewCtx));
      if (!view) return;
      let at = -1;
      const cursor = view.state.selection.from;
      view.state.doc.descendants((n, pos) => {
        if (n.type.name === 'image' && n.attrs.src === src && (at < 0 || Math.abs(pos - cursor) < Math.abs(at - cursor))) at = pos;
      });
      if (at >= 0) void sheet.edit(IMAGE, { src, alt: '' }, false, () => liveImage(view, at), 'alt');
      return;
    }
    const own = (await holdWhile(sheet?.alt({ src, alt: '', decorative: false }, 'new') ?? Promise.resolve(null))) ?? {
      alt: '',
      decorative: false,
    };
    run(insertImageCommand, { src: imageSrc({ src, decorative: own.decorative }), alt: own.alt.trim() });
    const view = editor.current?.action((ctx) => ctx.get(editorViewCtx));
    if (!view) return;
    const caret = view.state.selection.from;
    const back = () => {
      if (view.isDestroyed) return;
      if (view.state.selection.from !== caret && caret <= view.state.doc.content.size)
        view.dispatch(view.state.tr.setSelection(Selection.near(view.state.doc.resolve(caret))));
      view.focus();
    };
    const sheetOpen = () => !!document.querySelector('dialog[open]');
    if (!sheetOpen()) return back();
    const closed = new MutationObserver(() => {
      if (sheetOpen()) return;
      closed.disconnect();
      back();
    });
    closed.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  }

  function divider() {
    editor.current?.action((ctx) => {
      const view = ctx.get(editorViewCtx);
      const { state } = view;
      const rule = state.schema.nodes.hr?.create();
      if (!rule) return;
      let { tr, end } = insertBlock(state, rule);
      if (end >= 0) {
        if (!tr.doc.resolve(end).nodeAfter?.isTextblock) tr = tr.insert(end, state.schema.nodes.paragraph.create());
        tr = tr.setSelection(TextSelection.create(tr.doc, end + 1));
      }
      view.dispatch(tr.scrollIntoView());
      view.focus();
      announce(t.text.dividerAdded);
    });
  }

  async function block() {
    let have: string[] = [];
    editor.current?.action((ctx) => {
      const doc = ctx.get(editorViewCtx).state.doc;
      have = blocksOf(doc).map((b) => b.type);
      doc.descendants((n) => void (n.type.name === 'image' && have.push(IMAGE)));
    });
    const chosen = await holdWhile(blocks!.choose({ image: !!addImage, have, live: true }));
    if (!chosen) return;
    if (chosen.type === IMAGE) return image();
    editor.current?.action((ctx) => {
      const view = ctx.get(editorViewCtx);
      const { state } = view;
      const node = siteBlockSchema.type(ctx).create({ type: chosen.type, props: chosen.props });
      if (typedInPlace(blocks!.list.find((b) => b.type === chosen.type))) fresh.set(chosen.props, 0);
      let { tr, end } = insertBlock(state, node);
      if (end >= 0) {
        if (!tr.doc.resolve(end).nodeAfter?.isTextblock) tr = tr.insert(end, state.schema.nodes.paragraph.create());
        tr = tr.setSelection(TextSelection.create(tr.doc, end + 1));
      }
      const chosenBlock = blocks!.list.find((b) => b.type === chosen.type);
      if (chosenBlock?.lead?.heading) {
        let at = -1;
        tr.doc.forEach((n: Node, offset: number) => void (n === node && (at = offset)));
        if (at >= 0) {
          tr = tr.insert(at, state.schema.nodes.heading.create({ level: 2 }, state.schema.text(chosenBlock.label)));
          tr = tr.setSelection(TextSelection.create(tr.doc, at + 1, at + 1 + chosenBlock.label.length));
        }
      }
      view.dispatch(tr.scrollIntoView());
      view.focus();
      const added = spotOf(
        view.state.doc,
        (() => {
          let k: number | null = null;
          view.state.doc.forEach((n: Node, _: number, i: number) => void (n === node && (k = i)));
          return k;
        })(),
      );
      if (added && chosenBlock) announce(t.text.blockAdded(chosenBlock.label, added.place, added.of));
      if (!chosen.open) return;
      let at = -1;
      view.state.doc.forEach((n: Node, offset: number) => void (n === node && (at = offset)));
      if (at >= 0) void blocks!.edit(chosen.type, chosen.props, false, () => liveBlock(view, at, chosen.type));
    });
  }

  const activeBlock = useSyncExternalStore(blockBar.subscribe, blockBar.get);
  const picked = useSyncExternalStore(blockSelection.subscribe, blockSelection.get);
  const selecting = picked.places.length > 0;
  const selectionState = selecting
    ? (editor.current?.action((ctx) => selectionBar(ctx.get(editorViewCtx), sheeted.current, picked.places)) ?? null)
    : null;
  const block_ = selectionState ?? activeBlock;
  useEffect(() => {
    if (!selecting) return;
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog:modal')) return;
      if (e.key === 'Escape') blockSelection.clear();
      else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        editor.current?.action((ctx) => blockSelection.set(allOf(blockPlaces(ctx.get(editorViewCtx).state.doc))));
      }
    };
    document.addEventListener('keydown', key, true);
    window.history.pushState({ ...window.history.state, blockSelection: true }, '');
    const back = () => {
      if (!(window.history.state as { blockSelection?: boolean } | null)?.blockSelection) blockSelection.clear();
    };
    window.addEventListener('popstate', back);
    return () => {
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('popstate', back);
      if ((window.history.state as { blockSelection?: boolean } | null)?.blockSelection) window.history.back();
    };
  }, [selecting]);
  useEffect(() => {
    blockSelection.clear();
    return () => blockSelection.clear();
  }, []);
  useEffect(() => {
    const bar = toolbar.current;
    const box = bar?.closest<HTMLElement>('.mo-editor-text-box');
    if (!bar || !box) return;
    let origin: HTMLElement | null = null;
    let kept: HTMLElement | null = null;
    const tools = () =>
      [...bar.querySelectorAll<HTMLButtonElement>('button:not([disabled]):not([aria-disabled=true])')].filter(
        (b) => b.getClientRects().length > 0,
      );
    const go = (to: HTMLElement | undefined) => {
      if (!to) return;
      for (const b of bar.querySelectorAll<HTMLElement>('button')) b.tabIndex = b === to ? 0 : -1;
      to.focus();
    };
    const keys = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'F10' && !e.ctrlKey && !e.metaKey) {
        const at = document.activeElement;
        if (!(at instanceof HTMLElement) || !(box.contains(at) || at.closest('.mo-editor-side-sheet')) || bar.contains(at)) return;
        if (at.closest('dialog, [role=menu]')) return;
        e.preventDefault();
        origin = at;
        kept = bar;
        setInBar(true);
        requestAnimationFrame(() => go(tools()[0]));
        return;
      }
      if (!(e.target instanceof HTMLElement) || !bar.contains(e.target) || e.defaultPrevented) return;
      if (e.key === 'Tab') kept = null;
      if (e.key === 'Escape') {
        kept = null;
        if (!origin?.isConnected) return;
        e.preventDefault();
        origin.focus();
        return;
      }
      const all = tools();
      const at = all.indexOf(e.target as HTMLButtonElement);
      if (at < 0) return;
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      go(all[(to + all.length) % all.length]);
    };
    let last: HTMLElement | null = null;
    const focusin = (e: FocusEvent) => {
      if (e.target instanceof HTMLElement && e.target.matches('button')) {
        last = e.target;
        for (const b of bar.querySelectorAll<HTMLElement>('button')) b.tabIndex = b === e.target ? 0 : -1;
      }
    };
    const back = (e: FocusEvent) => {
      const text = box.querySelector('.ProseMirror');
      if (kept && last?.isConnected && e.target instanceof globalThis.Node && text?.contains(e.target)) {
        const again = () => kept && last?.isConnected && last.focus();
        queueMicrotask(again);
        setTimeout(again);
      }
    };
    const pointer = () => (kept = null);
    let sheetFrom: HTMLElement | null = null;
    const into = (e: FocusEvent) => {
      if (kept && e.target instanceof Element && e.target.closest('dialog, .mo-editor-side-sheet')) sheetFrom = last;
    };
    const gone = new MutationObserver(() => {
      if (kept && !sheetFrom) return rescue();
      if (!sheetFrom || document.querySelector('dialog[open]')) return;
      const active = document.activeElement;
      if (active && active !== document.body) return;
      const to = sheetFrom.isConnected ? sheetFrom : box.querySelector<HTMLElement>('.ProseMirror');
      sheetFrom = null;
      to?.focus();
    });
    gone.observe(document.body, { subtree: true, childList: true });
    document.addEventListener('focusin', into, true);
    const watch = new MutationObserver(() => {
      const all = tools();
      if (all.length && !all.some((b) => b.tabIndex === 0)) all[0].tabIndex = 0;
    });
    watch.observe(bar, { childList: true, subtree: true });
    document.addEventListener('focusin', back, true);
    document.addEventListener('pointerdown', pointer, true);
    const rescue = () => {
      for (const ms of [0, 30, 100, 250])
        setTimeout(() => {
          if (!kept || (document.activeElement && document.activeElement !== document.body)) return;
          if (document.querySelector('dialog[open]')) return;
          kept = null;
          box.querySelector<HTMLElement>('.ProseMirror')?.focus();
        }, ms);
    };
    const focusout = (e: FocusEvent) => {
      if (!(e.relatedTarget instanceof globalThis.Node && bar.contains(e.relatedTarget))) setInBar(false);
      if (kept && !e.relatedTarget) rescue();
    };
    document.addEventListener('keydown', keys, true);
    bar.addEventListener('focusin', focusin);
    bar.addEventListener('focusout', focusout);
    return () => {
      watch.disconnect();
      gone.disconnect();
      document.removeEventListener('focusin', into, true);
      document.removeEventListener('focusin', back, true);
      document.removeEventListener('pointerdown', pointer, true);
      document.removeEventListener('keydown', keys, true);
      bar.removeEventListener('focusin', focusin);
      bar.removeEventListener('focusout', focusout);
    };
  }, []);
  const barMenuOpen = !!(moreAt || kindsAt || alignAt || colorAt);
  const inTextNow = !block_ && (inText || holding || inBar);
  const textBeforeMenu = useRef(false);
  if (!barMenuOpen) textBeforeMenu.current = inTextNow;
  const textContext = inTextNow || (!block_ && barMenuOpen && textBeforeMenu.current);
  const inContext = textContext || !!block_;
  const headingLevels = h1 ? choices : [2, 3];
  const alignOn = active.includes('alignable');
  const alignNow = alignIn(active);
  const styleKey = styleOf(active, true);
  const listKey = listKindOf(active, true);
  const STYLE_FACES: Record<string, { label: string; icon: IconComponent }> = {
    h1: { label: t.text.pageHeading, icon: materialIcon('format_h1') },
    h2: { label: t.text.heading, icon: materialIcon('format_h2') },
    h3: { label: t.text.subheading, icon: materialIcon('format_h3') },
    small: { label: t.text.bodySmall, icon: KIND_ICONS.small.node },
    medium: { label: t.text.bodyMedium, icon: KIND_ICONS.medium.node },
    large: { label: t.text.bodyLarge, icon: KIND_ICONS.large.node },
    label: { label: t.text.label, icon: KIND_ICONS.label.node },
    quote: { label: t.text.quote, icon: KIND_ICONS.quote.node },
  };
  const LIST_FACES: Record<string, { label: string; icon: IconComponent }> = {
    bullet: { label: t.text.bulletList, icon: KIND_ICONS.bullet.node },
    check: { label: t.text.checkList, icon: KIND_ICONS.check.node },
    ordered: { label: t.text.orderedList, icon: KIND_ICONS.ordered.node },
  };
  const BODY_ROW_ICONS: Record<string, IconComponent> = { small: BodyA3Icon, medium: BodyA2Icon, large: BodyA1Icon };
  const rowIcon = (row: string) => BODY_ROW_ICONS[row] ?? STYLE_FACES[row].icon;
  const styleFace = STYLE_FACES[styleKey]
    ? { ...STYLE_FACES[styleKey], icon: BODY_ROW_ICONS[styleKey] ? AaIcon : STYLE_FACES[styleKey].icon }
    : { label: t.text.kind, icon: AaIcon };
  const styleLabel = STYLE_FACES[styleKey] ? t.text.kindIs(styleFace.label) : t.text.kind;
  const listFace = LIST_FACES[listKey];
  const lists = listRows(active);
  const settingsShown =
    framed && active.includes('section') && !(sections && active.includes('section-h1')) && !!(blocks ?? sheetProp) && textContext;
  const insertLabel = blocks ? t.text.insertBlock : t.text.image;
  const hasInsert = !!blocks || !!addImage;
  const contextIds = block_
    ? [...(block_.count ? ['block:count'] : []), ...blockToolIds(block_).map((id) => `block:${id}`)]
    : textContext
      ? ['bold', 'italic', 'style', ...(lists.length ? ['list'] : []), 'align', 'link', 'color', 'divider']
      : [];
  const blockMenu = block_?.menu ?? [];
  const fixedIds = ['undo', 'redo', ...(hasInsert ? ['insert'] : [])];
  const [guides, setGuides] = useState(() => {
    try {
      return localStorage.getItem('mo-editor-guides') !== 'off';
    } catch {
      return true;
    }
  });
  const toggleGuides = () => {
    setGuides((on) => {
      try {
        localStorage.setItem('mo-editor-guides', on ? 'off' : 'on');
      } catch {}
      return !on;
    });
  };
  const spareIds = ['guides', ...(onPreview ? ['preview'] : [])];
  const textApi = useRef<TextApi>(null!);
  textApi.current = {
    bold: () => run(toggleStrongCommand),
    italic: () => run(toggleEmphasisCommand),
    link,
    undo: () => run(undoCommand),
    redo: () => run(redoCommand),
    setKind,
    align: (align) => editor.current?.action((ctx) => alignSelection(ctx.get(editorViewCtx), align)),
    sectionSettings: () => void sectionSettings(),
    insertBlock: blocks ? () => void block() : undefined,
    insertImage: addImage ? () => void image() : undefined,
    preview: onPreview,
    viewOnSite: viewOnSite ? () => void window.open(viewOnSite, '_blank', 'noopener') : undefined,
  };
  const canInsertBlock = !!blocks;
  const canPreview = !!onPreview;
  const canViewOnSite = !!viewOnSite;
  const canInsertImage = !!addImage;
  useEffect(() => {
    const call =
      (name: 'bold' | 'italic' | 'link' | 'undo' | 'redo' | 'sectionSettings' | 'insertBlock' | 'insertImage' | 'preview' | 'viewOnSite') =>
      () =>
        textApi.current[name]?.();
    const labels: TextLabels = {
      bold: t.text.bold,
      italic: t.text.italic,
      link: t.text.link,
      undo: t.text.undo,
      redo: t.text.redo,
      styles: {
        h1: t.text.pageHeading,
        h2: t.text.heading,
        h3: t.text.subheading,
        large: t.text.bodyLarge,
        medium: t.text.bodyMedium,
        small: t.text.bodySmall,
        label: t.text.label,
        quote: t.text.quote,
      },
      lists: { bullet: t.text.bulletList, check: t.text.checkList, ordered: t.text.orderedList },
      align: { left: alignLabel('left'), center: alignLabel('center'), right: alignLabel('right') },
      sectionSettings: t.text.sectionSettings,
      insertBlock: t.text.insertBlock,
      insertImage: t.text.image,
      preview: t.preview.button,
      viewOnSite: t.app.viewOnSite,
    };
    const list = textActions(
      {
        bold: call('bold'),
        italic: call('italic'),
        link: call('link'),
        undo: call('undo'),
        redo: call('redo'),
        setKind: (kind) => textApi.current.setKind(kind),
        align: (align) => textApi.current.align(align),
        sectionSettings: call('sectionSettings'),
        insertBlock: canInsertBlock ? call('insertBlock') : undefined,
        insertImage: canInsertImage ? call('insertImage') : undefined,
        preview: canPreview ? call('preview') : undefined,
        viewOnSite: canViewOnSite ? call('viewOnSite') : undefined,
      },
      labels,
    ).filter((a) => !actions.get(a.id));
    const dispose = list.length ? actions.register(list) : () => {};
    editorCtx.setFocus(() => editor.current?.action((ctx) => ctx.get(editorViewCtx).focus()));
    return () => {
      dispose();
      editorCtx.clear();
    };
  }, [canInsertBlock, canInsertImage, canPreview, canViewOnSite]);
  const noBlock = !block_;
  const activeNames = active.join();
  const levelNames = headingLevels.join();
  useEffect(() => {
    editorCtx.set({ text: noBlock, section: settingsShown, active, levels: headingLevels });
  }, [noBlock, settingsShown, activeNames, levelNames]);
  useLayoutEffect(() => {
    const bar = toolbar.current!;
    const measure = () => {
      const style = getComputedStyle(bar);
      setBarWidth(bar.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0));
      const probe = document.createElement('span');
      probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--mo-comp-icon-button-small-container-height, 2.5rem)';
      bar.appendChild(probe);
      const size = probe.getBoundingClientRect().width;
      probe.remove();
      if (size > 0) setIconSize(size);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(bar);
    return () => watch.disconnect();
  }, []);
  const underMore = [kindsAt?.at, alignAt, colorAt].some((at) => !!at && at === moreButton.current);
  const textWidths = Object.fromEntries(
    (block_?.actions ?? []).filter((a) => a.text).map((a) => [`block:${a.kind}`, textButtonWidth(a.label)]),
  );
  const plan = planBar({
    width: barWidth,
    context: contextIds,
    fixed: fixedIds,
    spare: spareIds,
    more: blockMenu.length > 0 || settingsShown || !!viewOnSite,
    widths: textWidths,
    icon: iconSize,
  });
  const contextKey = block_ ? (block_.count ? 'block:selection' : `block:${block_.name}`) : textContext ? 'text' : '';
  const slideRow = useRef<HTMLDivElement>(null);
  const contextBox = useRef<HTMLDivElement>(null);
  const mainBox = useRef<HTMLDivElement>(null);
  const slid = useRef<{ key: string; mainLeft: number; ghost: HTMLElement | null } | null>(null);
  useLayoutEffect(() => {
    const row = slideRow.current;
    const main = mainBox.current;
    if (!row || !main) return;
    const context = contextBox.current;
    const mainLeft = main.offsetLeft;
    const was = slid.current;
    const kind = was ? barSlideKind(was.key, contextKey) : 'none';
    if (was && kind !== 'none' && !motionReduced() && !inTransition()) {
      const spatial = motionTiming('spatial', 'fast');
      const visibleShift = new DOMMatrixReadOnly(getComputedStyle(main).transform).m41;
      for (const running of main.getAnimations()) running.cancel();
      const pushed = mainLeft - was.mainLeft;
      if (pushed || visibleShift) main.animate([{ transform: `translateX(${visibleShift - pushed}px)` }, { transform: 'none' }], spatial);
      if (kind === 'enter' && context) {
        context.animate([{ transform: `translateX(${-context.offsetWidth}px)` }, { transform: 'none' }], spatial);
      }
      if (kind === 'leave' && was.ghost) {
        const ghost = row.appendChild(was.ghost);
        const gone = () => ghost.remove();
        ghost.animate([{ transform: 'none' }, { transform: `translateX(${-ghost.offsetWidth}px)` }], spatial).finished.then(gone, gone);
      }
      if (kind === 'change') {
        const effects = motionTiming('effects');
        if (context) context.animate([{ opacity: 0 }, { opacity: 1 }], effects);
        if (was.ghost) {
          const ghost = row.appendChild(was.ghost);
          const gone = () => ghost.remove();
          ghost.animate([{ opacity: 1 }, { opacity: 0 }], effects).finished.then(gone, gone);
        }
      }
    }
    let ghost: HTMLElement | null = null;
    if (context) {
      ghost = context.cloneNode(true) as HTMLElement;
      ghost.classList.add('mo-editor-tools-ghost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.setAttribute('inert', '');
    }
    slid.current = { key: contextKey, mainLeft, ghost };
  });
  const blockTool = (id: string) => {
    if (id === 'count') return { label: block_!.count!.label, icon: CloseIcon, action: block_!.count!.action };
    if (id === 'gear') return { label: block_!.edit!.label, icon: rawIcon(barIcons.gear), action: block_!.edit!.action };
    if (id === 'dynamic')
      return {
        label: block_!.dynamic!.label,
        icon: rawIcon(barIcons.dynamic),
        action: block_!.dynamic!.action,
        pressed: block_!.dynamic!.on,
      };
    const row = block_!.actions.find((a) => a.kind === id)!;
    return {
      label: row.label,
      icon: row.text ? undefined : rawIcon(barIcons[row.kind]),
      text: row.text,
      action: row.action,
      pressed: row.pressed,
      disabled: row.disabled,
      reason: row.reason,
    };
  };
  const toolOf = (
    id: string,
  ): {
    label: string;
    icon?: IconComponent;
    text?: boolean;
    action: () => void;
    on?: string;
    pressed?: boolean;
    disabled?: boolean;
    reason?: string;
  } => {
    if (id.startsWith('block:')) return blockTool(id.slice(6));
    switch (id) {
      case 'bold':
        return { label: t.text.bold, icon: materialIcon('format_bold'), action: () => run(toggleStrongCommand), on: 'strong' };
      case 'italic':
        return { label: t.text.italic, icon: materialIcon('format_italic'), action: () => run(toggleEmphasisCommand), on: 'emphasis' };
      case 'link':
        return { label: t.text.link, icon: materialIcon('link'), action: link, on: 'link' };
      case 'divider':
        return { label: t.text.divider, icon: materialIcon('horizontal_rule'), action: divider };
      case 'insert':
        return { label: insertLabel, icon: blocks ? AddBlockIcon : materialIcon('image'), action: blocks ? block : image };
      case 'undo':
        return { label: t.text.undo, icon: materialIcon('undo'), action: () => run(undoCommand) };
      case 'redo':
        return { label: t.text.redo, icon: materialIcon('redo'), action: () => run(redoCommand) };
      case 'preview':
        return { label: t.preview.button, icon: PreviewIcon, action: () => onPreview?.() };
      case 'guides':
        return {
          label: guides ? t.text.hideGuides : t.text.showGuides,
          icon: materialIcon(guides ? 'grid_on' : 'grid_off'),
          action: toggleGuides,
        };
      default:
        return { label: t.text.sectionSettings, icon: rawIcon(settingsHereIcon), action: sectionSettings };
    }
  };
  const menuOf = (id: string) => ({ style: 'style', list: 'list' })[id] as KindGroup | undefined;
  const barButton = (id: string) => {
    if (id === 'style' || id === 'list') {
      const group = menuOf(id)!;
      const opened = kindsAt?.group === group;
      const [icon, label] =
        group === 'style'
          ? [styleFace.icon, styleLabel]
          : [listFace?.icon ?? GENERIC_ICONS.list.node, listFace ? t.text.listIs(listFace.label) : t.text.list];
      return (
        <ToolbarButton
          key={id}
          icon={icon}
          label={label}
          menu={opened}
          onClick={(e) => setKindsAt(opened ? null : { at: e.currentTarget, group })}
        />
      );
    }
    if (id === 'align')
      return (
        <ToolbarButton
          key={id}
          icon={ALIGN_FACES[alignNow].node}
          label={t.text.alignmentIs(alignLabel(alignNow))}
          menu={!!alignAt && alignAt.closest('.mo-editor-tools') !== null && alignAt !== moreButton.current}
          disabled={!alignOn}
          onClick={(e) => setAlignAt(alignAt === e.currentTarget ? null : e.currentTarget)}
        />
      );
    if (id === 'color')
      return (
        <ToolbarButton
          key={id}
          icon={materialIcon('palette')}
          label={t.text.color}
          menu={!!colorAt && colorAt !== moreButton.current}
          disabled={noColor}
          onClick={(e) => setColorAt(colorAt === e.currentTarget ? null : e.currentTarget)}
        />
      );
    if (id === 'block:count' && block_?.count)
      return <ToolbarButton key={id} icon={CloseIcon} label={block_.count.label} count={block_.count.n} onClick={block_.count.action} />;
    const { label, icon, text, action, on, pressed, disabled, reason } = toolOf(id);
    return (
      <ToolbarButton
        key={id}
        icon={icon}
        label={label}
        text={text ? { width: textWidths[id] } : undefined}
        selected={on ? active.includes(on) : pressed}
        disabled={disabled}
        reason={reason}
        shortcutKey={TOOL_KEYS[id]}
        onClick={action}
      />
    );
  };
  const moreRows = (id: string) => {
    const under = (open: () => void) => () => {
      open();
    };
    if (id === 'style')
      return (
        <MenuItem key={id} icon={<styleFace.icon />} onClick={under(() => setKindsAt({ at: moreButton.current!, group: 'style' }))}>
          {styleLabel}
        </MenuItem>
      );
    if (id === 'list')
      return lists.map((kind) => (
        <MenuItem key={kind} icon={glyph(LIST_FACES[kind].icon)} selected={active.includes(kind)} onClick={() => setKind(kind)}>
          {LIST_FACES[kind].label}
        </MenuItem>
      ));
    if (id === 'align')
      return (
        <MenuItem
          key={id}
          icon={glyph(ALIGN_FACES[alignNow].node)}
          disabled={!alignOn}
          onClick={under(() => setAlignAt(moreButton.current))}
        >
          {alignLabel(alignNow)}
        </MenuItem>
      );
    if (id === 'color')
      return (
        <MenuItem key={id} icon="palette" disabled={noColor} onClick={under(() => setColorAt(moreButton.current))}>
          {t.text.color}
        </MenuItem>
      );
    const { label, icon: Glyph, action, on, pressed, disabled } = toolOf(id);
    return (
      <MenuItem key={id} icon={Glyph && <Glyph />} selected={on ? active.includes(on) : pressed} disabled={disabled} onClick={action}>
        {label}
      </MenuItem>
    );
  };
  const MORE_ORDER = ['bold', 'italic', 'style', 'list', 'align', 'link', 'color', 'divider'];
  const moreContext = [...plan.more.context].sort((a, b) => MORE_ORDER.indexOf(a) - MORE_ORDER.indexOf(b));
  const moreMain = [
    ...plan.more.fixed.filter((id) => id !== 'preview' && id !== 'guides'),
    ...(settingsShown ? ['settings'] : []),
    ...plan.more.fixed.filter((id) => id === 'guides'),
    ...plan.more.fixed.filter((id) => id === 'preview'),
  ];
  const moreGroups = moreContext.length + moreMain.length + blockMenu.length;

  return (
    <div className="mo-editor-text-box mo-editor-text-surface" data-guides={guides ? undefined : 'off'}>
      <span className="mo-visually-hidden" role="status" aria-live="polite">
        {selecting ? t.text.blocksSelected(picked.places.length) : ''}
      </span>
      <Toolbar ref={toolbar} label={t.text.tools} kind="docked" className="mo-editor-tools mo-editor-tools-bar">
        <div ref={slideRow} className="mo-editor-tools-slide">
          {plan.bar.context.length > 0 && (
            <div ref={contextBox} className="mo-editor-tools-context">
              <div role="group" aria-label={block_?.name ?? t.text.textTools} className="mo-editor-tools-group">
                {plan.bar.context.map(barButton)}
              </div>
            </div>
          )}
          <div ref={mainBox} className="mo-editor-tools-main">
            <div role="group" aria-label={t.text.pageTools} className="mo-editor-tools-group">
              {plan.bar.fixed.map(barButton)}
            </div>
            {plan.overflow && (
              <ToolbarButton
                ref={moreButton}
                icon={MoreVertIcon}
                label={t.text.more}
                popup={!!moreAt || underMore}
                onClick={(e) => {
                  if (underMore) {
                    setKindsAt(null);
                    setAlignAt(null);
                    setColorAt(null);
                    return setMoreAt(null);
                  }
                  setKindsAt(null);
                  setAlignAt(null);
                  setColorAt(null);
                  setMoreAt(moreAt ? null : e.currentTarget);
                }}
              />
            )}
          </div>
        </div>
      </Toolbar>
      <Menu keepFocus anchor={moreAt} label={t.text.more} onClose={() => setMoreAt(null)}>
        {moreContext.map(moreRows)}
        {moreContext.length > 0 && moreMain.length > 0 && <MenuDivider />}
        {moreMain.map(moreRows)}
        {blockMenu.length > 0 && (moreContext.length > 0 || moreMain.length > 0) && <MenuDivider />}
        {blockMenu.map((row) => (
          <MenuItem
            key={row.label}
            icon={glyph(rawIcon(row.icon))}
            submenu={row.submenu?.map((sub) => (
              <MenuItem key={sub.label} icon={<sub.icon />} onClick={sub.action}>
                {sub.label}
              </MenuItem>
            ))}
            onClick={row.submenu ? undefined : () => row.action(false)}
          >
            {row.label}
          </MenuItem>
        ))}
        {viewOnSite && moreGroups > 0 && <MenuDivider />}
        {viewOnSite && (
          <MenuItem icon={<ViewOnSiteIcon />} onClick={() => void window.open(viewOnSite, '_blank', 'noopener')}>
            {t.app.viewOnSite}
          </MenuItem>
        )}
      </Menu>
      <Menu keepFocus anchor={alignAt} label={t.text.alignment} onClose={() => setAlignAt(null)}>
        {(Object.keys(ALIGN_FACES) as Align[]).map((align) => (
          <MenuItem
            key={align}
            icon={glyph(ALIGN_FACES[align].node)}
            selected={alignNow === align}
            onClick={() => {
              setAlignAt(null);
              editor.current?.action((ctx) => alignSelection(ctx.get(editorViewCtx), align));
            }}
          >
            {alignLabel(align)}
          </MenuItem>
        ))}
      </Menu>
      <Menu keepFocus anchor={colorAt} label={t.text.color} onClose={() => setColorAt(null)}>
        {TEXT_COLORS.map((name) => (
          <MenuItem key={name} selected={active.includes(colorClass(name))} onClick={() => color(name)}>
            <span className={colorClass(name)}>{t.text.colors[name as keyof typeof t.text.colors]}</span>
          </MenuItem>
        ))}
        <MenuItem selected={!active.includes('textColor')} onClick={() => color(null)}>
          <span className="mo-editor-on-surface">{t.text.noColor}</span>
        </MenuItem>
      </Menu>
      <Menu
        keepFocus
        anchor={kindsAt?.at ?? null}
        label={kindsAt?.group === 'list' ? t.text.list : t.text.kind}
        onClose={() => setKindsAt(null)}
      >
        {kindsAt?.group === 'style' &&
          styleRows(active, headingLevels).map((row, i) =>
            row === '-' ? (
              <MenuDivider key={`-${i}`} />
            ) : (
              <MenuItem key={row} icon={glyph(rowIcon(row))} selected={active.includes(row)} onClick={() => setKind(row)}>
                {STYLE_FACES[row].label}
              </MenuItem>
            ),
          )}
        {kindsAt?.group === 'list' &&
          lists.map((kind) => (
            <MenuItem key={kind} icon={glyph(LIST_FACES[kind].icon)} selected={active.includes(kind)} onClick={() => setKind(kind)}>
              {LIST_FACES[kind].label}
            </MenuItem>
          ))}
      </Menu>
      <div
        ref={root}
        className={`mo-editor-text mo-prose mo-editor-text-area ${short ? 'mo-editor-text-short' : ''} ${spaced ? 'mo-editor-spaced' : ''}`}
        style={
          {
            '--mo-comp-editor-gap-text': JSON.stringify(t.text.typeHere),
            '--mo-comp-editor-empty-text': JSON.stringify(t.text.emptyHint),
          } as CSSProperties
        }
      />
    </div>
  );
});
