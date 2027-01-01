import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blockHtml, blocksIn, parseBlock, splitBlocks } from './blocks.mjs';
import { factColumns } from './itemFacts.mjs';
import { fromItemList, toItemList } from './itemList.mjs';

const items = [{ title: 'One', text: 'First', href: '/a' }, { title: 'Two' }];

test('a segmented List is a List with the design segmented', () => {
  const b = parseBlock(blockHtml('list', { heading: 'H', design: 'segmented', items }));
  assert.deepEqual(b, { type: 'list', props: { heading: 'H', items, design: 'segmented' } });
});

test('a List with the design segmented is read as it is written, in the same order of its props', () => {
  const props = { items, design: 'segmented', maxRows: 3 };
  assert.deepEqual(parseBlock(blockHtml('list', props)), { type: 'list', props });
});

test('a Segmented list whose rows are always open is a List with the design segmented; its row buttons, never drawn there, go with `show` and `only`', () => {
  const rows = [{ title: 'One', buttons: [{ label: 'More', href: '/m/' }] }, { title: 'Two' }];
  assert.deepEqual(parseBlock(blockHtml('segmented', { heading: 'H', show: 'all', only: true, maxRows: 2, button: 'All', items: rows })), {
    type: 'list',
    props: { heading: 'H', maxRows: 2, button: 'All', design: 'segmented', items: [{ title: 'One' }, { title: 'Two' }] },
  });
});

test('a Segmented list that folds out is a List - Expand with the design segmented, with all its settings and rows', () => {
  const rows = [{ title: 'One', text: 'First', href: '/a/', buttons: [{ label: 'More', href: '/m/' }] }];
  assert.deepEqual(parseBlock(blockHtml('segmented', { heading: 'H', only: false, maxRows: 4, columnSpan: '4', items: rows })), {
    type: 'expand',
    props: { heading: 'H', maxRows: 4, columnSpan: '4', design: 'segmented', only: false, items: rows },
  });
  assert.deepEqual(parseBlock(blockHtml('segmented', { show: '', items: rows })), {
    type: 'expand',
    props: { design: 'segmented', items: rows },
  });
  assert.deepEqual(parseBlock(blockHtml('segmented', { from: 'testimonials', howMany: 3, button: 'All' })), {
    type: 'expand',
    props: { from: 'testimonials', howMany: 3, button: 'All', design: 'segmented' },
  });
});

test('a List - Expand is read as it is written', () => {
  const props = { design: 'segmented', items };
  assert.deepEqual(parseBlock(blockHtml('expand', props)), { type: 'expand', props });
});

test('a standard List stays a List, with or without an empty design', () => {
  assert.deepEqual(parseBlock(blockHtml('list', { items })), { type: 'list', props: { items } });
  assert.deepEqual(parseBlock(blockHtml('list', { design: '', items })), { type: 'list', props: { items } });
});

test('it is read the same everywhere a text is read', () => {
  const html = `<p>x</p>${blockHtml('list', { design: 'segmented', items })}`;
  assert.deepEqual(
    blocksIn(html).map((x) => x.type),
    ['list'],
  );
  assert.deepEqual(
    splitBlocks(html, ['list'])
      .filter((p) => p.type)
      .map((p) => p.props.design),
    ['segmented'],
  );
  assert.equal(splitBlocks(html, ['segmented']).filter((p) => p.type).length, 0);
});

test('a hidden segmented List stays hidden', () => {
  assert.equal(splitBlocks(blockHtml('list', { design: 'segmented', hidden: true, items }), ['list']).filter((p) => p.type).length, 0);
});

test('Links are a List: a group is a heading row followed by a row for each of its pages', () => {
  const groups = [
    { title: 'Learn', href: '/learn/', paths: ['/a/', '/b/'] },
    { title: 'Help', paths: ['/c/'] },
  ];
  assert.deepEqual(parseBlock(blockHtml('links', { heading: 'Find it', groups })), {
    type: 'list',
    props: {
      heading: 'Find it',
      items: [{ title: 'Learn', href: '/learn/' }, { href: '/a/' }, { href: '/b/' }, { title: 'Help' }, { href: '/c/' }],
    },
  });
});

