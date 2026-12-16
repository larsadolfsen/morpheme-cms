import { blockHtml, parseBlock } from '../lib/blocks.mjs';
import { decorated, decorativeOf } from '../lib/crop.mjs';
import { coloredHtml, withoutColors } from '../lib/text-colors.mjs';
import { MARKER_TAG, isLabelLine, parseMarker } from '../lib/section-marker.mjs';
import { listHeadsInMarkdown } from '../lib/remark-list-head.mjs';
import { blockLabelsInMarkdown } from '../lib/remark-block-label.mjs';

const escape = (s) =>
  String(s)
    .replace(/[\\`*_[\]<>#&!~|]/g, '\\$&')
    .replace(/^(\s*)([-+]|\d+(?=\.))/gm, '$1\\$2');
const unescape = (s) => s.replace(/\\([!-/:-@[-`{-~])/g, '$1');

const IMAGE = /!\[((?:\\.|[^\\\]])*)\]\(([^)\s]+)\)/;
const image = (image, alt, decorative) => `![${String(alt ?? '').replace(/[\\[\]]/g, '\\$&')}](${decorated(image, decorative === true)})`;
const imageOf = (m) => {
  const { address, decorative } = decorativeOf(m[2]);
  return { image: address, imageAlt: unescape(m[1]), ...(decorative ? { imageDecorative: true } : {}) };
};

export function sectionsToMarkdown(sections, leads = {}, intro) {
  const text = sections
    .map(({ type, ...props }) => {
      if (type === 'text' && !props.hidden)
        return [props.heading && `## ${escape(props.heading)}`, props.body].filter(Boolean).join('\n\n');
      const lead = leads[type];
      if (!lead) return blockHtml(type, props);
      const rest = { ...props };
      const take = (name) => {
        const v = rest[name];
        delete rest[name];
        return v;
      };
      const image = lead.image ? take('image') : undefined;
      const imageAlt = lead.image ? take('imageAlt') : undefined;
      const imageDecorative = lead.image ? take('imageDecorative') : undefined;
      const heading = lead.heading ? take(lead.heading) : undefined;
      const body = lead.body ? take(lead.body) : undefined;
      const paragraphs = Array.isArray(body) ? body : body ? String(body).split(/\n\s*\n/) : [];
      return [image && image(image, imageAlt, imageDecorative), heading && `## ${escape(heading)}`, ...paragraphs, blockHtml(type, rest)]
        .filter(Boolean)
        .join('\n\n');
    })
    .join('\n\n');
  return [intro && String(intro), text].filter(Boolean).join('\n\n');
}

export function introOf(parts) {
  if (!parts[0]?.markdown) return ['', parts];
  const paragraphs = parts[0].markdown
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return [paragraphs.join('\n\n'), parts.slice(1)];
}

function withLead(run, block, lead, blockColor) {
  let rest = [...run];
  let heading;
  let body = '';
  let color = blockColor;
  if (lead.heading) {
    const at = rest.findLastIndex((p) => 'heading' in p);
    if (at >= 0 && (lead.body || at === rest.length - 1)) {
      heading = rest[at].heading;
      color = rest[at].sectionColor;
      body = rest
        .slice(at + 1)
        .map((p) => p.markdown)
        .join('\n\n');
      rest = rest.slice(0, at);
    }
  } else if (lead.body && rest.length && !('heading' in rest[rest.length - 1])) {
    body = rest.pop().markdown;
  }
  let image;
  const last = rest[rest.length - 1];
  if (lead.image && last?.markdown) {
    const m = last.markdown.match(new RegExp(`${IMAGE.source}\\s*$`));
    if (m) {
      image = imageOf(m);
      const before = last.markdown.slice(0, m.index).trim();
      rest = before ? [...rest.slice(0, -1), { markdown: before }] : rest.slice(0, -1);
    }
  }
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const own = {
    ...image,
    ...(lead.heading ? { [lead.heading]: heading ?? '' } : {}),
    ...(lead.body && paragraphs.length ? { [lead.body]: lead.list ? paragraphs : paragraphs.join('\n\n') } : {}),
  };
  return [...textSections(rest), { type: block.type, ...own, ...block.props, ...colorOf(color) }];
}

