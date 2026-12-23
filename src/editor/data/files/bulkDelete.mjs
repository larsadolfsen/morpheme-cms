export function bulkDeletion(files, reasonFor) {
  const changes = [];
  const kept = [];
  for (const file of files) {
    const reason = reasonFor(file);
    if (reason) kept.push({ file, reason });
    else changes.push({ path: file.path, content: null, oid: file.oid });
  }
  return { changes, kept };
}