test('Points with icon are a List: icon, heading, text and page are a row; the link text goes', () => {
  const items = [
    { icon: 'train', title: 'Fast', text: 'Quick', href: '/a/', more: 'Read more' },
    { icon: 'clock', title: 'On time', text: 'Always' },
  ];
  assert.deepEqual(parseBlock(blockHtml('points', { eyebrow: 'E', heading: 'H', intro: 'I', items })), {
    type: 'list',
    props: {
      eyebrow: 'E',
      heading: 'H',
      intro: 'I',
      items: [
        { icon: 'train', title: 'Fast', text: 'Quick', href: '/a/' },
        { icon: 'clock', title: 'On time', text: 'Always' },
      ],
    },
  });
});

test('an Accordion is a List - Expand with the design segmented: label is the heading, href and text stay', () => {
  const rows = [
    { label: 'Prices', href: '/prices/', text: 'Our prices' },
    { label: 'Contact', href: '/contact/', text: '  ' },
  ];
  assert.deepEqual(parseBlock(blockHtml('accordion', { heading: 'Topics', intro: 'Hi', items: rows })), {
    type: 'expand',
    props: {
      heading: 'Topics',
      intro: 'Hi',
      design: 'segmented',
      items: [
        { title: 'Prices', text: 'Our prices', href: '/prices/' },
        { title: 'Contact', href: '/contact/' },
      ],
    },
  });
});

test("an Accordion with links to more pages is a List - Expand: the links are the row's buttons", () => {
  const items = [
    {
      label: 'Prices',
      href: '/prices/',
      more: [
        { label: 'Hourly', href: '/prices/hourly/' },
        { label: 'Fixed', href: '/prices/fixed/' },
      ],
    },
    { label: 'Contact', more: [] },
  ];
  assert.deepEqual(parseBlock(blockHtml('accordion', { items })), {
    type: 'expand',
    props: {
      design: 'segmented',
      items: [
        {
          title: 'Prices',
          href: '/prices/',
          buttons: [
            { label: 'Hourly', href: '/prices/hourly/' },
            { label: 'Fixed', href: '/prices/fixed/' },
          ],
        },
        { title: 'Contact' },
      ],
    },
  });
});

test('a List row that was a small heading is a plain row with the same title and page', () => {
  const items = [
    { title: 'Learn', heading: true, href: '/learn/' },
    { title: 'A', text: 'T' },
    { title: 'Help', heading: true },
  ];
  assert.deepEqual(parseBlock(blockHtml('list', { items })), {
    type: 'list',
    props: { items: [{ title: 'Learn', href: '/learn/' }, { title: 'A', text: 'T' }, { title: 'Help' }] },
  });
  assert.deepEqual(parseBlock(blockHtml('list', { design: 'segmented', items }))?.props.items[2], { title: 'Help' });
});

test("Cards from before: the block's design is its one media, Standard stays Outlined, and the accent background is a filled card in the primary colour", () => {
  const standard = { items: [{ icon: 'heart', title: 'A', text: 'T', href: '/a/' }] };
  assert.deepEqual(parseBlock(blockHtml('cards', standard)), { type: 'cards', props: standard });
  const image = parseBlock(blockHtml('cards', { design: 'image', items: [{ icon: 'x', image: 'x.jpg', title: 'A', text: 'T' }] }));
  assert.deepEqual(image, { type: 'cards', props: { media: 'image', items: [{ title: 'A', text: 'T', image: 'x.jpg' }] } });
  const icon = parseBlock(blockHtml('cards', { design: 'icon', items: [{ icon: 'heart', title: 'A', text: 'T' }] }));
  assert.deepEqual(icon, { type: 'cards', props: { items: [{ icon: 'heart', title: 'A', text: 'T' }] } });
  const text = parseBlock(blockHtml('cards', { design: 'text', background: 'accent', heading: 'H', items: [{ title: 'A', text: 'T' }] }));
  assert.deepEqual(text, {
    type: 'cards',
    props: { heading: 'H', design: 'filled', color: 'primary-container', media: 'none', items: [{ title: 'A', text: 'T' }] },
  });
  const plain = parseBlock(blockHtml('cards', { design: 'text', background: '', items: [{ title: 'A', text: 'T' }] }));
  assert.deepEqual(plain, { type: 'cards', props: { media: 'none', items: [{ title: 'A', text: 'T' }] } });
});

