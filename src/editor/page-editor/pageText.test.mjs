import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
Object.assign(globalThis, { window });
for (const key of [
  'document',
  'Node',
  'Element',
  'HTMLElement',
  'MutationObserver',
  'getComputedStyle',
  'requestAnimationFrame',
  'DOMParser',
  'Event',
  'CustomEvent',
])
  globalThis[key] = window[key];
for (const key of ['addEventListener', 'removeEventListener', 'dispatchEvent']) globalThis[key] = window[key].bind(window);

const { EditorState } = await import('@milkdown/kit/prose/state');
const { eyebrowHtml } = await import('../../../lib/eyebrow.mjs');
const { markdownNow } = await import('../../../lib/markdown.ts');
const { makeChange, pageText, textEditor, unitsOf } = await import('./pageText.mjs');
const { mergeEdits } = await import('./mergeEdits.mjs');
const editor = await textEditor().create();

const isPlaced = (id) => /^b\d$/.test(id);
const open = (page, places = ['heading', 'text']) => editor.action((ctx) => pageText(page, new Set(places), isPlaced, ctx, markdownNow));
const docsOf = ({ regions }) => Object.fromEntries(regions.map(({ mark, doc }) => [mark, doc]));

/** The documents after `typed` is put in place of `old`, in the place that has it. */
function typing(opened, old, typed) {
  const docs = docsOf(opened);
  for (const { mark, doc, allows } of opened.regions) {
    doc.descendants((node, pos) => {
      const at = node.isText ? node.text.indexOf(old) : -1;
      if (at < 0) return;
      const state = EditorState.create({ doc });
      const next = state.apply(state.tr.insertText(typed, pos + at, pos + at + old.length)).doc;
      assert.ok(allows(next, doc));
      docs[mark] = next;
    });
  }
  assert.notDeepEqual(docs, docsOf(opened), `"${old}" is not in the page`);
  return opened.page(docs);
}

const TEXT = `<div data-section="primary"></div>

# About *us*

Some  text with "quotes" -- and a [link](/x/) here
on two lines
* one
* two

::block{#b1}

<div data-section="surface"></div>

## Hours ##

<div data-align="center"></div>

Open  daily

| a | b |
|---|---|
| 1 | 2 |

![A cat](/cat.jpg)

<div data-block="a/thing" data-props="{}"></div>

Text with <kbd>Ctrl</kbd> and [a reference][1]

[1]: /one/

Right above
::block{#b2}

## Last
`;

test('what no one typed in is saved exactly as it was, with each block, image, table and piece of HTML', () => {
  const page = { name: 'About us', text: TEXT };
  const opened = open(page);
  assert.deepEqual(opened.page(docsOf(opened)), page);
  for (const [old, typed, source, saved] of [
    ['one', 'first', '* one\n* two', '-   first\n-   two'],
    ['Open', 'We open', 'Open  daily', 'We open  daily'],
    ['Hours', 'Opening hours', '## Hours ##', '## Opening hours'],
    ['Last', 'The end', '## Last', '## The end'],
    ['Right', 'Just', 'Right above\n', 'Just above\n\n'],
  ])
    assert.equal(typing(opened, old, typed).text, TEXT.replace(source, saved).replace('lines\n-   first', 'lines\n\n-   first'), typed);
});

test('the blank lines around an image in the middle stay as they were', () => {
  const page = { name: 'About', text: 'Hello\n\n<div data-align="center"></div>\n\n![A](/a.png)\n\n\nBye' };
  assert.equal(open(page).page(docsOf(open(page))).text, page.text);
});

