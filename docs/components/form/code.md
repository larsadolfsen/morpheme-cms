# Form

The markup, classes, and tokens of a form, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-form` on the form |
| Fields | Each field uses its component's class, like `mo-text-field mo-text-field--outlined` for an outlined text field |
| Tokens | Each field's component tokens, like `--mo-comp-outlined-text-field-*` |

## Markup

A form is a `form` element that sends to `/api/forms/<@id>`, where `<@id>` is the form block's `@id`. Each field is its component's markup, with the field's `valueName` as the input's `name`, and its `name` as the label. A required field has `required`. The privacy notice and the send button come last.

```html
<form class="mo-form" method="post" action="/api/forms/f6k2">
  <label class="mo-text-field mo-text-field--outlined">
    <span class="mo-text-field__label">Name</span>
    <input class="mo-text-field__input" name="name" required>
  </label>
  <input type="text" name="website" tabindex="-1" autocomplete="off" hidden>
  <p>We use your answers only to reply to you. <a href="/privacy/">Privacy policy</a></p>
  <button class="mo-button mo-button--filled" type="submit">Send</button>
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

## Use a form in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the block and each field's `componentType` and `item`. See [Data](data.md)
2. Render a `form` with `mo-form` that sends with `post` to `/api/forms/<@id>`
3. Render each field with its component's markup, the `valueName` as the input's `name` and the `name` as its label
4. Add `required` to each field with `valueRequired`
5. Add the hidden `website` field, the privacy notice, and the send button last
6. Send the form with `fetch` and show a snackbar. Without JavaScript, the browser sends the form itself

## Use a form in a theme

A theme changes a form by setting the tokens of its fields. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the field components the form uses. A form has no tokens of its own
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-outlined-text-field-container-shape: var(--mo-sys-shape-corner-small);
}
```

## Build a block on the form

A new block can send the same way as a form. A booking request block adds a date and a time to the form's fields.

1. Create the app's block folder, `src/apps/shop/blocks/booking/`
2. Store the block as an `ItemList` with `Form`'s fields, so it is saved as a `Message`:

```json
{
  "@type": "ItemList",
  "@id": "b4k7",
  "componentType": "Form",
  "name": "Request a table",
  "itemListElement": [
    { "@type": "ListItem", "@id": "q1d3", "position": 1, "componentType": "DockedDatePicker",
      "item": { "@type": "PropertyValueSpecification", "name": "Date", "valueName": "date", "valueRequired": true } },
    { "@type": "ListItem", "@id": "q2t5", "position": 2, "componentType": "TimePicker",
      "item": { "@type": "PropertyValueSpecification", "name": "Time", "valueName": "time", "valueRequired": true } }
  ]
}
```

3. Render it with `mo-form` and a class of the block's own, and send it to `/api/forms/<@id>`:

```html
<form class="mo-form mo-block-booking" method="post" action="/api/forms/b4k7">
  <label class="mo-text-field mo-text-field--outlined">
    <span class="mo-text-field__label">Date</span>
    <input class="mo-text-field__input" name="date" required>
  </label>
  <button class="mo-button mo-button--filled" type="submit">Request a table</button>
</form>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Text field](../text-field/code.md), for a field's markup

## What's missing

None.

## Open questions

None.
