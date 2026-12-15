export function busyFor(running, id, action) {
  return !!running && !running.asking && running.id === id && running.action === action;
}