test("Cards of the first Material 3 version: the type is the design, and the first card's media is the block's", () => {
  const first = parseBlock(
    blockHtml('cards', {
      kind: 'elevated',
      items: [
        { media: 'video', video: 'https://youtu.be/abc', title: 'A', text: 'T' },
        { media: 'image', image: 'x.jpg', title: 'B', text: 'T' },
      ],
    }),
  );
  assert.deepEqual(first, {
    type: 'cards',
    props: {
      design: 'elevated',
      media: 'video',
      items: [
        { video: 'https://youtu.be/abc', title: 'A', text: 'T' },
        { title: 'B', text: 'T' },
      ],
    },
  });
  const filled = parseBlock(
    blockHtml('cards', { kind: 'filled', color: 'tertiary', items: [{ media: 'icon', icon: 'heart', title: 'A', text: 'T' }] }),
  );
  assert.deepEqual(filled, {
    type: 'cards',
    props: { design: 'filled', color: 'tertiary', items: [{ icon: 'heart', title: 'A', text: 'T' }] },
  });
});

test('A card with a page and buttons keeps the page (a card with a page is one link)', () => {
  const both = parseBlock(
    blockHtml('cards', {
      items: [{ media: 'icon', title: 'A', text: 'T', href: '/a/', buttons: [{ label: 'Go', to: 'page', href: '/b/' }] }],
    }),
  );
  assert.deepEqual(both, { type: 'cards', props: { items: [{ title: 'A', text: 'T', href: '/a/' }] } });
});

test('Cards in the new form are read as they are', () => {
  const props = {
    design: 'elevated',
    media: 'video',
    items: [
      { video: 'https://youtu.be/abc', title: 'A', subhead: 'S', text: 'T' },
      { title: 'B', buttons: [{ label: 'Go', to: 'page', href: '/b/' }] },
    ],
  };
  assert.deepEqual(parseBlock(blockHtml('cards', props)), { type: 'cards', props });
  const filled = { design: 'filled', color: 'secondary', items: [{ icon: 'heart', title: 'A' }] };
  assert.deepEqual(parseBlock(blockHtml('cards', filled)), { type: 'cards', props: filled });
});

test('An old Standard card (v0.16.0: design, background) opens as Outlined, the old colored background as Filled in the primary container, and both save back the same', () => {
  const standard = parseBlock(
    blockHtml('cards', { design: 'icon', background: '', items: [{ icon: 'heart', title: 'A', text: 'T', href: '/a/' }] }),
  );
  assert.deepEqual(standard, { type: 'cards', props: { items: [{ icon: 'heart', title: 'A', text: 'T', href: '/a/' }] } });
  const colored = parseBlock(blockHtml('cards', { design: 'text', background: 'accent', items: [{ title: 'A', text: 'T' }] }));
  assert.deepEqual(colored, {
    type: 'cards',
    props: { design: 'filled', color: 'primary-container', media: 'none', items: [{ title: 'A', text: 'T' }] },
  });
  for (const read of [standard, colored]) assert.deepEqual(parseBlock(blockHtml('cards', read.props)), read);
});

test('Buttons are stored as a button group of ListItems: one button is that button, the site-wide target and its page stay', () => {
  const props = {
    items: [
      { label: 'Book', to: 'booking', kind: 'outlined', icon: 'arrow_forward' },
      { label: 'Pricing', to: 'page', href: '/pricing/', kind: 'text' },
    ],
  };
  const html = blockHtml('buttons', props);
  assert.match(html, /StandardButtonGroup/);
  assert.match(html, /OutlinedButton/);
  assert.deepEqual(parseBlock(html).props, props);
  const one = blockHtml('buttons', { items: [{ label: 'Go', href: '/go/', kind: 'tonal' }] });
  assert.match(one, /&quot;componentType&quot;:&quot;FilledTonalButton&quot;,&quot;itemListElement/);
});

