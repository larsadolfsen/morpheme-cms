import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { headingIdOf, parseBlock, splitBlocks } from '../lib/blocks.mjs';
import { introOf, sectionClass, sectionsOf } from '../lib/text-sections.mjs';
import { parseMarker } from '../lib/section-marker.mjs';
import { h1Section, withoutH1 } from '../lib/without-h1.mjs';
import { BREAKPOINTS, type Breakpoint } from '../lib/breakpoints.mjs';
import { processor } from '../lib/markdown';
import { rehypeHeadingIds } from '../lib/rehype-heading-ids.mjs';
import { autoLinkTree, linkPattern } from '../lib/autolink-tree.mjs';
import { decorativeOf, splitPicture } from '../lib/crop.mjs';
import { altAt, resolveAlt } from './imageAlt.mjs';
import { isPostPage, leadFill } from './editor/blocks/preview/postLead.mjs';
import { aboutUnknown, preview as drawBlock, siteBlocks } from './editor/data/blocks/registry';
import { check } from './editor/data/save/check';
import { shownAt } from './images';
import { Svg } from './icon';
import { SiteCard } from './themeUi';
import { pageH1 } from './sections.mjs';
import { setH1Panel } from './editor/blocks/preview/pageH1Panel.mjs';
import type { BlockData } from './blocks';
import { formatDate } from '../site/format';
import { inUtc } from './postDate.mjs';
import { announce } from '../lib/announce';
import { PreviewScreen } from './PreviewScreen';
import Screen from './editor/shell/Screen';
import { useFormPages } from './editor/shell/FormFrame';
import { useKeepScroll } from './editor/hooks/useKeepScroll';
import { replace } from './editor/shell/nav';
import { t } from './i18n';
import { cropFill, type Crop } from '../lib/crop.mjs';
import { FRAME, frameHtml, frameOf } from '../lib/imageLoading.mjs';

export type PageDraft = {
  shell: string | string[];
  heading?: string;
  headingHtml?: string;
  image?: { src: string; alt: string; decorative?: boolean; crop?: Crop } | null;
  date?: string;
  post?: boolean;
  body?: string;
  data: BlockData;
};

