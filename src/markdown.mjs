import { Editor, editorViewCtx, rootCtx, defaultValueCtx, remarkStringifyOptionsCtx, serializerCtx } from '@milkdown/kit/core';
import { commonmark, headingSchema, paragraphSchema, strongAttr } from '@milkdown/kit/preset/commonmark';
import { gfm } from '@milkdown/kit/preset/gfm';
import { $markSchema, $nodeSchema, $prose, $remark, $useKeymap } from '@milkdown/kit/utils';
import { NodeSelection, Plugin, TextSelection } from '@milkdown/kit/prose/state';
import { canSplit } from '@milkdown/kit/prose/transform';
import { liftListItem } from '@milkdown/kit/prose/schema-list';
import { blockHtml, HTML, parseBlock } from '../lib/blocks.mjs';
import { COLOR_CLOSE, TEXT_COLORS, colorClass, colorOpen, colorOpened } from '../lib/text-colors.mjs';
import { SIZE_CLOSE, TEXT_SIZES, sizeClass, sizeOpen, sizeOpened } from '../lib/text-sizes.mjs';
import { isLabelLine, markerHtml, parseMarker } from '../lib/section-marker.mjs';
import { EMPHASIZE } from '../lib/rehype-emphasize.mjs';
import { eyebrowText } from '../lib/eyebrow.mjs';
import { bodyLargeText } from '../lib/body-large.mjs';
import { bodySizeText } from '../lib/body-size.mjs';
import { alignClass, alignHtml, alignOf } from '../lib/text-align.mjs';
import { remarkChecklists } from '../lib/remark-checklist.mjs';
import { remarkListHeads } from '../lib/remark-list-head.mjs';
import { remarkBlockLabels } from '../lib/remark-block-label.mjs';
import { topOf } from './sections.mjs';
import { bodyLargeSchema } from './bodyLarge.mjs';
import { bodyMediumSchema, bodySmallSchema } from './bodySize.mjs';
import { eyebrowKeymap, eyebrowSchema } from './eyebrow.mjs';

const stringify = { bullet: '-', listItemIndent: 'tab', rule: '-', ruleSpaces: false };

export { HTML };
const remarkSiteBlocks = $remark('remarkSiteBlocks', () => () => (tree) => {
  tree.children = tree.children.map((child, i) => {
    const only = child.type === 'paragraph' && child.children?.length === 1 ? child.children[0] : child;
    if (only.type !== 'html') return child;
    const label = eyebrowText(String(only.value));
    if (label !== null) return { type: 'eyebrow', value: label };
    const large = bodyLargeText(String(only.value));
    if (large !== null) return { type: 'bodyLarge', value: large, align: child.align ?? null };
    const sized = bodySizeText(String(only.value));
    if (sized !== null) return { type: sized.size === 'small' ? 'bodySmall' : 'bodyMedium', value: sized.text, align: child.align ?? null };
    const block = parseBlock(String(only.value), null);
    return block
      ? { type: 'siteBlock', blockType: block.type, props: block.props }
      : { type: 'siteBlock', blockType: HTML, props: { code: String(only.value), raw: true } };
  });
});

const remarkBlocksOutOfLists = $remark('remarkBlocksOutOfLists', () => () => (tree) => {
  const isBlock = (n) => {
    const only = n.type === 'paragraph' && n.children?.length === 1 ? n.children[0] : n;
    return only.type === 'html' && parseBlock(String(only.value), null) !== null;
  };
  const split = (list) => {
    const out = [];
    let rest = null;
    const keep = (item) => (rest ??= { ...list, children: [] }).children.push(item);
    const flush = () => rest && out.push(rest) && (rest = null);
    for (const item of list.children) {
      const at = item.children?.findIndex(isBlock) ?? -1;
      if (at < 0) {
        keep(item);
        continue;
      }
      const before = item.children.slice(0, at);
      if (before.length) keep({ ...item, children: before });
      flush();
      out.push(...item.children.slice(at).filter(isBlock));
      const after = item.children.slice(at).filter((n) => !isBlock(n));
      if (after.length) keep({ ...item, checked: null, children: after });
    }
    flush();
    return out;
  };
  tree.children = tree.children.flatMap((child) =>
    child.type === 'list' && child.children.some((item) => item.children?.some(isBlock)) ? split(child) : [child],
  );
});

