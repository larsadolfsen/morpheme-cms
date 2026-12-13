const DIVIDER = 'mo-divider';

const ELEMENT = 'element';

/** The rehype plugin: Material 3's divider class on every <hr>, its own classes kept. */
export function rehypeDivider() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === ELEMENT && node.tagName === 'hr') {
        const names = [].concat(node.properties.className ?? []);
        if (!names.includes(DIVIDER)) node.properties.className = [...names, DIVIDER];
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
