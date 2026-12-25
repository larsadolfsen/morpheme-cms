import { idMaker } from './markdownImport.mjs';

/** The `@id` of the cookie list. */
export const COOKIE_LIST = 'cookieList';

/** @param {Record<string, any>} entry */
export const cookieFields = ({ name, additionalProperty = [] }) => ({
  name,
  ...Object.fromEntries(additionalProperty.map((property) => [property.name, property.value])),
});

/**
 * The cookie list as it is stored, from the files of `src/data/cookie-list/`, one for each cookie. An entry's `@id` is its
 * file's name.
 *
 * @param {Record<string, Record<string, any>>} files each cookie file as parsed, by its path
 * @param {(key: string) => string} [newId]
 */
export const cookieListDocument = (files, newId = idMaker(new Set())) => ({
  '@type': 'ItemList',
  '@id': COOKIE_LIST,
  itemListElement: Object.keys(files)
    .sort()
    .map((path, index) => {
      const id = path.slice(path.lastIndexOf('/') + 1, -'.json'.length);
      const { name, ...fields } = files[path];
      return {
        '@type': 'ListItem',
        '@id': id,
        position: index + 1,
        name,
        additionalProperty: Object.entries(fields)
          .filter(([, value]) => value !== '' && value !== false)
          .map(([field, value]) => ({ '@type': 'PropertyValue', '@id': newId(`cookie:${id}:${field}`), name: field, value })),
      };
    }),
  creativeWorkStatus: 'Published',
});
