import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { blockHtml } from '../lib/blocks.mjs';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
globalThis.window = dom.window;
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
  globalThis[key] = dom.window[key];
for (const key of ['addEventListener', 'removeEventListener', 'dispatchEvent']) globalThis[key] = dom.window[key].bind(dom.window);

const { editorViewCtx } = await import('@milkdown/kit/core');
const { makeEditor, markdownOf, insertBlock, leaveListAtStart } = await import('./markdown.mjs');
const { copyOfBlock, pastedCopies } = await import('./blockCopy.ts');
const { parseBlock } = await import('../lib/blocks.mjs');
const { checkMarks } = await import('./checkMarks.mjs');
const { TextSelection } = await import('@milkdown/kit/prose/state');
const { Fragment, Slice } = await import('@milkdown/kit/prose/model');

async function through(markdown) {
  const editor = await makeEditor(document.createElement('div'), markdown).create();
  const nodes = [];
  editor.action((ctx) =>
    ctx
      .get(editorViewCtx)
      .state.doc.forEach((n) => nodes.push(n.type.name === 'heading' && n.attrs.section ? `heading:${n.attrs.section}` : n.type.name)),
  );
  const saved = editor.action(markdownOf);
  await editor.destroy();
  return { saved, nodes };
}
const marked = (color, rest) => `<div data-section="${color}"></div>\n\n${rest}`;

test('a coloured section comes back byte for byte', async () => {
  const text = `# Title\n\nIntro\n\n${marked('surface', '## Opening hours\n\nText\n\n')}${marked('primary', '## Prices\n\nMore\n')}`;
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.deepEqual(nodes, ['heading', 'paragraph', 'heading:surface', 'paragraph', 'heading:primary', 'paragraph']);
});

test('a coloured H1 comes back byte for byte', async () => {
  const text = marked('surface', '# About\n\nText\n');
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.deepEqual(nodes, ['heading:surface', 'paragraph']);
});

test('an H1 keeps its colour and width, and an image left in its marker is ignored and not written back', async () => {
  const marker = (attrs) => `<div data-section="surface"${attrs} data-width="full"></div>\n\n# About\n\nText\n`;
  const { saved } = await through(marker(' data-picture="/images/a.jpg" data-alt="A field"'));
  assert.equal(saved, marker(''));
  const only = await through(
    '<div data-section="" data-picture="/images/a.jpg" data-alt="A field" data-width="full"></div>\n\n# About\n\nText\n',
  );
  assert.equal(only.saved, '# About\n\nText\n');
});

test('an H2 with an image behind it and the whole width comes back byte for byte', async () => {
  const text =
    '# About\n\nText\n\n<div data-section="" data-picture="/images/a.jpg" data-alt="A field" data-width="full"></div>\n\n## More\n\nText\n';
  const { saved } = await through(text);
  assert.equal(saved, text);
});

test('the marker comes before a label above the H1', async () => {
  const text = marked('primary', '<p class="mo-typescale-label-medium">Welcome</p>\n\n# About\n\nText\n');
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.ok(nodes.includes('heading:primary'));
});

test('a label before a block stays a label and comes back byte for byte', async () => {
  const text = `<p class="mo-typescale-label-medium">How it works</p>\n\n${blockHtml('steps', { items: [{ title: 'One' }] })}\n`;
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.ok(nodes.includes('eyebrow'));
});

test('a lone label, on any line, stays a label and comes back byte for byte', async () => {
  const text =
    'Intro\n\n<p class="mo-typescale-label-medium">Opening hours</p>\n\nMonday to Friday\n\n<p class="mo-typescale-label-medium">The end</p>\n';
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.equal(nodes.filter((n) => n === 'eyebrow').length, 2);
});

test('a block with a label of its own is read as a label line before the block, and written so', async () => {
  const old =
    '<div data-block="steps" data-props="{&quot;eyebrow&quot;:&quot;How it works&quot;,&quot;heading&quot;:&quot;Three steps&quot;}"></div>\n';
  const { saved, nodes } = await through(old);
  assert.equal(saved, `<p class="mo-typescale-label-medium">How it works</p>\n\n## Three steps\n\n${blockHtml('steps')}\n`);
  assert.ok(nodes.includes('eyebrow'));
});

test('a text without markers is written as before', async () => {
  const text = '# Title\n\n## One\n\nText\n';
  assert.equal((await through(text)).saved, text);
});

test('the marker comes before a label above the H2', async () => {
  const text = marked('surface', '<p class="mo-typescale-label-medium">Step by step</p>\n\n## Hours\n\nText\n');
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.ok(nodes.includes('heading:surface'));
});