test('A button that copies a text is stored with its copyText and no address, on its own and in a card', () => {
  const copying = { label: 'Copy WINTER10', kind: 'filled', to: 'copy', copyText: 'WINTER10' };
  const both = { ...copying, href: '/pricing/', promotion: 'spring' };
  const read = (type, items) => {
    const html = blockHtml(type, { items });
    assert.match(html, /&quot;copyText&quot;:&quot;WINTER10&quot;/);
    assert.doesNotMatch(html, /pricing|spring|&quot;to&quot;/);
    return parseBlock(html).props.items;
  };
  assert.deepEqual(read('buttons', [both]), [copying]);
  assert.deepEqual(read('cards', [{ title: 'A', buttons: [both] }])[0].buttons, [copying]);
  const page = { label: 'Pricing', to: 'page', href: '/pricing/', kind: 'text' };
  assert.deepEqual(parseBlock(blockHtml('buttons', { items: [{ ...page, copyText: 'WINTER10' }] })).props.items, [page]);
});

test('A saved elevated button (a choice Buttons and Cards no longer offer) is read as tonal, and the other kinds stay', () => {
  const buttons = parseBlock(
    blockHtml('buttons', {
      items: [{ label: 'A', kind: 'elevated' }, { label: 'B', kind: 'filled' }, { label: 'C' }],
    }),
  );
  assert.deepEqual(
    buttons.props.items.map((b) => b.kind),
    ['tonal', 'filled', 'filled'],
  );
  const card = parseBlock(blockHtml('cards', { items: [{ title: 'A', buttons: [{ label: 'Go', kind: 'elevated' }] }] }));
  assert.equal(card.props.items[0].buttons[0].kind, 'tonal');
  assert.equal(parseBlock(blockHtml('cards', { design: 'elevated', items: [{ title: 'A' }] })).props.design, 'elevated');
});

test('a FAQ list is a List - Expand marked as a FAQ in the design segmented: each question is a heading, each answer the text, the rest stays', () => {
  const rows = [{ question: 'Open?', answer: 'Yes, **Mon–Fri**.' }, { question: 'Parking?' }];
  assert.deepEqual(
    parseBlock(blockHtml('faq', { heading: 'H', only: false, columnSpan: '4', button: 'More', buttonHref: '/faq/', items: rows })),
    {
      type: 'expand',
      props: {
        heading: 'H',
        only: false,
        columnSpan: '4',
        button: 'More',
        buttonHref: '/faq/',
        design: 'segmented',
        faq: true,
        items: [{ title: 'Open?', text: 'Yes, **Mon–Fri**.' }, { title: 'Parking?' }],
      },
    },
  );
});

test('a FAQ list that reads its rows from a list keeps what it has and is a List - Expand marked as a FAQ', () => {
  assert.deepEqual(parseBlock(blockHtml('faq', { from: 'blog', howMany: 3 })), {
    type: 'expand',
    props: { from: 'blog', howMany: 3, design: 'segmented', faq: true },
  });
});

test('an old Links, Points or Accordion without its rows is an empty List or List - Expand, not a block that no longer exists', () => {
  assert.deepEqual(parseBlock(blockHtml('links', { heading: 'Find it' })), { type: 'list', props: { heading: 'Find it' } });
  assert.deepEqual(parseBlock(blockHtml('points', { heading: 'Why' })), { type: 'list', props: { heading: 'Why' } });
  assert.deepEqual(parseBlock(blockHtml('accordion', { heading: 'Topics' })), { type: 'expand', props: { heading: 'Topics' } });
});

const docsExample = {
  '@type': 'ItemList',
  componentType: 'StandardList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      icon: 'bolt',
      item: { '@type': 'Thing', name: 'Fast', description: 'Pages are served from the edge.', url: '/speed/' },
    },
    {
      '@type': 'ListItem',
      position: 2,
      icon: 'shield',
      item: { '@type': 'Thing', name: 'Safe', description: "There's no plugin to attack.", url: '/security/' },
    },
  ],
};
const asHtml = (json) => `<div data-block="list" data-props="${JSON.stringify(json).replace(/"/g, '&quot;')}"></div>`;

