import { execFileSync } from 'node:child_process';

const local = execFileSync('git', ['rev-parse', '--local-env-vars'], { encoding: 'utf8' }).split('\n').filter(Boolean);

export const clearRepoEnv = () => {
  const own = ownRepoEnv();
  for (const name of Object.keys(process.env)) if (!(name in own)) delete process.env[name];
};

export const ownRepoEnv = (env = process.env) => Object.fromEntries(Object.entries(env).filter(([name]) => !local.includes(name)));