test('a marker not followed by an H1 or H2 is dropped', async () => {
  assert.deepEqual(await through(marked('surface', 'Plain text\n\n## B\n')), {
    saved: 'Plain text\n\n## B\n',
    nodes: ['paragraph', 'heading'],
  });
  assert.equal((await through(marked('surface', '### Sub\n'))).saved, '### Sub\n');
});

test('an unknown colour stays the HTML it is', async () => {
  const text = marked('red', '## B\n');
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.deepEqual(nodes, ['siteBlock', 'heading']);
});

test('an intro paragraph (Body large) comes back as it was', async () => {
  const text = '# Title\n\n<p class="mo-typescale-body-large">Welcome to us</p>\n\nText\n';
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.deepEqual(nodes, ['heading', 'bodyLarge', 'paragraph']);
});

test('Body medium and Body small paragraphs come back as they were', async () => {
  const text =
    '# Title\n\n<p class="mo-typescale-body-medium">Quiet text</p>\n\n<p class="mo-typescale-body-small">Opening hours may change</p>\n\nText\n';
  const { saved, nodes } = await through(text);
  assert.equal(saved, text);
  assert.deepEqual(nodes, ['heading', 'bodyMedium', 'bodySmall', 'paragraph']);
});

test('a check list comes back as it was', async () => {
  const { saved } = await through('- [ ] Bring a coat\n- [x] Book a table\n');
  assert.match(saved, /\[ \] Bring a coat\n.*\[x\] Book a table/);
  assert.equal((await through(saved)).saved, saved);
});

test('a check list item checked in the editor is saved as checked', async () => {
  const editor = await makeEditor(document.createElement('div'), '- [ ] Bring a coat\n- [ ] Book a table\n').create();
  editor.action((ctx) => {
    const view = ctx.get(editorViewCtx);
    const item = view.state.doc.firstChild.child(0);
    view.dispatch(view.state.tr.setNodeMarkup(2 - 1, undefined, { ...item.attrs, checked: true }));
  });
  const saved = editor.action(markdownOf);
  await editor.destroy();
  assert.match(saved, /\[x\] Bring a coat\n.*\[ \] Book a table/);
  assert.equal((await through(saved)).saved, saved);
});

test('every item of a check list has the same check mark, which is no part of the text', async () => {
  const editor = await makeEditor(document.createElement('div'), '- [ ] Bring a coat\n- [x] Book a table\n- Plain\n')
    .use(checkMarks('<svg xmlns="http://www.w3.org/2000/svg"><path d="M1 2"/></svg>'))
    .create();
  const { dom } = editor.action((ctx) => ctx.get(editorViewCtx));
  const marks = [...dom.querySelectorAll('li')].map((li) => li.querySelector(':scope > svg')?.outerHTML);
  assert.match(marks[0], /<path d="M1 2">/);
  assert.deepEqual(marks, [marks[0], marks[0], undefined]);
  assert.match(editor.action(markdownOf), /\[ \] Bring a coat\n.*\[x\] Book a table\n.*Plain/);
  await editor.destroy();
});

test('an empty H1 is not written', async () => {
  assert.equal((await through('# \n\nText\n')).saved, 'Text\n');
});

test('an aligned paragraph, body style and small heading come back as they were, with their alignment', async () => {
  const text =
    '# Title\n\n<div data-align="center"></div>\n\nCentred **bold** text\n\n<div data-align="right"></div>\n\n<p class="mo-typescale-body-small">Right small</p>\n\n' +
    '<div data-align="center"></div>\n\n### Centred heading\n\nPlain\n';
  const { saved } = await through(text);
  assert.equal(saved, text);
});

test('the alignment is an attribute of the block and left takes it away', async () => {
  const editor = await makeEditor(document.createElement('div'), '<div data-align="center"></div>\n\nHello\n\nOther\n').create();
  const aligns = editor.action((ctx) => {
    const view = ctx.get(editorViewCtx);
    const first = view.state.doc.child(0);
    const before = first.attrs.align;
    view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { ...first.attrs, align: null }));
    return [before, view.state.doc.child(0).attrs.align];
  });
  const saved = editor.action(markdownOf);
  await editor.destroy();
  assert.deepEqual(aligns, ['center', null]);
  assert.equal(saved, 'Hello\n\nOther\n');
});

test('an alignment line before an H1, a list or nothing is kept as HTML, not lost', async () => {
  const text = '<div data-align="center"></div>\n\n# Title\n\n<div data-align="right"></div>\n\n- one\n- two\n';
  const { saved } = await through(text);
  assert.equal((saved.match(/data-align/g) ?? []).length, 2);
});

const BLOCK = '<div data-block="notice" data-props="{&quot;text&quot;:&quot;x&quot;}"></div>';

