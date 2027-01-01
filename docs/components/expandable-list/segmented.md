# Segmented expandable list

A segmented expandable list block, with `componentType: SegmentedExpandableList`, shows each entry as a row on its own rounded surface, with a small gap between rows

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `SegmentedExpandableList` |
| Class | `mo-list mo-list--expand mo-list--segmented` |
| Tokens | `--mo-comp-list-expand-*`<br>Row color: `--mo-comp-list-list-item-segmented-container-color` |

## HTML

Each row is a native `details` with a `summary`, on a surface of its own, and the `ul` has `mo-list--segmented`. This example has `singleOpen` set to `true`, so its rows share one `name`:

```html
<ul class="mo-list mo-list--expand mo-list--segmented mo-block-accordion">
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Can I use my own domain?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
        </div>
      </div>
    </details>
  </li>
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Is there a free plan?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. One site with a Morpheme address is free.</p>
        </div>
      </div>
    </details>
  </li>
</ul>
```

## Tokens

It has no tokens of its own. Its rows take their color from `--mo-comp-list-list-item-segmented-container-color`, like a [segmented list](../list/segmented.md#tokens), and the rest from the List - Expand tokens:

```css
.mo-block-accordion {
  border-radius: var(--mo-comp-list-expand-container-shape);
}

.mo-block-accordion .mo-list__item-expand[open] {
  background-color: var(--mo-comp-list-expand-expanded-list-item-container-color);
}

.mo-block-accordion .mo-list__item-expand[open] .mo-list__item-expand-icon {
  background-color: var(--mo-comp-list-expand-expanded-list-item-trailing-icon-container-color);
}
```

## Read more

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [Expandable list](overview.md), for where it's used, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/lists/specs) and [Guidelines](https://m3.material.io/components/lists/guidelines) of lists in Material 3

## What's missing

None.

## Open questions

None.
