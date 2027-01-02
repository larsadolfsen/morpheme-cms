# Card

The markup, classes, and tokens of a card, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-cards` on the list, and on each card: Elevated card: `mo-card mo-card--elevated`<br>Filled card: `mo-card mo-card--filled`<br>Outlined card: `mo-card mo-card--outlined`<br>Plain card: `mo-card mo-card--plain` |
| Variant classes | `mo-card--media-leading` and `mo-card--media-trailing`, for [media at the side](data.md#media-at-the-side)<br>`mo-card--selectable`, on the element around a [card that can be selected](#let-people-select-cards) |
| Tokens | `--mo-comp-elevated-card-*`, `--mo-comp-filled-card-*`, `--mo-comp-outlined-card-*`, `--mo-comp-plain-card-*`<br>Default width in grid columns: `--mo-comp-card-column-span` |

## Markup

A card is a link or a container:

- **Link:** a card with a `url` is an `a` element, and the whole card opens the page
- **Container:** a card without a `url` is a `div`, and holds its own buttons
- **Action area:** when the block has `moreText`, a card is never a link. It's a `div` with a text button at its end that opens the `url`
- **Detail view:** a card with a `text` is an `a` element to the entry's `url`, and a script opens that page's main content in a dialog. See [Detail view markup](#detail-view-markup)

The cards are items of a `ul`, named by the heading right above the block:

```html
<h2 id="features">Features</h2>
<ul class="mo-block-cards" aria-labelledby="features">
  <li>
    <a class="mo-card mo-card--outlined mo-block-cards__card" href="/speed/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Fast</div>
        <div class="mo-card__supporting">Pages are served from the edge.</div>
      </div>
    </a>
  </li>
</ul>
```

A card in a block with `moreText` set to "Read more":

```html
<li>
  <div class="mo-card mo-card--outlined mo-block-cards__card">
    <div class="mo-card__body">
      <div class="mo-card__headline">Fast</div>
      <div class="mo-card__supporting">Pages are served from the edge.</div>
    </div>
    <div class="mo-card__actions">
      <a class="mo-button mo-button--text" href="/speed/">Read more</a>
    </div>
  </div>
</li>
```

Each variant page has the full markup and the tokens a theme fills.

### Detail view markup

A card with a `text` is a link to the entry's `url`, so it works without JavaScript. With JavaScript, choosing it loads the main content of that page and shows it in the block's one `dialog`. The dialog sits after the list and is empty until a card fills it, so the page holds no copy of any long text:

```html
<h2 id="features">Features</h2>
<ul class="mo-block-cards" aria-labelledby="features">
  <li>
    <a class="mo-outlined-card mo-block-cards__card" href="/features/safe/" aria-haspopup="dialog">
      <div class="mo-outlined-card__body">
        <div class="mo-outlined-card__headline">Safe</div>
        <div class="mo-outlined-card__supporting">There's no plugin to attack.</div>
      </div>
    </a>
  </li>
</ul>
<dialog id="b4m9-detail" class="mo-full-screen-dialog mo-block-cards__detail" aria-labelledby="b4m9-detail-title">
  <header class="mo-dialog__header">
    <button type="button" class="mo-icon-button mo-is-standard" command="close" commandfor="b4m9-detail" aria-label="Close">
      <svg aria-hidden="true">…</svg>
    </button>
    <h1 id="b4m9-detail-title" class="mo-dialog__headline"></h1>
  </header>
  <div class="mo-block-cards__detail-text"></div>
</dialog>
```

- **Opening:** the script that does this is the card's [behavior](../../develop/layers.md#behaviors). It finds the cards with `aria-haspopup="dialog"`, loads the `href` on a click, puts the page's headline in the heading and its main content in the text, and calls `showModal()`. A click with a modifier key, like opening in a new tab, follows the link
- **Breakpoint:** the dialog is a full-screen dialog at the compact breakpoint and a [basic dialog](../dialog/basic.md) from the medium breakpoint up, with a body that scrolls inside it
- **Supporting text:** the block's `supportingTextLines` is set on the block as `--mo-comp-card-supporting-text-lines`, and the supporting text reads it as its `line-clamp`. The default is `2`, and the headline doesn't count. The HTML keeps every line
- **Closing:** a modal `dialog` closes with Escape, and the browser returns focus to the card. The close button uses `command="close"`
- **Older browsers:** invoker commands are newly available, so a page loads the `invokers-polyfill` only when `commandForElement` is missing from `HTMLButtonElement.prototype`

## Use a card in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes, and its CSS is scoped to its own blocks. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Save a block with a card `componentType`, or let the site read one from a content type with `source`. See [Data](data.md)
2. Render each entry with the card's classes, as in the markup above. Render an entry with a `text` as a link to its `url`, with the detail view's dialog after the list
3. Put any extra style in a class of the app's own block, and read only `--mo-` tokens in it

## Use a card in a theme

A theme changes a card by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the variant, from its page
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-outlined-card-container-shape: var(--mo-sys-shape-corner-extra-large);
  --mo-comp-outlined-card-outline-color: var(--mo-sys-color-primary);
}
```

## Build a block on the card

A new block can reuse the card's classes, so every theme styles it. A team member block is an app block that stores people as entries and shows each one as a filled card.

1. Create the app's block folder, `src/apps/team/blocks/team-member/`
2. Store the block as an `ItemList` whose entries are `Person` items. The card reads `name`, `jobTitle`, and `image`, so the role goes in `jobTitle`:

```json
{
  "@type": "ItemList",
  "@id": "t7k2",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e9p1",
      "position": 1,
      "item": {
        "@type": "Person",
        "name": "Ada Lovelace",
        "jobTitle": "Founder",
        "image": { "@id": "m5c8", "description": "Ada Lovelace at her desk" },
        "url": "/team/ada/"
      }
    }
  ]
}
```

