#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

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

const skillsFor = (path) => {
  if (path.startsWith('..') || /\.test\.[cm]?[jt]sx?$/.test(path)) return [];
  const ui = /\.(css|astro|html|tsx|jsx)$/.test(path) || path.startsWith('theme/');
  const web = ui || /^(src|site|pages|theme|demo\/src|starter\/src)\/.+\.(ts|js|mjs)$/.test(path);
  return [...(ui ? ['material-3'] : []), ...(web ? ['modern-web-guidance'] : [])];
};

const skillCalls = (file) =>
  readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.includes('"type":"assistant"') && line.includes('"name":"Skill"'))
    .flatMap((line) => {
      try {
        return JSON.parse(line).message?.content ?? [];
      } catch {
        return [];
      }
    })
    .filter((part) => part.type === 'tool_use' && part.name === 'Skill')
    .map((part) => part.input?.skill);

const loadedSkills = (transcriptPath) => {
  const subagents = join(transcriptPath.replace(/\.jsonl$/, ''), 'subagents');
  const agentFiles = existsSync(subagents) ? readdirSync(subagents).filter((name) => /^agent-.+\.jsonl$/.test(name)) : [];
  return new Set([transcriptPath, ...agentFiles.map((name) => join(subagents, name))].flatMap(skillCalls));
};

const refuse = (message) => {
  console.error(message);
  process.exit(2);
};

const edit = () => {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const path = relative(process.env.CLAUDE_PROJECT_DIR || input.cwd, input.tool_input.file_path ?? '').replace(
    /^\.claude\/worktrees\/[^/]+\//,
    '',
  );
  const needed = skillsFor(path);
  if (!needed.length) return;
  let loaded;
  try {
    loaded = loadedSkills(input.transcript_path);
  } catch {
    refuse(
      `The session transcript can't be read, so the skills for ${path} can't be checked. Load ${needed.join(' and ')}, then try again.`,
    );
  }
  const missing = needed.filter((skill) => !loaded.has(skill));
  if (missing.length) {
    refuse(
      `Load skill${missing.length > 1 ? 's' : ''} ${missing.join(' and ')} before you edit ${path} (CLAUDE.md, Skills), then make the edit again.`,
    );
  }
};

const mode = process.argv[2];
if (mode === 'edit') edit();
else console.log(mode === 'start' ? start() : prompt());
