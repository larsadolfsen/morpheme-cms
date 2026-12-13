# Form

The markup, classes, and tokens of a form

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-form` on the form |
| Fields | Each field uses its component's class, like `mo-outlined-text-field` for an outlined text field |
| Tokens | Each field's component tokens, like `--mo-comp-outlined-text-field-*` |

## Markup

A form is a `form` element that sends to `/api/forms/<@id>`, where `<@id>` is the form block's `@id`. Each field is its component's markup, with the field's `valueName` as the input's `name`, and its `name` as the label. A required field has `required`. The privacy notice and the send button come last.

```html
<form class="mo-form" method="post" action="/api/forms/f6k2">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Name</span>
    <input class="mo-outlined-text-field__input" name="name" required>
  </label>
  <input type="text" name="website" tabindex="-1" autocomplete="off" hidden>
  <p>We use your answers only to reply to you. <a href="/privacy/">Privacy policy</a></p>
  <button class="mo-button mo-is-filled" type="submit">Send</button>
</form>
```

Each component's page has its full markup and the tokens a theme fills.

## Sending

The page doesn't reload. A script sends the form in the background with `fetch`, and the visitor stays where they are:

- **Sent:** the fields are cleared and a [snackbar](../snackbar/overview.md) says "Message sent".
- **A wrong or missing answer:** the browser's own checks stop the form, and the field says what's wrong in text under it. The server checks the answers again and returns the same errors.
- **Not saved:** the answers stay in the fields, and a snackbar says "Message not sent. Try again."

Without JavaScript, the browser sends the form itself and loads a page that says whether the message was sent.

## Spam

The hidden `website` field catches spam. People don't see it, but many bots fill in every field. A message with an answer in it is dropped, and the bot gets the same answer as a person.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Text field](../text-field/code.md), for a field's markup

## What's missing

None.

## Open questions

None.
