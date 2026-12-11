# Content design

Morpheme's interface is in English, and its texts live in one language file so that a translation can be added without touching code.

```ts
export const texts = {
  save: 'Save',
  publish: 'Publish',
};
```

## Rules

- The editor, the site's standard texts and the CLI are in English.
- Every text a person sees comes from the language file, never from code.
- Interface text follows Material 3's content design.
- A site's own content is in any language. `inLanguage` on the `WebSite` names it.

## Read more

- [inLanguage](https://schema.org/inLanguage) on schema.org: the property that names a content's language.
- [Data](../develop/data.md): how a site's content and its JSON-LD are stored.
- [Content design](https://m3.material.io/foundations/content-design/overview) in Material Design 3: how to write clear interface text.