/** @type {import('@milkdown/kit/utils').$NodeSchema<'siteBlock'>} */
export const siteBlockSchema = $nodeSchema('siteBlock', () => ({
  group: 'block',
  atom: true,
  selectable: true,
  attrs: { type: { default: '' }, props: { default: {} } },
  parseDOM: [{ tag: 'div[data-site-block]', getAttrs: (dom) => parseBlock(dom.dataset.siteBlock ?? '', null) ?? false }],
  toDOM: (node) => ['div', { 'data-site-block': blockHtml(node.attrs.type, node.attrs.props) }],
  parseMarkdown: {
    match: (node) => node.type === 'siteBlock',
    runner: (state, node, type) => {
      state.addNode(type, { type: node.blockType, props: node.props });
    },
  },
  toMarkdown: {
    match: (node) => node.type.name === 'siteBlock',
    runner: (state, node) => {
      const { type, props } = node.attrs;
      state.addNode('html', undefined, type === HTML && props.raw ? String(props.code ?? '') : blockHtml(type, props));
    },
  },
}));

function colorRuns(children) {
  const out = [];
  for (let i = 0; i < children.length; i++) {
    const color = children[i].type === 'html' ? colorOpened(children[i].value) : null;
    let end = -1;
    for (let j = i + 1, depth = 0; color && j < children.length && end < 0; j++) {
      const node = children[j];
      if (node.type !== 'html') continue;
      if (/^<span\b/.test(node.value)) depth++;
      else if (node.value === COLOR_CLOSE && depth-- === 0) end = j;
    }
    if (end < 0) out.push(children[i]);
    else {
      out.push({ type: 'textColor', color, children: children.slice(i + 1, end) });
      i = end;
    }
  }
  return out;
}

function sizeRuns(children) {
  const out = [];
  for (let i = 0; i < children.length; i++) {
    const size = children[i].type === 'html' ? sizeOpened(children[i].value) : null;
    let end = -1;
    for (let j = i + 1, depth = 0; size && j < children.length && end < 0; j++) {
      const node = children[j];
      if (node.type !== 'html') continue;
      if (/^<span\b/.test(node.value)) depth++;
      else if (node.value === SIZE_CLOSE && depth-- === 0) end = j;
    }
    if (end < 0) out.push(children[i]);
    else {
      out.push({ type: 'textSize', size, children: children.slice(i + 1, end) });
      i = end;
    }
  }
  return out;
}

function textSizeMarkdown(node, _, state, info) {
  const tracker = state.createTracker(info);
  let value = tracker.move(sizeOpen(node.size));
  value += tracker.move(state.containerPhrasing(node, { ...tracker.current(), before: '>', after: '<' }));
  return value + tracker.move(SIZE_CLOSE);
}
textSizeMarkdown.peek = () => '<';

function textColorMarkdown(node, _, state, info) {
  const tracker = state.createTracker(info);
  let value = tracker.move(colorOpen(node.color));
  value += tracker.move(state.containerPhrasing(node, { ...tracker.current(), before: '>', after: '<' }));
  return value + tracker.move(COLOR_CLOSE);
}
textColorMarkdown.peek = () => '<';

const remarkTextColors = $remark(
  'remarkTextColors',
  () =>
    function () {
      const data = this.data();
      (data.toMarkdownExtensions ??= []).push({ handlers: { textColor: textColorMarkdown, textSize: textSizeMarkdown } });
      const walk = (node) => {
        if (!node.children) return;
        node.children = sizeRuns(colorRuns(node.children));
        node.children.forEach(walk);
      };
      return walk;
    },
);

/** @type {import('@milkdown/kit/utils').$MarkSchema<'textColor'>} */
export const textColorSchema = $markSchema('textColor', () => ({
  attrs: { color: { default: TEXT_COLORS[0] } },
  parseDOM: TEXT_COLORS.map((color) => ({ tag: `span.${colorClass(color)}`, attrs: { color } })),
  toDOM: (mark) => ['span', { class: colorClass(mark.attrs.color) }],
  parseMarkdown: {
    match: (node) => node.type === 'textColor',
    runner: (state, node, markType) => {
      state.openMark(markType, { color: node.color });
      state.next(node.children);
      state.closeMark(markType);
    },
  },
  toMarkdown: {
    match: (mark) => mark.type.name === 'textColor',
    runner: (state, mark) => {
      state.withMark(mark, 'textColor', undefined, { color: mark.attrs.color });
    },
  },
}));