test('a List is stored as the ItemList the docs show, and read as the props the views use', () => {
  const read = parseBlock(asHtml(docsExample));
  assert.deepEqual(read.props.items, [
    { icon: 'bolt', title: 'Fast', text: 'Pages are served from the edge.', href: '/speed/' },
    { icon: 'shield', title: 'Safe', text: "There's no plugin to attack.", href: '/security/' },
  ]);
  assert.deepEqual(
    JSON.parse(
      blockHtml('list', read.props)
        .match(/data-props="([^"]*)"/)[1]
        .replace(/&quot;/g, '"'),
    ),
    docsExample,
  );
});

test('a segmented List with media, a cut and a page link keeps every setting and entry when it is stored and read again', () => {
  const props = {
    design: 'segmented',
    leading: 'avatar',
    maxRows: 3,
    from: 'faq',
    howMany: 5,
    button: 'All',
    items: [{ title: 'One', image: '/images/uploads/a.webp', alt: 'A', buttons: [{ label: 'More', href: '/m/' }] }, { href: '/b/' }],
  };
  const stored = JSON.parse(
    blockHtml('list', props)
      .match(/data-props="([^"]*)"/)[1]
      .replace(/&quot;/g, '"'),
  );
  assert.equal(stored.componentType, 'SegmentedList');
  assert.equal(stored.listMedia, 'Avatar');
  assert.equal(stored.numberOfItemsShown, 3);
  assert.deepEqual(parseBlock(blockHtml('list', props)).props, props);
});

