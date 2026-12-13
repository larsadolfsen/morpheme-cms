# Form

The markup, classes, and tokens of a form

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-form` on the form |
| Fields | Each field uses its component's class, like `mo-text-field` for a text field |
| Tokens | Each field's component tokens, like `--mo-comp-outlined-text-field-*` |

## Markup

A form is a `form` element. Each field is its component's markup, with the field's `valueName` as the input's `name`, and its `name` as the label. A required field has `required`. The privacy notice and the send button come last.

Each component's page has its full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Text field](../text-field/code.md), for a field's markup

## What's missing

- The full markup of a form, and the address it sends to.
- How the form shows that a message was sent, or that it wasn't.

## Open questions

None.
