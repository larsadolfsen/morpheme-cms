const LONGEST_TURN_MS = 30_000;
const LONGEST_SILENCE_MS = 1_000;
const LOOK_AGAIN_MS = 20;
/** @type {Set<{ line: string, until: number }>} */
const places = new Set();

/** @template T @param {string} line @param {number} atOnce @param {() => Promise<T>} work @returns {Promise<T>} */
export async function inTurn(line, atOnce, work) {
  const place = { line, until: 0 };
  const keep = () => (place.until = Date.now() + LONGEST_SILENCE_MS);
  const hasTurn = () => {
    keep();
    places.add(place);
    let ahead = 0;
    for (const other of places) {
      if (other === place) break;
      if (other.until < Date.now()) places.delete(other);
      else if (other.line === line && ++ahead === atOnce) return false;
    }
    return true;
  };
  while (!hasTurn()) await new Promise((resolve) => setTimeout(resolve, LOOK_AGAIN_MS));
  const end = Date.now() + LONGEST_TURN_MS;
  const keeping = setInterval(() => (Date.now() < end ? keep() : clearInterval(keeping)), LONGEST_SILENCE_MS / 5);
  try {
    return await work();
  } finally {
    clearInterval(keeping);
    places.delete(place);
  }
}
