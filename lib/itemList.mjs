const MEDIA = { avatar: 'Avatar', square: 'Image', landscape: 'Video' };
const LEADING = Object.fromEntries(Object.entries(MEDIA).map(([k, v]) => [v, k]));
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const set = (key, value) => (value === undefined ? {} : { [key]: value });

const COMPONENT_TYPES = {
  list: { '': 'StandardList', segmented: 'SegmentedList' },
  cards: { '': 'OutlinedCard', filled: 'FilledCard', elevated: 'ElevatedCard' },
  expand: { '': 'StandardExpandableList', segmented: 'SegmentedExpandableList' },
  steps: { '': 'Steps' },
};

/** The blocks stored as an `ItemList`. */
export const ITEM_LIST_BLOCKS = Object.keys(COMPONENT_TYPES);

const designOf = (type, componentType) => Object.entries(COMPONENT_TYPES[type]).find(([, name]) => name === componentType)?.[0];

/** @param {Record<string, any>} row @param {number} index */
const toListItem = ({ icon, iconColor, divider, title, subhead, text, href, image, alt, video, buttons, ...rest }, index) => ({
  '@type': 'ListItem',
  position: index + 1,
  ...set('icon', icon),
  ...set('iconColor', iconColor),
  ...set('divider', divider),
  item: {
    '@type': 'Thing',
    ...set('name', title),
    ...set('disambiguatingDescription', subhead),
    ...set('description', text),
    ...set('url', href),
    ...set('image', image && alt ? { '@type': 'ImageObject', contentUrl: image, description: alt } : image),
    ...set('video', video ? { '@type': 'VideoObject', contentUrl: video } : undefined),
    ...set(
      'potentialAction',
      Array.isArray(buttons)
        ? buttons.map(({ label, href: target, ...button }) => ({ '@type': 'Action', name: label, ...set('target', target), ...button }))
        : undefined,
    ),
  },
  ...rest,
});

/** @param {Record<string, any>} entry */
const fromListItem = ({ '@type': _type, position: _position, icon, iconColor, divider, item = {}, ...rest }) => {
  const image = isObject(item.image) ? item.image.contentUrl : item.image;
  return {
    ...set('icon', icon),
    ...set('iconColor', iconColor),
    ...set('divider', divider),
    ...set('title', item.name),
    ...set('subhead', item.disambiguatingDescription),
    ...set('text', item.description),
    ...set('href', item.url),
    ...set('image', image),
    ...set('alt', isObject(item.image) ? item.image.description : undefined),
    ...set('video', isObject(item.video) ? item.video.contentUrl : item.video),
    ...set(
      'buttons',
      Array.isArray(item.potentialAction)
        ? item.potentialAction.map(({ '@type': _action, name, target, ...button }) => ({ label: name, ...set('href', target), ...button }))
        : undefined,
    ),
    ...rest,
  };
};

/** A block of `type` as the schema.org `ItemList` the docs store: `componentType`, `itemListElement`, `source` and `numberOfItems`, and for a list also `listMedia` and `numberOfItemsShown`. Every other prop stays as it is.
 * @param {string} type @param {Record<string, any>} props @returns {Record<string, any>} */
export function toItemList(type, props) {
  const { design, leading, maxRows, items, from, howMany, ...rest } = props;
  const names = COMPONENT_TYPES[type];
  const known = design === undefined || design === '' || names[design] !== undefined;
  const isList = type === 'list';
  return {
    '@type': 'ItemList',
    componentType: names[known && design ? design : ''],
    ...(Array.isArray(items) ? { itemListElement: items.map(toListItem) } : {}),
    ...(isList ? set('listMedia', MEDIA[leading]) : {}),
    ...(isList ? set('numberOfItemsShown', maxRows) : {}),
    ...set('source', from),
    ...set('numberOfItems', howMany),
    ...(!known ? { design } : {}),
    ...(isList && leading !== undefined && !MEDIA[leading] ? { leading } : {}),
    ...(!isList ? { ...set('maxRows', maxRows), ...set('leading', leading) } : {}),
    ...rest,
  };
}

/** The props the editor and the views use, from a stored `ItemList` of block `type`.
 * @param {string} type @param {Record<string, any>} list @returns {Record<string, any>} */
export function fromItemList(type, list) {
  const { '@type': _type, componentType, itemListElement, listMedia, numberOfItemsShown, source, numberOfItems, ...rest } = list;
  const design = designOf(type, componentType);
  return {
    ...(design ? { design } : {}),
    ...set('leading', LEADING[listMedia]),
    ...set('maxRows', numberOfItemsShown),
    ...set('from', source),
    ...set('howMany', numberOfItems),
    ...(Array.isArray(itemListElement) ? { items: itemListElement.map(fromListItem) } : {}),
    ...rest,
  };
}

/** @param {unknown} props */
export const isItemList = (props) => isObject(props) && props['@type'] === 'ItemList';
