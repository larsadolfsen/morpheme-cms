# Languages

A site can have each page in several languages, every translation is a page of its own, and a visitor, a writer, and an assistant all find the translations through schema.org's `translationOfWork`

The Danish translation of an English page, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPage",
  "@id": "p3d1n",
  "inLanguage": "da",
  "translationOfWork": { "@id": "p8x2k" },
  "url": "/da/om-os/",
  "name": "Om os",
  "description": "Vi laver mad uden ost.",
  "text": "Vi startede i et lille køkken.\n\n::block{#b9t3}"
}
```

- A site has a default language and any number of others
- A translation is a page like any other, with its own address, its own blocks, and its own history
- The original names no translation: the site works out the list from the translations that point to it
- Missing translations show up in a content check, so nothing is left half translated by accident

## The site's languages

The `WebSite` row lists its languages in `inLanguage`. The first is the default language, which has no prefix in its addresses. Morpheme's choice. A site with one language keeps a single value, as before.

```json
{
  "@type": "WebSite",
  "@id": "site",
  "name": "Harbor Kitchen",
  "inLanguage": ["en", "da"]
}
```

- **Codes:** a [BCP 47](https://www.rfc-editor.org/info/bcp47) code, like `en`, `da`, or `pt-BR`
- **No limit:** Morpheme sets no cap on the number of languages, and no plan decides it
- **Adding one:** an Admin adds a code to `inLanguage`. Nothing is created until someone translates a page

## A translation

A translation is a row of the same type as its original, with these fields:

| Field | Holds |
| :--- | :--- |
| `inLanguage` | The translation's language. It has to be one of the site's languages |
| `translationOfWork` | The original, as a reference like `{ "@id": "p8x2k" }` |
| `url` | Its own address. The default language has none in front, and each other language starts with its code, like `/da/om-os/` |

- **One original:** every translation points to the page that was written first, never to another translation, so a chain of translations never forms
- **Own blocks:** a translation's blocks are rows of its own. Translating a page copies its blocks into new rows with new `@id`s, because their text changes and a shared block would change both pages
- **Own state:** each translation is saved, published, scheduled, and archived on its own, and has its own revisions
- **Outdated:** a translation is outdated when its original's `dateModified` is newer than its own. Nothing stores this: the editor and the content checks work it out
- **Items too:** a post and an item of an app's content type are translated the same way, and so are a layout, a [template](templates.md), and a collection

## Globals

The header, menus, footer, notice, promotions, and supporting pane are rows too, so each language has its own copy of each, linked by `translationOfWork` to the default language's. A page shows the globals of its own language, and a language without a copy of a global shows the default language's.

## What a visitor gets

- **The page's language:** the site sets `lang` and `dir` on the `html` element from the page's `inLanguage`. See [Bidirectionality and RTL](../foundations/layout/bidirectionality-rtl.md)
- **Alternates:** every page with translations lists them all, itself included, as `link rel="alternate"` with `hreflang`, and the default language also as `x-default`. The sitemap lists them the same way
- **JSON-LD:** the original publishes its translations as `workTranslation`, and each translation publishes `translationOfWork`. See [Published data](../data/schema-org-differences.md#published-data)
- **A language switcher:** shows only the languages the page has a published translation in, so a visitor never lands on a missing page
- **No fallback page:** an address in a language that has no page for it is a 404, never the default language's page under another address
- **Search:** searches the visitor's language only

## The theme's texts

A theme's own texts, like "Read more" on a card, come from `i18n/<code>/` of the page's language, as they come from the one language file of a site with one language. See [Content design](../foundations/content-design.md).

## Translating

The editor, the CLI, and the MCP server all translate through the gateway's storage contract, like any save:

- **Editor:** a page lists every language of the site with its state in each, translated, outdated, or missing, and a writer opens a translation or starts one
- **MCP server:** `save_content` with `translationOfWork` and `inLanguage` creates or changes a translation, and `list_content` takes `inLanguage` to list one language. An assistant translating a site saves all its translations into one [change set](../data/status-and-history.md#change-sets), so a person reviews and publishes them together
- **By a translator:** an app can fill in the translating of a text for a machine translation service, through the gateway's `api.fetch` like any outside call. The result is always a draft, and a person publishes it. Morpheme keeps no code for any translation service

## Roles

A person's role covers all languages. Morpheme doesn't limit a writer to one language, because roles are about what a person may do, not where.

## Read more

- [Content types](../data/pages-and-posts.md), for the types a translation can have
- [Content checks](content-checks.md), for the missing and outdated translations
- [Data model](../data/overview.md), for the fields and the rows
- [Content design](../foundations/content-design.md), for the language of the interface and a theme's texts
- [translationOfWork](https://schema.org/translationOfWork) and [inLanguage](https://schema.org/inLanguage) on schema.org

## What's missing

- How a theme loads `i18n/<code>/` for several languages on one site, because `morpheme locale` sets up one
- How a language's addresses work for a page whose default-language address changes: whether the translation's address changes too
- A site's `lang` for the editor itself, which stays English

## Open questions

- Does a role need a way to limit a writer to some languages?
- Does a translation of a page keep a link to the original when its original is archived?
