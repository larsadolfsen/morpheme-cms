import { blockHtml, HTML } from './blocks.mjs';

/** A fenced `html live` block is shown as the HTML block it describes, then as its source; any other fence stays as written. */
export function remarkLiveExamples() {
  return (tree) => {
    tree.children = tree.children.flatMap((node) =>
      node.type === 'code' && node.lang === 'html' && node.meta?.split(/\s+/).includes('live')
        ? [
            { type: 'html', value: blockHtml(HTML, { code: node.value }) },
            { ...node, meta: null },
          ]
        : [node],
    );
  };
}
