import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { dev } from 'astro';

const options = { port: { type: 'string' }, open: { type: 'boolean' }, force: { type: 'boolean' } };

/** @returns {{ port?: string, open?: boolean, force?: boolean }} */
function flags() {
  try {
    return parseArgs({ options }).values;
  } catch {
    console.error('morpheme dev takes --port <number>, --open and --force. It answers on this computer only, so there is no --host.');
    process.exit(1);
  }
}

const { port, open, force } = flags();
await import('./setup.mjs');
await dev({
  configFile: relative(process.cwd(), fileURLToPath(new URL('devConfig.mjs', import.meta.url))),
  force,
  server: { host: '127.0.0.1', open, port: port && Number(port), headers: { 'X-Frame-Options': 'SAMEORIGIN' } },
});
