import { SIZES } from './breakpoints.mjs';
import { decorated, decorativeOf } from './crop.mjs';
import { factColumns } from './itemFacts.mjs';
import { flatOf, typedOf } from './itemTypes.mjs';
import { embedUrl, videoOf, videoPage } from './video-id.mjs';

const MEDIA = { avatar: 'Avatar', square: 'Image', landscape: 'Video' };
const LEADING = Object.fromEntries(Object.entries(MEDIA).map(([k, v]) => [v, k]));
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const set = (key, value) => (value === undefined ? {} : { [key]: value });

/** How a block's own setting becomes the `componentType` and back: `encode` returns the name and the props it leaves in the block, `decode` the props a name stands for. */
const byKey = (key, names) => ({
  encode: (props) => {
    const { [key]: value, ...rest } = props;
    const known = value === undefined || value === '' || names[value] !== undefined;
    return { componentType: names[known && value ? value : ''], rest: known ? rest : props };
  },
  decode: (componentType) => {
    const value = Object.entries(names).find(([, name]) => name === componentType)?.[0];
    return value ? { [key]: value } : {};
  },
});

const CAROUSELS = {
  'multi-browse': 'MultiBrowseCarousel',
  uncontained: 'UncontainedCarousel',
  hero: 'HeroCarousel',
  'full-screen': 'FullScreenCarousel',
};

const carousel = {
  encode: ({ layout = 'multi-browse', multiAspectRatio, centerAligned, ...props }) => {
    if (!CAROUSELS[layout])
      return { componentType: CAROUSELS['multi-browse'], rest: { layout, multiAspectRatio, centerAligned, ...props } };
    const multi = layout === 'uncontained' && multiAspectRatio === true;
    const center = layout === 'hero' && centerAligned === true;
    return {
      componentType: multi ? 'UncontainedMultiAspectRatioCarousel' : center ? 'CenterAlignedHeroCarousel' : CAROUSELS[layout],
      rest: {
        ...(multi || multiAspectRatio === undefined ? {} : { multiAspectRatio }),
        ...(center || centerAligned === undefined ? {} : { centerAligned }),
        ...props,
      },
    };
  },
  decode: (componentType) => {
    if (componentType === 'UncontainedMultiAspectRatioCarousel') return { layout: 'uncontained', multiAspectRatio: true };
    if (componentType === 'CenterAlignedHeroCarousel') return { layout: 'hero', centerAligned: true };
    const layout = Object.entries(CAROUSELS).find(([, name]) => name === componentType)?.[0];
    return layout ? { layout } : {};
  },
};

/** A tab is a `ListItem` with its label as `name` and the page it opens as `item`. */
const tabToListItem = ({ label, href, icon, ...rest }, index) => ({
  '@type': 'ListItem',
  position: index + 1,
  ...set('name', label),
  ...set('icon', icon),
  ...set('item', href === undefined ? undefined : { '@type': 'WebPage', url: href }),
  ...rest,
});

/** @param {Record<string, any>} entry */
const tabFromListItem = ({ '@type': _type, position: _position, name, icon, item, ...rest }) => ({
  ...set('label', name),
  ...set('href', item?.url),
  ...set('icon', icon),
  ...rest,
});

const BUTTONS = {
  filled: 'FilledButton',
  tonal: 'FilledTonalButton',
  outlined: 'OutlinedButton',
  text: 'TextButton',
  elevated: 'ElevatedButton',
};
const BUTTON_KINDS = Object.fromEntries(Object.entries(BUTTONS).map(([k, v]) => [v, k]));

const LINK_ADDRESS = /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)[^\s\\\p{Cc}]*$/iu;

/** Whether a stored button or menu item may open this address: a full web address, one on the site, an email address or a phone number. @param {unknown} value */
export const isLinkAddress = (value) => typeof value === 'string' && LINK_ADDRESS.test(value);

const ON_THE_PAGE = /^#./;

/**
 * A button as it's stored: with a `copyText` or an address, never both. A promotion's address is `#` and its `@id`.
 *
 * @param {Record<string, any>} button @returns {Record<string, any>}
 */
export const oneTarget = ({ copyText, promotion, ...button }) => {
  const { to, href: _href, ...rest } = button;
  if (to === 'copy') return { ...rest, copyText: copyText ?? '' };
  const href = to === 'promotion' ? `#${promotion ?? ''}` : button.href;
  return to === 'promotion' || (to === 'page' && ON_THE_PAGE.test(href)) ? { ...rest, href } : button;
};

