# Form

What a form's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Labels:** every field has a visible label, which is also its name for screen readers
- **Required fields:** a required field says so in its label and has `required`
- **Errors:** a field with a wrong or missing answer says what's wrong in text next to it, and the focus moves to the first such field when the form is sent
- **Keyboard:** Tab moves through the fields and the send button in order, and Enter sends the form from a text field
- **Sent or not:** the snackbar that says whether the message was sent is announced by screen readers, and the focus stays where it was
- **Privacy:** the notice under the fields is plain text with a link, read before the send button
- **Contrast:** if you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every field

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- Each field's component page, for its own keys

## What's missing

None.

## Open questions

None.
