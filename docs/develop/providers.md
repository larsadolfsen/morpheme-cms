# Write a provider

A provider connects one of the gateway's contracts to a service, so a site can use it with no change to the CMS

The site's `src/site/config.ts` names the providers it uses:

```ts
storage: { content: 'd1', media: 'r2' },
deploy: { provider: 'cloudflare', pages: 'cached' },
signIn: 'github',
```

## Which kind to write

| To connect | Contract | You write | How |
| :--- | :--- | :--- | :--- |
| A database for content | Storage | `app.json` only | [A storage provider](apps.md#a-storage-provider) |
| A place for files | Media | `app.json` only | [Media providers](data.md#media-providers) |
| A mail service | Email | `app.json` only | [An email sender](apps.md#an-email-sender) |
| A place for backups | Backup | `app.json` only | [A backup destination](apps.md#a-backup-destination) |
| A host for the site | Deploy | A host app, with code | [The deploy contract](apps.md#the-deploy-contract) |
| A way to sign in | Auth | A sign-in app, with code | [The auth contract](apps.md#the-auth-contract) |

Any other outside service needs no provider: your app calls it with [`gateway.api.fetch`](gateway.md#the-api-contract).

## Write one without code

1. Make an app folder with an `app.json` whose `job` names the kind, like `storage-provider`
2. Add the field for the kind, like `storageProvider`, with every host it calls, how the admin connects, and its request templates
3. Keep every token or key in a setting marked `secret`
4. Run `npm run check`
5. Install it, and for content or files, name the app's id in `src/site/config.ts`

## Write a host app

A host app fills in the four operations of the [deploy contract](apps.md#the-deploy-contract). It decides what to build and how, and answers `update` with `live` or `building`. It also:

- brings what renders pages on that host, like Astro's adapter, and pins its version. See [Rendering pages on a host](apps.md#rendering-pages-on-a-host)
- fills in the [backup contract](backups.md#the-backup-contract) for the host's own restore points

## What every provider keeps to

- **Fixed shape:** the CMS sees only what the contract returns, so it works the same with every provider
- **The gateway's rules:** permissions, secrets, logging, and rate limits are enforced by the gateway, never by the provider
- **Permissions at install:** the editor lists the provider's hosts and what it can do before it's installed
- **Code:** a host app and a sign-in app run without a sandbox, and the Appstore accepts such code only from first-party publishers
- **Built in:** the database and GitHub storage providers are part of the gateway and need no install

## Read more

- [Gateway](gateway.md), for the contracts and the rules they share
- [Apps](apps.md), for the app folder, `app.json`, and each kind of provider
- [Data](data.md), for the storage and media contracts
- [Backups](backups.md), for the backup contract

## What's missing

- How the code of a host app or a sign-in app fills in its contract: its files and function names.
- How a provider with code from another publisher runs in a sandbox.

## Open questions

None.
