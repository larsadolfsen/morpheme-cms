# Form

What a form's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Labels:** every field has a visible label, which is also its name for screen readers
- **Required fields:** a required field says so in its label and has `required`
- **Errors:** a field with a wrong or missing answer says what's wrong in text next to it, and the focus moves to the first such field when the form is sent
- **When errors show:** a field shows its error only after the visitor has used it, with the CSS `:user-invalid`, and every field that is still wrong shows it when the form is sent
- **Keyboard:** Tab moves through the fields and the send button in order, and Enter sends the form from a text field, except while an input method editor composes text
- **Sent or not:** the snackbar that says whether the message was sent is announced by screen readers, and the focus stays where it was
- **Privacy:** the notice under the fields is plain text with a link, read before the send button

## Keep it when you extend it

A block or part built on the form keeps these guarantees when it follows these rules:

1. Give every field a visible label, and set `required` on each required field
2. Say what's wrong in text next to a field, and move the focus to the first such field
3. Announce whether the message was sent in a snackbar, without moving the focus
4. Put the privacy notice before the send button

```html
<form class="mo-form" method="post" action="/api/forms/f6k2">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Name</span>
    <input class="mo-outlined-text-field__input" name="name" required>
  </label>
  <input type="text" name="website" tabindex="-1" autocomplete="off" hidden>
  <p>We use your answers only to reply to you. <a href="/privacy/">Privacy policy</a></p>
  <button class="mo-button mo-button--filled" type="submit">Send</button>
</form>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
