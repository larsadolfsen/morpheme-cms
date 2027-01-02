export function sheetLook(step, pane, modal = false) {
  if (step === 'fields' && pane && modal) return 'modal';
  if (step === 'fields' || step === 'section') return pane ? 'side-sheet' : 'subpage';
  if (step === 'row') return pane ? 'side-sheet' : 'sheet';
  return 'sheet';
}

export function inPanel(step, pane) {
  return sheetLook(step, pane) === 'side-sheet';
}

export function liveSheet(step, pane) {
  return inPanel(step, pane);
}

export function editsInPanel(pane, hasFields) {
  return hasFields && inPanel('fields', pane);
}
