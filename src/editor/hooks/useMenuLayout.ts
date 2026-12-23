import { useAtLeast } from './useAtLeast';
import { menuLayout } from '../../../lib/menu-layout.mjs';

export function useMenuLayout() {
  const medium = useAtLeast('medium');
  const expanded = useAtLeast('expanded');
  return menuLayout(expanded ? 'expanded' : medium ? 'medium' : 'compact');
}
