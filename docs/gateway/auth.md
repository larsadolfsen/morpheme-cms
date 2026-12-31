# Auth contract

People sign in through a provider you choose, and Morpheme never keeps a password

This site's people sign in with GitHub, named in `src/site/config.ts`:

```ts
signIn: 'github',
```

## The auth contract

People sign in to the editor and the MCP server only through the auth contract, a fixed set of operations for signing in. A proven provider, like GitHub or Google, checks who they are. Morpheme never keeps passwords. On your own computer, with `morpheme dev`, nobody signs in.

Morpheme defines the operations, and a sign-in app fills them in for each provider:

| Operation | Does |
| :--- | :--- |
| `start` | Sends the person to the provider to sign in |
| `finish` | Takes the provider's answer, and returns the provider's user ID and the person's email |
| `signOut` | Ends the session |

An automation, a script or a scheduled job, doesn't use this contract. It uses an access token and never signs in. See [Automations](../data/automations.md).

### After a sign-in

- **What the person may do:** Morpheme finds the `Person` whose `identifier` is the provider's user ID. That person's `role` decides what they may do. See [Roles](../data/people-and-roles.md#roles)
- **Session:** a cookie that only the CMS's server side can read, so the browser never holds the provider's token

### Providers

- **Choose one:** `signIn` in the site's `src/site/config.ts` names it, next to the host and the storage services. The provider doesn't depend on the host, so any provider works on any cloud
- **Add one:** write an app that fills in this contract, for GitHub, Google, or passkeys, for example. Nothing else in the CMS changes
- **Passkeys:** a provider can check a passkey instead of sending the person elsewhere. Its `start` asks the browser for the passkey, and its `finish` returns the passkey's user ID and the person's email, so roles work the same

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