test('what stands above the H1 stays above it', () => {
  const label = eyebrowHtml('Since 1990');
  for (const above of [
    '![A cat](/cat.jpg)\n\n',
    `${label}\n\nAbove\n\n${label}\n\n`,
    `<div data-section="primary"></div>\n\n${eyebrowHtml('Since 1990')}\n\n`,
    'Above\n\n',
  ]) {
    const text = `${above}# About\n\nHello\n\n${above}## More\n\nText\n`;
    assert.equal(typing(open({ name: 'About', text }), 'Hello', 'Hi').text, text.replace('Hello', 'Hi'));
    assert.equal(typing(open({ name: 'About', text }), 'About', 'Us').text, text.replace('About', 'Us'));
  }
});

test('an edit changes only what was typed in, next to what the editor keeps as it is', () => {
  for (const [text, old, typed, saved] of [
    ['<div data-section="surface"></div>\n\n## First<br>Second\n\nHello', 'Hello', 'Hi'],
    ['<div data-section="surface"></div>\n\n## A\n\nHello\n\n## B ![i](/i.png)\n\nText', 'Hello', 'Hi'],
    ['<div data-section="surface"></div>\n\n## A\n\nHello\n\n<div data-section="gone"></div>\n\n## B\n\nText', 'Hello', 'Hi'],
    ['Hello\n\nSee [docs][1] here\n::block{#b1}\n\n[1]: /one/', 'Hello', 'Hi'],
    ['- a\n- b\n\n* c\n* d', 'c', 'e', '- a\n- b\n\n*   e\n*   d'],
    ['* a\n* b\n\n- c\n- d', 'a', 'e', '*   e\n*   b\n\n- c\n- d'],
    ['1. a\n\n1) b', 'b', 'e', '1. a\n\n1)  e'],
  ])
    assert.equal(typing(open({ name: 'About', text }), old, typed).text, saved ?? text.replace(old, typed));
  const { regions } = open({ name: 'About', text: 'See [docs][1] here\n::block{#b1}\n\n[1]: /one/' });
  assert.equal(regions.at(-1).doc.firstChild.attrs.source, 'See [docs][1] here');
});

test('a line for no block is text, which a person can change and delete', () => {
  const text = 'Write `::block{#x1}` here\n\n::block{#gone}\n\nRight above\n::block{#gone}\n\n::block{#b1}';
  const opened = open({ name: 'About', text });
  const { doc, allows } = opened.regions.at(-1);
  assert.deepEqual(
    doc.content.content.map((node) => node.attrs.source ?? node.textContent),
    ['Write ::block{#x1} here', '::block{#gone}', 'Right above\n::block{#gone}', '::block{#b1}'],
  );
  const from = doc.child(0).nodeSize;
  const without = EditorState.create({ doc }).tr.delete(from, from + doc.child(1).nodeSize).doc;
  assert.ok(allows(without, doc));
  assert.equal(opened.page({ text: without }).text, text.replace('::block{#gone}\n\n', ''));
});

test('a change that loses a block or a section is not allowed', () => {
  const { regions } = open({ name: 'About us', text: TEXT });
  const { doc, allows } = regions.find(({ mark }) => mark === 'text');
  const state = EditorState.create({ doc });
  assert.ok(allows(doc, doc));
  const blocks = [];
  doc.descendants((node) => void (node.attrs.source && blocks.push(node.attrs.source.split('\n')[0])));
  assert.deepEqual(blocks, [
    '::block{#b1}',
    '<div data-section="surface"></div>',
    '| a | b |',
    '![A cat](/cat.jpg)',
    '<div data-block="a/thing" data-props="{}"></div>',
    'Text with <kbd>Ctrl</kbd> and [a reference][1]',
    '[1]: /one/',
    '::block{#b2}',
  ]);
  doc.forEach((node, pos) => {
    const without = state.tr.delete(pos, pos + node.nodeSize).doc;
    assert.equal(allows(without, doc), !node.attrs.source, node.type.name);
  });
});

