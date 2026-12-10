# Develop

How the editor, the site, the Worker and the contracts for themes, apps and icon packs work, and how a change reaches the sites.

- [Architecture](architecture.md): how the parts fit, what each may know of the others, and the path of one save.
- [Starter](starter.md): what a new site starts with, and what belongs to the site and what to the package.
- [Editor](editor.md): the React application at `/editor/` that reads, changes and saves a site's files.
- [Site](site.md): how the Astro build renders pages and posts, and what it writes for the Worker and the editor.
- [Worker](worker.md): the site's one Cloudflare Worker, what it keeps, its crons and its rules.
- [Cloudflare limits](cloudflare.md): the limits that bind the Worker, the build and the storage.
- [Languages and time](languages-and-time.md): which languages the CMS has, where texts live, and how a stored time is read.
- [Theme contract](theme-contract.md): what a theme must provide, may change and may not.
- [App contract](app-contract.md): what an app is, what it may read, import and draw, and how its code runs.
- [Icon pack contract](icon-pack-contract.md): what an icon pack is, how it is stored and what it may do.
- [Build and checks](build-and-checks.md): how the package builds, which checks exist and what to run before a push.
- [Releases](releases.md): how a change reaches the sites, and who releases.

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: this page holds for every site; it only points to the pages that state the rules.
