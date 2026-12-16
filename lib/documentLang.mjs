export function isEditorPath(pathname) {
  return pathname === '/editor' || String(pathname).startsWith('/editor/');
}

export function setEditorDocumentLang(doc, pathname, locale) {
  if (!doc || !isEditorPath(pathname)) return false;
  doc.documentElement.lang = locale;
  return true;
}
