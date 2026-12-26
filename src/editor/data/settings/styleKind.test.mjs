import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIST_KINDS, STYLE_KINDS, TEXT_KINDS, listKindOf, styleKindOf, styleOf } from './styleKind.mjs';

test('outside the text both buttons show their generic icon, whatever the cursor was in', () => {
  assert.equal(styleKindOf(['check'], false), 'generic');
  assert.equal(styleKindOf([], false), 'generic');
  assert.equal(listKindOf(['check'], false), 'generic');
  assert.equal(listKindOf([], false), 'generic');
});

test('in the text Text style shows the style of the block, as the menu marks it', () => {
  for (const kind of TEXT_KINDS) assert.equal(styleKindOf([kind, 'strong'], true), kind);
});

test('in a list List shows the list and Text style shows the size of its text; outside a list List is generic', () => {
  for (const kind of LIST_KINDS) {
    assert.equal(listKindOf([kind, 'strong'], true), kind);
    assert.equal(styleKindOf([kind], true), 'medium');
    assert.equal(styleKindOf([kind, 'small'], true), 'small');
    assert.equal(styleKindOf([kind, 'large'], true), 'large');
  }
  for (const kind of TEXT_KINDS) assert.equal(listKindOf([kind], true), 'generic');
  assert.equal(listKindOf(['h2'], true), 'generic');
});

test('the kinds are the text styles, then the lists', () => {
  assert.deepEqual(TEXT_KINDS, ['large', 'medium', 'small', 'label', 'quote']);
  assert.deepEqual(LIST_KINDS, ['bullet', 'check', 'ordered']);
  assert.deepEqual(STYLE_KINDS, [...TEXT_KINDS, ...LIST_KINDS]);
});

test('in a heading Text style is generic, never a body style, and List is generic too', () => {
  for (const level of ['h1', 'h2', 'h3']) {
    assert.equal(styleKindOf([level], true), 'generic');
    assert.equal(listKindOf([level], true), 'generic');
  }
});

test('the bar menus take each text style icon from the same table', () => {
  const source = readFileSync(new URL('../../../MarkdownEditor.tsx', import.meta.url), 'utf8');
  const table = source.match(/const KIND_ICONS = \{([\s\S]*?)\n\};/)[1];
  const names = [...table.matchAll(/^ {2}(\w+): \{ node: (\w+(?:\('\w+'\))?) \}/gm)];
  assert.deepEqual(
    names.map((m) => m[1]),
    STYLE_KINDS,
  );
  assert.equal(new Set(names.map((m) => m[2])).size, STYLE_KINDS.length, 'each style has its own icon');
  for (const [, name] of names)
    assert.match(source, new RegExp(`icon: KIND_ICONS\\.${name}\\.node`), `the bar menus draw ${name} from the table`);
});

test('the body icons are one T at three sizes on one baseline', () => {
  const tall = {};
  for (const size of ['small', 'medium', 'large']) {
    const file = readFileSync(new URL(`../../components/icons/text-t-${size}.svg`, import.meta.url), 'utf8');
    const rects = [...file.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" rx="8"\/>/g)].map((m) =>
      m.slice(1).map(Number),
    );
    assert.equal(rects.length, 2, `${size}: a bar and a stem`);
    const [bar, stem] = rects;
    assert.equal(bar[3], 16, `${size}: the bar has the stroke`);
    assert.equal(stem[2], 16, `${size}: the stem has the stroke`);
    assert.equal(stem[1] + stem[3], 216, `${size}: the baseline`);
    assert.equal(bar[0] + bar[2] / 2, 128, `${size}: centred`);
    tall[size] = stem[3];
  }
  assert.ok(tall.small < tall.medium && tall.medium < tall.large, 'three sizes');
  assert.ok(tall.small / tall.large > 0.5 && tall.large - tall.medium === tall.medium - tall.small, 'three even steps');
});

