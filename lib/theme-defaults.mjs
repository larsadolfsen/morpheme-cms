export const IMAGE_OPENS_IN = ['none', 'link', 'lightbox'];

/** Each default a theme or an app may set, with the values Morpheme provides for it. */
export const PROVIDED_DEFAULTS = Object.freeze({ imageOpensIn: IMAGE_OPENS_IN });

/**
 * @param {Record<string, unknown> | null | undefined} defaults A theme's `theme.json`, or the defaults an app declares.
 * @returns {string[]} One problem for each default that names a value nothing provides.
 */
export function defaultProblems(defaults) {
  return Object.entries(PROVIDED_DEFAULTS).flatMap(([key, provided]) =>
    defaults?.[key] === undefined || provided.includes(defaults[key])
      ? []
      : [`"${key}" is ${JSON.stringify(defaults[key])}, which nothing provides. Use one of ${provided.map((v) => `"${v}"`).join(', ')}.`],
  );
}