/** A stored button with the choice the editor shows for its `copyText` or its `#` address. @param {Record<string, any>} button */
const withChoice = (button) => {
  if (button.copyText !== undefined) return { ...button, to: 'copy' };
  return ON_THE_PAGE.test(button.href) ? { to: 'page', ...button } : button;
};

/** The buttons a stored `potentialAction` list holds. @param {Record<string, any>[]} [actions] */
export const buttonsOfActions = (actions = []) =>
  actions.map(({ '@type': _type, name, target, componentType, ...button }) =>
    withChoice({ label: name, ...set('href', target), kind: BUTTON_KINDS[componentType] ?? 'filled', ...button }),
  );

/** The stored `potentialAction` list of some buttons, which keep the `@id` they have, each with the component of its `kind`, if it has one. @param {Record<string, any>[]} buttons */
export const actionsOfButtons = (buttons) =>
  buttons.map(oneTarget).map(({ '@id': id, label, href, copyText, kind, icon }) => ({
    ...set('@id', id),
    ...set('name', label),
    ...(copyText === undefined ? { target: href } : { copyText }),
    ...set('componentType', BUTTONS[kind]),
    ...set('icon', icon),
  }));

/** A button is a `ListItem` with its kind as `componentType`, its label as `name` and its address as `url`. */
const buttonToListItem = (button, index) => {
  const { label, href, kind = 'filled', icon, ...rest } = oneTarget(button);
  return {
    '@type': 'ListItem',
    position: index + 1,
    componentType: BUTTONS[kind] ?? BUTTONS.filled,
    ...set('icon', icon),
    item: { '@type': 'Thing', ...set('name', label), ...set('url', href) },
    ...rest,
  };
};

/** @param {Record<string, any>} entry */
const buttonFromListItem = ({ '@type': _type, position: _position, componentType, icon, item = {}, ...rest }) =>
  withChoice({
    ...set('label', item.name),
    ...set('href', item.url),
    kind: BUTTON_KINDS[componentType] ?? 'filled',
    ...set('icon', icon),
    ...rest,
  });

const buttonGroup = {
  encode: (props) => ({
    componentType: props.items?.length === 1 ? (BUTTONS[props.items[0].kind ?? 'filled'] ?? BUTTONS.filled) : 'StandardButtonGroup',
    rest: props,
  }),
  decode: () => ({}),
  entry: { to: buttonToListItem, from: buttonFromListItem },
};

/** An image in an entry as an `ImageObject`'s fields. @param {string} image @param {string} [alt] */
const imageFields = (image, alt) => {
  const { address, decorative } = decorativeOf(image);
  return { contentUrl: address, ...set('description', alt), ...(decorative ? { decorative } : {}) };
};

/** An image in an entry as it's stored: its address, or an `ImageObject` when this use has an alt text or is decorative.
 * @param {any} image an entry written by hand can already hold the `ImageObject` @param {string} [alt] */
const imageUse = (image, alt) => {
  if (isObject(image)) return image;
  const { contentUrl, ...own } = imageFields(image, alt);
  return Object.keys(own).length ? { '@type': 'ImageObject', contentUrl, ...own } : contentUrl;
};

/** The address of an image in an entry, marked when the use is decorative. @param {any} use */
const addressOf = (use) => (isObject(use) && use.contentUrl ? decorated(use.contentUrl, use.decorative) : (use?.contentUrl ?? use));

/** A video is a `ListItem` whose `item` is the `VideoObject`: the player's address in `embedUrl`, the title as `name`, the thumbnail as `thumbnailUrl`. */
const videoToListItem = ({ url, title, thumbnail, alt }) => {
  const video = videoOf(url);
  return {
    '@type': 'ListItem',
    position: 1,
    item: {
      '@type': 'VideoObject',
      ...set('name', title),
      ...set('embedUrl', video ? embedUrl(video) : url),
      ...set('thumbnailUrl', thumbnail ? imageUse(thumbnail, alt) : undefined),
    },
  };
};

/** @param {Record<string, any>} entry */
const videoFromListItem = ({ item = {} }) => {
  const video = videoOf(item.embedUrl);
  const { thumbnailUrl } = item;
  return {
    ...set('url', video ? videoPage(video) : item.embedUrl),
    ...set('title', item.name),
    ...set('thumbnail', addressOf(thumbnailUrl)),
    ...set('alt', isObject(thumbnailUrl) ? thumbnailUrl.description : undefined),
  };
};

