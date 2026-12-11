# Button group guidelines

Use a button group for related buttons that belong together, and choose the variant by how the buttons behave when they're selected.

Each section says which part of the [Guidelines tab on m3.material.io](https://m3.material.io/components/button-groups/guidelines) it comes from. A statement marked Morpheme is Morpheme's own, not the tab's.

## For writers

From **Usage**: button groups add more expression to a product. Mix and match the different button variants, widths and colors to emphasize what's important, and to visually group related buttons.

Morpheme:

- A `buttons` list is one button group. Put the buttons that belong together in one list, and use a second `ItemList` for a different group. The tab says multiple button groups can be stacked to keep items close together, and that button groups don't interact vertically (Adaptive design, Resizing).
- Every item is a link. Give each one a `name` that says where it goes, and a `url`. See [Specs](specs.md#what-it-reads).
- A writer can't choose the variant, the size, the color style or the shape. The theme chooses them, so a writer can't mix them. See [Overview](overview.md#variants).

## For theme makers

### Standard button groups

From **Usage**:

- By default, all buttons in a standard group should be the same size (XS to XL) and shape (round or square).
- Only use multiple sizes in a group for hero moments. Avoid mixing sizes frequently.
- Only use a different shape in a group when a button is selected, or to add meaning or contrast.
- Do: use the same shapes for buttons in a group, but change other properties like width and color.
- Caution: reserve shape differences in button groups for key interactions.

From **Anatomy**, "Container": the standard button group container has padding between buttons so they can animate width and shape without disrupting the product layout. The standard button group hugs the width of the buttons inside.

### Connected button groups

From **Usage**:

- Connected button groups help people select options, switch views or sort elements in a page. They behave similarly to standard groups, except they don't affect adjacent buttons.
- Connected groups should replace the baseline segmented button, which is no longer recommended.
- Use connected button groups when the button content is related, and buttons can be selected. Closely related actions work well in a connected button group.
- Connected button groups should be used for single or multi-select patterns that use toggle buttons. Avoid using a connected group when none of the buttons can be toggled.
- The tab's Don't caption is "Don't mix color styles in connected button groups". Its prose adds: "Avoid mixing color styles in connected button groups; it can make selection and emphasis unclear."

From **Anatomy**, "Container": the connected button group should span the width of the page or surface it's placed on, increasing the button widths inside. In larger windows, consider adding a maximum width to the connected group to avoid it growing too wide.

Morpheme: the buttons the `buttons` view draws are links, and none of them can be toggled. The point above about avoiding a connected group when none of the buttons can be toggled therefore applies to this view. This is inferred, not the tab's statement. It is why the base theme draws the standard variant.

### Behavior

From **Behavior**:

- Pressed: when a button is pressed, it changes width and shape. In a standard button group, pressing a button also affects the width of adjacent buttons. In a connected button group, only the shape of the pressed button changes.
- Selected: a selected button should change shape from round to square, or square to round.

### Adaptive design

From **Adaptive design**:

- Resizing: button groups should move through layouts together in a single line. They shouldn't wrap to a second line.
- Button groups and individual buttons can be set to fixed or flexible resizing. Fixed means manually defining the button width (narrow to wide), size (XS to XL) or padding at each breakpoint. Flexible means automatically increasing or decreasing the width of buttons and the button group. Button groups grow until all flexible buttons are at their largest width.
- If adjusting button width manually, avoid stretching icon buttons beyond the wide setting.
- In compact windows, consider using smaller, narrower buttons so all buttons in the button group can fit. In large and extra large windows, consider using larger, wider buttons to better fill in the available space.
- When scaling to larger breakpoints, make sure that the visual hierarchy of each button is preserved using qualities like color and size. For example, the primary action should remain the largest, widest or most visually prominent button at all breakpoints.
- Presentation: buttons at the trailing edge of the button group can be customized to collapse into an overflow menu at smaller breakpoints, and become visible again at larger sizes. Place the overflow menu at the trailing end of the group. Buttons outside the group aren't affected by button group behavior.

Morpheme: the `buttons` view stores no overflow menu and no hierarchy between its buttons, so it draws none. See [Specs](specs.md#what-it-reads).
