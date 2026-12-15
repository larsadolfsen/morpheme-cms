import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { editorVersion } from '@morphemecms/cms/site/editor-version.mjs';
import pkg from '../../package.json';
import { APP_APIS, THEME_API } from '../../lib/contracts.mjs';
import { BUILD_SETTINGS_PATH, readBuildSettings } from '../../lib/build-settings.mjs';

const SETTINGS = path.resolve(BUILD_SETTINGS_PATH);

function paidBuilds() {
  try {
    return readBuildSettings(JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))).paidBuilds;
  } catch {
    return readBuildSettings(undefined).paidBuilds;
  }
}

function installs() {
  try {
    const file = JSON.parse(fs.readFileSync(path.resolve('.morpheme/build-installs.json'), 'utf8'));
    return file.installs.map(({ kind, id, version }) => ({ kind, id, version }));
  } catch {
    return [];
  }
}

function head() {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

export function GET() {
  return new Response(
    JSON.stringify({
      commit: process.env.WORKERS_CI_COMMIT_SHA || head(),
      editor: editorVersion(),
      cms: pkg.version,
      contracts: { theme: THEME_API, apps: [...APP_APIS] },
      installs: installs(),
      builtAt: new Date().toISOString(),
      paidBuilds: paidBuilds(),
    }),
  );
}