const videoBlock = {
  encode: ({ url, title, thumbnail, alt, ...props }) => ({
    componentType: 'FilledCard',
    rest: { items: [{ url, title, thumbnail, alt }], ...props },
  }),
  decode: () => ({}),
  entry: { to: videoToListItem, from: videoFromListItem },
  single: true,
};

/** A cell that is a plain number is stored as a number, so the data type travels with the value: `10`, never `010`, `1,200` or `1e3`. */
const plainNumber = (cell) => (cell !== '' && String(Number(cell)) === cell ? Number(cell) : cell);

const text = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));

/** A table row is a `ListItem` whose first cell is the `item`'s `name` and every other cell the `value` of an `additionalProperty`, named by its column header. */
const typedFlat = ({
  '@type': _kind,
  name: _n,
  disambiguatingDescription: _s,
  description: _d,
  url: _u,
  image: _i,
  video: _v,
  potentialAction: _a,
  additionalProperty: _p,
  ...fields
}) => {
  const { flat, rest } = flatOf(fields);
  return { ...rest, ...flat };
};

const tableBlock = {
  encode: ({ header, rows, typed, ...props }) => {
    if (!Array.isArray(rows)) return { componentType: 'DataTable', rest: { header, ...props } };
    const lines = rows.map((r) => (Array.isArray(r) ? r.map(text) : []));
    const width = Math.max(1, ...lines.map((r) => r.length));
    const filled = lines.map((r) => [...r, ...Array(width - r.length).fill('')]);
    const hasHeader = header !== false && filled.length > 0;
    const titles = hasHeader ? filled[0] : [];
    const kept = Array.isArray(typed) ? [...typed] : [];
    const items = (hasHeader ? filled.slice(1) : filled).map(([name, ...cells], i) => {
      const at = kept.findIndex((e) => e?.name === name);
      const { type, flat } = at < 0 ? {} : kept.splice(at, 1)[0];
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': type || 'Thing',
          ...typedOf(flat ?? {}),
          name,
          additionalProperty: cells.map((value, j) => ({
            '@type': 'PropertyValue',
            ...(titles[j + 1] ? { name: titles[j + 1] } : {}),
            value: plainNumber(value),
          })),
        },
      };
    });
    return { componentType: 'DataTable', rest: { ...set('firstColumnHeader', titles[0] || undefined), items, ...props } };
  },
  decode: () => ({}),
  entry: { to: (e) => e, from: (e) => e },
  after: ({ items, firstColumnHeader, ...props }) => {
    if (!Array.isArray(items)) return { ...props, ...set('firstColumnHeader', firstColumnHeader) };
    const entries = items.map(({ item = {} }) => [
      text(item.name),
      ...(Array.isArray(item.additionalProperty) ? item.additionalProperty : []),
    ]);
    const width = Math.max(1, ...entries.map((r) => r.length));
    const names = entries[0]?.slice(1).map((p) => text(p?.name)) ?? [];
    const typed = items.map(({ item = {} }) => ({ name: text(item.name), type: item['@type'], flat: typedFlat(item) }));
    const typedColumns = factColumns(typed).length > 0;
    const header = typedColumns || Boolean(firstColumnHeader) || names.some(Boolean);
    const body = entries.map(([name, ...cells]) => [name, ...cells.map((c) => text(c?.value))]);
    const rows = [...(header ? [[text(firstColumnHeader), ...names]] : []), ...body].map((r) => [
      ...r,
      ...Array(width - r.length).fill(''),
    ]);
    return { ...props, header, rows, ...(typedColumns ? { typed } : {}) };
  },
};

const tabsDesign = byKey('design', { '': 'PrimaryTabs', secondary: 'SecondaryTabs' });

/** The `breakpoints` without the changes of `key` that the size `at`, where its setting starts, decides: its own and every smaller size's. */
const changesFrom = (breakpoints = {}, at, key) => {
  const changes = Object.entries(breakpoints)
    .map(([name, { [key]: change, ...others }]) => [
      name,
      at && SIZES.indexOf(name) > SIZES.indexOf(at) ? { ...others, ...set(key, change) } : others,
    ])
    .filter(([, change]) => Object.keys(change).length);
  return changes.length ? Object.fromEntries(changes) : undefined;
};