async function edit(markdown, at, act) {
  const editor = await makeEditor(document.createElement('div'), markdown).create();
  const out = editor.action((ctx) => {
    const view = ctx.get(editorViewCtx);
    let pos = -1;
    view.state.doc.descendants((n, p) => {
      if (pos < 0 && n.isTextblock && n.textContent === at) pos = p + 1 + (act.start ? 0 : n.content.size);
    });
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos)));
    act.run(view, ctx);
    const nodes = [];
    view.state.doc.forEach((n) => nodes.push(n.type.name));
    return { nodes, saved: markdownOf(ctx) };
  });
  await editor.destroy();
  return out;
}
const put = (view, ctx) => {
  const node = view.state.schema.nodes.siteBlock.create({ type: 'notice', props: { text: 'x' } });
  view.dispatch(insertBlock(view.state, node).tr);
};

test('a list followed by a block, a block between lists and a block after nested items stay at the top level', async () => {
  for (const text of [
    `- a\n- b\n\n${BLOCK}\n\nafter\n`,
    `1. a\n2. b\n\n${BLOCK}\n\n- c\n`,
    `- a\n  - b\n\n${BLOCK}\n`,
    `${BLOCK}\n\n- a\n- b\n\n${BLOCK}\n`,
  ]) {
    const { saved } = await through(text);
    assert.equal(
      saved.replace(/^( *)(-|\d\.) +/gm, (m, i, b) => `${' '.repeat(i.length ? 2 : 0)}${b} `),
      text,
    );
    assert.ok(!/^[ \t]+<div data-block/m.test(saved), saved);
  }
});

test('a block written inside a list item (an older save) is read as a block of the page', async () => {
  const { saved, nodes } = await through(`- a\n- b\n\n  ${BLOCK}\n\n- c\n`);
  assert.deepEqual(nodes, ['bullet_list', 'siteBlock', 'bullet_list']);
  assert.ok(!/^[ \t]+<div data-block/m.test(saved), saved);
  const lone = await through(`- a\n\n  ${BLOCK}\n`);
  assert.deepEqual(lone.nodes, ['bullet_list', 'siteBlock']);
});

test('a block inserted in a list item ends the list there; the rest of the list follows the block', async () => {
  const mid = await edit('- a\n- b\n- c\n', 'b', { run: put });
  assert.deepEqual(mid.nodes, ['bullet_list', 'siteBlock', 'bullet_list']);
  assert.ok(!/^[ \t]+<div data-block/m.test(mid.saved), mid.saved);
  assert.match(mid.saved, /^-\s+a\n-\s+b\n\n<div data-block="notice"[^\n]*><\/div>\n\n-\s+c\n$/);
  const last = await edit('1. a\n2. b\n', 'b', { run: put });
  assert.deepEqual(last.nodes, ['ordered_list', 'siteBlock']);
  const nested = await edit('- a\n  - b\n  - c\n- d\n', 'b', { run: put });
  assert.ok(nested.nodes.includes('siteBlock'));
  assert.ok(!/^[ \t]+<div data-block/m.test(nested.saved), nested.saved);
  const quote = await edit('> a\n\nrest\n', 'a', { run: put });
  assert.deepEqual(quote.nodes.slice(0, 2), ['blockquote', 'siteBlock']);
  const plain = await edit('one two\n', 'one two', { run: put });
  assert.ok(plain.nodes.includes('siteBlock'));
});

test('Backspace at the start of a list item leaves the list one step', async () => {
  const run = (view) => leaveListAtStart(view.state, view.dispatch);
  const first = await edit('# T\n\n- a\n- b\n', 'a', { start: true, run });
  assert.deepEqual(first.nodes, ['heading', 'paragraph', 'bullet_list']);
  const nested = await edit('- a\n  - b\n', 'b', { start: true, run });
  assert.deepEqual(nested.nodes, ['bullet_list']);
  assert.match(nested.saved, /^-\s+a\n-\s+b\n$/);
  const text = await edit('- a\n', 'a', { run });
  assert.deepEqual(text.nodes, ['bullet_list']);
});

test('a list item with a size comes back as it was, and the list and the item stay', async () => {
  for (const text of [
    '-   <span class="mo-typescale-body-small">small</span>\n-   plain\n',
    '1.  <span class="mo-typescale-body-large">large <strong>bold</strong></span>\n2.  plain\n',
    '-   [ ] <span class="mo-typescale-body-small">box</span>\n-   [x] done\n',
    '-   <span class="mo-has-accent-color"><span class="mo-typescale-body-small">both</span></span>\n',
  ]) {
    const { saved, nodes } = await through(text);
    assert.equal(saved, text);
    assert.ok(nodes[0].endsWith('_list'), nodes.join());
  }
});

test('a size around a colour is written with the colour around the size', async () => {
  const { saved } = await through('-   <span class="mo-typescale-body-small"><span class="mo-has-accent-color">both</span></span>\n');
  assert.equal(saved, '-   <span class="mo-has-accent-color"><span class="mo-typescale-body-small">both</span></span>\n');
});

