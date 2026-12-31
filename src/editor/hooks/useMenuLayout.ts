import { useAtLeast } from './useAtLeast';
import { usePanelOpen } from '../shell/sidePanel';
import { menuLayout } from '../../../lib/menu-layout.mjs';

export function useMenuLayout() {
  const medium = useAtLeast('medium');
  const expanded = useAtLeast('expanded');
  const large = useAtLeast('large');
  const panel = usePanelOpen();
  return menuLayout(expanded && (large || !panel) ? 'expanded' : medium ? 'medium' : 'compact');
}
