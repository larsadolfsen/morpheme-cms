#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const COMMANDS = {
  images: ['responsive-images', 'video-thumbnails'],
  dev: ['dev'],
  setup: ['setup'],
  export: ['export'],
  import: ['import'],
  'after-build': ['scheduled-list', 'link-counts', 'page-colors'],
  'ci-build': ['ci-build'],
  'check:content': ['check-content'],
  'check:editor': ['editor-roundtrip'],
  'check:worker': [
    'check-worker',
    'check-consent',
    'check-dashboard',
    'check-settings',
    'check-cms-update',
    'check-release-post',
    'check-store',
    'check-store-connection',
  ],
  'check:screens': ['editor-screens'],
  'check:preview': ['check-preview'],
  'check:themes': ['check-themes'],
  accessibility: ['accessibility'],
  'check:contrast': ['check-contrast'],
  'check:demo': ['check-demo'],
  'compare-html': ['compare-html'],
  'app-workers': ['app-workers'],
  'app-screenshots': ['app-screenshots'],
  'theme-screenshots': ['theme-screenshots'],
  'editor-icons': ['editor-icons'],
  locale: ['locale'],
};

const QUIET = new Set(['check-consent', 'check-store-connection', 'dev', 'setup', 'export', 'import']);

const [command, ...args] = process.argv.slice(2);
if (!COMMANDS[command]) {
  console.error(`Brug: morpheme <kommando> […], hvor kommandoen er en af: ${Object.keys(COMMANDS).join(', ')}.`);
  process.exit(1);
}
for (const script of COMMANDS[command]) {
  const file = fileURLToPath(new URL(`../scripts/${script}.mjs`, import.meta.url));
  const child = spawn(process.execPath, [...(QUIET.has(script) ? ['--no-warnings'] : []), file, ...args], { stdio: 'inherit' });
  const stop = (signal) => child.kill(signal);
  process.on('SIGINT', stop).on('SIGTERM', stop);
  const [status] = await once(child, 'exit');
  process.off('SIGINT', stop).off('SIGTERM', stop);
  if (status !== 0) process.exit(status ?? 1);
}
