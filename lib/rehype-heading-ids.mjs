import Slugger from 'github-slugger';

const CODE = new Set(['code', 'pre']);

/** The text of a heading as Astro's Markdown processor reads it for its slug.
 * @param {any} node @param {any} parent */
function textOf(node, parent) {
  if (node.type === 'element') return node.children.map((child) => textOf(child, node)).join('');
  if (node.type === 'raw' && /^\n?<.*>\n?$/.test(node.value)) return '';
  if (node.type !== 'text' && node.type !== 'raw') return '';
  return CODE.has(parent.tagName) ? node.value : node.value.replace(/\{/g, '${');
}

/** An `id` for each heading that has none: its text, as a slug, the way Astro's Markdown processor makes it, which a link to a
 * heading depends on. (`@astrojs/markdown-remark` carries every code highlighter, so a Worker can't import its own.) */
export function rehypeHeadingIds() {
  return (tree) => {
    const slugger = new Slugger();
    const walk = (node) => {
      if (node.type === 'element' && /^h[0-6]$/.test(node.tagName)) {
        node.properties ||= {};
        if (typeof node.properties.id !== 'string') node.properties.id = slugger.slug(textOf(node, null));
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