test('the title is the H1 while they are the same, and the page name without an H1', () => {
  const linked = typing(open({ name: 'About', text: '# About\n\nHello' }), 'About', 'Who we are');
  assert.deepEqual([linked.name, linked.text], ['Who we are', '# Who we are\n\nHello']);
  const curly = typing(open({ name: 'Sara\'s -- "now"...', text: '# Sara\'s -- "now"...\n\nHello' }), 'now', 'then');
  assert.equal(curly.name, 'Sara’s — “then”…');
  const own = typing(open({ name: 'Contact', text: '# About\n\nHello' }), 'About', 'Who we are');
  assert.deepEqual([own.name, own.text], ['Contact', '# Who we are\n\nHello']);
  const named = typing(open({ name: 'About', text: 'Hello' }), 'About', 'Who we are');
  assert.deepEqual([named.name, named.text], ['Who we are', 'Hello']);
  const emptied = typing(open({ name: 'About', text: '# About\n\nHello' }), 'About', '');
  assert.deepEqual([emptied.name, emptied.text], ['About', '# About\n\nHello']);
});

test('each text in the demo is saved exactly as it was', async () => {
  for (const folder of ['pages', 'blog'])
    for (const name of await readdir(`demo/src/content/${folder}`)) {
      if (!name.endsWith('.md')) continue;
      const text = (await readFile(`demo/src/content/${folder}/${name}`, 'utf8')).replace(/^---\n[^]*?\n---\n/, '');
      const opened = open({ name, text });
      assert.equal(opened.page(docsOf(opened)).text, text, name);
      assert.ok(
        opened.regions.every(({ doc, allows }) => allows(doc, doc)),
        name,
      );
    }
});

test('two people can change a page where an aligned list follows another list', async () => {
  const text = 'a\n\n- one\n\n<div data-align="center"></div>\n\n- two\n\nb';
  const versions = { before: { text }, mine: { text: text.replace('a', 'A') }, theirs: { text: text.replace(/b$/, 'B') } };
  const merged = await mergeEdits(versions, (each) => unitsOf(each, () => true), assert.fail);
  assert.deepEqual(merged?.text?.match(/^A|one|two|B$/g), ['A', 'one', 'two', 'B']);
});

/** The page after a change that `planOf` gives, or why it can't be made. */
function changing(text, places, planOf) {
  const opened = open({ name: 'About', text }, places);
  const docs = docsOf(opened);
  const plan = planOf(opened, docs);
  if (plan.ok === false) return plan.why;
  const changes = Object.fromEntries(opened.regions.map(({ mark }) => [mark, EditorState.create({ doc: docs[mark] }).tr]));
  makeChange(plan, changes);
  for (const mark in changes) {
    docs[mark] = changes[mark].doc;
    docs[mark].check();
  }
  for (const { mark, allows } of opened.regions) assert.ok(allows(docs[mark], docs[mark]), mark);
  return opened.page(docs).text;
}
/** The page after its blocks `ids` moved one place up (-1) or down (1), or why they can't move. */
const moving = (text, ids, by, places) => changing(text, places, (opened, docs) => opened.move(docs, ids, by));
const removing = (text, ids, places) => changing(text, places, (opened, docs) => opened.remove(docs, ids));
/** The page after the block `id` is put in after the blocks `ids`, after the part with `typed`, or at the end. */
const inserting = (text, id, { ids, typed } = {}, places) =>
  changing(text, places, (opened, docs) => {
    let caret;
    for (const mark in docs) docs[mark].descendants((node, pos) => void (typed && node.text?.includes(typed) && (caret = { mark, pos })));
    return opened.insert(docs, [id].flat(), ids, caret);
  });

test('a block moves past the part beside it, and the rest of the text stays exactly as it was', () => {
  const text = 'Some  *text*\n\n* one\n* two\n\n::block{#b1}\n\n| a |\n|---|\n\nLast  one\n';
  const up = moving(text, ['b1'], -1);
  assert.equal(up, 'Some  *text*\n\n::block{#b1}\n\n* one\n* two\n\n| a |\n|---|\n\nLast  one\n');
  assert.equal(moving(up, ['b1'], 1), text);
  assert.equal(moving(text, ['b1'], 1), 'Some  *text*\n\n* one\n* two\n\n| a |\n|---|\n\n::block{#b1}\n\nLast  one\n');
  assert.equal(moving('::block{#b1}\n\nHello', ['b1'], -1), 'edge');
  assert.equal(moving('Hello\n::block{#b1}\n::block{#b2}\n::block{#b3}', ['b2'], 1), 'Hello\n::block{#b1}\n\n::block{#b3}\n\n::block{#b2}');
});

