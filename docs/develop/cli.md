# CLI

The `morpheme` command sets up, runs, and checks a Morpheme site from its folder

```sh
npx morpheme dev
```

- Content lives in the site's database, so a change to a page needs no build from you. You build only when the site's code changes
- Every command works with every [storage service](../gateway/storage.md), through the gateway's storage contract
- A command exits with `0` when it passes and `1` when it fails

## Commands

### Set up and run

| Command | What it does |
| :--- | :--- |
| `morpheme dev` | Runs the site and the editor on your computer, with a SQLite file and a media folder in `.morpheme/`. It runs `morpheme setup` on them first. The editor opens without sign-in, and only your computer can reach it |
| `morpheme setup` | Creates or updates the tables, and the rows with fixed `@id`s, in a SQLite file. A host's database, like D1, is set up by the site's Worker. Running it again changes nothing that's up to date |
| `morpheme migrate` | Rewrites the documents that use an older form of a block into the form the editor saves. `--check` only lists them |
| `morpheme locale <code>` | Run once, in a new site: sets the site's language and lays `i18n/<code>/` over the starter's texts |

### Back up

| Command | What it does |
| :--- | :--- |
| `morpheme backup list` | Lists the restore points of the host and of every backup destination app, newest first |
| `morpheme backup create [name]` | Makes a restore point now |
| `morpheme backup restore <id>` | Restores the site from a restore point, and prints the restore point that undoes it. Asks for the private key when the point is an encrypted export |
| `morpheme backup verify` | Restores the newest archive of each destination into a scratch database on your computer, asks for the private key, and compares its counts with the site's. The live site is untouched |
| `morpheme backup key` | Makes the key pair for encrypted exports, stores the public key in the site's settings, and prints the private key once |

See [Backups](backups.md).

### Move content

| Command | What it does |
| :--- | :--- |
| `morpheme export <folder>` | Writes every document as a JSON file, by its `@id`, and copies the media. Private documents, like messages, stay out unless you add `--private`. So do private files, and the command says so |
| `morpheme import <folder>` | Saves the documents in a folder through the gateway's storage contract, like an export from another site. Markdown pages with front matter become pages, read as [page files](../gateway/storage-providers.md#page-files). When two of them have the same ID, the command asks which one is the original, and the other gets a new ID. Where nobody can answer, like in a script, it stops and saves nothing. With `--per-page`, a Markdown file with a block that has no data model form yet, or with something the database would change when the page is written back (a template, `categories` on a page, `keywords` on a post, both on one file, an image's caption inside a block), stays a file and is listed, and the rest are saved |
| `morpheme import globals [folder]` | Saves the globals and the site's settings from the JSON files in the folder (`src/data` without one): the menus, the cookie list, the footer, the header, the business, and the site. Save the pages first, because a menu item points to its page by `@id`. See [Import globals](#import-globals) |
| `morpheme import wordpress <file>` | Saves a WordPress export as drafts in one change set, with a report of what moved and what needs a look. `--check` writes the report and saves nothing. See [Import from WordPress](wordpress-import.md) |

#### Import globals

`morpheme import globals` moves the globals and the settings from the JSON files a site kept them in before it had a database. The same files always give the same `@id`s, so running it again changes what it saved and adds nothing. If one item can't move, it saves nothing and lists each one. It prints what it leaves behind.

| File | Becomes |
| :--- | :--- |
| `menus/<id>.json` | One menu from each file, saved as the file holds it, so it keeps its `@id` |
| `cookie-list/<name>.json` | The [cookie list](../data/cookie-list.md): one entry for each file, whose `@id` is the file's name |
| `footer.json` | The `footer` global: `text` is its text, and each block in it is a row of its own, placed by `::block{#id}` like on a page |
| `header.json`, or the default header without it | A header with its own `@id` that the site row's `header` points to, with `readingProgress` and one app bar. The app bar takes `componentType` and `scrollBehavior`, and places the [Site title](blocks/site-title/overview.md) block, the menu with the `@id` `menu` as a [Tabs](blocks/tabs/overview.md) block from the large breakpoint up, and the Search and Buttons blocks of `text`. The header's `source` is that menu, and `menuSide` `end` is the header's `openFrom` `Trailing` |
| `contact.json`, `social.json` | The `organization` row: `name`, `telephone`, `email`, `address` (a leading number in the city is the `postalCode`), and `sameAs` from the profiles |
| `theme.json` and `colors.json` | The `site` row: `theme`, `activeColorScheme` (a reference to the scheme below), `name` from the business's name, `alternativeHeadline` from the contact's `role`, and `publisher`. The row keeps its other fields |
| `colors.json` | A `ColorScheme` row that `activeColorScheme` points to: `colorSource`, `variant`, `harmony`, `secondary`, `tertiary`, `kept`, and `sourceLocked` from `dynamic`, and the saved roles in `colors` |

- **Left out:** the contact's `cvr`, the share settings, and in `colors.json` the `contrast`, which is the visitor's setting. The site's language and address are in `src/site/config.ts`, not in a data file, so the site row doesn't get them

### Check

| Command | What it does |
| :--- | :--- |
| `morpheme check:content` | Checks every document in the database by the editor's own rules, so a broken page never goes live. For a draft, a problem is only a warning |
| `morpheme check:storage` | Checks that the site reaches its content and media services, and that the tables match the data model |
| `morpheme check:editor` | Checks that the editor can open and save every page and post without changing it. For a draft, a difference is only a warning |
| `morpheme check:screens` | Opens every screen of the editor in a browser, on a phone and a computer, and fails on errors and layout problems |
| `morpheme check:preview` | Checks that the editor's preview of a page gives the same markup and style as the page on the site |
| `morpheme check:apps` | Checks every installed app against the [app contract](../apps/overview.md): its imports, its blocks' data, its CSS tokens, and that it builds. The deploy contract's `preview` runs it on every code change |
| `morpheme check:themes` | Runs the content check and the editor's screens with each installed theme |
| `morpheme check:contrast` | Measures the contrast of every block's text, icons, and control borders on the site and in the editor, in light and dark |
| `morpheme accessibility` | Measures the theme in use against the WCAG 2.2 AA checks and writes its score to the theme's `accessibility.json`. It never fails on a theme's values |

Build the site first. On a site with a database, `check:screens`, `check:preview`, `check:themes`, `check:contrast` and `accessibility` run the built Worker with an empty local database and draw the pages from the site's files before they check them. With [`pages: 'html'`](../gateway/deploy.md#pages-built-as-html), the build has written the pages already, so the checks read those.

Run `morpheme` without a command, or with one it doesn't have, and it lists every command and exits with `1`.

## In the starter

The starter's `package.json` runs these commands:

- **`npm run dev`:** `morpheme dev`
- **`npm run build`:** builds the site's code with `astro build`. With [`pages: 'html'`](../gateway/deploy.md#pages-built-as-html), the build also writes the pages from the database on your computer
- **`npm run deploy`:** builds the site and deploys the code. The site's Worker then [sets up its database](../data/overview.md#setup)
- **`npm run check`:** runs Prettier, the types, and `morpheme check:content`

## Output

- **Messages:** each one names the document by its `@id`, or the file and its line
- **Exit code:** `0` when the command passes, `1` when it fails

## Read more

- [Data](../data/overview.md), for the gateway's storage contract, the services, and how setup creates the tables
- [Import from WordPress](wordpress-import.md), for moving a site from WordPress
- [Accessibility](../foundations/accessibility.md), for what the base theme guarantees
- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), for the standard, at level AA, that `morpheme accessibility` measures a theme against

## What's missing

None.

## Open questions

None.
