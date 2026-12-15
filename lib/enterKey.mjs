export function isActionEnter(event) {
  if (event.key !== 'Enter') return false;
  const native = event.nativeEvent ?? event;
  return !native.isComposing && native.keyCode !== 229;
}