test('a size chosen in a list sizes the touched items and keeps the list; medium takes it away', async () => {
  const { sizeListText } = await import('./editor/data/lists/listSize.mjs');
  const editor = await makeEditor(document.createElement('div'), '- a\n- b\n  - c\n- d\n').create();
  const out = editor.action((ctx) => {
    const view = ctx.get(editorViewCtx);
    const at = (text) => {
      let pos = -1;
      view.state.doc.descendants((n, p) => {
        if (pos < 0 && n.isTextblock && n.textContent === text) pos = p + 1;
      });
      return pos;
    };
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at('a') + 1)));
    sizeListText(view, 'small');
    const one = markdownOf(ctx);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at('a') + 1, at('d') + 1)));
    sizeListText(view, 'large');
    const many = markdownOf(ctx);
    sizeListText(view, 'medium');
    return { one, many, none: markdownOf(ctx), kinds: view.state.doc.child(0).type.name };
  });
  await editor.destroy();
  assert.match(out.one, /^-\s+<span class="mo-typescale-body-small">a<\/span>\n-\s+b\n/);
  assert.match(out.many, /<span class="mo-typescale-body-large">a<\/span>/);
  assert.match(out.many, /<span class="mo-typescale-body-large">b<\/span>/);
  assert.match(out.many, /<span class="mo-typescale-body-large">c<\/span>/);
  assert.match(out.many, /<span class="mo-typescale-body-large">d<\/span>/);
  assert.ok(!out.none.includes('<span'), out.none);
  assert.equal(out.kinds, 'bullet_list');
});

test('a duplicated or pasted block has an ID of its own, and one that is cut and pasted keeps its IDs', async () => {
  const text = `${blockHtml('cards', { items: [{ '@id': 'e1', title: 'One', buttons: [{ '@id': 'b1', label: 'Go' }] }] })}\n`;
  const editor = await makeEditor(document.createElement('div'), text).use(pastedCopies).create();
  editor.action((ctx) => {
    const view = ctx.get(editorViewCtx);
    const props = () => parseBlock(markdownOf(ctx).trim())?.props;
    const block = view.state.doc.firstChild;
    const isCopy = ({ '@id': id, ...rest }) => {
      assert.ok(id);
      assert.deepEqual(rest, { items: [{ title: 'One', buttons: [{ label: 'Go' }] }] });
      return id;
    };
    const put = (node) => view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, node));
    put(copyOfBlock(block));
    const first = isCopy(props());
    const paste = (slice) => {
      view.someProp('transformPasted', (change) => void (slice = change(slice, view, false)));
      put(slice.content);
      return props();
    };
    const slice = new Slice(Fragment.from(block), 0, 0);
    const act = (name) => view.dom.dispatchEvent(new Event(name, { bubbles: true, cancelable: true }));
    act('copy');
    assert.notEqual(isCopy(paste(slice)), first);
    act('cut');
    assert.deepEqual(paste(slice), parseBlock(text.trim()).props);
    isCopy(paste(slice));
    put(block.type.create({ ...block.attrs, props: { items: [{ ...block.attrs.props.items[0], title: 'Two' }] } }));
    act('cut');
    isCopy(paste(slice));
    put(block.type.create({ ...block.attrs, props: { '@id': 'c0py', items: [{ title: 'Two' }] } }));
    act('cut');
    const fresh = block.type.create({ ...block.attrs, props: { '@id': 'c0py', items: [{ title: 'One', buttons: [{ label: 'Go' }] }] } });
    assert.notEqual(isCopy(paste(new Slice(Fragment.from(fresh), 0, 0))), 'c0py');
    const clipboardData = { getData: (type) => (type === 'text/plain' ? text : '') };
    const pasteText = () => {
      view.someProp('transformPasted', (change) => void change(Slice.empty, view, true));
      assert.ok(view.someProp('handlePaste', (handle) => handle(view, { clipboardData }, Slice.empty)));
      return props();
    };
    act('copy');
    isCopy(pasteText());
    act('cut');
    assert.deepEqual(pasteText(), parseBlock(text.trim()).props);
    const drop = (key) => {
      view.dragging = { slice, move: !key };
      view.dom.dispatchEvent(Object.assign(new Event('drop', { bubbles: true, cancelable: true }), { [key]: true }));
      view.dragging = { slice, move: !!key };
      const props = paste(slice);
      view.dragging = null;
      return props;
    };
    assert.deepEqual(drop(''), parseBlock(text.trim()).props);
    isCopy(drop('ctrlKey'));
    act('copy');
    const quote = view.state.schema.nodes.blockquote.create(null, block);
    paste(new Slice(Fragment.from(quote), 0, 0));
    isCopy(view.state.doc.firstChild.firstChild.attrs.props);
  });
  await editor.destroy();
});
