import { $nodeSchema, $useKeymap } from '@milkdown/kit/utils';
import { EYEBROW_CLASS, eyebrowHtml } from '../lib/eyebrow.mjs';
import { enterInLabel } from './eyebrowState.mjs';

/** @type {import('@milkdown/kit/utils').$NodeSchema<'eyebrow'>} */
export const eyebrowSchema = $nodeSchema('eyebrow', () => ({
  group: 'block',
  content: 'text*',
  marks: '',
  defining: true,
  parseDOM: [{ tag: `p.${EYEBROW_CLASS}`, priority: 60 }],
  toDOM: () => ['p', { class: EYEBROW_CLASS }, 0],
  parseMarkdown: {
    match: (node) => node.type === 'eyebrow',
    runner: (state, node, type) => {
      state.openNode(type);
      if (node.value) state.addText(String(node.value));
      state.closeNode();
    },
  },
  toMarkdown: {
    match: (node) => node.type.name === 'eyebrow',
    runner: (state, node) => {
      state.addNode('html', undefined, eyebrowHtml(node.textContent));
    },
  },
}));

export const eyebrowKeymap = $useKeymap('eyebrow', {
  EnterInLabel: { shortcuts: 'Enter', priority: 100, command: () => enterInLabel },
});
