const any = /./;
export const allow = [
  {
    kind: 'undefined-role',
    file: /^theme\/styles\/tokens\/ui\/comp\/(button|icon-button)\.css$/,
    line: /--mo-comp-button-pressed-radius/,
    reason: 'a hook for a theme to set; unset on purpose, so the pressed shape is not drawn (M3 pressed shape)',
  },
  {
    kind: 'fixed-colour',
    file: /^(demo|starter)\/public\/logo\.svg$/,
    line: /prefers-color-scheme/,
    reason: "a site's logo is an image that keeps its own colours, one for light and one for dark",
  },
  {
    kind: 'fixed-colour',
    file: /^theme\/styles\/tokens\/base\/comp\/prose\.css$/,
    line: /--mo-comp-prose-(kbd|kbd-shadows|pre-code|pre-bg):/,
    reason:
      "the plugin's fixed greys for keys and code blocks, the same in light and dark; the move to roles is a later, visible change (plan T13)",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/editor\/styles\/root\.css$/,
    line: /--mo-comp-editor-status-/,
    reason: "PageSpeed's own ratings (good, average, bad)",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/editor\/styles\/root\.css$/,
    line: /--mo-comp-google-/,
    reason: "the search-result preview is Google's own look, light and dark",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/(ui\.tsx$|editor\/screens\/developer\/Parts\.tsx$|editor\/components\/color-picker\/)/,
    line: /linear-gradient|hsl\(\$\{|useState\('#|swatches=|contrast\(|swatchEdge|border-\[rgb\(128/,
    reason: "the colour picker's own gradients, swatches and the text colour on a swatch the owner picked",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/editor-ui\.css$/,
    line: /border: 1px solid rgb\(128 128 128/,
    reason: "a swatch's edge is grey, so a light and a dark colour both show on a light and a dark sheet",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/editor-ui\.css$/,
    line: /border: 3px solid #fff|0 0 0 2px #fff|rgb\(0 0 0 \/ 0\.3\)/,
    reason: "the colour picker's thumb is white with a dark shadow over any colour; a focus ring keeps its light gap (the old ring offset)",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/editor-ui\.css$/,
    line: /background-color: #fff/,
    reason: "the Preview's frame: a page is shown on paper, whatever the editor's colours",
  },
  {
    kind: 'fixed-colour',
    file: /^src\/editor-screens\.css$/,
    line: /background-color: #fff/,
    reason: "the Preview's frame: a page is shown on paper, whatever the editor's colours",
  },
  {
    kind: 'fixed-colour',
    file: /^(lib\/dynamic-colors|defaults\/colors|demo\/src\/site\/colors)\.ts$/,
    line: /#000000|source: '#/,
    reason: "Material's scrim and shadow roles are black, and the seed colour of a scheme",
  },
  {
    kind: 'fixed-colour',
    file: /favicon\.svg$|^src\/editor\/screens\/developer\/examples\.ts$/,
    line: any,
    reason: 'the brand mark and the example image are images, not themed parts',
  },
  {
    kind: 'fixed-colour',
    file: /^theme\/styles\/blocks(\/[a-z-]+)?\.css$/,
    line: /mask-?[iI]mage|0 0 #0000/,
    reason: 'a mask fades by alpha only; #000 is its opaque stop; #0000 is no shadow',
  },
  {
    kind: 'fixed-colour',
    file: /^theme\/styles\/blocks(\/[a-z-]+)?\.css$/,
    line: /mo-block-video__facade|^\s*(background: #000|color: #fff|background: linear-gradient\(to bottom, rgb|filter: drop-shadow|text-shadow)/,
    reason: 'the video still: white title and play button over a black shade on an image, whatever the theme',
  },
  { kind: 'fixed-colour', file: /^(src\/i18n\/|lib\/hooks\.ts)/, line: any, reason: 'a text that names a colour' },
  {
    kind: 'fixed-colour',
    file: /^theme\/styles\/(base|global|ui|cards|tokens\/[a-z]+\/[a-z-]+)\.css$/,
    line: /^\s*(--mo-sys-elevation-level0-shadow: 0 0 #0000|.*\(0 0 #0000)|0 0 #0000/,
    reason: 'no shadow',
  },
  {
    kind: 'fixed-colour',
    file: /^theme\/styles\/tokens\/[a-z]+\/registry\.css$/,
    line: /^\s*initial-value: /,
    reason: 'the default of a registered colour token: a literal, so a faulty theme value falls back to it',
  },
  {
    kind: 'fixed-colour',
    file: /^theme\/styles\/(global|tokens\/material\/comp\/badge)\.css$/,
    line: /--mo-comp-badge-(ok|minor|major)/,
    reason: 'status badges: Material 3 has no success or warning role',
  },
  {
    kind: 'state-layer',
    file: /^theme\/styles\/tokens\/material\/comp\/bottom-sheet\.css$/,
    line: /drag-handle-color/,
    reason:
      "the sheet's drag handle in on-surface-variant at 40%, M3's `sheet.bottom.docked.drag-handle.opacity`: a handle, not a state layer (its name says drag)",
  },
  {
    kind: 'state-layer',
    file: /^src\/pagePreview\.tsx$/,
    line: /outline: 2px dotted/,
    reason: 'an outline hint in the Preview, not a state layer',
  },
];