/** @type {import('@milkdown/kit/utils').$MarkSchema<'textSize'>} */
export const textSizeSchema = $markSchema('textSize', () => ({
  attrs: { size: { default: TEXT_SIZES[0] } },
  parseDOM: TEXT_SIZES.map((size) => ({ tag: `span.${sizeClass(size)}`, attrs: { size } })),
  toDOM: (mark) => ['span', { class: sizeClass(mark.attrs.size) }],
  parseMarkdown: {
    match: (node) => node.type === 'textSize',
    runner: (state, node, markType) => {
      state.openMark(markType, { size: node.size });
      state.next(node.children);
      state.closeMark(markType);
    },
  },
  toMarkdown: {
    match: (mark) => mark.type.name === 'textSize',
    runner: (state, mark) => {
      state.withMark(mark, 'textSize', undefined, { size: mark.attrs.size });
    },
  },
}));

const htmlOf = (node) => {
  const only = node?.type === 'paragraph' && node.children?.length === 1 ? node.children[0] : node;
  return only?.type === 'html' ? String(only.value) : '';
};
const remarkSectionMarkers = $remark('remarkSectionMarkers', () => () => (tree) => {
  const parts = tree.children;
  tree.children = parts.filter((child, i) => {
    const marker = parseMarker(htmlOf(child));
    if (marker === null) return true;
    const next = isLabelLine(htmlOf(parts[i + 1])) ? parts[i + 2] : parts[i + 1];
    if (next?.type === 'heading' && next.depth <= 2) {
      next.section = marker.color || null;
      const image = next.depth === 2 ? { sectionImage: marker.image, sectionAlt: marker.alt } : {};
      Object.assign(next, { ...image, sectionWidth: marker.width });
    }
    return false;
  });
});

const remarkAlignMarkers = $remark('remarkAlignMarkers', () => () => (tree) => {
  const parts = tree.children;
  tree.children = parts.filter((child, i) => {
    const align = alignOf(htmlOf(child));
    const next = parts[i + 1];
    if (!align || !next) return true;
    const html = htmlOf(next);
    const target =
      (next.type === 'heading' && next.depth >= 3) ||
      (next.type === 'paragraph' && !html) ||
      (html !== '' && (bodyLargeText(html) !== null || bodySizeText(html) !== null));
    if (!target) return true;
    next.align = align;
    return false;
  });
});

export function withAlignClass(dom, node) {
  const name = alignClass(node.attrs.align);
  if (!name) return dom;
  const [tag, attrs, ...rest] = dom;
  return [tag, { ...attrs, class: [attrs?.class, name].filter(Boolean).join(' ') }, ...rest];
}

export const paragraphWithAlign = paragraphSchema.extendSchema((prev) => (ctx) => {
  const base = prev(ctx);
  return {
    ...base,
    attrs: { ...base.attrs, align: { default: null, validate: 'string|null' } },
    toDOM: (node) => withAlignClass(base.toDOM(node), node),
    parseMarkdown: {
      match: base.parseMarkdown.match,
      runner: (state, node, type) => {
        state.openNode(type, { align: node.align ?? null });
        if (node.children) state.next(node.children);
        else state.addText(node.value || '');
        state.closeNode();
      },
    },
    toMarkdown: {
      match: base.toMarkdown.match,
      runner: (state, node) => {
        if (node.attrs.align) state.addNode('html', undefined, alignHtml(node.attrs.align));
        base.toMarkdown.runner(state, node);
      },
    },
  };
});

