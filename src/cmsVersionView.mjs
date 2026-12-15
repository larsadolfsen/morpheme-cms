export function shortVersion(version) {
  const match = /^(\d+\.\d+\.\d+-[a-z]+)-\d+$/.exec(version);
  return match ? match[1] : version;
}
