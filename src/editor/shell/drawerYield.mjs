export function drawerShown(remembered, panelOpen, large, reopened) {
  if (!remembered && !reopened) return false;
  if (panelOpen && !large && !reopened) return false;
  return true;
}