/** @type {import('@milkdown/kit/utils').$NodeSchema<'heading'>} */
export const headingWithSection = headingSchema.extendSchema((prev) => (ctx) => {
  const base = prev(ctx);
  return {
    ...base,
    attrs: {
      ...base.attrs,
      section: { default: null, validate: 'string|null' },
      sectionImage: { default: null, validate: 'string|null' },
      sectionAlt: { default: null, validate: 'string|null' },
      sectionWidth: { default: null, validate: 'string|null' },
      align: { default: null, validate: 'string|null' },
    },
    toDOM: (node) => withAlignClass(base.toDOM(node), node),
    parseMarkdown: {
      match: base.parseMarkdown.match,
      runner: (state, node, type) => {
        const top = node.depth <= 2;
        state.openNode(type, {
          level: node.depth,
          section: top ? (node.section ?? null) : null,
          sectionImage: node.depth === 2 ? (node.sectionImage ?? null) : null,
          sectionAlt: node.depth === 2 ? (node.sectionAlt ?? null) : null,
          sectionWidth: top ? (node.sectionWidth ?? null) : null,
          align: node.depth >= 3 ? (node.align ?? null) : null,
        });
        state.next(node.children);
        state.closeNode();
      },
    },
    toMarkdown: {
      match: base.toMarkdown.match,
      runner: (state, node) => {
        const { level, section, sectionImage, sectionAlt, sectionWidth } = node.attrs;
        const top = state.top();
        if (top && !top.children) top.children = [];
        const written = top?.children;
        const image = level === 2 ? { image: sectionImage, alt: sectionAlt } : {};
        const marker = level <= 2 ? markerHtml({ color: section, ...image, width: sectionWidth }) : '';
        if (marker && Array.isArray(written)) {
          const last = written.at(-1);
          const at = last?.type === 'html' && isLabelLine(last.value) ? written.length - 1 : written.length;
          written.splice(at, 0, { type: 'html', value: marker });
        }
        if (level >= 3 && node.attrs.align) state.addNode('html', undefined, alignHtml(node.attrs.align));
        base.toMarkdown.runner(state, node);
      },
    },
  };
});

/** A Milkdown editor of the text, in root (not created yet). @param {HTMLElement | null} root @param {string} markdown
 * @returns {import('@milkdown/kit/core').Editor} */
export function makeEditor(root, markdown) {
  return Editor.make()
    .config((ctx) => {
      ctx.set(rootCtx, root);
      ctx.set(defaultValueCtx, markdown);
      ctx.update(remarkStringifyOptionsCtx, (options) => ({ ...options, ...stringify }));
      ctx.set(strongAttr.key, () => ({ class: EMPHASIZE }));
    })
    .use(commonmark)
    .use(gfm)
    .use(headingWithSection)
    .use(paragraphWithAlign)
    .use($remark('remarkChecklists', () => remarkChecklists))
    .use($remark('remarkListHeads', () => remarkListHeads))
    .use($remark('remarkBlockLabels', () => remarkBlockLabels))
    .use(remarkAlignMarkers)
    .use(remarkSectionMarkers)
    .use(remarkBlocksOutOfLists)
    .use(remarkSiteBlocks)
    .use(siteBlockSchema)
    .use(remarkTextColors)
    .use(textColorSchema)
    .use(textSizeSchema)
    .use(bodyLargeSchema)
    .use(bodyMediumSchema)
    .use(bodySmallSchema)
    .use(eyebrowSchema)
    .use(eyebrowKeymap)
    .use(listKeymap);
}

export function partsOf(ctx) {
  const doc = ctx.get(editorViewCtx).state.doc;
  const serialize = ctx.get(serializerCtx);
  const parts = [];
  let run = [];
  let h1Seen = false;
  const flush = () => {
    const markdown = run.length ? serialize(doc.type.create(null, run)).trim() : '';
    if (markdown) parts.push({ markdown });
    run = [];
  };
  doc.forEach((node) => {
    if (node.type.name === 'siteBlock' && !(node.attrs.type === HTML && node.attrs.props.raw)) {
      flush();
      parts.push({ block: { type: node.attrs.type, props: node.attrs.props } });
    } else if (node.type.name === 'heading' && node.attrs.level === 2) {
      flush();
      parts.push({ heading: node.textContent.trim(), ...(node.attrs.section ? { color: node.attrs.section } : {}) });
    } else if (node.type.name === 'heading' && node.attrs.level === 1) {
      flush();
      const { section, sectionWidth } = node.attrs;
      const top = topOf({ color: section, width: sectionWidth });
      if (top && !h1Seen) parts.push({ top });
      h1Seen = true;
    } else if (!((node.type.name === 'paragraph' || node.type.name === 'heading') && !node.textContent.trim() && !node.childCount))
      run.push(node);
  });
  flush();
  return parts;
}

