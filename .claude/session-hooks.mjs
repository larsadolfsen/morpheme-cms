#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

const run = (command, args) => {
  try {
    return execFileSync(command, args, { encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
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
    'Read the code itself before you rely on it, not memory or notes.',
  ].join('\n');
};

const prompt = () =>
  [
    'Before you answer, look it up in this turn and cite it; never answer from memory:',
    '- Code, docs and pull requests: read the current files and cite file:line, the commit or the pull request.',
    '- Anything a person sees: load skill material-3, read the m3.material.io page and quote it with its URL.',
    '- HTML, CSS and client-side JavaScript: load skill modern-web-guidance and run its search; name the guide.',
    '- Data names: cite the schema.org page.',
    'Mark anything you did not read in this turn as not checked. A question is not a request: change nothing until asked.',
  ].join('\n');

console.log(process.argv[2] === 'start' ? start() : prompt());
