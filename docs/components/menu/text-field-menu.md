# Text field menu

A text field menu is a text field that opens a menu of choices, like a select in a form

## Names and values

| Name | Value |
| :--- | :--- |
| Class | `mo-text-field mo-select`, with the class of the [text field](../text-field/overview.md) variant you choose |
| Parts | `mo-select__select` is the `select`, `mo-select__option` is each `option`, and `mo-select__icon` is the arrow |
| Tokens | `--mo-comp-exposed-dropdown-menu-icon-size`, `--mo-comp-exposed-dropdown-menu-icon-padding`, `--mo-comp-exposed-dropdown-menu-icon-color`, plus the [menu](code.md#tokens) and [text field](../text-field/outlined.md#tokens) tokens |
| Import | `@theme/ui/TextFieldMenu`: `TextFieldMenu`, `textFieldMenuClass`, `TextFieldMenuOption` |

## Behavior

- **Native `select`:** the choices are `option` elements in a `select`, so the browser handles the keys, the form value, and the picker. Where it supports `appearance: base-select`, the picker is drawn as a menu with the menu tokens. Elsewhere the operating system's own picker opens, which is the right picker on a phone
- **Empty:** the component adds a hidden choice with the value `''` (`mo-select__empty`) unless you give one. A field whose `value` is empty or matches no choice shows its label in the field, like an empty text field. Give a choice the value `''` when the person may choose nothing, such as "No choice"
- **Uncontrolled:** with no `onChange`, `value` is the choice shown first, and the browser keeps what the person chooses after that
- **Controlled:** with `onChange`, `value` is the chosen choice, and `onChange` gets the new value as a string. Keep it in your state
- **Supporting text:** `supporting` is text or an element, shown under the field. `error` is text that replaces it and marks the field as wrong
- **Long lists:** the browser's type-ahead finds a choice by its first letters. A list a person must search is a different pattern, a combo box, which this component doesn't cover

## Example

A text field menu that keeps its value in state, in a block or an app:

```tsx
import { useState } from 'react';
import TextFieldMenu from '@theme/ui/TextFieldMenu';

export default function Placement() {
  const [placement, setPlacement] = useState('top');
  return (
    <TextFieldMenu
      label="Placement"
      options={[
        { value: 'top', label: 'At the top' },
        { value: 'list', label: 'In the list' },
      ]}
      value={placement}
      onChange={setPlacement}
    />
  );
}
```

The HTML it renders:

```html
<div class="mo-text-field mo-select">
  <div class="mo-text-field__container">
    <select id="placement" class="mo-text-field__input mo-select__select">
      <option value="" hidden class="mo-select__empty"></option>
      <option value="top" class="mo-select__option">At the top</option>
      <option value="list" class="mo-select__option">In the list</option>
    </select>
    <label for="placement" class="mo-text-field__label">Placement</label>
    <svg aria-hidden="true" class="mo-select__icon">…</svg>
  </div>
</div>
```

A field that opens another page instead of a menu, like a choice made on its own screen, is a text field with a link: use `TextFieldButton` from `@theme/ui/TextField` with `href`.

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md) of the menu
- [Text field](../text-field/overview.md), for its variants, label, and supporting text
- [Menus](https://m3.material.io/components/menus/overview) in Material 3, which calls a menu opened from a text field a menu like any other

## What's missing

- A combo box, a text field that filters its menu as a person types

## Open questions

None.
