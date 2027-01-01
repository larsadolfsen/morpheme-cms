# Content checks

Content checks find what a page is missing before a visitor or a search engine does, like a description, an image's alt text, a translation, or a link that leads nowhere, and an assistant can run them through the MCP server

A check's answer for a site, as the MCP server's `check_content` returns it:

```json
{
  "findings": [
    {
      "check": "missingDescription",
      "document": { "@id": "p8x2k" },
      "message": "The page has no description for search results"
    },
    {
      "check": "brokenLink",
      "document": { "@id": "p3d1n" },
      "message": "The link to /old-menu/ leads nowhere"
    }
  ]
}
```

- A finding is advice, never an error: a page with findings still saves and publishes
- Each finding names the check, the document, and a sentence a person can act on
- The editor shows a page's findings on the page, and an assistant reads and fixes them through the same tools

## The checks

| Check | Finds | Where it comes from |
| :--- | :--- | :--- |
| `missingDescription` | A published page or post without a `description`, the text search results show | The page's row |
| `missingAlt` | An image that isn't `decorative` and has no `description` in its use, also when its media record has one. See [Alt text](media.md#every-image-is-an-imageobject) | The image's use |
| `missingFocusKeyword` | A page or post whose `focusKeyword` isn't in its title and first paragraph. See [Tags and SEO words](../data/pages-and-posts.md#tags-and-seo-words) | The page's row |
| `missingTranslation` | A page that has no translation in one of the site's languages. See [Languages](languages.md) | The site's `inLanguage` |
| `outdatedTranslation` | A translation older than its original | `dateModified` of both |
| `brokenLink` | A link in a page's text or blocks that leads nowhere | The [Link checker](../apps/preinstalled/link-checker.md) app |

- **Core checks:** the first five are the CMS's own and read only the site's rows, so they run on any site with no app
- **Broken links:** need an app with the job `link-checker`. Without one, `check_content` leaves `brokenLink` out and says so
- **Drafts:** a check reads the draft a person is editing, so a fix shows at once

## Run the checks

`check_content` is a read tool of the MCP server. It takes what to check and, if you want, which checks:

| Takes | Checks |
| :--- | :--- |
| Nothing | The whole site |
| An `@id` | One document and its blocks |
| A `@type`, like `BlogPosting` | Every document of that type |
| `check` | Only that check, like `missingAlt` |

- **Your role decides:** the tool reports only documents the person's role may read
- **Cheap:** a check reads rows through the gateway's storage contract and changes nothing, so an assistant can run it as often as it likes
- **A fix is a save:** an assistant fixes a finding with `save_content`, ideally into a [change set](../data/status-and-history.md#change-sets), and checks again

## Add a check

An app with the job `link-checker` fills in `brokenLink`. See [Link checker](../apps/preinstalled/link-checker.md). Whether other apps can add checks of their own isn't decided yet.

## Read more

- [Build with AI](../get-started/build-with-ai.md), for the MCP server and its tools
- [Link checker](../apps/preinstalled/link-checker.md), for broken links
- [Languages](languages.md), for translations
- [Media](media.md), for alt text
- [Content types](../data/pages-and-posts.md), for descriptions and SEO words
- [CLI](cli.md), for `morpheme check:content`, which checks that every document is valid, where these checks find what's missing

## What's missing

- The editor's list of findings across the site
- A command-line way to run the same checks, like `morpheme check:content`

## Open questions

- Can an app add checks of its own, and how does it name them?
- Does a site choose which checks run, or turn one off?
