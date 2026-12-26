# Write a provider

A provider connects one of the gateway's contracts to a service, so a site can use it with no change to the CMS

The site's `src/site/config.ts` names the providers it uses:

```ts
storage: { content: 'd1', media: 'r2' },
deploy: { provider: 'cloudflare', pages: 'cached' },
signIn: 'github',
```

A contract is the fixed set of operations for one job, like sending email. What's in `storage` is built into Morpheme, and you choose it when you install the site: a database or GitHub for the content, and a file storage for the files. See [Storage providers](storage-providers.md). You can write a provider for the contracts below.

## Which kind to write

| To connect | Contract | You write | How |
| :--- | :--- | :--- | :--- |
| A mail service | Email | `app.json` only | [An email sender](email.md#an-email-sender) |
| A place for backups | Backup | `app.json` only | [A backup destination](backup.md#a-backup-destination) |
| A host for the site | Deploy | A host app, with code | [The deploy contract](deploy.md#the-deploy-contract) |
| A way to sign in | Auth | A sign-in app, with code | [The auth contract](auth.md#the-auth-contract) |

Any other outside service needs no provider: your app calls it with [`gateway.api.fetch`](api.md#the-api-contract).

## Write one without code

1. Make an app folder with an `app.json` whose `job` names the kind, like `email-sender`
2. Add the field for the kind, like `emailSender`. It holds:
   - every host the provider calls
   - how the admin connects
   - its request templates, which describe the requests to make. Leave them out when Morpheme already speaks its protocol, like `s3`
3. Keep every token or key in a setting marked `secret`
4. Run `npm run check`
5. Install it

## Write a host app

A host app fills in the four operations of the [deploy contract](deploy.md#the-deploy-contract). It:

- decides what to build and how
- answers `update` with `live` or `building`
- brings what renders pages on that host, like Astro's adapter, and pins its version. See [Rendering pages on a host](deploy.md#rendering-pages-on-a-host)
- can fill in the [backup contract](backup.md#the-backup-contract) for the host's own restore points

## What every provider keeps to

- **Fixed shape:** the CMS sees only what the contract returns, so it works the same with every provider
- **The gateway's rules:** the gateway enforces permissions, secrets, logging, and rate limits, never the provider
- **Permissions at install:** before you install a provider, the editor lists its hosts and what it can do

## Read more

- [Gateway](overview.md), for the contracts and the rules they share
- [Apps](../apps/overview.md), for the app folder, `app.json`, and each kind of provider
- [Data](../data/overview.md), for the storage and media contracts
- [Backups](../develop/backups.md), for the backup contract

## What's missing

- How the code of a host app or a sign-in app fills in its contract: its files and function names.
- How a provider with code from another publisher runs in a sandbox.

## Open questions

None.
