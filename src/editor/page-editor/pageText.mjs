import { unified } from 'unified';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkSmartypants from 'remark-smartypants';
import { parserCtx, schemaCtx, serializerCtx } from '@milkdown/kit/core';
import { $nodeSchema, $remark } from '@milkdown/kit/utils';
import { BLOCK_LINE } from '../../../lib/blocks.mjs';
import { isLabelLine, MARKER_TAG, parseMarker } from '../../../lib/section-marker.mjs';
import { alignOf } from '../../../lib/text-align.mjs';
import { sectionClass } from '../../../lib/text-sections.mjs';
import { makeEditor } from '../../markdown.mjs';
import { groupMove } from './blockActionRules.mjs';
import { titleFromH1 } from './titleH1.mjs';

/**
 * @typedef {import('@milkdown/kit/prose/model').Node} Node
 * @typedef {{ source: string, gap: string, nodes: import('mdast').Node[], marker: boolean, label: boolean, level: number, isList: boolean, key: string, node: Node | null }} Unit
 * @typedef {'heading' | 'lead' | 'intro' | 'text' | 'end'} Mark
 * @typedef {{ mark: Mark, doc: Node, allows: (doc: Node, before: Node) => boolean, topLevel: number }} Region
 * @typedef {{ mark: Mark, from: number, to: number, id?: string, gap: boolean }} Place
 * @typedef {{ cuts: { mark: Mark, from: number, to: number }[], into?: Mark, at?: number, parts?: Node[] }} Change what is taken out, and where it or these `parts` go in
 * @typedef {Change & { ok: true, into: Mark, at: number, first: number, last: number, past: number, place: number, of: number }} Move the places `first`..`last` go past the place `past`
 */

