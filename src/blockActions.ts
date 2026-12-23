import { actions } from './editor/data/settings/actions';
import { BLOCK_TOOL_ORDER, blockBar, type BlockBarState } from './blockBar';
import { blockActionsOf } from './blockActionList';

export function watchBlockActions(): () => void {
  let dispose: (() => void) | null = null;
  let last: BlockBarState | null | undefined;
  const sync = () => {
    const state = blockBar.get();
    if (state === last) return;
    last = state;
    dispose?.();
    dispose = null;
    if (!state) return;
    const list = blockActionsOf(state, BLOCK_TOOL_ORDER).filter((a) => !actions.get(a.id));
    if (list.length) dispose = actions.register(list);
  };
  const off = blockBar.subscribe(sync);
  sync();
  return () => {
    off();
    dispose?.();
    dispose = null;
  };
}