type Links = { enabled: boolean; maxPerPage: number; words: Map<string, string>; pattern: RegExp };
let linkWords: Promise<Links | null> | undefined;
const siteLinks = () =>
  (linkWords ??= fetch('/editor/links.json', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((found: { enabled?: boolean; maxPerPage?: number; words?: Record<string, { href: string }> } | null) => {
      const words = new Map(Object.entries(found?.words ?? {}).map(([word, { href }]) => [word, href] as [string, string]));
      return words.size
        ? { enabled: found?.enabled !== false, maxPerPage: found?.maxPerPage ?? 8, words, pattern: linkPattern(words.keys()) }
        : null;
    })
    .catch(() => null));

async function pageHtml(markdown: string, self: string) {
  const links = await siteLinks();
  const page = processor().use(rehypeHeadingIds);
  if (links?.enabled) page.use(() => (tree: unknown) => autoLinkTree(tree, self, links));
  return String(await page.process(markdown));
}

function withoutDecorativeAlt(html: string) {
  if (!html.includes('<img')) return html;
  const box = document.createElement('template');
  box.innerHTML = html;
  box.content.querySelectorAll('img').forEach((img) => {
    if (decorativeOf(img.getAttribute('src') ?? '').decorative) img.alt = '';
  });
  return box.innerHTML;
}

export function htmlOf(drawn: ReactNode, onUncaughtError: (error: unknown) => void = console.error) {
  if (!drawn) return '';
  const box = document.createElement('div');
  const root = createRoot(box, { onUncaughtError });
  flushSync(() => root.render(drawn));
  const html = box.innerHTML;
  root.unmount();
  return html;
}

const blockHtml = (type: string, props: Record<string, unknown>, data: BlockData, headingId?: string) =>
  htmlOf(drawBlock(type, props, data, true, headingId));

const ERROR_COLORS = {
  '--mo-comp-card-icon-color': 'var(--mo-sys-color-error)',
  '--mo-comp-card-supporting-color': 'var(--mo-sys-color-error)',
} as CSSProperties;

const noteHtml = (name: string, about: string, isWrong = false) =>
  htmlOf(
    <SiteCard
      className="mo-is-not-prose mo-is-in-text"
      style={isWrong ? ERROR_COLORS : undefined}
      icon={isWrong && <Svg name="error" size={24} />}
      headline={name}
      supporting={about}
    />,
  );

/** Whether a drawn block has nothing to see. */
export const isBlank = (drawn: ParentNode & Node) =>
  !drawn.textContent?.trim() && !drawn.querySelector('img, svg, video, audio, canvas, iframe, input, select, textarea, hr');

/** What the site draws for a block, with a note under it when one of its values is wrong, or only a note when it can't be drawn or there's nothing to see. */
const blockOrNoteHtml: typeof blockHtml = (type, props, data, headingId) => {
  let failed = false;
  const box = document.createElement('template');
  box.innerHTML = htmlOf(drawBlock(type, props, data, true, headingId), (error) => {
    failed = true;
    console.error(error);
  });
  const { label, fields } = siteBlocks.find((block) => block.type === type)!;
  const problem = check(fields, props);
  const note = problem && noteHtml(label, problem, true);
  if (!failed && !isBlank(box.content)) return box.innerHTML + (note ?? '');
  return note ?? noteHtml(label, t.blocks[failed ? 'notDrawn' : props.entryMode === 'dynamic' ? 'shownOnSite' : 'nothingToShow']);
};

/** An image's address in a page's frame, where the site's policy allows no `blob:` address. */
export async function inline(src: string) {
  const here = shownAt(src);
  if (!here.startsWith('blob:')) return here;
  const blob = await (await fetch(here)).blob();
  return new Promise<string>((done) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

async function sitePage(address: string) {
  const res = await fetch(address, { headers: { 'x-editor-preview': '1' } });
  if (!res.ok) throw new Error(t.preview.pageNotLoaded(res.status));
  return new DOMParser().parseFromString(await res.text(), 'text/html');
}

export async function siteShell(addresses: string | string[], has: string): Promise<Document> {
  for (const address of [addresses].flat()) {
    const doc = await sitePage(address);
    if (!doc.querySelector(has)) continue;
    doc.querySelectorAll('script').forEach((s) => s.remove());
    doc.querySelectorAll('img').forEach((img) => img.toggleAttribute('data-built', true));
    const base = doc.createElement('base');
    base.href = new URL(address, location.href).href;
    base.target = '_blank';
    doc.head.prepend(base);
    return doc;
  }
  throw new Error(t.preview.notHere);
}

async function frameImages(root: Document | DocumentFragment) {
  root.querySelectorAll('img').forEach((img) => {
    const built = img.hasAttribute('data-built');
    img.removeAttribute('data-built');
    if (built || img.closest('.mo-image-frame, .mo-is-not-prose')) return;
    const outer = img.parentElement?.tagName === 'PICTURE' ? img.parentElement : img;
    const box = document.createElement('span');
    box.className = frameOf({ sized: false })?.className ?? 'mo-image-frame';
    const w = Number(img.getAttribute('width'));
    const h = Number(img.getAttribute('height'));
    if (w > 0 && h > 0) box.style.aspectRatio = `${w} / ${h}`;
    outer.replaceWith(box);
    box.append(outer);
  });
  await Promise.all(
    [...root.querySelectorAll('img')].map(async (img) => {
      img.setAttribute('src', await inline(img.getAttribute('src') ?? ''));
      img.loading = 'eager';
      const { crop } = img.dataset;
      if (!crop) return;
      const shown = new Image();
      shown.src = img.src;
      await shown.decode().catch(() => {});
      if (shown.naturalWidth) drawCrop(img, crop.split(',').map(Number) as Crop, shown);
    }),
  );
}

export async function documentHtml(doc: Document): Promise<string> {
  await frameImages(doc);
  for (const fallback of doc.querySelectorAll('noscript')) fallback.replaceWith(...fallback.childNodes);
  const policy = doc.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = "script-src 'none'";
  doc.head.prepend(policy);
  return `<!doctype html>\n${doc.documentElement.outerHTML}`;
}

const attr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const sectionImage = ({ image, alt }: { image?: string; alt?: string }) =>
  image
    ? frameHtml(`<img src="${attr(shownAt(image))}" alt="${attr(altAt(image, alt))}">`, {
        className: 'mo-text-section__image',
        sized: false,
      })
    : '';

function partHtml(part: string, data: BlockData, drawn = blockHtml) {
  const types = siteBlocks.map((b) => b.type);
  return sectionsOf(part)
    .map((run) => {
      const inner = splitBlocks(run.html, types)
        .map((p, i, parts) => {
          if ('html' in p) return withoutDecorativeAlt(p.html);
          const above = parts[i - 1];
          return drawn(p.type, p.props, data, headingIdOf(above && 'html' in above ? above.html : ''));
        })
        .join('');
      return run.color === null ? inner : `<section class="${sectionClass(run.color, run)}">${sectionImage(run)}${inner}</section>`;
    })
    .join('');
}

/** What the site draws for a part of a page's text, or for a section's image when the part is the section's marker. A block the
 * editor doesn't know, that can't be drawn or that has nothing to see shows a placeholder. */
export async function partNodes(markdown: string, data: BlockData): Promise<DocumentFragment> {
  const box = document.createElement('template');
  const section = parseMarker(markdown);
  box.innerHTML = section ? sectionImage(section) : partHtml(await pageHtml(markdown, data.path ?? ''), data, blockOrNoteHtml);
  for (const block of box.content.querySelectorAll('[data-block]')) {
    block.outerHTML = noteHtml(t.blocks.unknown.label, aboutUnknown(block.getAttribute('data-block')!));
  }
  await frameImages(box.content);
  return box.content;
}

/** A drawn post's featured image, and the frame it shows in. */
export function postImageOf(doc: Document) {
  const img = doc.querySelector<HTMLImageElement>('[data-editor="image"] img');
  const picture = img?.closest<HTMLElement>(`.${FRAME}`);
  return img && picture ? { img, picture } : null;
}

/** Shows `crop` of a drawn image, now and when the image has loaded, or its middle part without one. The last argument has the image's size. */
export function drawCrop(img: HTMLImageElement, crop?: Crop, { naturalWidth, naturalHeight } = img) {
  const picture = img.closest<HTMLElement>(`.${FRAME}`)!;
  img.onload = () => drawCrop(img, crop);
  picture.style.containerType = crop ? 'size' : '';
  img.removeAttribute('style');
  if (!crop || !naturalWidth) return;
  Object.assign(img.style, cropFill(crop, naturalWidth / naturalHeight));
}

/** Shows another alt text and crop on a drawn post's featured image, and another image when there is a `src`. */
export function drawPostImage(doc: Document, src: string | undefined, alt: string, crop?: Crop) {
  const { img, picture } = postImageOf(doc) ?? {};
  if (!img || !picture) return;
  img.alt = alt;
  drawCrop(img, crop);
  if (src === undefined) return;
  img.parentElement!.querySelectorAll('source').forEach((source) => source.remove());
  picture.style.removeProperty('aspect-ratio');
  for (const name of ['srcset', 'sizes', 'width', 'height']) img.removeAttribute(name);
  img.src = src;
}

/** Where a drawn post shows its date. */
export const postDateOf = (doc: Document) => doc.querySelector<HTMLTimeElement>('time[data-editor="date"]');

/** Shows another date on a drawn post. */
export function drawPostDate(doc: Document, date: string) {
  const time = postDateOf(doc);
  if (!time) return;
  time.dateTime = inUtc(date).toISOString();
  time.textContent = formatDate(inUtc(date));
}

export async function pageDocument(draft: PageDraft): Promise<string> {
  const doc = await siteShell(draft.shell, '[data-editor="text"]');

  const heading = doc.querySelector('[data-editor="heading"]');
  if (heading && draft.headingHtml) heading.innerHTML = draft.headingHtml;
  else if (heading && draft.heading !== undefined) heading.textContent = draft.heading;

  const top = doc.querySelector('[data-editor="image"]');
  if (top && draft.image !== undefined) {
    const { src } = splitPicture(draft.image?.src ?? '');
    if (!src || (draft.body ?? '').includes(src)) top.remove();
    else {
      drawPostImage(doc, src, resolveAlt(draft.image!).alt);
      if (draft.image!.crop) postImageOf(doc)?.img.setAttribute('data-crop', `${draft.image!.crop}`);
    }
  }
  if (draft.date) drawPostDate(doc, draft.date);

  if (draft.body !== undefined) {
    const self = typeof draft.shell === 'string' ? draft.shell : '';
    const whole = isPostPage(draft) ? '' : await pageHtml(draft.body, self);
    const h1Settings = h1Section(whole);
    let html = isPostPage(draft) ? await pageHtml(pageH1(draft.body).rest, self) : withoutH1(whole);
    const end = doc.querySelector('[data-editor="end"]');
    const type = end?.getAttribute('data-editor-block');
    const last = type ? html.match(new RegExp(`<div data-block="${type}"(?: data-props="[^"]*")?\\s*></div>\\s*$`)) : null;
    const block = last && parseBlock(last[0]);
    if (end && block && !block.props.hidden) {
      html = html.slice(0, last!.index);
      end.innerHTML = blockHtml(block.type, block.props, draft.data);
    } else end?.remove();
    const text = doc.querySelector('[data-editor="text"]')!;
    const { lead, rest } = leadFill(html, isPostPage(draft));
    let leadBox = doc.querySelector('[data-editor="lead"]');
    if (!lead) leadBox?.remove();
    else {
      if (!leadBox) {
        leadBox = doc.createElement(text.tagName);
        leadBox.setAttribute('data-editor', 'lead');
        leadBox.className = `${text.className} mo-post__lead`;
        (doc.querySelector('[data-editor="image"]') ?? text).before(leadBox);
      }
      leadBox.innerHTML = lead;
    }
    const { intro, rest: below } = h1Settings && !text.closest('[data-side]') ? introOf(rest) : { intro: '', rest };
    setH1Panel(doc, h1Settings, partHtml(intro, draft.data));
    text.innerHTML = partHtml(below, draft.data);
  }
  return documentHtml(doc);
}

export const PREVIEW_WIDTH: Record<Breakpoint, number> = { ...BREAKPOINTS, compact: 390 };

const HOVER_LINES = `<style data-editor-preview>
[data-editor="text"] :is(h2, section):hover { outline: 2px dotted color-mix(in srgb, currentColor 40%, transparent); outline-offset: 0.5rem; }
</style>`;

export const previewRoute = (route: string) => `${route}/preview`;

export function usePagePreview(route: string, shown: boolean, name: string): [(draft: () => PageDraft | null) => void, ReactNode] {
  const [html, setHtml] = useState<string | null>(null);
  const [problem, setProblem] = useState('');
  const run = useRef(0);
  useFormPages([route, previewRoute(route)]);
  useKeepScroll(shown);
  useEffect(() => {
    if (shown && !run.current) replace(`#${route}`);
  }, []);

  function open(make: () => PageDraft | null) {
    const draft = make();
    if (!draft) return;
    const n = ++run.current;
    setHtml(null);
    setProblem('');
    location.hash = previewRoute(route);
    pageDocument(draft).then(
      (page) => {
        if (n !== run.current) return;
        setHtml(page.replace('</head>', `${HOVER_LINES}</head>`));
        announce(t.preview.updated);
      },
      (e) => n === run.current && setProblem(t.preview.failed((e as Error).message)),
    );
  }

  const page = shown && run.current > 0 && (
    <Screen full title={t.preview.title} status={name} back={{ href: `#${route}`, label: name, guard: (go) => go() }}>
      <div data-preview-page className="mo-editor-preview-page">
        <PreviewScreen html={html} message={problem || t.preview.making} title={t.preview.title} />
      </div>
    </Screen>
  );
  return [open, page];
}