const colorOf = (color) => (color ? { sectionColor: color } : {});

function withColors(parts) {
  let current = null;
  return parts.map((part) => {
    if ('heading' in part) current = part.color ?? null;
    return current ? { ...part, sectionColor: current } : part;
  });
}

export function sectionsFromParts(parts, leads = {}, options = {}) {
  const top = parts.findIndex((p) => p.top);
  if (!options.colors)
    return top >= 0
      ? sectionsFromParts(
          parts.filter((p) => !p.top),
          leads,
          options,
        )
      : sectionsFromPartsOf(parts, leads, options);
  const group = (from) => {
    let end = from;
    while (end < parts.length && !('heading' in parts[end]) && !(parts[end].block && parts[end].block.type !== 'buttons')) end++;
    return end;
  };
  const start = top >= 0 ? top + 1 : 0;
  const end = group(start);
  if (top >= 0 || (!options.inner && parts.slice(start, end).some((p) => p.block))) {
    const items = parts.slice(start, end).map((p) => (p.block ? { block: p.block } : { markdown: p.markdown }));
    return [
      ...(top >= 0 ? sectionsFromParts(parts.slice(0, top), leads, { ...options, inner: true }) : []),
      { type: 'top', settings: top >= 0 ? parts[top].top : { color: '' }, items },
      ...sectionsFromParts(parts.slice(end), leads, { ...options, inner: true }),
    ];
  }
  return sectionsFromPartsOf(parts, leads, options);
}

function sectionsFromPartsOf(parts, leads, options) {
  const all = options.colors ? withColors(parts) : parts;
  const sections = [];
  let run = [];
  for (const part of all) {
    if (!part.block) {
      run.push(part);
      continue;
    }
    const lead = leads[part.block.type];
    if (lead) sections.push(...withLead(run, part.block, lead, part.sectionColor));
    else sections.push(...textSections(run), { type: part.block.type, ...part.block.props, ...colorOf(part.sectionColor) });
    run = [];
  }
  return [...sections, ...textSections(run)];
}

function textSections(parts) {
  const sections = [];
  let text = null;
  for (const part of parts) {
    if ('heading' in part) {
      text = { type: 'text', ...(part.heading ? { heading: part.heading } : {}), body: '', ...colorOf(part.sectionColor) };
      sections.push(text);
    } else if (text) {
      text.body = part.markdown;
      text = null;
    } else sections.push({ type: 'text', body: part.markdown, ...colorOf(part.sectionColor) });
  }
  return sections.filter((s) => s.heading || s.body);
}

export const leadsOf = (blocks) => Object.fromEntries(blocks.filter((b) => b.lead).map((b) => [b.type, b.lead]));

export const leadsOfField = (field) => ({ ...(field?.leads ?? {}), ...leadsOf(field?.blocks ?? []) });

export function looksOf(items, { file, leads = {}, sectionLooks = {}, headingLooks = {} }) {
  const looks = items.map(() => null);
  const isText = (i) => items[i].kind === 'p' && !items[i].image;
  const heading = headingLooks[file] ?? 'page-section';
  let start = 0;
  let run = start;
  for (let i = start; i <= items.length; i++) {
    const block = i < items.length && items[i].kind === 'block' ? items[i] : null;
    if (i < items.length && !block) continue;
    const look = block && sectionLooks[`${file}:${block.type}`];
    let own = -1;
    if (block && leads[block.type]?.heading) for (let k = i - 1; k >= run && own < 0; k--) if (items[k].kind === 'heading') own = k;
    if (own >= 0 && !leads[block.type].body && items.slice(own + 1, i).some((x) => x.kind !== 'gap')) own = -1;
    for (let k = run; k < i; k++) if (items[k].kind === 'heading') looks[k] = k === own ? (look?.heading ?? heading) : heading;
    if (own >= 0 && look?.body) {
      let n = 0;
      for (let k = own + 1; k < i; k++) if (isText(k)) looks[k] = n++ === 0 ? look.body : `${look.body} rest`;
    }
    run = i + 1;
  }
  return looks;
}

