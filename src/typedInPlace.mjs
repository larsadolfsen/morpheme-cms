/** @param {{ inline?: unknown, inlineView?: unknown } | undefined | null} block */
export const typedInPlace = (block) => !!block?.inline && !!block.inlineView;
