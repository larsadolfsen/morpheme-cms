# Prismic and Morpheme: notes

> **Status:** a comparison for the Architect, 7 December 2026, asked for by the owner ("How do we differ"). Not a spec: nothing here
> is designed or built, and no roadmap line changes because of it. Prismic was read from its own pages on 7 December 2026
> (`https://prismic.io`, `/pricing`, `/slice-machine`, `/features/ai`, `/docs`); its figures are its own claims. Morpheme was read
> against `origin/main` at `d300d2b` and the roadmap (`plans/2026-11-14-roadmap-0-18-to-0-24.md`).

## What Prismic is

- **A hosted headless CMS.** Content lives in Prismic's cloud and is delivered through a CDN-backed API (Document API, GraphQL,
  webhooks). The front end is the customer's own app in Next.js, Nuxt or SvelteKit (SDKs for React, Vue and Svelte; Astro is not
  named), hosted wherever the customer chooses. Proprietary; no export or lock-in statement was found.
- **Pitch:** "the agentic web platform for marketers and AI". Developers define page types, fields and page sections (*slices*) in
  code; marketers assemble pages from the slices in a visual Page Builder. Prismic says a site "requires an initial technical setup".
- **Building:** Slice Machine is deprecated; new projects use the Type Builder (a visual editor for content models, stored in the
  project's repository, for repository administrators only) and the Prismic CLI, which generates TypeScript types.
- **Writers:** live editing and previews (shareable), scheduling, *Releases* (several changes published together), revision
  history, an audit log, localisation on every plan, user roles from the Medium plan, custom roles on Enterprise, environments for
  content-model changes on Platinum and Enterprise.
- **AI:** an MCP server for Claude, ChatGPT and any MCP tool on every plan, whose edits land as drafts in a release that only people
  with publishing rights publish; a CLI and an agent skill for Claude Code, Cursor and Codex; translation and an SEO metadata
  assistant (beta, on request); migration in by an agent and a Migration API.
- **No themes and no app marketplace:** integrations (such as Imgix) and a network of partner agencies.
- **Price, per repository, paid annually:**

  | Plan | Per month | Users | Locales | API calls | CDN bandwidth |
  | :-- | :-- | :-- | :-- | :-- | :-- |
  | Free | $0 | 1 | 2 | 4M | 100 GB |
  | Starter | $10 | 3 | 3 | 4M | 100 GB, then $0.30/GB |
  | Small | $25 | 7 | 4 | 4M | 100 GB, then $0.30/GB |
  | Medium | $150 | 25 | 5 | 5M | 500 GB, then $0.30/GB |
  | Platinum | $675 | unlimited | 8 | 10M | 1 TB, then $0.25/GB |
  | Enterprise | custom | unlimited | custom | custom | custom (SSO, backups, SLA) |

## How Morpheme differs

1. **A whole site, not an API.** `@morphemecms/cms` is the editor, an Astro site, the theme *Material* and the site's Cloudflare
   Worker in one package. Content is Markdown and JSON in the site's own GitHub repository, and every save is one commit. The site
   runs on the owner's own Cloudflare. MIT licensed: nothing to rent, nothing locked in.
2. **No developer needed for a working site.** A site from the starter has the standard pages, 14 standard blocks and a theme;
   Prismic's sections are written by a developer first.
3. **Themes, apps and a store.** A theme changes the look without touching content; apps add blocks and features; icon packs,
   themes and apps install from the store. Prismic has neither themes nor a marketplace.
4. **Income from the store and hosting, not seats.** No charge per user, language, API call or bandwidth. Income is planned from
   paid themes and apps (2.3) and hosting by Morpheme (1.8). Prismic charges per site per month, from $0 to $675.

## Where Prismic is ahead today

1. **The same target, already shipping.** Prismic sells itself to marketers and AI now; Morpheme's *simple for vibe coders* is
   Major 2.
2. **AI that writes.** Its MCP server writes drafts for a person to publish. Morpheme's MCP server reads only (5 tools); writes are
   0.26.0 and its review of a page is 0.26.1.
3. **Rules for agents.** It ships a CLI and an agent skill. Morpheme's package ships no agent rules for a site yet (gap 1 and idea A
   in `specs/2026-11-24-agents-as-users-notes.md`).
4. **Editor features.** More than one language on every plan (Morpheme: 4.1), user roles (1.7), releases of several changes
   together (no line), environments (no line), translation and SEO help by AI (beta).
5. **Starting a site.** A developer is needed, but the path is documented for three frameworks. Morpheme's starter still needs npm
   and a terminal; 1.7 (own Cloudflare) and 1.8 (hosting by Morpheme) remove them.

## Where Morpheme is ahead

1. **Ownership.** The content is the owner's files in the owner's repository, with Git's history; the code is open source.
2. **Cost.** A site costs what Cloudflare and GitHub cost, with no seat or traffic limits set by Morpheme.
3. **A complete site out of the box,** with a Material 3 theme, for people who are not developers.
4. **Looks and features as items,** installed and replaced from the store, with apps in a sandbox (1.1) whose limits the platform
   enforces (`specs/2026-11-22-open-platform-notes.md`).

## For the Architect

- *Releases* (several changes published together) and *environments* have no line in the roadmap.
- Prismic's MCP design (drafts in a release, publishing only for people with the right) matches the MCP writes spec
  (`specs/2026-11-11-mcp-design.md`: drafts by default); it confirms the direction.
