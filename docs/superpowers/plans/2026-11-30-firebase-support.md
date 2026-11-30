# Plan: Firebase platform support

Spec: `<appDataDir>/brain/<conversation-id>/firebase-architecture-spec.md`.  
Target: Allow sites to run completely on Google Firebase (Hosting, 2nd-gen Cloud Functions, Cloud Firestore, Cloud Storage, and Google Authentication) as an alternative to Cloudflare, with identical editor behavior and zero UI code changes.

Each pull request has one changeset (skill `changesets`); changes a site owner sees also get release notes in English and Danish (skill `release-notes`).

Order: PR 1 first (shared platform abstraction, no behavior change). PR 2 and PR 3 can run in parallel after it. PR 4 builds the starter. PR 5 adds the verification tests.

---

## PR 1 · morpheme-cms · Storage & platform abstraction (no behavior change)

- Extract Cloudflare-specific bindings (`env.NOT_FOUND`, `env.PUSH`, `env.CONSENT`, `env.FILES`, `env.ASSETS`) behind a clean internal platform interface in `lib/platform/`:
  - `KVStore`: `get(key)`, `getWithMetadata(key)`, `put(key, val, options)`, `delete(key)`
  - `ConsentStore`: `recordConsent()`, `queryConsents()`, `deleteConsent()`, `purgeOldConsents()`
  - `FileStorage`: `get(path)`, `put(path, data)`, `delete(path)`
  - `PlatformContext`: `waitUntil(promise)`
- Create default Cloudflare adapter (`lib/platform/cloudflare.mjs`) wrapping the current `env` bindings.
- Update `worker/index.js`, `worker/consent.js`, `worker/not-found.js`, `worker/dashboard.js`, and `worker/autosave.js` to consume the platform interface.
- Tests: Unit tests verifying that the Cloudflare wrapper passes the existing `worker/**/*.test.mjs` test suite byte-for-byte.
- Changeset: empty (internal refactoring). Done when `npm run check` is completely green on Cloudflare.

---

## PR 2 · morpheme-cms · Firebase adapter implementation

- Build `@morphemecms/adapter-firebase` (in `packages/adapter-firebase/` or `lib/platform/firebase.mjs`):
  - **Firestore KV Store**: Implements `KVStore` over Cloud Firestore collections (`not_found`, `push_subscriptions`, `dashboards`, `user_settings`), including document TTL support.
  - **Firestore Consent Store**: Implements `ConsentStore` over Firestore `consents` collection, replacing D1 SQL queries with native Firestore queries.
  - **Cloud Storage Bucket Adapter**: Implements `FileStorage` over Firebase Cloud Storage (`@google-cloud/storage`), replacing R2 bucket calls for file caching and autosaves.
  - **Cloud Function 2nd-Gen Entrypoint**: Standard HTTP request handler (`onRequest`) converting Node HTTP requests into Web Requests, invoking `worker/index.js`, and converting Web Responses back.
  - **Scheduler Handlers**: `onSchedule('* * * * *')` and `onSchedule('7 * * * *')` executing `workerHandler.scheduled()`.
- Tests: Node tests with mock Firestore and Storage verifying parity with Cloudflare bindings.
- Changeset: `minor`.

---

## PR 3 · morpheme-cms · Google & multi-provider authentication

- Decouple user authentication from repository Git permissions:
  - Add Google OAuth handler to `worker/oauth.js`: `/oauth/auth?provider=google` and callback handler.
  - Validate signed-in Google users against an allowlist in `src/site/config.ts` (`auth.allowedEmails`).
  - Store identity in signed `editor_session` cookie containing user email, display name, and role.
  - When saving changes via `/api/github/commit`: Use the repository's server token (`GITHUB_PUBLISH_TOKEN` or GitHub App token) while attributing the commit author to the signed-in Google user (`Author: Name <email@gmail.com>`).
- Editor login screen (`src/github.ts`):
  - Display configured login buttons based on `site.auth.providers` (Google, GitHub, etc.).
- Changeset: `minor`. Release note: Editors can now sign in with Google without needing personal GitHub accounts.

---

## PR 4 · morpheme-cms · Firebase starter template

- Create `starter-firebase/` alongside the existing Cloudflare `starter/`:
  - `firebase.json`: Hosting configuration with rewrites for `/editor/**`, `/api/**`, `/oauth/**`, and `/mcp` to Cloud Functions.
  - `firestore.rules` & `storage.rules`: Security rules enforcing backend-only access.
  - `astro.config.mjs`: Configured with `@astrojs/node` in standalone mode or static build.
  - GitHub Actions workflow (`.github/workflows/deploy-firebase.yml`): Runs `npx morpheme ci-build` and deploys to Firebase Hosting & Functions on git push.
  - `README.md`: Clear setup guide for Firebase users.
- Changeset: `minor`.

---

## PR 5 · morpheme-cms · Firebase emulator test suite

- Add CI job testing the Firebase adapter against local Firebase Emulators (Firestore, Storage, Functions):
  - Open editor, simulate Google sign-in.
  - Record cookie consent answer and verify storage in Firestore emulator.
  - Simulate 404 visit and verify `not_found` counter in Firestore.
  - Test scheduled publishing trigger.
- Changeset: empty (test suite only).