/** The `breakpoints` where `key` is `value` from the size `at` up. */
const changesWith = (breakpoints, at, key, value) => {
  const kept = changesFrom(breakpoints, at, key);
  return at && at !== 'compact' ? { ...kept, [at]: { ...kept?.[at], [key]: value } } : kept;
};

/** The first size where `key` is `value`. */
const sizeWith = (block, key, value) =>
  block[key] === value ? 'compact' : SIZES.find((name) => block.breakpoints?.[name]?.[key] === value);

/** Tabs hold their own entries, a menu that `source` names, or both. The menu's drop-downs show from one breakpoint up. */
const tabsBlock = {
  encode: (props) => {
    const { componentType, rest } = tabsDesign.encode(props);
    const { menu, dropDownsFrom: at, ...own } = rest;
    if (!menu) return { componentType, rest: own };
    const { breakpoints, ...others } = own;
    const sizes = changesWith(breakpoints, at, 'dropDowns', true);
    return {
      componentType,
      rest: { ...others, from: { '@id': menu }, dropDowns: at === 'compact', ...set('breakpoints', sizes) },
    };
  },
  decode: tabsDesign.decode,
  entry: { to: tabToListItem, from: tabFromListItem },
  after: (decoded) => {
    if (!decoded.from?.['@id']) return decoded;
    const { from, dropDowns: _dropDowns, breakpoints, ...props } = decoded;
    const at = sizeWith(decoded, 'dropDowns', true);
    return { ...props, menu: from['@id'], ...set('dropDownsFrom', at), ...set('breakpoints', changesFrom(breakpoints, at, 'dropDowns')) };
  },
};

/** A sidebar's sub-pages fold out from one breakpoint up, and open a level of their own below it. */
const navigationSidebarBlock = {
  encode: ({ menu, foldOutFrom: at, breakpoints, ...props }) => ({
    componentType: 'NavigationSidebar',
    rest: {
      ...(Array.isArray(props.items) && !menu ? {} : { entryMode: 'dynamic', ...set('from', menu ? { '@id': menu } : undefined) }),
      ...props,
      ...set('nesting', at === 'compact' ? 'FoldOut' : undefined),
      ...set('breakpoints', changesWith(breakpoints, at, 'nesting', 'FoldOut')),
    },
  }),
  decode: () => ({}),
  after: (decoded) => {
    const { entryMode: _mode, from, nesting: _nesting, breakpoints, ...props } = decoded;
    const at = sizeWith(decoded, 'nesting', 'FoldOut');
    return {
      ...set('menu', from?.['@id']),
      ...props,
      ...set('foldOutFrom', at),
      ...set('breakpoints', changesFrom(breakpoints, at, 'nesting')),
    };
  },
};

const BLOCKS = {
  list: byKey('design', { '': 'StandardList', segmented: 'SegmentedList' }),
  cards: byKey('design', { '': 'OutlinedCard', filled: 'FilledCard', elevated: 'ElevatedCard' }),
  imageandtext: byKey('design', { '': 'PlainCard' }),
  expand: byKey('design', { '': 'StandardExpandableList', segmented: 'SegmentedExpandableList' }),
  steps: byKey('design', { '': 'Steps' }),
  carousel,
  buttons: buttonGroup,
  video: videoBlock,
  table: tableBlock,
  navigationsidebar: navigationSidebarBlock,
  tabs: tabsBlock,
};

/** The blocks stored as an `ItemList`. */
export const ITEM_LIST_BLOCKS = Object.keys(BLOCKS);

const imageToListItem = ({ itemType: _type, itemData, image, alt, caption, keywords, title, href, ...rest }, index) => ({
  '@type': 'ListItem',
  position: index + 1,
  item: {
    '@type': 'ImageObject',
    ...(isObject(itemData) ? itemData : {}),
    ...(image ? imageFields(image, alt || undefined) : set('description', alt)),
    ...set('caption', caption),
    ...set('keywords', keywords),
    ...set('name', title),
    ...set('url', href),
  },
  ...rest,
});

