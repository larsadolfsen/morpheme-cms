export const forwarded = (args) => {
  const out = [];
  for (const flag of ['--shard', '--only']) {
    const at = args.indexOf(flag);
    if (at >= 0) out.push(flag, args[at + 1]);
  }
  if (args.includes('--list')) out.push('--list');
  return out;
};

export const shardOf = (args) => {
  const at = args.indexOf('--shard');
  return at >= 0 ? Number(args[at + 1].split('/')[0]) : 1;
};