test('the parts that meet when a block moves away stay apart', () => {
  const pictures = '- ![a](/a.png)\n\n::block{#b1}\n\n- ![b](/b.png)\n\n  ```\n  - c\n  ```';
  assert.equal(moving(pictures, ['b1'], -1), '::block{#b1}\n\n- ![a](/a.png)\n\n* ![b](/b.png)\n\n  ```\n  - c\n  ```');
  assert.equal(moving('- a\n\n::block{#b1}\n\n    code', ['b1'], -1), '::block{#b1}\n\n- a\n\n```\ncode\n```');
  assert.equal(
    moving('- ![a](/a.png)\n\n::block{#b1}\n\n- ![b](/b.png)\n\n* c', ['b1'], -1),
    '::block{#b1}\n\n- ![a](/a.png)\n\n* ![b](/b.png)\n\n- c',
  );
  assert.equal(moving('Hi\n\n::block{#b1}\n\n  - p\n  - q\n\nBye', ['b1'], -1), '::block{#b1}\n\nHi\n\n  - p\n  - q\n\nBye');
  assert.equal(moving('- a\n\n::block{#b1}\n\n  - p\n  - q', ['b1'], -1), '::block{#b1}\n\n- a\n\n* p\n* q');
  assert.equal(moving('- a\n\n::block{#b1}\n\n  <p>h</p>', ['b1'], -1), '::block{#b1}\n\n- a\n\n<p>h</p>');
  assert.equal(moving('    one\n\n::block{#b1}\n\n    two', ['b1'], -1), '::block{#b1}\n\n    one\n\n```\ntwo\n```');
  assert.equal(moving('- a\n\n::block{#b1}\n\n- * *\n\n+ z', ['b1'], -1), '::block{#b1}\n\n- a\n\n+ * *\n\n- z');
  const aligned = '- a\n\n<div data-align="center"></div>\n\n- b\n\nText';
  assert.equal(typing(open({ name: 'About', text: aligned }), 'Text', 'Hi').text, aligned.replace('Text', 'Hi'));
});

test('selected blocks that stand together move together', () => {
  const text = 'One\n\n::block{#b1}\n\n::block{#b2}\n\nTwo\n\n::block{#b3}';
  assert.equal(moving(text, ['b2', 'b1'], 1), 'One\n\nTwo\n\n::block{#b1}\n\n::block{#b2}\n\n::block{#b3}');
  assert.equal(moving(text, ['b1', 'b3'], 1), 'apart');

  const opened = open({ name: 'About', text: 'Hi\n\n::block{#b1}\n\n## Hours\n\n::block{#b2}\n\nOpen' }, ['heading', 'intro', 'text']);
  const docs = docsOf(opened);
  const { tr } = EditorState.create({ doc: docs.text });
  docs.text = tr.delete(0, docs.text.firstChild.nodeSize).doc;
  const { cuts, into, at } = opened.move(docs, ['b1', 'b2'], 1);
  assert.deepEqual(cuts, [
    { mark: 'intro', from: 4, to: 5 },
    { mark: 'text', from: 0, to: 1 },
  ]);
  assert.deepEqual([into, at], ['text', 7]);
});