/** @param {Record<string, any>} entry */
const imageFromListItem = ({ '@type': _type, position: _position, item, ...rest }) => {
  const { '@type': _kind, contentUrl, description, decorative, caption, keywords, name, url, ...data } = item;
  return {
    itemType: 'ImageObject',
    ...(Object.keys(data).length ? { itemData: data } : {}),
    ...set('image', contentUrl && decorated(contentUrl, decorative)),
    ...set('alt', description),
    ...set('caption', caption),
    ...set('keywords', keywords),
    ...set('title', name),
    ...set('href', url),
    ...rest,
  };
};

/** @param {Record<string, any>} row @param {number} index */
const toListItem = (row, index) => (row.itemType === 'ImageObject' ? imageToListItem(row, index) : toTypedListItem(row, index));

/** @param {Record<string, any>} row @param {number} index */
const toTypedListItem = (
  {
    icon,
    iconColor,
    divider,
    title,
    subhead,
    text,
    href,
    image,
    alt,
    video,
    buttons,
    itemType,
    itemData,
    price,
    priceCurrency,
    unitText,
    startDate,
    location,
    datePublished,
    author,
    totalTime,
    recipeYield,
    jobTitle,
    jobLocation,
    employmentType,
    datePosted,
    address,
    telephone,
    ...rest
  },
  index,
) => ({
  '@type': 'ListItem',
  position: index + 1,
  ...set('icon', icon),
  ...set('iconColor', iconColor),
  ...set('divider', divider),
  item: {
    '@type': itemType || 'Thing',
    ...(isObject(itemData) ? itemData : {}),
    ...typedOf({
      price,
      priceCurrency,
      unitText,
      startDate,
      location,
      datePublished,
      author,
      totalTime,
      recipeYield,
      jobTitle,
      jobLocation,
      employmentType,
      datePosted,
      address,
      telephone,
    }),
    ...set('name', title),
    ...set('disambiguatingDescription', subhead),
    ...set('description', text),
    ...set('url', href),
    ...set('image', image ? imageUse(image, alt || undefined) : image),
    ...set('video', video ? { '@type': 'VideoObject', contentUrl: video } : undefined),
    ...set(
      'potentialAction',
      Array.isArray(buttons)
        ? buttons
            .map(oneTarget)
            .map(({ label, href: target, ...button }) => ({ '@type': 'Action', name: label, ...set('target', target), ...button }))
        : undefined,
    ),
  },
  ...(alt && !image ? { alt } : {}),
  ...rest,
});

/** @param {Record<string, any>} entry */
const fromListItem = (entry) => (entry.item?.['@type'] === 'ImageObject' ? imageFromListItem(entry) : fromTypedListItem(entry));

/** @param {Record<string, any>} entry */
const fromTypedListItem = ({ '@type': _type, position: _position, icon, iconColor, divider, item = {}, ...rest }) => {
  const {
    '@type': kind,
    name: _name,
    disambiguatingDescription: _subhead,
    description: _description,
    url: _url,
    image: _image,
    video: _video,
    potentialAction: _actions,
    ...fields
  } = item;
  const { flat, rest: data } = flatOf(fields);
  return {
    ...set('icon', icon),
    ...set('iconColor', iconColor),
    ...set('divider', divider),
    ...set('itemType', kind && kind !== 'Thing' ? kind : undefined),
    ...(Object.keys(data).length ? { itemData: data } : {}),
    ...flat,
    ...set('title', item.name),
    ...set('subhead', item.disambiguatingDescription),
    ...set('text', item.description),
    ...set('href', item.url),
    ...set('image', addressOf(item.image)),
    ...set('alt', isObject(item.image) ? item.image.description : undefined),
    ...set('video', isObject(item.video) ? item.video.contentUrl : item.video),
    ...set(
      'buttons',
      Array.isArray(item.potentialAction)
        ? item.potentialAction.map(({ '@type': _action, name, target, ...button }) =>
            withChoice({ label: name, ...set('href', target), ...button }),
          )
        : undefined,
    ),
    ...rest,
  };
};

/** The tags a block picks as the rule that keeps the entries with any of them: `keywords` contains the tag. @param {unknown} tags */
const filterOf = (tags) =>
  Array.isArray(tags) && tags.length
    ? { filter: { match: 'any', rules: tags.map((value) => ({ field: 'keywords', comparison: 'contains', value })) } }
    : {};

/** The tags of a stored `filter` when it is only such rules, or nothing when it asks for more. @param {any} filter */
const tagsOf = (filter) => {
  const rules = filter?.rules;
  const only =
    Array.isArray(rules) &&
    rules.length > 0 &&
    (filter.match === 'any' || rules.length === 1) &&
    rules.every((r) => r?.field === 'keywords' && r.comparison === 'contains' && typeof r.value === 'string');
  return only ? { tags: rules.map((r) => r.value) } : {};
};

