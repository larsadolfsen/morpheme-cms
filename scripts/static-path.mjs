import { resolve, sep } from 'node:path';

export function pathInside(root, address) {
  const base = resolve(root);
  let path;
  try {
    path = decodeURIComponent(String(address).split(/[?#]/)[0]);
  } catch {
    return null;
  }
  if (path.includes('\0') || path.includes('\\')) return null;
  const file = resolve(base, `.${path.startsWith('/') ? path : `/${path}`}`);
  if (file !== base && !file.startsWith(base + sep)) return null;
  return file;
}
