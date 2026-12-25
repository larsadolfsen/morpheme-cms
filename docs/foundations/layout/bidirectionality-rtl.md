# Bidirectionality and RTL

A layout works in left-to-right and right-to-left languages, by mirroring its order and using leading and trailing instead of left and right

- Over 2 billion people read right-to-left languages, like Arabic, Hebrew, Farsi, and Urdu
- Mirror the layout's order, and keep what has a fixed direction
- Write `inline-start` and `inline-end`, never `left` and `right`
- A site's language sets the direction, with `dir` on the page

## Mirroring

Mirroring flips the layout so the reading flow starts at the top right. What sat on the left in a left-to-right layout sits on the right, and its order reverses.

- **Mirrors:** the order of panes, the side a rail sits on, the order of toolbar actions, the position of a badge, a text field's leading and trailing icons, and arrows that point forward or back
- **Doesn't mirror:** things with a fixed direction, like a chart in some languages, a clock, and media controls
- **Names:** Material 3 names parts by their side, leading and trailing, and so does Morpheme

## Text

Text has two parts, and both need care:

- **Alignment:** a right-to-left language aligns text to the right
- **Directionality:** text and other elements flow right to left inside the box

Check text entry, the cursor, punctuation, phone numbers, and URLs, which cause most of the mistakes. An email address always keeps the domain to the right of the username.

## Icons and symbols

Mirror an icon that points a direction, like back, forward, and send. Some icons, like help, mirror only in some languages, like Urdu and Persian. An icon's meaning can also change from one culture to another, so check each one.

## Time

- **Linear:** a linear progress indicator fills from the right in most right-to-left languages, and stays left to right in Hebrew
- **Circular:** a circular progress indicator, a clock, and a refresh icon keep turning clockwise and aren't mirrored
- **Media controls:** the controls and progress of a video or audio player stay left to right
- **12-hour clock:** put AM and PM on the left

## In the layouts

- **Feed:** the grid starts at the right
- **List-detail:** the list is on the right, and the detail is on its left
- **Supporting pane:** the supporting pane sits on the left when it's trailing, and text in it aligns right

## In the components

- **Badge:** sits at the top left of its icon
- **Toolbar:** the order of its actions mirrors, and a floating one puts its FAB on the left
- **App bar:** its layout mirrors, and arrows flip
- **Navigation rail:** sits on the leading edge, on the right, and an expanded or modal rail opens from there. A navigation sidebar block's app bar area, or else its `side`, sets the edge it opens from, as leading or trailing, so it mirrors too
- **Text field:** the leading and trailing icons change sides
- **Chip:** the trailing icon sits at the end of the container, on the left
- **Swipe:** a gesture that reveals an action from the right in a left-to-right language reveals it from the left. Back and swipe-between-tabs mirror as well

## Code

1. Set `dir` and `lang` on the `html` element from the page's `inLanguage`
2. Write layout with logical properties: `margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: start`
3. Place a rail, a supporting pane, or an icon on a leading or trailing side, never a left or a right one
4. Flip a directional icon with `:dir(rtl)`, and leave the rest alone
5. Keep the DOM in reading order, so focus follows the visual order in both directions

```css
.mo-nav-rail__item {
  padding-inline-start: var(--mo-ref-space-200);
}

.mo-back-icon:dir(rtl) {
  transform: scaleX(-1);
}
```

## Example

A page in Arabic, which a theme mirrors without changing a block:

```json
{
  "@type": "WebPage",
  "@id": "p3k8",
  "name": "من نحن",
  "inLanguage": "ar",
  "url": "/about/"
}
```

## Read more

- [Layout overview](layout-overview/overview.md), [Scaffold](scaffold/overview.md), and [Canonical layout examples](canonical-examples/overview.md), for the layouts this mirrors
- [Navigation rail](../../components/navigation-rail/overview.md), for `side`
- [Content design](../content-design.md), for the text a translation changes
- [Bidirectionality and RTL](https://m3.material.io/foundations/layout/bidirectionality-rtl) in Material 3, for usage advice and its Do and Don't pairs

## What's missing

- How a site stores a page's language and direction, and how the `inLanguage` field reaches `dir`
- Which icons have a mirrored version
- The supporting pane's side as leading or trailing, where a layout stores left or right today

## Open questions

None.