/** @type {import('@milkdown/kit/utils').$Prose} */
export const spacing = $prose(
  () =>
    new Plugin({
      props: {
        handleKeyDown: (view, event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return false;
          const { doc, selection } = view.state;
          const { $from } = selection;
          const [heading, line] = [doc.maybeChild(0), doc.maybeChild(1)];
          if (!selection.empty || doc.childCount !== 2 || $from.depth !== 1 || $from.index(0) !== 0) return false;
          if (heading?.type.name !== 'heading' || line?.type.name !== 'paragraph' || line.content.size) return false;
          if ($from.parentOffset !== heading.content.size) return false;
          view.dispatch(view.state.tr.setSelection(TextSelection.create(doc, $from.after() + 1)).scrollIntoView());
          return true;
        },
      },
      appendTransaction: (_, __, state) => {
        const gaps = [];
        let before = null;
        state.doc.forEach((node, at) => {
          if (node.type.name === 'siteBlock' && (!before || before.type.name === 'siteBlock')) gaps.push(at);
          else if (before?.type.name === 'siteBlock' && node.type.name === 'heading' && node.attrs.level <= 2) gaps.push(at);
          before = node;
        });
        if (state.doc.lastChild?.type.name === 'siteBlock') gaps.push(state.doc.content.size);
        if (state.doc.childCount === 1 && state.doc.firstChild?.type.name === 'heading' && state.doc.firstChild.attrs.level === 1)
          gaps.push(state.doc.content.size);
        if (!gaps.length) return null;
        const tr = state.tr;
        for (const at of gaps.reverse()) tr.insert(at, state.schema.nodes.paragraph.create());
        return tr.setMeta('addToHistory', false);
      },
    }),
);

export function insertBlock(state, node) {
  let tr = state.tr;
  if (state.selection instanceof NodeSelection && state.selection.$from.depth === 0) {
    tr = tr.insert(state.selection.to, node);
    return { tr, end: state.selection.to + node.nodeSize };
  }
  const nested = (s) => s.$from.depth > 1 || (s.$from.depth === 1 && !s.$from.parent.isTextblock);
  if (!nested(state.selection)) {
    tr = tr.replaceSelectionWith(node);
    return { tr, end: tr.selection instanceof NodeSelection ? tr.selection.to : -1 };
  }
  if (!state.selection.empty) tr = tr.deleteSelection();
  const { $from } = tr.selection;
  let item = -1;
  for (let d = $from.depth; d > 0 && item < 0; d--) if ($from.node(d).type.name === 'list_item') item = d;
  const pos = item > 0 ? $from.after(item) : $from.after($from.depth);
  const depth = tr.doc.resolve(pos).depth;
  let at;
  if (depth > 0 && canSplit(tr.doc, pos, depth)) {
    tr = tr.split(pos, depth);
    at = pos + depth;
  } else at = $from.after(1);
  tr = tr.insert(at, node);
  return { tr, end: at + node.nodeSize };
}

export const leaveListAtStart = (state, dispatch) => {
  const { $from, empty } = state.selection;
  if (!empty || $from.parentOffset !== 0 || $from.depth < 2) return false;
  const item = $from.node($from.depth - 1);
  if (item.type.name !== 'list_item' || $from.index($from.depth - 1) !== 0) return false;
  return liftListItem(item.type)(state, dispatch);
};
export const listKeymap = $useKeymap('list', {
  LeaveListAtStart: { shortcuts: 'Backspace', priority: 100, command: () => leaveListAtStart },
});

export function markdownOf(ctx) {
  const doc = ctx.get(editorViewCtx).state.doc;
  const kept = [];
  doc.forEach((node) => {
    const empty =
      node.content.size === 0 &&
      (['paragraph', 'eyebrow', 'bodyLarge', 'bodyMedium', 'bodySmall'].includes(node.type.name) ||
        (node.type.name === 'heading' && node.attrs.level === 1));
    if (!empty) kept.push(node);
  });
  return ctx.get(serializerCtx)(doc.type.create(null, kept));
}
