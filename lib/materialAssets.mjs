const PREFIX = '/node_modules/@material-symbols/svg-400/outlined/';
const NAME = /^[a-z0-9][a-z0-9_-]*$/;

/** @type {Map<string, Promise<Record<string, string>>>} */
const shards = new Map();

const shardOf = (assets, origin, first) => {
  if (!shards.has(first))
    shards.set(
      first,
      assets
        .fetch(new Request(new URL(`/_icons/${first}.json`, origin)))
        .then((res) => (res.ok ? res.json() : {}))
        .catch(() => ({})),
    );
  return shards.get(first);
};

/**
 * Fills `table` (the object `virtual:material-symbols-ssr` is: `/node_modules/@material-symbols/svg-400/outlined/<name>.svg` to the file's
 * text) with the icons these names need, from the build's `_icons/<first character>.json` in the static assets. A Worker holds none of
 * Material Symbols itself; a name that is not there stays missing, as it is for any unknown icon.
 * @param {{ fetch: (request: Request) => Promise<Response> }} assets @param {string} origin
 * @param {Iterable<string>} names the icon names, `-fill` included @param {Record<string, string>} table
 */
export async function loadIcons(assets, origin, names, table) {
  const wanted = [...new Set(names)].filter((name) => NAME.test(name) && !table[`${PREFIX}${name}.svg`]);
  await Promise.all(
    [...new Set(wanted.map((name) => name[0]))].map(async (first) => {
      const shard = await shardOf(assets, origin, first);
      for (const name of wanted) if (name[0] === first && shard[name]) table[`${PREFIX}${name}.svg`] = shard[name];
    }),
  );
}
