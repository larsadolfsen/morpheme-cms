/** @typedef {'analytics' | 'appearance' | 'booking' | 'email' | 'forms' | 'languages' | 'payments' | 'privacy' | 'security' | 'seo' | 'shop' | 'social'} Category */

/** @typedef {'connector' | 'plugin'} Role A connector sends data to, or loads code from, an outside service; a plugin has no outside access. */

/** @typedef {'newsletter' | 'payment' | 'design' | 'redirects' | 'links'} LegacyCategory An id from before the categories were these. */

/** The main categories, alphabetical. @type {readonly Category[]} */
export const CATEGORIES = [
  'analytics',
  'appearance',
  'booking',
  'email',
  'forms',
  'languages',
  'payments',
  'privacy',
  'security',
  'seo',
  'shop',
  'social',
];

/**
 * The subcategories of each main category. A subcategory belongs to exactly one main category. Under `seo`, `links` and
 * `redirects` are the types of which a site runs only one active app (ONE_APP_TYPES in lib/appTypes.mjs); the other lists
 * are empty for now, and later entries are added here.
 * @type {Record<Category, string[]>}
 */
export const SUBCATEGORIES = /** @type {Record<Category, string[]>} */ ({
  ...Object.fromEntries(CATEGORIES.map((id) => [id, []])),
  seo: ['links', 'redirects'],
});

/**
 * Ids an app or a theme may still carry from before the categories were these, and the category (and subcategory) each
 * maps to. The old ids `content` and `connectors` have no new home: they map to nothing.
 * @type {Record<LegacyCategory, { category: Category, subcategory?: string }>}
 */
export const LEGACY_CATEGORIES = {
  newsletter: { category: 'email' },
  payment: { category: 'payments' },
  design: { category: 'appearance' },
  redirects: { category: 'seo', subcategory: 'redirects' },
  links: { category: 'seo', subcategory: 'links' },
};

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

/**
 * The category and subcategory an item has, as the editor uses them: a legacy id is mapped to its new one (`redirects`
 * is the subcategory `redirects` of `seo`), an unknown or non-string category gives `{}`, and the subcategory is kept
 * only when it is listed for the category. A subcategory given with the category wins over one a legacy id implies.
 * Never throws.
 * @param {unknown} category
 * @param {unknown} [subcategory]
 * @param {Partial<Record<string, string[]>>} [subcategories] The lists of subcategories to check against (default SUBCATEGORIES).
 * @returns {{ category?: Category, subcategory?: string }}
 */
export function categoryOf(category, subcategory, subcategories = SUBCATEGORIES) {
  if (typeof category !== 'string') return {};
  const legacy = own(LEGACY_CATEGORIES, category) ? LEGACY_CATEGORIES[category] : undefined;
  const main = legacy ? legacy.category : category;
  if (!main || !CATEGORIES.includes(main)) return {};
  const listed = own(subcategories, main) && Array.isArray(subcategories[main]) ? subcategories[main] : [];
  const sub = typeof subcategory === 'string' && listed.includes(subcategory) ? subcategory : undefined;
  const implied = legacy?.subcategory && listed.includes(legacy.subcategory) ? legacy.subcategory : undefined;
  const chosen = sub ?? implied;
  return chosen ? { category: main, subcategory: chosen } : { category: main };
}

const LOCAL = /^('|(data|blob):$)/;

/** @param {unknown} list */
const reachesOut = (list) => Array.isArray(list) && list.some((x) => typeof x === 'string' && x.trim() && !LOCAL.test(x.trim()));

/**
 * The role of an item: `undefined` for a theme, `connector` for an app that has an `mcp` server or lists a host outside
 * the site (in its `hosts`, its `csp` or the `needs` of its catalog entry), and `plugin` for any other. Never throws.
 * @param {{ kind?: unknown, mcp?: unknown, hosts?: unknown, csp?: unknown, needs?: unknown }} item
 * @returns {Role | undefined}
 */
export function roleOf(item) {
  if (item?.kind === 'theme') return undefined;
  const csp = item?.csp && typeof item.csp === 'object' ? Object.values(item.csp) : [];
  const needs = /** @type {{ loads?: unknown, sends?: unknown, hosts?: unknown } | null | undefined} */ (item?.needs);
  const outside = [item?.hosts, needs?.loads, needs?.sends, needs?.hosts, ...csp].some(reachesOut);
  return item?.mcp || outside ? 'connector' : 'plugin';
}
