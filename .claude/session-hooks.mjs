#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { FOLDERS } from '../scripts/check-web.mjs';

const run = (command, args) => {
  try {
    return execFileSync(command, args, { encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

const skillFile = (input) => join(tmpdir(), 'morpheme-skills', `${input.session_id}-${input.agent_id ?? 'main'}`);

const start = (input) => {
  if (input.source === 'compact' || input.source === 'clear') rmSync(skillFile(input), { force: true });
  const fetched = run('git', ['fetch', '--quiet', 'origin']) !== null;
  const branch = run('git', ['branch', '--show-current']) || 'detached HEAD';
  const [behind, ahead] = (run('git', ['rev-list', '--left-right', '--count', 'origin/main...HEAD']) ?? '? ?').split(/\s+/);
  const main = run('git', ['log', '-1', '--format=%h %s (%cr)', 'origin/main']);
  const pulls = run('gh', [
    'api',
    'repos/{owner}/{repo}/pulls?state=open&sort=updated&direction=desc&per_page=20',
    '--jq',
    '.[] | "- #\\(.number) \\(.head.ref) → \\(.base.ref): \\(.title)"',
  ]);
  return [
    fetched
      ? 'Current state, fetched at session start:'
      : 'git fetch failed: the branch and origin/main below are from the last successful fetch.',
    `- Branch: ${branch}, ${behind} behind and ${ahead} ahead of origin/main`,
    `- origin/main: ${main || 'not fetched'}`,
    pulls ? `Open pull requests, most recently updated first:\n${pulls}` : 'Open pull requests: not fetched',
  ].join('\n');
};

const prompt = () =>
  'Look it up in this turn and cite it (CLAUDE.md, Communication): file:line for code, the m3.material.io URL and quote for UI, ' +
  'the modern-web-guidance guide for web code, the schema.org URL for data names. Mark the rest not checked. A question is not a request.';

const CLIENT_FOLDERS = FOLDERS.filter((folder) => folder !== 'worker');

const skillsFor = (path) => {
  if (path.startsWith('..') || /\.test\.[cm]?[jt]sx?$/.test(path)) return [];
  if (/\.(css|astro|html|tsx|jsx)$/.test(path) || path.startsWith('theme/')) return ['material-3', 'modern-web-guidance'];
  return CLIENT_FOLDERS.includes(path.split('/')[0]) && /\.(ts|js|mjs)$/.test(path) ? ['modern-web-guidance'] : [];
};

const loadedSkills = (input) => {
  try {
    return new Set(readFileSync(skillFile(input), 'utf8').split('\n'));
  } catch {
    return new Set();
  }
};

const skill = (input) => {
  mkdirSync(dirname(skillFile(input)), { recursive: true });
  appendFileSync(skillFile(input), `${input.tool_input.skill}\n`);
};

const edit = (input) => {
  const file = input.tool_input.file_path;
  const root = run('git', ['-C', dirname(file), 'rev-parse', '--show-toplevel']) || process.env.CLAUDE_PROJECT_DIR || input.cwd;
  const path = relative(root, file);
  const missing = skillsFor(path).filter((name) => !loadedSkills(input).has(name));
  if (!missing.length) return;
  console.error(`Load ${missing.join(' and ')} before you edit ${path} (CLAUDE.md, Skills), then make the edit again.`);
  process.exit(2);
};

const hooks = { start: (input) => console.log(start(input)), prompt: () => console.log(prompt()), skill, edit };
hooks[process.argv[2]](process.argv[2] === 'prompt' ? {} : JSON.parse(readFileSync(0, 'utf8')));