test('a dragged block lands several parts away, in the section it is dropped in, and never past a locked one', () => {
  const text = '# About\n\nHello\n\n::block{#b1}\n\n## Hours\n\nOpen\n\n::block{#b2}\n\nBye';
  const there = '# About\n\nHello\n\n## Hours\n\nOpen\n\n::block{#b2}\n\n::block{#b1}\n\nBye';
  for (const places of [undefined, ['heading', 'intro', 'text']]) {
    assert.equal(moving(text, ['b1'], 3, places), there);
    assert.equal(moving(there, ['b1'], -3, places), text);
  }
  const isLocked = (id) => id === 'b2';
  const locked = (ids, by) => changing(text, undefined, (opened, docs) => opened.move(docs, ids, by, isLocked));
  assert.equal(locked(['b1'], 3), 'locked');
  assert.equal(locked(['b2'], 1), 'locked');
  assert.match(locked(['b1'], 2), /Open\n\n::block\{#b1\}\n\n::block\{#b2\}/);
});

test('a section color that no heading follows never reaches a heading when a block moves or goes', () => {
  const color = '<div data-section="primary"></div>';
  const text = `Hi\n\n${color}\n\n::block{#b1}\n\n## Hours\n\nOpen`;
  assert.equal(moving(text, ['b1'], 1), `Hi\n\n## Hours\n\n${color}\n\n::block{#b1}\n\nOpen`);
  assert.equal(moving(text, ['b1'], -1), `${color}\n\n::block{#b1}\n\nHi\n\n## Hours\n\nOpen`);
  assert.equal(moving(`Hi\n\n::block{#b1}\n\n${color}`, ['b1'], 1), 'edge');
  assert.equal(removing(text, ['b1']), 'Hi\n\n## Hours\n\nOpen');

  const label = eyebrowHtml('Since 1990');
  const labelled = `Hi\n\n${color}\n\n${label}\n\n::block{#b1}\n\n## Hours\n\nOpen`;
  for (const places of [undefined, ['heading', 'intro', 'text']]) {
    assert.equal(removing(labelled, ['b1'], places), `Hi\n\n${label}\n\n## Hours\n\nOpen`);
    assert.equal(moving(labelled, ['b1'], 1, places), `Hi\n\n${label}\n\n## Hours\n\n::block{#b1}\n\nOpen`);
    assert.equal(moving(labelled, ['b1'], -1, places), `Hi\n\n::block{#b1}\n\n${label}\n\n## Hours\n\nOpen`);
  }
});

test('a block moves in and out of a section, and past a heading with its label as one part', () => {
  const head = `<div data-section="surface"></div>\n\n${eyebrowHtml('Since 1990')}\n\n## Hours`;
  for (const places of [undefined, ['heading', 'intro', 'text']]) {
    const above = `# About\n\nHello\n\n::block{#b1}\n\n${head}\n\nOpen\n\n## More`;
    const inside = `# About\n\nHello\n\n${head}\n\n::block{#b1}\n\nOpen\n\n## More`;
    assert.equal(moving(above, ['b1'], 1, places), inside);
    assert.equal(moving(inside, ['b1'], -1, places), above);
    const last = `# About\n\nHello\n\n${head}\n\nOpen\n\n## More\n\n::block{#b1}`;
    assert.equal(moving(last, ['b1'], -1, places), `# About\n\nHello\n\n${head}\n\nOpen\n\n::block{#b1}\n\n## More`);
  }
});

test('the H1 stays above the page when a block above it moves down', () => {
  const label = eyebrowHtml('Since 1990');
  assert.equal(moving('::block{#b1}\n\n# About\n\nHello\n\nBye', ['b1'], 1), '# About\n\nHello\n\n::block{#b1}\n\nBye');
  const opened = open({ name: 'About', text: '::block{#b1}\n\n# About\n\nHello\n\nBye' });
  const { tr } = EditorState.create({ doc: docsOf(opened).text });
  tr.insertText('!', tr.doc.content.size - tr.doc.lastChild.nodeSize - 1);
  makeChange(opened.move({ text: tr.doc }, ['b1'], 1), { text: tr });
  assert.equal(opened.page({ text: tr.doc }).text, '# About\n\nHello!\n\n::block{#b1}\n\nBye');
  assert.equal(
    moving(`::block{#b1}\n\n<div data-section="primary"></div>\n\n${label}\n\n# About\n\nHello`, ['b1'], 1),
    `<div data-section="primary"></div>\n\n${label}\n\n# About\n\n::block{#b1}\n\nHello`,
  );
  assert.equal(
    moving(`<div data-section="primary"></div>\n\n${label}\n\n# About\n\n::block{#b1}\n\nHello`, ['b1'], -1),
    `::block{#b1}\n\n<div data-section="primary"></div>\n\n${label}\n\n# About\n\nHello`,
  );
});

test('typing can lose no block after one has moved', () => {
  const opened = open({ name: 'About', text: '::block{#b1}\n\nHello\n\n::block{#b2}' });
  const { doc, allows } = opened.regions.at(-1);
  const moved = doc.copy(doc.content.cut(0, 0).append(doc.type.create(null, [doc.child(1), doc.child(0), doc.child(2)]).content));
  const { tr } = EditorState.create({ doc: moved });
  assert.ok(allows(EditorState.create({ doc: moved }).tr.insertText('!', 1).doc, moved));
  assert.ok(!allows(tr.delete(moved.child(0).nodeSize, moved.content.size).doc, moved));
});

test('a removed block takes only its own line, and the parts around it stay as they were', () => {
  const text = '::block{#b1}\n\nSome  *text*\n\n* one\n\n::block{#b2}\n\n* two\n::block{#b3}\n\nLast  one\n';
  assert.equal(removing('Hi\n\n::block{#b1}\n\nSome  *text*\n', ['b1']), 'Hi\n\nSome  *text*\n');
  assert.equal(removing(text, ['b1', 'b2']), 'Some  *text*\n\n* one\n\n- two\n::block{#b3}\n\nLast  one\n');
  assert.equal(removing('::block{#b1}\n', ['b1']), '');
  const section = '# About\n\n::block{#b1}\n\n<div data-section="surface"></div>\n\n## Hours\n\n::block{#b2}';
  for (const places of [undefined, ['heading', 'intro', 'text']])
    assert.equal(removing(section, ['b1', 'b2'], places), '# About\n\n<div data-section="surface"></div>\n\n## Hours');
});

test('a copy of a block stands right after it, also in a section', () => {
  assert.equal(
    inserting('Hi\n\n::block{#b1}\n\nSome  *text*\n', 'b2', { ids: ['b1'] }),
    'Hi\n\n::block{#b1}\n\n::block{#b2}\n\nSome  *text*\n',
  );
  const section = '# About\n\n<div data-section="surface"></div>\n\n## Hours\n\n::block{#b1}';
  for (const places of [undefined, ['heading', 'intro', 'text']])
    assert.equal(inserting(section, 'b2', { ids: ['b1'] }, places), `${section}\n\n::block{#b2}`);
});

test('a new block goes after the selected blocks, else after the part with the caret, else last', () => {
  const text = '# About\n\nHi\n\n* one\n* two\n\n::block{#b1}\n\n<div data-section="surface"></div>\n\n## Hours\n\nOpen  daily\n';
  const after = (part) => text.replace(part, `${part}\n\n::block{#b2}`);
  for (const places of [undefined, ['heading', 'intro', 'text']]) {
    assert.equal(inserting(text, 'b2', { ids: ['b1'], typed: 'Hi' }, places), after('::block{#b1}'));
    assert.equal(inserting(text, 'b2', { typed: 'one' }, places), after('* one\n* two'));
    assert.equal(inserting(text, 'b2', { typed: 'Hours' }, places), after('## Hours'));
    assert.equal(inserting(text, 'b2', { typed: 'About' }, places), after('# About'));
    assert.equal(inserting(text, 'b2', {}, places), after('Open  daily'));
  }
  assert.equal(inserting('', 'b1'), '::block{#b1}');
});
