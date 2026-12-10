# Releases

How a change reaches the sites: the four steps it passes, what a release is, what a pull request owes, and who releases.

## Overview

A change reaches the sites in four steps, one feature at a time, and is seen at each step [CLAUDE.md, *The flow*].

| Step | What it is | Where it is seen |
| :--- | :--- | :--- |
| Branch | One pull request on its own Preview | The Preview address Cloudflare writes on the pull request [CLAUDE.md, *Key folders*, `demo/`] |
| Feature | `feature/<name>`, cut from `main`, its pull requests merged into it | The demo, `morpheme-demo`, where the owner reviews it [CLAUDE.md, *The flow*] |
| `next` | The feature merged into `main`, built from npm's `next` tag | `morpheme-staging`, with real sign-in and saving [CLAUDE.md, *The flow*] |
| Live | A release on the sites (`latest`) | The sites [CLAUDE.md, *The flow*] |

A single fix skips the feature and goes as one pull request into `main` [CLAUDE.md, *The flow*].

## Specs

### One release per line

- From 0.20 a line is released once, as `0.N.0`. Its features are batches: each goes through the demo, `main` and staging, where the owner approves it, before the next starts. Only the whole line goes live [CLAUDE.md, *The flow*, *One release per line*].
- The one exception is an urgent fix for a bug that breaks a live site. It is released as `0.N.1` from `hotfix/0.N`, and only when the owner calls it in words [CLAUDE.md, *The flow*].
- A feature may be cut from the feature before it, when the owner says so. It reaches `main` only after the earlier feature is released [CLAUDE.md, *A feature on the one before*].
- The repository has only `main`, the Release PR's branch, the feature branches being built, `hotfix/0.N` while an urgent fix is open, the branches of open pull requests and `screenshots` [CLAUDE.md, *The flow*].

### The version

- The `version` in `package.json` is set once, by the first pull request of a feature or fix, to the version it will be released as. That pull request also runs `node scripts/starter.mjs`, so `starter/package.json` pins the same number [CLAUDE.md, *Only the owner releases a new version*; skill `changesets`, *The version is set when a feature starts*].
- A changeset's level does not move the version, and no later pull request of the feature changes it [skill `changesets`].
- The version is above npm's `latest` and not yet published. Into `main` it is exactly one step above `latest` [skill `changesets`, *The check*; `scripts/version-rule.mjs`].

### Changesets

- Every pull request into `main` or a feature branch has exactly one changeset in `.changeset/`. CI fails without one [skill `changesets`].
- The level is `patch`, `minor` or empty, never `major`. A line's first feature may add the one `minor`, just before it goes into `main` [skill `changesets`, *The level the base branch allows*].
- A change that touches nothing a site gets (docs, CI, tests) adds an empty changeset [skill `changesets`].
- A change a site owner sees also has a release note in English and Danish [skill `changesets`; skill `release-notes`].
- `CHANGELOG.md` is written only by the release, never by hand [CLAUDE.md, *Only the owner releases a new version*].

### What a merge stages

- A merge into a feature branch stages nothing [skill `changesets`, *What happens to the changesets*].
- A merge into `main` stages a test version under the npm tag `next`, which the owner approves on npmjs.com and `morpheme-staging` builds [skill `changesets`, *What happens to the changesets*].
- The Release PR (*Release @morphemecms/cms*, branch `changeset-release/main`) turns the changesets into `CHANGELOG.md` and stages `latest` [skill `changesets`].

### Who releases

- Only the owner releases `@morphemecms/cms`. No agent merges the Release PR, runs `/release`, publishes, re-tags or rejects a version on npmjs.com, creates a version tag or a GitHub release, or runs `release:version` [CLAUDE.md, *Only the owner releases a new version*].
- Nothing is released that `morpheme-staging` has not run. The exact build that would be released has run there before the owner is asked [CLAUDE.md, *Only the owner releases a new version*; skill `release`].
- Whoever merges checks every Cloudflare build the merge starts (the demo, `morpheme-staging`, the store, the sites on `next`) and calls the merge done only when they are green [CLAUDE.md, *Nothing is ready while a build is red or unchecked*].
- The PM of a version merges the pull requests of its own version. The owner does not merge [CLAUDE.md, *Pull requests go to the PM*].

## Guidelines

- Open one pull request per step, with its changeset, and leave the merge to the PM [CLAUDE.md, *Pull requests go to the PM*].
- Run `npm run check` before a push [CLAUDE.md, *Before you push*; [build and checks](build-and-checks.md)].
- Read the version of a release in `package.json`, never in a changeset's level.

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: the flow, the version rule and the owner's release hold for every site; a site only receives the released version.