3. Render each entry with the filled card's classes, and a class of the block's own for anything extra:

```html
<h2 id="team">Team</h2>
<ul class="mo-block-cards mo-block-team" aria-labelledby="team">
  <li>
    <a class="mo-card mo-card--filled mo-block-cards__card" href="/team/ada/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Ada Lovelace</div>
        <div class="mo-card__supporting mo-block-team__role">Founder</div>
      </div>
    </a>
  </li>
</ul>
```

```css
.mo-block-team__role {
  color: var(--mo-sys-color-on-surface-variant);
}
```

4. Name the layouts the block may go on in the block's folder. See [Where a block may go](../../develop/blocks.md#where-a-block-may-go)

## Let people select cards

A card can show a checkbox, so a person can pick several cards and act on all of them at once. It's an option of the `Card` component for a component with its own code, like [one your app adds](../../apps/components.md#components-from-an-app). A [block](../../develop/blocks.md) has no script, so it never handles the selection itself, and the [Cards block](../../develop/blocks/cards/overview.md) doesn't offer it.

The card takes a `selection`, and draws the checkbox as a round check mark on its top start corner:

| Field | Type | Required | What it does |
| :--- | :--- | :--- | :--- |
| `label` | `string` | yes | The checkbox's name for a screen reader, like the card's headline |
| `checked` | `boolean` | yes | Whether the card is selected |
| `selecting` | `boolean` | yes | Whether anything in the list is selected. Every card then shows its checkbox |
| `onChange` | `() => void` | yes | Runs when a person checks or unchecks the checkbox |

The [Selectable](../../develop/behaviors/selectable.md) behavior keeps track of what is selected, and [Long press](../../develop/behaviors/long-press.md) starts a selection on touch:

1. Call `useSelection` once for the list, with the keys in display order. Set `spaceStarts`, so Space on a card starts a selection, because the checkbox isn't a tab stop
2. Give each card `as="button"`, so it's a tab stop, and its `selection`, from what `row(key)` returns
3. Spread the rest of what `row(key)` returns on the card. It's the two attributes that let keys and ranges find it
4. Spread the long press on the card. Until something is selected, touch shows no checkbox, so a long press is the way to start
5. Show how many cards are selected, with a way to clear them and the action. See [Selectable](../../develop/behaviors/selectable.md#code)

```tsx
import { useLongPress } from '@theme/behaviors/long-press/longPress';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import Card from '@theme/ui/Card';

function Member({ member, row, onOpen }) {
  const { selectable, selected, selecting, onSelectedChange, onSelectDrag, ...attributes } = row;
  const press = useLongPress(onSelectedChange, selecting, onSelectDrag);
  return (
    <li>
      <Card
        as="button"
        kind="filled"
        media={<img src={member.image} alt="" />}
        headline={member.name}
        selection={{ label: member.name, checked: selected, selecting, onChange: onSelectedChange }}
        {...attributes}
        onClick={() => onOpen(member)}
        {...press}
      />
    </li>
  );
}

function Members({ members, onOpen }) {
  const selection = useSelection({ order: members.map((member) => member.id), spaceStarts: true });
  return (
    <ul className="mo-block-cards">
      {members.map((member) => (
        <Member key={member.id} member={member} row={selection.row(member.id)} onOpen={onOpen} />
      ))}
    </ul>
  );
}
```

- **Which cards:** use it on a card that starts with an image or an icon, because the checkbox sits on top of that corner
- **Not with a link or buttons:** a card with an `href`, `actions`, or a `divider` can't take a `selection`
- **Open and select:** a click or Enter opens the card until something is selected. After that, it selects or unselects the card
- **Without `selected`:** leave that option out, because it draws a check mark of its own

## Override a token for your block

A block can change a card's token for its own cards only. Set the token on the class of the block's outer element, and the cards inside inherit it. Every other card on the site keeps the theme's value.

1. Open a CSS file in the app, like `src/apps/events/styles.css`
2. Set the card's tokens on the block's own class, never on `:root`, `html`, or `body`
3. Point each value at another `--mo-` token, like `var(--mo-sys-color-tertiary-container)`, so themes, dark mode, and the site's own token values still flow through. Use no hard-coded colors, spacing, corner radii, type sizes, elevations, durations, or easing
4. Use only Material 3 token names with the `--mo-` prefix. See [Design tokens](../../foundations/design-tokens.md)

```css
.event-list {
  --mo-comp-filled-card-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

Structural values that aren't design choices stay as they are, like `0`, `auto`, `100%`, `1fr`, and an aspect ratio such as `16 / 9`. When no token fits, define your own custom property in the block's CSS with a short name, like `--mo-gap`, and point it at a system or reference token. The build names it `--mo-app-events-gap`, so another app's `--mo-gap` never clashes with it.

A token set on the block's outer element is inherited by everything inside it, including a block from another app that sits in yours. To change only your own cards, set the token on the card's class instead. The build stops that rule at the boundary of another app's block:

```css
.mo-card--filled {
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

The build adds `:where([data-mo-app="events"])` before the selector, so the rule reaches only the elements inside the app's own blocks. A rule on `:root`, `html`, or `body` is refused.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Apps](../../apps/overview.md), for what an app adds and how its code runs
- [Themes](../../develop/themes.md), for how a theme sets tokens
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/cards/specs) of cards in Material 3

## What's missing

- The file names inside an app's `blocks/<type>/` folder, and how a block declares the layouts it may go on
- How one detail dialog is drawn as a full-screen dialog at the compact breakpoint and as a basic dialog from the medium breakpoint up

## Open questions

None.