test('Cards, Questions and answers, Steps, Carousel and Tabs are stored as an ItemList with the docs componentType and read back as they were', () => {
  const entry = {
    title: 'Fast',
    subhead: 'Speed',
    text: 'Opens in a moment.',
    icon: 'bolt',
    video: '/v.mp4',
    divider: true,
    buttons: [{ label: 'Go', href: '/go/', kind: 'text' }],
  };
  const cases = [
    ['cards', { design: 'filled', media: 'icon', items: [entry] }, 'FilledCard'],
    ['cards', { items: [entry] }, 'OutlinedCard'],
    ['imageandtext', { mediaPlacement: 'Leading', items: [entry] }, 'PlainCard'],
    ['expand', { design: 'segmented', faq: true, items: [{ title: 'Q', text: 'A' }] }, 'SegmentedExpandableList'],
    ['steps', { items: [{ title: 'One', text: 'Do it.' }] }, 'Steps'],
    ['tabs', { items: [{ label: 'Overview', href: '/blocks/tabs/', icon: 'info' }, { href: '/code/' }] }, 'PrimaryTabs'],
    [
      'carousel',
      { layout: 'uncontained', multiAspectRatio: true, design: 'filled', items: [{ title: 'A', image: '/a.webp' }] },
      'UncontainedMultiAspectRatioCarousel',
    ],
    ['carousel', { layout: 'hero', centerAligned: true, items: [{ title: 'A' }] }, 'CenterAlignedHeroCarousel'],
    [
      'carousel',
      { layout: 'full-screen', items: [{ media: 'video', video: 'https://youtu.be/x', thumbnail: '/t.webp', alt: 'A lake', title: 'A' }] },
      'FullScreenCarousel',
    ],
    ['carousel', { layout: 'full-screen', items: [{ title: 'A' }] }, 'FullScreenCarousel'],
  ];
  for (const [type, props, componentType] of cases) {
    const html = blockHtml(type, props);
    assert.equal(JSON.parse(html.match(/data-props="([^"]*)"/)[1].replace(/&quot;/g, '"')).componentType, componentType);
    assert.deepEqual(parseBlock(html).props, props);
  }
});

test('columnSpan is stored as the Number the docs give, reads back as the choice the editor shows, and is left out at the default width', () => {
  for (const type of ['cards', 'list', 'expand']) {
    const html = blockHtml(type, { columnSpan: '2', items: [{ title: 'One' }] });
    assert.equal(JSON.parse(html.match(/data-props="([^"]*)"/)[1].replace(/&quot;/g, '"')).columnSpan, 2, type);
    assert.equal(parseBlock(html).props.columnSpan, '2', type);
    assert.doesNotMatch(blockHtml(type, { columnSpan: '', items: [{ title: 'One' }] }), /columnSpan/, type);
  }
});

test('A Video block is stored as a card block whose one entry is the VideoObject, with the player address, and reads back with its page address, thumbnail and alt text', () => {
  const props = { url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', title: 'A lake', thumbnail: '/images/a.webp', alt: '' };
  const html = blockHtml('video', props);
  assert.match(html, /VideoObject/);
  assert.match(html, /youtube\.com\/embed\/aqz-KE-bpKQ/);
  assert.deepEqual(parseBlock(html).props, props);
  const vimeo = { url: 'https://vimeo.com/123456/abcdef12' };
  assert.deepEqual(parseBlock(blockHtml('video', vimeo)).props, vimeo);
});

test('An entry keeps its item type and the fields the type adds, and a Thing keeps none', () => {
  const items = [
    { title: 'Pro', itemType: 'Product', price: 19, priceCurrency: 'EUR', unitText: 'per month' },
    { title: 'Fair', itemType: 'Event', startDate: '2026-12-18T18:00', location: 'Town hall' },
    { title: 'Post', itemType: 'BlogPosting', datePublished: '2026-12-01', author: 'Sam' },
    { title: 'Pancakes', itemType: 'Recipe', totalTime: 'PT20M', recipeYield: 4 },
    { title: 'Cook', itemType: 'JobPosting', jobLocation: 'Oslo', employmentType: 'FULL_TIME', datePosted: '2026-12-01' },
    { title: 'Plain' },
  ];
  const html = blockHtml('cards', { items });
  const stored = JSON.parse(html.match(/data-props="([^"]*)"/)[1].replace(/&quot;/g, '"'));
  assert.deepEqual(stored.itemListElement[0].item.offers, {
    price: 19,
    priceCurrency: 'EUR',
    priceSpecification: { unitText: 'per month' },
  });
  assert.deepEqual(stored.itemListElement[1].item.location, { '@type': 'Place', name: 'Town hall' });
  assert.deepEqual(stored.itemListElement[2].item.author, { '@type': 'Person', name: 'Sam' });
  assert.deepEqual(stored.itemListElement[4].item.jobLocation, { '@type': 'Place', name: 'Oslo' });
  assert.equal(stored.itemListElement[5].item['@type'], 'Thing');
  assert.deepEqual(parseBlock(html).props.items, items);
});

test('An offer, a place or an author with more than the editor knows stays whole in the entry', () => {
  const offers = { price: 5, priceCurrency: 'EUR', availability: 'InStock' };
  const html = blockHtml('cards', { items: [{ title: 'X', itemType: 'Product', itemData: { offers } }] });
  assert.deepEqual(parseBlock(html).props.items, [{ title: 'X', itemType: 'Product', itemData: { offers } }]);
});

test('A Table block is stored as a DataTable: the first column is the name of each entry, under firstColumnHeader, the others its additionalProperty named by the header, and it reads back as rows', () => {
  const props = {
    header: true,
    striped: true,
    rows: [
      ['Plan', 'Pages'],
      ['Free', '10'],
      ['Plus', '100'],
    ],
  };
  const html = blockHtml('table', props);
  const stored = JSON.parse(html.match(/data-props="([^"]*)"/)[1].replace(/&quot;/g, '"'));
  assert.equal(stored.componentType, 'DataTable');
  assert.equal(stored.firstColumnHeader, 'Plan');
  assert.deepEqual(stored.itemListElement[0].item.additionalProperty, [{ '@type': 'PropertyValue', name: 'Pages', value: 10 }]);
  assert.deepEqual(parseBlock(html).props, props);
  const plain = { header: false, rows: [['Sunday', 'Closed']] };
  assert.deepEqual(parseBlock(blockHtml('table', plain)).props, plain);
});

test("a table keeps its entries' types and the editor does not save the columns they add", () => {
  const stored = {
    '@type': 'ItemList',
    componentType: 'DataTable',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'Product',
          name: 'Basic',
          offers: { price: 9, priceCurrency: 'EUR', priceSpecification: { unitText: 'per month' } },
        },
      },
      { '@type': 'ListItem', position: 2, item: { '@type': 'Thing', name: 'Free' } },
    ],
  };
  const props = fromItemList('table', stored);
  assert.equal(props.header, true);
  assert.deepEqual(props.typed, [
    { name: 'Basic', type: 'Product', flat: { price: 9, priceCurrency: 'EUR', unitText: 'per month' } },
    { name: 'Free', type: 'Thing', flat: {} },
  ]);
  assert.deepEqual(factColumns(props.typed, 'en'), [
    { field: 'price', cells: ['€9', ''] },
    { field: 'unitText', cells: ['per month', ''] },
  ]);
  const saved = toItemList('table', { ...props, rows: [props.rows[0], props.rows[2], props.rows[1]] });
  assert.equal(saved.typed, undefined);
  assert.deepEqual(
    saved.itemListElement.map((e) => e.item['@type']),
    ['Thing', 'Product'],
  );
  assert.deepEqual(
    toItemList('table', props).itemListElement,
    stored.itemListElement.map((e) => ({
      ...e,
      item: { ...e.item, ...{ additionalProperty: [] } },
    })),
  );
});

