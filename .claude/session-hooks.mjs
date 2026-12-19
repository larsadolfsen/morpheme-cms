#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

const run = (command, args) => {
  try {
    return execFileSync(command, args, { encoding: 'utf8', timeout: 10000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

const start = () => {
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

console.log(process.argv[2] === 'start' ? start() : prompt());
