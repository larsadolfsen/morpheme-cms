const ELEMENT = 'el\u0065ment';

const isBox = (node) => node.type === ELEMENT && node.tagName === 'input' && node.properties?.type === 'checkbox';

const textOf = (node) => (node.type === 'text' ? node.value : isBox(node) ? '' : (node.children ?? []).map(textOf).join(''));

export function rehypeChecklistNames() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === ELEMENT && node.tagName === 'li') {
        const boxes = [];
        const find = (n) => {
          if (isBox(n)) boxes.push(n);
          else if (!(n.type === ELEMENT && (n.tagName === 'ul' || n.tagName === 'ol'))) n.children?.forEach(find);
        };
        node.children?.forEach(find);
        if (boxes.length === 1 && !boxes[0].properties.ariaLabel) {
          const own = {
            ...node,
            children: node.children.filter((n) => !(n.type === ELEMENT && (n.tagName === 'ul' || n.tagName === 'ol'))),
          };
          const name = textOf(own).replace(/\s+/g, ' ').trim();
          if (name) boxes[0].properties.ariaLabel = name;
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
