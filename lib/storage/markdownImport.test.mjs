import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blockHtml } from '../blocks.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';

const context = (kind = 'page', slug = 'about') => ({ kind, slug, newId: idMaker(new Set()), media: new Map() });
const cards = blockHtml('cards', {
  items: [
    { title: 'Fast', text: 'Served from the edge', image: '/images/fast.webp' },
    { title: 'Safe', text: 'No plugins', image: '/images/fast.webp' },
  ],
});

test('a page becomes a WebPage with the data model names and its blocks as rows placed by ::block lines', () => {
  const source = `---\ntitle: "About"\npath: "/about-us/"\nseoTitle: "About | Site"\nnoindex: true\nkeyword: "story"\n---\n\nHello\n\n${cards}\n\nBye\n`;
  const { documents, problems } = documentsFromMarkdown(source, context());
  assert.deepEqual(problems, []);
  const [page, block, ...media] = documents;
  assert.equal(page['@type'], 'WebPage');
  assert.equal(page.url, '/about-us/');
  assert.equal(page.name, 'About');
  assert.equal(page.seoTitle, 'About | Site');
  assert.equal(page.noindex, true);
  assert.equal(page.focusKeyword, 'story');
  assert.equal(page.text, `Hello\n\n::block{#${block['@id']}}\n\nBye`);
  assert.equal(block['@type'], 'ItemList');
  assert.equal(media.length, 0);
  assert.ok(block.itemListElement.every((entry) => entry['@id']));
});

test('a post keeps its address, tags and date, and the same image file is one media record', () => {
  const ctx = context('post', 'lasagne');
  const image = { '@type': 'ImageObject', '@id': 'elsewhere', contentUrl: '/images/fast.webp' };
  const sections = ['StandardList', 'Hologram'].map(
    (componentType) => `:::block{#${componentType}}\n${JSON.stringify({ '@type': 'ItemList', componentType, image })}\n:::`,
  );
  const source = `---\ntitle: "Lasagne"\ndate: 2026-10-22\ncategories: ["design", "editing"]\nimage: "/images/fast.webp"\nimageAlt: "A lasagne"\n---\n\n${[cards, ...sections].join('\n\n')}\n`;
  const { documents } = documentsFromMarkdown(source, ctx);
  const [post, block, ...others] = documents;
  assert.equal(post['@type'], 'BlogPosting');
  assert.equal(post.url, '/lasagne/');
  assert.equal(post.datePublished, '2026-10-22');
  assert.deepEqual(post.keywords, ['design', 'editing']);
  assert.equal(ctx.media.size, 1);
  const record = ctx.media.get('/images/fast.webp');
  assert.equal(record.description, 'A lasagne');
  assert.deepEqual(post.image, { '@id': record['@id'], description: 'A lasagne' });
  assert.equal(block.itemListElement[0].item.image.description, undefined);
  for (const each of [block.itemListElement[0].item, ...others]) assert.equal(each.image['@id'], record['@id']);
});

test('a draft, an unlisted page and a template are never silently changed', () => {
  assert.equal(documentsFromMarkdown('---\ntitle: "A"\nstatus: draft\n---\nx', context()).documents[0].creativeWorkStatus, 'Draft');
  const unlisted = documentsFromMarkdown('---\ntitle: "A"\nstatus: unlisted\ntemplate: sidebar-left\n---\nx', context());
  assert.equal(unlisted.documents[0].noindex, true);
  assert.match(unlisted.notes[0], /template "sidebar-left" is not kept/);
});

test('a block with no data model form and a key with no name are reported, not dropped', () => {
  const source = `---\ntitle: "A"\ncolour: red\n---\n<div data-block="marquee" data-props="{&quot;items&quot;:[]}"></div>\n`;
  const { problems } = documentsFromMarkdown(source, context());
  assert.equal(problems.length, 2);
  assert.match(problems.join('\n'), /"colour" has no name/);
  assert.match(problems.join('\n'), /"marquee" block has no data model form/);
});

test('the same file gives the same ids on every import, and a categories string is one keyword', () => {
  const source = '---\ntitle: About\ncategories: design\n---\n<div data-block="buttons" data-props="{}"></div>\n';
  const first = documentsFromMarkdown(source, context());
  const second = documentsFromMarkdown(source, context());
  assert.deepEqual(
    first.documents.map((document) => document['@id']),
    second.documents.map((document) => document['@id']),
  );
  assert.deepEqual(first.documents[0].keywords, ['design']);
});

test('what would not come back when the page is written as Markdown is listed in lost', () => {
  const template = documentsFromMarkdown('---\ntitle: "A"\ntemplate: sidebar-left\n---\nx', context());
  assert.match(template.lost.join('\n'), /template "sidebar-left"/);
  const both = documentsFromMarkdown('---\ntitle: "A"\ncategories: [a]\nkeywords: "b"\n---\nx', context('post', 'a'));
  assert.equal(both.lost.length, 2);
  assert.match(both.lost.join('\n'), /"keywords" would be written back as "categories"/);
  assert.match(both.lost.join('\n'), /one list/);
  const image = blockHtml('cards', { items: [{ title: 'A', image: { '@type': 'ImageObject', contentUrl: '/a.webp', caption: 'c' } }] });
  assert.match(documentsFromMarkdown(`---\ntitle: "A"\n---\n${image}`, context()).lost.join('\n'), /caption, a crop or a focal point/);
  assert.deepEqual(documentsFromMarkdown('---\ntitle: "A"\nkeywords: "b"\n---\nx', context()).lost, []);
});
