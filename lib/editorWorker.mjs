export const REAL_WORKER = '/editor/sw.js';
export const DEMO_WORKER = '/editor/sw.js?demo';

export function editorWorkerUrl(win) {
  return win?.moEditorWorker === DEMO_WORKER ? DEMO_WORKER : REAL_WORKER;
}
