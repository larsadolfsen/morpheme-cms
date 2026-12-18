# Single-select list

A single-select list shows a few choices as rows, each with a radio button, and chooses one of them

## Names and values

| Name | Value |
| :--- | :--- |
| Component | `SingleSelectList`, imported from `@theme/ui/SingleSelectList` |
| Class | `mo-list` with `mo-radio-button` in each row |
| Stored | Nothing: the list shows a choice a person makes, and your code saves the value |
| Tokens | `--mo-comp-list-*` and `--mo-comp-radio-button-*` |

A single-select list is for a screen or a part of an app, such as the settings page of an app or a theme. It isn't a block, so it has no `componentType`.

## Props

| Prop | Type | Meaning |
| :--- | :--- | :--- |
| `label` | `string` | The name of the choice, for people who use a screen reader |
| `items` | `SingleSelectItem[]` | The choices |
| `value` | `string` | The `value` of the chosen row |
| `onChange` | `(value: string) => void` | Called when a person chooses another row |
| `className` | `string` | An extra class for the `ul` |

Each `SingleSelectItem` has a `value` and a `headline`. It can also have `supporting` text, `trailing` content such as a small preview, `lines` for rows with three lines of text, and `disabled`.

## HTML

The list is a `ul` with the `radiogroup` role, and each `li` has the `presentation` role so the radio buttons are its only members. Each row is a native radio button, and the chosen row is also drawn selected. The `id` values come from `useId` and are made up here:

```html
<ul class="mo-list mo-is-not-prose mo-is-segmented" role="radiogroup" aria-label="Motion">
  <li role="presentation">
    <div class="mo-list__item-container mo-list__item-two-line mo-list__item-with-control">
      <span class="mo-list__item-control">
        <label class="mo-radio-button">
          <span class="mo-radio-button__box">
            <input type="radio" class="mo-radio-button__input" id="standard-control" name="motion" value="standard" aria-labelledby="standard-headline" aria-describedby="standard-supporting">
          </span>
          <span class="mo-radio-button__text"><span class="mo-radio-button__label"></span></span>
        </label>
      </span>
      <label for="standard-control" class="mo-list__item-content">
        <span id="standard-headline" class="mo-list__item-headline">Standard</span>
        <span id="standard-supporting" class="mo-list__item-supporting">Calm movement</span>
      </label>
    </div>
  </li>
  <li role="presentation">
    <div class="mo-list__item-container mo-list__item-two-line mo-list__item-selected mo-list__item-with-control">
      <span class="mo-list__item-control">
        <label class="mo-radio-button">
          <span class="mo-radio-button__box">
            <input type="radio" class="mo-radio-button__input" id="expressive-control" name="motion" value="expressive" checked aria-labelledby="expressive-headline" aria-describedby="expressive-supporting">
          </span>
          <span class="mo-radio-button__text"><span class="mo-radio-button__label"></span></span>
        </label>
      </span>
      <label for="expressive-control" class="mo-list__item-content">
        <span id="expressive-headline" class="mo-list__item-headline">Expressive</span>
        <span id="expressive-supporting" class="mo-list__item-supporting">Springy movement</span>
      </label>
    </div>
  </li>
</ul>
```

## Use it in an app

1. Import `SingleSelectList` from `@theme/ui/SingleSelectList`
2. Keep the chosen `value` in your state, or read it from the saved setting
3. Give each choice a `value` and a `headline`
4. Save in `onChange`. The list shows `value` again after every change, so a choice you don't accept, such as one a person cancels in a dialog, goes back to the chosen row

```tsx
import SingleSelectList from '@theme/ui/SingleSelectList';

<SingleSelectList
  label="Motion"
  value={scheme}
  onChange={(next) => save(next)}
  items={[
    { value: 'standard', headline: 'Standard', supporting: 'Calm movement' },
    { value: 'expressive', headline: 'Expressive', supporting: 'Springy movement' },
  ]}
/>
```

## Tokens

A single-select list adds no tokens. A theme that fills the [list](standard.md#tokens) and [radio button](../radio-button/code.md#tokens) tokens styles it. A chosen row uses the list's selected tokens, `--mo-comp-list-list-item-selected-container-color` and `--mo-comp-list-list-item-selected-label-text-color`.

## Read more

- [List](overview.md), for the list's rows and variants
- [Radio button](../radio-button/overview.md), for the control in each row
- [Accessibility](accessibility.md), for what a list's markup guarantees
- [Specs](https://m3.material.io/components/lists/specs) and [guidelines](https://m3.material.io/components/lists/guidelines) of lists in Material 3, for selection modes and the selected state

## What's missing

- The keys and roles of a single-select list, in the [accessibility](accessibility.md) page, which still says a list draws no selection

## Open questions

None.
