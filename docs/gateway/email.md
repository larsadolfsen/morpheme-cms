# Email contract

The site and your app send email through the service the site has chosen

## An email sender

An app with the job `email-sender` lets the core send email through a service, like a transactional email API. It runs no code on the site: the email contract sends each email for it. The core sends one kind of email: a note for each new form message, to the addresses the admin sets in the app's settings. An app with the [`email` permission](../apps/permissions.md#permissions) sends its own, like a booking's confirmation, with `gateway.email.send`, which takes `to`, `subject`, `text`, and optional `html` and `replyTo`. Bulk mail, like a newsletter, is an app's own job, through its own connector.

The `emailSender` field has three parts:

| Part | Holds |
| :--- | :--- |
| `hosts` | Every host the core may call for this app |
| `auth` | How the admin connects: `oauth2` or `credentials`, as for a [backup destination](backup.md#a-backup-destination) |
| `send` | One request template. It may use only `{from}`, `{to}`, which is the app's `notify` setting for the core's note and the `to` of an app's email, `{replyTo}`, `{subject}`, `{text}`, `{html}`, and `{token}` |

```json
{
  "name": "Example mail",
  "publisher": "Example Publisher",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "mail",
  "description": "Sends the site's email through Example mail.",
  "role": "connector",
  "job": "email-sender",
  "settings": [
    { "name": "token", "label": "API token", "secret": true },
    { "name": "notify", "label": "Send new messages to" }
  ],
  "emailSender": {
    "hosts": ["api.mail.example.com"],
    "auth": { "type": "credentials", "fields": ["token"] },
    "send": {
      "method": "POST",
      "url": "https://api.mail.example.com/v1/send",
      "headers": { "Authorization": "Bearer {token}", "Content-Type": "application/json" },
      "body": "{\"from\":\"{from}\",\"to\":\"{to}\",\"reply_to\":\"{replyTo}\",\"subject\":\"{subject}\",\"text\":\"{text}\"}"
    }
  }
}
```

- **One at a time:** a site has one email sender. Without one, the site sends no email, and new messages are only kept as private messages, which people with the `messages` permission read in the editor
- **Values are escaped:** Morpheme puts each value into the request template as data, so a visitor's message can't change the request
- **No visitor address as sender:** `{from}` is always the site's own address and `{replyTo}` the visitor's, so a form can't send mail as someone else
- **Permissions at install:** the editor lists the app's hosts and says it sends the text of every form message and every app's email to them. Morpheme shows the permissions and takes no responsibility for the platform
- **Failing:** a failed send is tried again, and the message is kept as a private message whether the email was sent or not

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

None.

## Open questions

None.