/** A block of `type` as the schema.org `ItemList` the docs store: `componentType`, `itemListElement`, `source` and `numberOfItems`, and for a list also `listMedia` and `numberOfItemsShown`. Every other prop stays as it is.
 * @param {string} type @param {Record<string, any>} props @returns {Record<string, any>} */
export function toItemList(type, props) {
  const { componentType, rest: own } = BLOCKS[type].encode(props);
  const { leading, maxRows, items, from, howMany, tags, columnSpan, ...rest } = own;
  const isList = type === 'list';
  return {
    '@type': 'ItemList',
    componentType,
    ...(Array.isArray(items) ? { itemListElement: items.map(BLOCKS[type].entry?.to ?? toListItem) } : {}),
    ...(isList ? set('listMedia', MEDIA[leading]) : {}),
    ...(isList ? set('numberOfItemsShown', maxRows) : {}),
    ...(columnSpan ? { columnSpan: Number(columnSpan) } : {}),
    ...set('source', from),
    ...set('numberOfItems', howMany),
    ...filterOf(tags),
    ...(isList && leading !== undefined && !MEDIA[leading] ? { leading } : {}),
    ...(!isList ? { ...set('maxRows', maxRows), ...set('leading', leading) } : {}),
    ...rest,
  };
}

/** The props the editor and the views use, from a stored `ItemList` of block `type`.
 * @param {string} type @param {Record<string, any>} list @returns {Record<string, any>} */
export function fromItemList(type, list) {
  const {
    '@type': _type,
    componentType,
    itemListElement,
    listMedia,
    numberOfItemsShown,
    source,
    numberOfItems,
    filter,
    columnSpan,
    ...rest
  } = list;
  const tags = tagsOf(filter);
  const decoded = {
    ...BLOCKS[type].decode(componentType),
    ...set('leading', LEADING[listMedia]),
    ...set('maxRows', numberOfItemsShown),
    ...set('from', source),
    ...set('howMany', numberOfItems),
    ...tags,
    ...(columnSpan ? { columnSpan: String(columnSpan) } : {}),
    ...(filter === undefined || tags.tags ? {} : { filter }),
    ...(Array.isArray(itemListElement) ? { items: itemListElement.map(BLOCKS[type].entry?.from ?? fromListItem) } : {}),
    ...rest,
  };
  const props = BLOCKS[type].after?.(decoded) ?? decoded;
  if (!BLOCKS[type].single) return props;
  const { items, ...others } = props;
  return { ...items?.[0], ...others };
}

/** A block's name as a regular expression: Morpheme's own, like `cards`, or an app's, like `events/agenda` or `app_7c1e4a9b2d5f8036/agenda`. */
export const BLOCK_NAME = '(?:(?:app_[0-9a-f]{16}|[a-z0-9-]+)/)?[a-z0-9-]+';
const APP_BLOCK = new RegExp(`^(?=.*/)${BLOCK_NAME}$`);

/** The block type a stored block row belongs to, or undefined. An app's block says it in `blockType`; else `componentType` says it, except that a video is a `FilledCard` whose entry is a `VideoObject`, and a button is a group or its own kind.
 * @param {Record<string, any>} list @returns {string | undefined} */
export const blockTypeOf = ({ blockType, componentType, itemListElement }) => {
  if (blockType) return APP_BLOCK.test(blockType) || ITEM_LIST_BLOCKS.includes(blockType) ? blockType : undefined;
  if (componentType === 'FilledCard' && itemListElement?.[0]?.item?.['@type'] === 'VideoObject') return 'video';
  if (componentType === 'StandardButtonGroup' || BUTTON_KINDS[componentType]) return 'buttons';
  if (componentType === 'SiteTitle') return 'sitetitle';
  if (componentType === 'SearchBar') return 'search';
  if (componentType === 'CookieList') return 'cookies';
  return ITEM_LIST_BLOCKS.find((type) => {
    try {
      return BLOCKS[type].encode(BLOCKS[type].decode(componentType)).componentType === componentType;
    } catch {
      return false;
    }
  });
};

/** @param {unknown} props */
export const isItemList = (props) => isObject(props) && props['@type'] === 'ItemList';
