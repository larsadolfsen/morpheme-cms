# Content design

Morpheme's interface is in English, and its texts live in one language file so that a translation can be added without touching code

```ts
export const texts = {
  save: 'Save',
  publish: 'Publish',
};
```

## Rules

- **Interface language:** the editor, the site's standard texts, and the CLI are in English
- **One language file:** every text a person sees comes from the language file, never from code
- **Writing style:** interface text follows the content design guidelines linked in [Read more](#read-more)
- **Site content:** a site's own content can be in any language, and `inLanguage` on the `WebSite` names it. A site can have several, and each page is then translated into its own page. See [Languages](../develop/languages.md)

## Read more

- [inLanguage](https://schema.org/inLanguage) on schema.org, for the property that names a content's language
- [Data](../data/overview.md), for how a site's content and its JSON-LD are stored
- [Content design](https://m3.material.io/foundations/content-design/overview) in Material 3, for how to write clear interface text

## What's missing

None.

## Open questions

None.
