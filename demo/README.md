# Morpheme's demo

A made-up site about Morpheme itself, in American English (`locale: 'en-US'`), which the themes' images are taken of
(`scripts/theme-screenshots.mjs`), so a theme is never shown with a real site's content. It is the starter (`starter/`)
with this folder laid on top (`scripts/demo-site.mjs`), so only what is different is here: pages and blog posts
(`src/content/`, the starter's own pages do not come along), the data files the demo changes (`src/data/`), `src/site/config.ts`
and `colors.ts`, and the logo, the icons and the images (`public/`). The demo has three apps of its own, all made up and holding no content from any customer: *Inline example* (the block *Tickets*, typed in place), *Event notes* (settings, the block *Events* and the promotion *Event note*, so the editor's app screens can be tested) and *Host check* (a connector whose `/api/host-check/` calls a host it lists and one it doesn't, counts the documents it reads, and saves one draft post, to show what the gateway answers). `/api/host-check/sandbox/` runs the same code in a sandbox (QuickJS), to compare the two (`src/site/worker.js` and `src/sandbox/`). The contact details are made up.

`npx morpheme check:demo` builds the demo with the default theme and checks it. See *Themes › The demo* in `docs/editor.md`.

## On Cloudflare

The demo is built as a site from the starter has it, with the Cloudflare adapter, so the demo's Worker draws the pages that are not files from its D1 database, `CONTENT` (the id is in `wrangler.jsonc`). The database starts empty, and one page, `/from-the-database/`, and the demo's own globals (site, business, header, menus and footer, made from `src/data` by the same code as `morpheme import globals`) are put in it by hand, once:

1. `npm run demo:seed` writes the SQL for it to `.morpheme/demo/seed.sql`
2. `npx wrangler d1 execute CONTENT --remote --config wrangler.jsonc --file .morpheme/demo/seed.sql` runs it on the demo's database. It creates the tables if they are missing, and running it again puts the same rows back

A build of a branch never writes to the database by itself. Saving pages of the demo's database from its editor is off unless the secret `DEMO_WRITE_KEY` is set on the Worker (Cloudflare dashboard, Settings, Variables and secrets, type Secret; a long random value). With it set, `/demo/write-login` takes the key and sets a cookie (HttpOnly, Secure, SameSite=Strict, 8 hours) that lets the demo editor's saves of database pages reach `/api/content` as the writer `demo` (`src/demoWrite.js`, `src/worker.js`); pages that are files stay as the demo editor keeps them, in the browser. Previews use the same D1 database as production, so a Preview that has the secret writes to the demo's pages too. Cloudflare's Build command for the Worker is `npm run build`, which runs `scripts/demo-build.mjs`.

## Images

The images `editor-*.webp` in `public/images/uploads/2026/10/` are screenshots of the editor with the demo's own content, put
on a background in the demo's colors. The photographs are from [Unsplash](https://unsplash.com) under the
[Unsplash license](https://unsplash.com/license), made smaller and saved as WebP:

The six edition photographs below (`quiraing` to `seljalandsfoss`) are in `public/images/editions/`, not in the uploads folder: the Library shows only uploads, and a longer Library stops the check of the block handle at 768 (the Image grid does not become active). `scripts/responsive-images.mjs` still makes their smaller copies (`_r/editions/`), so a phone loads a size that fits.

| File | The image at Unsplash |
| --- | --- |
| `saturn.webp` | https://images.unsplash.com/photo-1614732414444-096e5f1122d5 |
| `earth-from-space.webp` | https://images.unsplash.com/photo-1446776811953-b23d57bd21aa |
| `moon.webp` | https://images.unsplash.com/photo-1446941611757-91d2c3bd3d45 |
| `andromeda.webp` | https://images.unsplash.com/photo-1543722530-d2c3201371e7 |
| `quiraing.webp` | Edition 0.10 (Quiraing), photo by Johnny Briggs: https://unsplash.com/photos/a-scenic-view-of-a-mountain-range-with-a-winding-road-in-the-foreground-_tw49ov0oyc |
| `matterhorn.webp` | Edition 0.12 (Matterhorn), photo by Gabriel Garcia Marengo: https://unsplash.com/photos/snow-capped-mountain-with-sea-of-clouds-qJvpykJ5SKs |
| `lake-louise.webp` | Edition 0.13 (Lake Louise), photo by Roberto Nickson: https://unsplash.com/photos/calm-mountain-lake-reflecting-snowy-peaks-vZ1JAXUO3-0 |
| `braies.webp` | Edition 0.14 (Braies), photo by Pietro De Grandi: https://images.unsplash.com/photo-1501785888041-af3ef285b470 |
| `passo-giau.webp` | Edition 0.15 (Passo Giau), photo by Sarmat Batagov: https://unsplash.com/photos/rocky-mountain-peak-in-golden-light--v3uBhw5J78 |
| `seljalandsfoss.webp` | Edition 0.18 (Iceland), photo by Robert Lukeman: https://unsplash.com/photos/waterfalls-at-daytime-zNN6ubHmruI |
| `maya-bakery.webp` | https://unsplash.com/photos/woman-in-white-crew-neck-shirt-smiling-IF9TK5Uy-KI, photo by Jake Nackos |

The logo (`public/logo.svg`, and `public/favicon.svg` with the icons, which `npx morpheme editor-icons` wrote) is drawn for
the demo. The colors are Material 3's scheme of a blue, `#006397` (*tonal spot*).