test('a Search block is stored as the SearchAction the docs describe, and the form keeps only name and target', () => {
  const props = { name: 'Search the menu', target: '/search/?q={q}' };
  const html = blockHtml('search', props);
  const stored = JSON.parse(html.match(/data-props="([^"]*)"/)[1].replaceAll('&quot;', '"'));
  assert.deepEqual(stored, { '@type': 'SearchAction', componentType: 'SearchBar', 'query-input': 'required name=q', ...props });
  assert.deepEqual(parseBlock(html), { type: 'search', props });
});

test('A card block of ImageObject entries reads as image cards with alt text, caption and keywords, and stores back the same', () => {
  const stored = {
    '@type': 'ItemList',
    componentType: 'FilledCard',
    imageOpensIn: 'link',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'ImageObject',
          contentUrl: '/a.webp',
          description: 'A lake',
          caption: 'At dawn',
          keywords: ['lake'],
          url: '/lake/',
        },
      },
      { '@type': 'ListItem', position: 2, item: { '@type': 'ImageObject', contentUrl: '/b.webp' } },
    ],
  };
  const props = fromItemList('cards', stored);
  assert.deepEqual(props.items[0], {
    itemType: 'ImageObject',
    image: '/a.webp',
    alt: 'A lake',
    caption: 'At dawn',
    keywords: ['lake'],
    href: '/lake/',
  });
  assert.equal(props.imageOpensIn, 'link');
  assert.deepEqual(toItemList('cards', props), stored);
});

test('An image that is decorative in a card stays so when its page is read and saved', () => {
  const image = { '@type': 'ImageObject', contentUrl: '/a.webp', decorative: true };
  for (const item of [
    image,
    { '@type': 'Thing', name: 'A lake', image },
    { '@type': 'VideoObject', name: 'A film', thumbnailUrl: image },
  ]) {
    const stored = { '@type': 'ItemList', componentType: 'FilledCard', itemListElement: [{ '@type': 'ListItem', position: 1, item }] };
    const block = item['@type'] === 'VideoObject' ? 'video' : 'cards';
    assert.deepEqual(toItemList(block, fromItemList(block, stored)).itemListElement[0].item, item);
  }
});

test('An image of its own in a list, without an address, has no image to show', () => {
  const item = { '@type': 'ImageObject', name: 'A lake', decorative: true };
  const stored = { '@type': 'ItemList', componentType: 'FilledCard', itemListElement: [{ '@type': 'ListItem', position: 1, item }] };
  assert.equal(fromItemList('cards', stored).items[0].image, undefined);
});
