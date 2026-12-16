const MEDIA = { avatar: 'Avatar', square: 'Image', landscape: 'Video' };
const LEADING = Object.fromEntries(Object.entries(MEDIA).map(([k, v]) => [v, k]));
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const set = (key, value) => (value === undefined ? {} : { [key]: value });

/** @param {Record<string, any>} row @param {number} index */
const toListItem = ({ icon, iconColor, title, text, href, image, alt, buttons, ...rest }, index) => ({
  '@type': 'ListItem',
  position: index + 1,
  ...set('icon', icon),
  ...set('iconColor', iconColor),
  item: {
    '@type': 'Thing',
    ...set('name', title),
    ...set('description', text),
    ...set('url', href),
    ...set('image', image && alt ? { '@type': 'ImageObject', contentUrl: image, description: alt } : image),
    ...set(
      'potentialAction',
      Array.isArray(buttons) ? buttons.map(({ label, href: target }) => ({ '@type': 'Action', name: label, target })) : undefined,
    ),
  },
  ...rest,
});

/** @param {Record<string, any>} entry */
const fromListItem = ({ '@type': _type, position: _position, icon, iconColor, item = {}, ...rest }) => {
  const image = isObject(item.image) ? item.image.contentUrl : item.image;
  return {
    ...set('icon', icon),
    ...set('iconColor', iconColor),
    ...set('title', item.name),
    ...set('text', item.description),
    ...set('href', item.url),
    ...set('image', image),
    ...set('alt', isObject(item.image) ? item.image.description : undefined),
    ...set(
      'buttons',
      Array.isArray(item.potentialAction) ? item.potentialAction.map(({ name, target }) => ({ label: name, href: target })) : undefined,
    ),
    ...rest,
  };
};

/** The List block as the schema.org `ItemList` the docs store: `componentType`, `itemListElement`, `listMedia`, `numberOfItemsShown`, `source` and `numberOfItems`. Every other prop stays as it is.
 * @param {Record<string, any>} props @returns {Record<string, any>} */
export function toItemList(props) {
  const { design, leading, maxRows, items, from, howMany, ...rest } = props;
  return {
    '@type': 'ItemList',
    componentType: design === 'segmented' ? 'SegmentedList' : 'StandardList',
    ...(Array.isArray(items) ? { itemListElement: items.map(toListItem) } : {}),
    ...set('listMedia', MEDIA[leading]),
    ...set('numberOfItemsShown', maxRows),
    ...set('source', from),
    ...set('numberOfItems', howMany),
    ...(design !== undefined && design !== 'segmented' ? { design } : {}),
    ...(leading !== undefined && !MEDIA[leading] ? { leading } : {}),
    ...rest,
  };
}

/** The props the editor and the views use, from a stored `ItemList`.
 * @param {Record<string, any>} list @returns {Record<string, any>} */
export function fromItemList(list) {
  const { '@type': _type, componentType, itemListElement, listMedia, numberOfItemsShown, source, numberOfItems, ...rest } = list;
  return {
    ...(componentType === 'SegmentedList' ? { design: 'segmented' } : {}),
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
