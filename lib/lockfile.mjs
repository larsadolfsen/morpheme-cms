import { satisfies, Unsupported } from './range.mjs';

export class NeedsNpm extends Error {}

const OWN_DEPENDENCIES = ['dependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies'];
const INSTALL_SCRIPTS = ['preinstall', 'install', 'postinstall'];

function sortedWith(object, key, value) {
  const all = { ...object, [key]: value };
  return Object.fromEntries(
    Object.keys(all)
      .sort((a, b) => a.localeCompare(b, 'en'))
      .map((k) => [k, all[k]]),
  );
}

function packagesWith(packages, key, entry) {
  if (key in packages) return { ...packages, [key]: entry };
  const out = {};
  let placed = false;
  for (const [k, v] of Object.entries(packages)) {
    if (!placed && k !== '' && k.localeCompare(key, 'en') > 0) {
      out[key] = entry;
      placed = true;
    }
    out[k] = v;
  }
  if (!placed) out[key] = entry;
  return out;
}

function binOf(manifest) {
  const bin = typeof manifest.bin === 'string' ? { [manifest.name.split('/').pop()]: manifest.bin } : manifest.bin;
  if (!bin || typeof bin !== 'object') return undefined;
  return Object.fromEntries(Object.entries(bin).map(([k, v]) => [k, String(v).replace(/^(\.\/)+/, '')]));
}

function peerProblem(manifest, packages) {
  const optional = manifest.peerDependenciesMeta ?? {};
  for (const [peer, range] of Object.entries(manifest.peerDependencies ?? {})) {
    const have = packages[`node_modules/${peer}`]?.version;
    if (!have) {
      if (optional[peer]?.optional) continue;
      return `${manifest.name} ${manifest.version} needs ${peer} ${range}, which the site does not have.`;
    }
    try {
      if (!satisfies(have, range)) return `${manifest.name} ${manifest.version} needs ${peer} ${range}; the site has ${have}.`;
    } catch (e) {
      if (e instanceof Unsupported)
        return `${manifest.name} ${manifest.version} needs ${peer} ${range}, which cannot be checked without npm.`;
      throw e;
    }
  }
  return null;
}

export function addToLock(packageJson, lock, manifest) {
  if (lock.lockfileVersion !== 3 || !lock.packages?.[''])
    throw new NeedsNpm('package-lock.json is not in the format npm 9 and newer writes.');
  const { name, version, dist } = manifest;
  if (!dist?.tarball || !/^sha512-/.test(dist.integrity ?? '')) throw new NeedsNpm(`${name} ${version} has no checksum.`);
  for (const field of OWN_DEPENDENCIES) {
    const value = manifest[field];
    if (value && (Array.isArray(value) ? value.length : Object.keys(value).length)) throw new NeedsNpm(`${name} ${version} has ${field}.`);
  }
  if (INSTALL_SCRIPTS.some((s) => manifest.scripts?.[s])) throw new NeedsNpm(`${name} ${version} has scripts that run on install.`);
  const key = `node_modules/${name}`;
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path !== '' && path !== key && (path.endsWith(`/${key}`) || entry.dependencies?.[name] || entry.peerDependencies?.[name]))
      throw new NeedsNpm(`${name} is also used by ${path.slice('node_modules/'.length)}.`);
  }
  const problem = peerProblem(manifest, lock.packages);
  if (problem) throw new NeedsNpm(problem);

  const entry = { version, resolved: dist.tarball, integrity: dist.integrity };
  if (manifest.license) entry.license = manifest.license;
  const bin = binOf(manifest);
  if (bin) entry.bin = bin;
  for (const field of ['engines', 'funding', 'peerDependencies', 'peerDependenciesMeta'])
    if (manifest[field]) entry[field] = manifest[field];

  const root = lock.packages[''];
  const packages = packagesWith(lock.packages, key, entry);
  packages[''] = { ...root, dependencies: sortedWith(root.dependencies ?? {}, name, version) };
  return {
    packageJson: { ...packageJson, dependencies: sortedWith(packageJson.dependencies ?? {}, name, version) },
    lock: { ...lock, packages },
  };
}

function without(object, key) {
  if (!object || !(key in object)) return object;
  const { [key]: _, ...rest } = object;
  return rest;
}

export function removeFromLock(packageJson, lock, name) {
  if (lock.lockfileVersion !== 3 || !lock.packages?.[''])
    throw new NeedsNpm('package-lock.json is not in the format npm 9 and newer writes.');
  const key = `node_modules/${name}`;
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path === '' || path === key) continue;
    if (path.endsWith(`/${key}`) || entry.dependencies?.[name] || entry.peerDependencies?.[name])
      throw new NeedsNpm(`${name} bruges stadig af ${path.slice('node_modules/'.length)}.`);
  }
  const root = lock.packages[''];
  const packages = { ...without(lock.packages, key) };
  packages[''] = { ...root, dependencies: without(root.dependencies, name) };
  if (!packages[''].dependencies) delete packages[''].dependencies;
  const out = { ...packageJson };
  if (packageJson.dependencies) out.dependencies = without(packageJson.dependencies, name);
  return { packageJson: out, lock: { ...lock, packages } };
}
