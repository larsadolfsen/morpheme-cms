const KEY = 'editor-copied-blocks';

/** Copied blocks: their lines, as the clipboard has them, and the stored rows of the blocks, what is inside them, and their media. */
export type CopiedBlocks = { text: string; rows: Record<string, any>[] };

export const copiedBlocks = (): CopiedBlocks | null => JSON.parse(localStorage.getItem(KEY) ?? 'null');

export const keepCopied = (copied: CopiedBlocks) => localStorage.setItem(KEY, JSON.stringify(copied));

export const forgetCopied = () => localStorage.removeItem(KEY);
