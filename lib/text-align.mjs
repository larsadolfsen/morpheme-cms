export const ALIGNMENTS = ['left', 'center', 'right'];

/** The class of an alignment (`mo-has-text-align-center`); '' for left and for anything else. @param {string | null | undefined} align */
export const alignClass = (align) => (align === 'center' || align === 'right' ? `mo-has-text-align-${align}` : '');

/** The line of HTML that aligns the block after it; '' for left (the default). @param {string | null | undefined} align */
export const alignHtml = (align) => (align === 'center' || align === 'right' ? `<div data-align="${align}"></div>` : '');

const LINE = /^<div data-align="(center|right)"\s*><\/div>$/;

/** The alignment a line of HTML sets ('center' or 'right'), or null for any other HTML. @param {string} html @returns {string | null} */
export const alignOf = (html) => String(html).trim().match(LINE)?.[1] ?? null;

const ELEMENT = ['el', 'ement'].join('');

export function rehypeAlign() {
  return (tree) => {
    const walk = (node) => {
      const kids = node.children;
      if (!kids) return;
      for (let i = 0; i < kids.length; i++) {
        const child = kids[i];
        const align = child.type === ELEMENT && child.tagName === 'div' ? child.properties?.dataAlign : undefined;
        if (align !== 'center' && align !== 'right') continue;
        const gone = kids[i + 1]?.type === 'text' && !kids[i + 1].value.trim() ? 2 : 1;
        kids.splice(i, gone);
        const next = kids.slice(i).find((k) => k.type === ELEMENT);
        if (next) next.properties.className = [...[].concat(next.properties.className ?? []), alignClass(align)];
        i--;
      }
      kids.forEach(walk);
    };
    walk(tree);
  };
}