export const plainHeading = (s) =>
  unescape(
    withoutColors(s)
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/(\*\*|__|\*|_|`)(.+?)\1/g, '$2')
      .trim(),
  );

const atx = (level) => new RegExp(`^ {0,3}#{${level}}(?!#)(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$`);
const h1Line = atx(1);

export function pageH1(markdown) {
  const text = String(markdown ?? '');
  const lines = text.split(/(?<=\n)/);
  const bare = (line) => line.replace(/\r?\n$/, '');
  let fence = null;
  let at = -1;
  for (let i = 0; i < lines.length && at < 0; i++) {
    const line = bare(lines[i]);
    const mark = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (fence) {
      if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = null;
    } else if (mark) fence = mark;
    else if (h1Line.test(line)) at = i;
  }
  if (at < 0) return { heading: undefined, rest: text };
  const h1 = bare(lines[at]).match(h1Line);
  const heading = plainHeading(h1?.[1] ?? '') || undefined;
  const before = lines.slice(0, at).join('');
  const after = lines
    .slice(at + 1)
    .join('')
    .replace(/^(?:[ \t]*\r?\n)+/, '');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const rest = !before.trim() ? after : after ? `${before.trimEnd()}${eol}${eol}${after}` : before.trimEnd();
  return { heading, html: heading && coloredHtml(h1?.[1] ?? '', plainHeading), rest };
}

const MARKER_LINE = new RegExp(`^ {0,3}${MARKER_TAG}[ \\t]*$`);

/** The settings of an H1's section as a part `top` holds them: the colour and the width of the marker's (parseMarker), or of the
 * editor's heading attributes (`section`, `sectionWidth`); null when there are none. A page's H1 has no image (owner, 14 Nov 2026): an
 * image left in an old marker is ignored.
 * @param {{ color?: string | null, width?: string | null } | null} found */
export const topOf = (found) => {
  if (!found || (!found.color && found.width !== 'full')) return null;
  return { color: found.color || '', ...(found.width === 'full' ? { width: 'full' } : {}) };
};

export function partsOfMarkdown(markdown) {
  const parts = [];
  let run = [];
  let fence = null;
  let pending = null;
  let settings = null;
  let h1Seen = false;
  const flush = () => {
    const text = run.join('\n').trim();
    if (text) parts.push({ markdown: text });
    run = [];
  };
  for (const line of blockLabelsInMarkdown(listHeadsInMarkdown(String(markdown))).split(/\r?\n/)) {
    const mark = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (fence) {
      if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = null;
      run.push(line);
      continue;
    }
    if (mark) {
      fence = mark;
      pending = null;
      settings = null;
      run.push(line);
      continue;
    }
    if (MARKER_LINE.test(line)) {
      settings = parseMarker(line);
      pending = settings?.color || null;
      continue;
    }
    const block = parseBlock(line);
    if (block) {
      flush();
      pending = null;
      settings = null;
      parts.push({ block });
      continue;
    }
    if (h1Line.test(line)) {
      flush();
      const top = topOf(settings);
      if (top && !h1Seen) parts.push({ top });
      h1Seen = true;
      pending = null;
      settings = null;
      continue;
    }
    const heading = line.match(atx(2));
    if (heading) {
      flush();
      parts.push({ heading: plainHeading(heading[1] ?? ''), ...(pending ? { color: pending } : {}) });
      pending = null;
      settings = null;
      continue;
    }
    if (line.trim() && !isLabelLine(line)) {
      pending = null;
      settings = null;
    }
    run.push(line);
  }
  flush();
  return parts;
}