const MARKDOWN = unified().use(remarkParse).use(remarkGfm);
const BLOCKS_UNDER = /\n(?=(?:::block\{#[^}]+\}\s*)+$)/;
const BLOCK_ONLY = new RegExp(`^${BLOCK_LINE.source}\\s*$`);
const MARKER_LINE = new RegExp(`^${MARKER_TAG}$`);
const TYPED_MARKDOWN = new Set([
  ...['paragraph', 'heading', 'blockquote', 'list', 'listItem', 'text', 'break', 'html'],
  ...['emphasis', 'strong', 'delete', 'inlineCode', 'link'],
]);
export const TYPED_NODES = new Set([
  ...['paragraph', 'heading', 'blockquote', 'bullet_list', 'ordered_list', 'list_item', 'text', 'hardbreak'],
  ...['eyebrow', 'bodyLarge', 'bodyMedium', 'bodySmall'],
]);

const kept = (name, spec) =>
  $nodeSchema(name, () => ({
    group: 'block',
    parseMarkdown: { match: () => false, runner: () => {} },
    toMarkdown: {
      match: (node) => node.type.name === name,
      runner: (state, node) => void state.addNode('html', undefined, node.attrs.source),
    },
    ...spec,
  }));

/** What the page editor shows but can't change: a block, an image, a table or HTML, as its Markdown. */
export const fixedSchema = kept('fixed', {
  atom: true,
  attrs: { source: {}, level: { default: 0 } },
  toDOM: () => ['div'],
});

/** A section with a color, an image or the full width, with its marker. */
export const sectionSchema = kept('section', {
  content: 'block+',
  isolating: true,
  attrs: { source: {} },
  toDOM: ({ attrs }) => {
    const { color, ...settings } = parseMarker(attrs.source);
    return ['section', { class: sectionClass(color, settings) }, 0];
  },
});

/** @returns {import('@milkdown/kit/core').Editor} */
export const textEditor = () =>
  makeEditor(document.createElement('div'), '')
    .use($remark('remarkSmartypants', () => remarkSmartypants))
    .use(fixedSchema)
    .use(sectionSchema);

/** A text with only the `::block{#id}` lines that place a block; a line for no block is text. */
const placing = (source, isPlaced) => source.replace(BLOCK_LINE, (line, id) => (isPlaced(id) ? line : ' '.repeat(line.length)));

/** A paragraph apart from the blocks on the lines right under it, which the site draws as blocks too. */
function apart(text, node, isPlaced) {
  const { start, end } = node.position;
  const source = text.slice(start.offset, end.offset);
  const under = node.type === 'paragraph' ? placing(source, isPlaced).search(BLOCKS_UNDER) : -1;
  if (under < 0) return [node];
  let cut = start.offset + under;
  const parts = [{ ...node, position: { start, end: { offset: cut } } }];
  for (const line of source.slice(under + 1).split('\n')) {
    parts.push({ ...node, position: { start: { offset: cut + 1 }, end: { offset: cut + 1 + line.length } } });
    cut += 1 + line.length;
  }
  return parts;
}

/** The top-level parts of a text, each with its Markdown and what stands between it and the one before. @param {string} text @param {(id: string) => boolean} isPlaced
 * @returns {Unit[]} */
export function unitsOf(text, isPlaced) {
  const units = [];
  let end = 0;
  let joins = false;
  for (const node of MARKDOWN.parse(text).children.flatMap((each) => apart(text, each, isPlaced))) {
    const from = node.position.start.offset;
    const gap = text.slice(end, from);
    end = node.position.end.offset;
    const source = text.slice(from, end);
    if (joins) Object.assign(units.at(-1), { source: units.at(-1).source + gap + source, nodes: [...units.at(-1).nodes, node] });
    else {
      const html = node.type === 'html' ? source : '';
      units.push({ source, gap, nodes: [node], marker: MARKER_LINE.test(html), label: isLabelLine(html) });
    }
    Object.assign(units.at(-1), { level: node.type === 'heading' ? node.depth : 0, isList: node.type === 'list' });
    joins = node.type === 'html' && alignOf(source) !== null;
  }
  return units;
}

/** Whether a level 1 or 2 heading stands here, after a section's marker and a label if it has them. */
const startsSection = (parts, at = 0) => {
  const label = at + (parts[at]?.marker ? 1 : 0);
  return isHeading(parts[label + (parts[label]?.label ? 1 : 0)]);
};
const isHeading = (part) => part?.level === 1 || part?.level === 2;

const signsIn = (list) =>
  MARKDOWN.parse(list)
    .children.find(({ type }) => type === 'list')
    .children.map(({ position: { start } }) => start.offset + list.slice(start.offset).search(/\D/));
const signOf = (list) => list[signsIn(list)[0]];
/** A list with another sign than the lists beside it, which Markdown would read as one list with it. */
export function apartFrom(beside, list) {
  if (!beside.length) return list;
  const signs = beside.map(signOf);
  const own = signOf(list);
  const places = signsIn(list);
  return (
    [own, ...('.)'.includes(own) ? '.)' : '-*+')]
      .filter((sign) => !signs.includes(sign))
      .map((sign) => places.reduce((text, at) => text.slice(0, at) + sign + text.slice(at + 1), list))
      .find((text) => MARKDOWN.parse(text).children[0].type === 'list') ?? list
  );
}

/** The spaces a part's first line starts with. @param {{ gap: string }} part */
export const indentOf = ({ gap }) => / *$/.exec(gap)[0];
/** A part's Markdown without the spaces its lines start with, which would put it in a list or a footnote above it.
 * @param {{ source: string, gap: string }} part */
export const fromTheEdge = ({ source, gap }) => {
  const [first, ...lines] = source.replace(/^ {1,3}(?=<)/, '').split('\n');
  const indent = indentOf({ gap });
  return [
    first,
    ...(lines.every((line) => !line || line.startsWith(indent)) ? lines.map((line) => line.slice(indent.length)) : lines),
  ].join('\n');
};

/** Indented code as fenced code, which a list or a footnote above it can't take in. */
const fenced = ({ value }) => {
  const fence = '`'.repeat(Math.max(2, ...(value.match(/`+/g) ?? []).map(({ length }) => length)) + 1);
  return `${fence}\n${value}\n${fence}`;
};
const isIndented = ({ nodes: [{ type }], source }) => type === 'code' && !/^[`~]/.test(source);

const plainOf = (node) => node.value ?? (node.children ?? []).map(plainOf).join('');

const isTyped = (node) => TYPED_MARKDOWN.has(node.type) && (node.children ?? []).every(isTyped);

/** @param {Node} doc @returns {Node[]} */
const children = (doc) => doc.content.content;
const partOf = ({ type, attrs: { source = '', level } }) => ({
  marker: MARKER_LINE.test(source),
  label: type.name === 'eyebrow' || isLabelLine(source),
  level,
});

/** The Markdown of each part a person can't change, in order. @param {Node} doc @returns {string[]} */
export function keptIn(doc) {
  const sources = [];
  doc.descendants((node) => void (node.attrs.source && sources.push(node.attrs.source)));
  return sources;
}

const sectionsHold = (doc) => {
  const parts = children(doc).map(partOf);
  return children(doc).every((node, at, all) => {
    if (node.type.name !== 'section') return true;
    const inside = children(node).map(partOf);
    const later = inside.slice(inside[0].label ? 2 : 1);
    const next = all[at + 1];
    return startsSection(inside) && !later.some(isHeading) && (!next || next.type.name === 'section' || startsSection(parts, at + 1));
  });
};

const has = (doc, test) => {
  let found = false;
  doc.descendants((node) => void (found ||= test(node)));
  return found;
};
const isEmpty = (node) => node.isTextblock && node.content.size === 0 && !isHeading(node.attrs);
const isBreak = (node) => node.type.name === 'hardbreak' && !node.attrs.isInline;

const strayMarkers = (doc) => {
  const places = [];
  doc.descendants((node, pos, parent, at) => {
    if (node.type.name === 'fixed' && partOf(node).marker && parent.maybeChild(at + 1) && partOf(parent.child(at + 1)).label)
      places.push({ from: pos, to: pos + node.nodeSize });
  });
  return places;
};

/** Makes a change in these transactions, one for each text it changes. When something leaves its place, a marker with a label but no
 * heading goes too, so that no heading that comes to stand under it gets its color.
 * @param {Change} change @param {Partial<Record<Mark, import('@milkdown/kit/prose/state').Transaction>>} changes */
export function makeChange({ cuts, into, at, parts }, changes) {
  const moved = parts ?? cuts.flatMap(({ mark, from, to }) => changes[mark].doc.slice(from, to).content.content);
  const strays = cuts.length
    ? Object.keys(changes).flatMap((mark) => strayMarkers(changes[mark].doc).map((place) => ({ mark, ...place })))
    : [];
  for (const { mark, from, to } of [...strays, ...cuts])
    changes[mark].delete(changes[mark].mapping.map(from), changes[mark].mapping.map(to));
  if (into) changes[into].insert(changes[into].mapping.map(at), moved);
}

/**
 * A page's text as the documents a person types in, one for each place the site's layout has for it, and the text again from
 * them. What no one typed in comes back exactly as it was.
 *
 * @param {Record<string, any>} page
 * @param {Set<Mark>} places the places the drawn page has
 * @param {(id: string) => boolean} isPlaced whether the page has the block with this ID
 * @param {import('@milkdown/kit/ctx').Ctx} ctx of `textEditor`
 * @param {(markdown: string) => string} htmlOf what the site draws for a text
 */
export function pageText(page, places, isPlaced, ctx, htmlOf) {
  const schema = ctx.get(schemaCtx);
  const text = page.text ?? '';
  const units = unitsOf(text, isPlaced);
  const markdownOf = (node) =>
    ctx
      .get(serializerCtx)(schema.topNodeType.create(null, [node]))
      .replace(/\n+$/, '');
  const keys = new WeakMap();
  const keyOf = (node) => {
    if (!keys.has(node)) keys.set(node, node.type.name === 'fixed' ? node.attrs.source : markdownOf(node));
    return keys.get(node);
  };

  const typed = (unit) => {
    if (unit.marker || placing(unit.source, isPlaced).match(BLOCK_LINE) || !unit.nodes.every(isTyped)) return null;
    const doc = ctx.get(parserCtx)(unit.source);
    if (doc.childCount !== 1 || has(doc, (node) => !TYPED_NODES.has(node.type.name))) return null;
    const markdown = keyOf(doc.firstChild);
    return markdown === unit.source || htmlOf(markdown) === htmlOf(unit.source) ? doc.firstChild : null;
  };
  const h1 = units.findIndex(({ level }) => level === 1);
  units.forEach((unit, at) => {
    unit.node = at >= h1 ? typed(unit) : null;
    unit.key = unit.node ? keyOf(unit.node) : unit.source;
  });

  const nodeOf = (unit) => unit.node ?? schema.nodes.fixed.create({ source: unit.source, level: unit.level });
  const nodesOf = (list) => {
    const nodes = [];
    for (let at = 0; at < list.length; at++) {
      let to = at + 1;
      if (parseMarker(list[at].source) && startsSection(list, at)) {
        to += list[to].label ? 2 : 1;
        while (to < list.length && !startsSection(list, to)) to++;
        nodes.push(schema.nodes.section.create({ source: list[at].source }, list.slice(at + 1, to).map(nodeOf)));
        at = to - 1;
      } else nodes.push(nodeOf(list[at]));
    }
    return nodes;
  };

  const label = h1 - (units[h1 - 1]?.label ? 1 : 0);
  const marker = h1 >= 0 && units[label - 1]?.marker ? label - 1 : -1;
  const rest = units.filter((_, at) => at !== marker && at !== h1);
  const end = places.has('end') ? rest.splice(-1) : [];
  const lead = places.has('lead') ? rest.splice(0, rest.findIndex(({ source }) => !source.startsWith('<!--')) + 1) : [];
  const second = rest.findIndex((_, at) => startsSection(rest, at));
  const intro = places.has('intro') ? rest.splice(0, second < 0 ? rest.length : second) : [];

  const block = (list) => schema.topNodeType.create(null, list.length ? nodesOf(list) : [schema.nodes.paragraph.create()]);
  const title = h1 < 0 ? schema.nodes.heading.create({ level: 1 }, page.name ? schema.text(page.name) : null) : units[h1].node;
  const isPlain = (doc) => children(doc).every((node) => node.isText && !node.marks.length);
  const isOwn = ({ type }) => TYPED_NODES.has(type.name) || type === schema.nodes.fixed || type === schema.nodes.section;
  const keeps = (doc, before) => String(keptIn(doc)) === String(keptIn(before)) && !has(doc, (node) => !isOwn(node)) && sectionsHold(doc);
  const region = (mark, doc, allows, topLevel = 1) => (places.has(mark) && doc ? [{ mark, doc, allows, topLevel }] : []);
  const texts = { intro: block(intro), text: block(rest) };
  /** @type {Region[]} */
  const regions = [
    ...region('heading', title, h1 < 0 ? isPlain : (doc) => !has(doc, isBreak)),
    ...region('lead', lead.at(-1)?.node, () => true),
    ...region('intro', texts.intro, (doc, before) => keeps(doc, before) && !children(doc).some(({ attrs }) => isHeading(attrs)), 3),
    ...region('text', texts.text, keeps, has(texts.text, (node) => node.attrs.level === 1) ? 1 : 2),
  ];

  const pieces = (/** @type {Partial<Record<Mark, Node>>} */ docs) => {
    const unit = ({ key, source, isList }) => ({ key, text: source, isList });
    const piece = (node) => ({ key: keyOf(node), text: keyOf(node), isList: node.type.name.endsWith('_list') });
    const pieceOf = (node) =>
      node.type.name === 'section'
        ? [{ key: node.attrs.source, text: node.attrs.source, isList: false }, ...children(node).flatMap(pieceOf)]
        : isEmpty(node)
          ? []
          : [piece(node)];
    const all = (mark, list) => (docs[mark] ? children(docs[mark]).flatMap(pieceOf) : list.map(unit));
    const one = (mark, list) => [...list.slice(0, -1).map(unit), ...(docs[mark] ? pieceOf(docs[mark]) : list.slice(-1).map(unit))];
    const list = [...one('lead', lead), ...all('intro', intro), ...all('text', rest), ...end.map(unit)];
    if (h1 < 0) return list;
    const above = units.slice(0, h1).flatMap(({ key }, at) => (at === marker ? [] : [key]));
    const isLabelled = units[h1 - 1]?.label;
    const labels = list.flatMap(({ key }, i) => (isLabelled && key === above.at(-1) ? [i] : []));
    let at = isLabelled ? labels[above.filter((key) => key === above.at(-1)).length - 1] + 1 : 0;
    while (!isLabelled && above.includes(list[at]?.key)) above.splice(above.indexOf(list[at++].key), 1);
    list.splice(at, 0, ...(docs.heading?.textContent.trim() ? pieceOf(docs.heading) : [unit(units[h1])]));
    if (marker >= 0) list.splice(at - (h1 - marker - 1), 0, unit(units[marker]));
    return list;
  };
  const named = (list) => list.map(({ key }) => key).join('\n\n');
  const first = named(pieces({}));
  const tail = text.trimEnd();
  const said = title?.textContent ?? null;
  const saidBefore = h1 >= 0 && plainOf(units[h1].nodes[0]).trim() === page.name?.trim() ? page.name : said;

  const nameFrom = (heading) => {
    if (h1 < 0) return heading || page.name;
    return heading === said?.trim() ? page.name : (titleFromH1(page.name ?? '', saidBefore, heading) ?? page.name);
  };

  /** The text of these documents, where a part that equals one the page had keeps the Markdown it had. */
  const written = (docs) => {
    const now = pieces(docs);
    if (named(now) === first) return page.text;
    let at = -1;
    const used = new Set();
    const parts = now.map(({ key, text: own, isList }) => {
      const isIt = (/** @type {Unit} */ unit, /** @type {number} */ i) => unit.key === key && !used.has(i);
      const next = units.findIndex((unit, i) => i > at && isIt(unit, i));
      const found = next < 0 ? units.findIndex(isIt) : next;
      if (found >= 0) at = found;
      used.add(found);
      return found < 0 ? { text: own, isList, found } : { text: units[found].source, isList: units[found].isList, found };
    });
    let out = '';
    parts.forEach((part, i) => {
      const [before, after] = [parts[i - 1], parts[i + 1]];
      const follows = before?.found >= 0 && part.found === before.found + 1;
      const isCode = (/** @type {typeof part | undefined} */ each) => each?.found >= 0 && isIndented(units[each.found]);
      const takesIn = before && !follows && (before.isList || before.text.startsWith('[^') || isCode(before));
      if (takesIn && part.found >= 0) part.text = isCode(part) ? fenced(units[part.found].nodes[0]) : fromTheEdge(units[part.found]);
      const isAsItWas = follows && before.text === units[before.found].source;
      const lists = [before, part.found < 0 && after?.found >= 0 && after].flatMap((each) => (each && each.isList ? [each.text] : []));
      if (part.isList && !isAsItWas) part.text = apartFrom(lists, part.text);
      const indent = part.found >= 0 && !takesIn ? indentOf(units[part.found]) : '';
      out += `${follows ? units[part.found].gap : `${before ? '\n\n' : ''}${indent}`}${part.text}`;
    });
    return out && out + text.slice(tail.length);
  };

  const placesOf = (/** @type {Partial<Record<Mark, Node>>} */ docs) =>
    /** @type {const} */ (['intro', 'text']).flatMap((mark) => {
      /** @type {Place[]} */
      const places = [];
      let before = { marker: false, label: false };
      docs[mark]?.descendants((node, pos) => {
        if (node.type.name === 'section') return true;
        const part = partOf(node);
        const [, id] = node.attrs.source?.match(BLOCK_ONLY) ?? [];
        const from = before.marker || (before.label && isHeading(part)) ? places.pop().from : pos;
        places.push({ mark, from, to: pos + node.nodeSize, id: isPlaced(id) ? id : undefined, gap: part.marker || isEmpty(node) });
        before = part;
        return false;
      });
      return places;
    });

  return {
    regions,
    /** The blocks in these documents, in order. @param {Partial<Record<Mark, Node>>} docs */
    blocks: (docs) => placesOf(docs).filter(({ id }) => id),
    /** Every part of these documents, in order. */
    places: placesOf,
    /** Where the blocks with these IDs go when they move past `by` parts, up when it's negative, or why they can't.
     * @param {Partial<Record<Mark, Node>>} docs @param {string[]} ids @param {number} by @param {(id: string) => boolean} [isLocked]
     * @returns {Move | { ok: false, why: 'apart' | 'edge' | 'locked' }} */
    move: (docs, ids, by, isLocked = () => false) => {
      const places = placesOf(docs).map((place) => ({ ...place, locked: !!place.id && isLocked(place.id) }));
      const plan = groupMove(
        places,
        places.flatMap(({ id }, at) => (ids.includes(id) ? [at] : [])),
        by,
      );
      if (!plan.ok) return plan;
      const span = places.slice(plan.first, plan.last + 1);
      const after = places[by < 0 ? plan.past - 1 : plan.past];
      const isPart = ({ gap }) => !gap;
      return {
        ok: true,
        cuts: /** @type {const} */ (['intro', 'text']).flatMap((mark) => {
          const own = span.filter((place) => place.mark === mark);
          return own.length ? [{ mark, from: own[0].from, to: own.at(-1).to }] : [];
        }),
        into: after?.mark ?? places[0].mark,
        at: after?.to ?? 0,
        first: plan.first,
        last: plan.last,
        past: plan.past,
        place: places.slice(0, plan.first).filter(isPart).length + 1 + by,
        of: places.filter(isPart).length,
      };
    },
    /** Takes out the blocks with these IDs. @param {Partial<Record<Mark, Node>>} docs @param {string[]} ids @returns {Change} */
    remove: (docs, ids) => ({ cuts: placesOf(docs).filter(({ id }) => ids.includes(id)) }),
    /** Puts the blocks `placed` after the last of the blocks `ids`, else after the part with the caret, else at the end. From above the text it goes to its start.
     * @param {Partial<Record<Mark, Node>>} docs @param {string[]} placed @param {string[]} [ids] @param {{ mark: Mark, pos: number }} [caret] @returns {Change} */
    insert: (docs, placed, ids = [], caret) => {
      const places = placesOf(docs);
      const hasCaret = ({ mark, from, to }) => mark === caret?.mark && from <= caret.pos && caret.pos < to;
      const isAbove = caret && !places.some(({ mark }) => mark === caret.mark);
      const after = places.findLast((place) => ids.includes(place.id)) ?? places.find(hasCaret) ?? (isAbove ? undefined : places.at(-1));
      return {
        cuts: [],
        into: after?.mark ?? places[0].mark,
        at: after?.to ?? 0,
        parts: placed.map((id) => schema.nodes.fixed.create({ source: `::block{#${id}}` })),
      };
    },
    definitions: units.filter(({ nodes }) => nodes[0].type === 'definition').map(({ source }) => source),
    /** The page with the text and the title of these documents. @param {Partial<Record<Mark, Node>>} docs @returns {Record<string, any>} */
    page: (docs) => ({ ...page, name: nameFrom(docs.heading?.textContent.trim() ?? ''), text: written(docs) }),
  };
}