test('Text style and List are two buttons that name their choice', () => {
  const source = readFileSync(new URL('../../../MarkdownEditor.tsx', import.meta.url), 'utf8');
  assert.match(source, /list: \{ node: materialIcon\('format_list_bulleted'\) \}/, 'the list button shows the bullet list icon');
  assert.match(source, /t\.text\.listIs\(listFace\.label\)/, 'the bar: "List: …"');
  assert.match(source, /t\.text\.kindIs\(styleFace\.label\)/, 'the bar: "Text style: …"');
  for (const locale of ['en-US']) {
    const text = readFileSync(new URL(`../../../i18n/${locale}/text.ts`, import.meta.url), 'utf8');
    assert.match(text, /\n  list: '/);
    assert.match(text, /\n  listIs: /);
  }
  assert.match(
    readFileSync(new URL('../../../i18n/en-US/text.ts', import.meta.url), 'utf8'),
    /listIs: \(kind: string\) => `List: \$\{kind\}`/,
  );
});

test('every style has an icon and a label in the bar menus', () => {
  const source = readFileSync(new URL('../../../MarkdownEditor.tsx', import.meta.url), 'utf8');
  for (const name of STYLE_KINDS) {
    assert.match(
      source,
      new RegExp(`${name}: \\{ label: t\\.text\\.\\w+, icon: KIND_ICONS\\.${name}\\.node \\}`),
      `no face with icon and label for ${name}`,
    );
  }
});

test('the one Text style button shows a heading level while a heading is on, else the text style, else its generic icon', () => {
  for (const level of ['h1', 'h2', 'h3']) assert.equal(styleOf([level, 'strong'], true), level);
  for (const kind of TEXT_KINDS) assert.equal(styleOf([kind], true), kind);
  assert.equal(styleOf([], true), 'medium');
  assert.equal(styleOf(['h2'], false), 'generic');
});

test('the generic icons are the general T and the bullet list, of Material Symbols', () => {
  const source = readFileSync(new URL('../../../MarkdownEditor.tsx', import.meta.url), 'utf8');
  assert.match(source, /text: \{ node: materialIcon\('text_fields'\) \}/);
  assert.match(source, /list: \{ node: materialIcon\('format_list_bulleted'\) \}/);
});

test('the alignment has a button on the bar and a row in the ⋮ menu', () => {
  const source = readFileSync(new URL('../../../MarkdownEditor.tsx', import.meta.url), 'utf8');
  assert.match(source, /left: \{ node: materialIcon\('format_align_left'\) \}/);
  assert.match(source, /center: \{ node: materialIcon\('format_align_center'\) \}/);
  assert.match(source, /right: \{ node: materialIcon\('format_align_right'\) \}/);
  assert.match(source, /if \(id === 'align'\)/, 'the bar and the ⋮ menu');
});

test('the T icons have the same weight and size as Bold and Italic', () => {
  for (const size of ['small', 'medium', 'large']) {
    const svg = readFileSync(new URL(`../../components/icons/text-t-${size}.svg`, import.meta.url), 'utf8');
    assert.match(svg, /viewBox="0 0 256 256"/, size);
    assert.match(svg, /fill="currentColor"/, size);
    assert.doesNotMatch(svg, /transform|stroke/, `${size}: no scaled glyph`);
    const rects = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" rx="(\d+)"\/>/g)].map((m) =>
      m.slice(1).map(Number),
    );
    assert.equal(rects.length, 2, `${size}: a bar and a stem`);
    const [[, barY, barWidth, barHeight, barR], [, stemY, stemWidth, stemHeight, stemR]] = rects;
    assert.deepEqual([barHeight, stemWidth, barR, stemR], [16, 16, 8, 8], `${size}: Phosphor's regular stroke`);
    assert.equal(stemY + stemHeight, 216, `${size}: the baseline of Phosphor's T`);
    assert.equal(barY, stemY, `${size}: the bar is the top of the stem`);
    assert.ok(stemHeight >= 112 && barWidth >= 80, `${size}: not a scaled-down glyph`);
  }
  assert.match(readFileSync(new URL('../../../MarkdownEditor.tsx', import.meta.url), 'utf8'), /<SvgFile file=\{svg\} \/>/);
  assert.match(readFileSync(new URL('../../../icon.tsx', import.meta.url), 'utf8'), /function SvgFile\(\{ file, size = 20 \}/);
  assert.match(readFileSync(new URL('../../components/TextSizeIcons.tsx', import.meta.url), 'utf8'), /size = 20/);
});

test('the one Text style button never shows a text style in a heading, nor a heading outside one', () => {
  const states = [[], ...['h1', 'h2', 'h3', ...TEXT_KINDS, ...LIST_KINDS].map((kind) => [kind, 'strong'])];
  for (const active of states) {
    const shown = styleOf(active, true);
    if (/^h\d$/.test(active[0] ?? '')) assert.equal(shown, active[0]);
    else assert.ok(!/^h\d$/.test(shown), `${active.join()} shows ${shown}`);
  }
});
