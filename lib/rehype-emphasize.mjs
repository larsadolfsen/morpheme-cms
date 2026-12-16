export const EMPHASIZE = 'emphasize';

const ELEMENT = 'el\u0065ment';

export function rehypeEmphasize() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === ELEMENT && node.tagName === 'strong') {
        const names = [].concat(node.properties.className ?? []);
        if (!names.includes(EMPHASIZE)) node.properties.className = [...names, EMPHASIZE];
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
