import { config } from '@site/config';
import { filesOf, toBase64 } from './files.js';

export async function readFiles(env, paths, ctx, token = env.GITHUB_PUBLISH_TOKEN, files = filesOf(env, token, ctx)) {
  try {
    const at = await files.head();
    const entries = await files.entriesAt(at.tree, paths);
    const texts = await files.texts(entries.flatMap((e) => (e?.type === 'blob' ? [e.oid] : [])));
    return { head: at.commit, texts: entries.map((e) => (e?.type === 'blob' ? (texts.get(e.oid) ?? null) : undefined)) };
  } finally {
    await files.finish('Worker reads');
  }
}

export async function readFolder(env, folder, depth, ctx, token = env.GITHUB_PUBLISH_TOKEN) {
  const files = filesOf(env, token, ctx);
  try {
    const at = await files.head();
    const [list] = await files.filesIn(at.tree, [folder], depth);
    const wanted = list.filter((f) => !f.binary);
    const texts = await files.texts(wanted.map((f) => f.oid));
    return {
      head: at.commit,
      files: wanted.flatMap((f) => (typeof texts.get(f.oid) === 'string' ? [{ path: f.path, text: texts.get(f.oid) }] : [])),
    };
  } finally {
    await files.finish('Worker reads');
  }
}

export async function readStoreItems(env, folders, ctx, token = env.GITHUB_PUBLISH_TOKEN) {
  const files = filesOf(env, token, ctx);
  try {
    const at = await files.head();
    const kinds = [
      ['app', folders.apps, 'app.json'],
      ['theme', folders.themes, 'theme.json'],
    ];
    const lists = await files.filesIn(
      at.tree,
      kinds.map(([, folder]) => folder),
      2,
    );
    const found = kinds.flatMap(([kind, folder, manifestName], i) =>
      lists[i]
        .filter((f) => f.path.endsWith('/store.json') && f.path.split('/').length === folder.split('/').length + 2)
        .map((f) => ({
          kind,
          id: f.path.split('/').slice(-2)[0],
          record: f,
          manifest: lists[i].find((m) => m.path === f.path.replace(/store\.json$/, manifestName)) ?? null,
        })),
    );
    const texts = await files.texts(found.flatMap((x) => [x.record.oid, ...(x.manifest ? [x.manifest.oid] : [])]));
    return found.map((x) => ({
      kind: x.kind,
      id: x.id,
      record: texts.get(x.record.oid) ?? null,
      manifest: x.manifest ? (texts.get(x.manifest.oid) ?? null) : null,
    }));
  } finally {
    await files.finish('Worker reads');
  }
}

export async function commitFiles(
  env,
  head,
  headline,
  changes,
  ctx,
  token = env.GITHUB_PUBLISH_TOKEN,
  onBranch = undefined,
  files = filesOf(env, token, ctx),
) {
  try {
    const at = { commit: head, tree: await files.rootOf(head) };
    return (
      await files.save(
        at,
        headline,
        changes.map((f) => ({ path: f.path, contents: f.text === null ? null : toBase64(f.bytes ?? new TextEncoder().encode(f.text)) })),
        onBranch,
      )
    ).commit;
  } finally {
    await files.finish('Workeren gemmer');
  }
}

const REF = `
  query ($owner: String!, $name: String!, $ref: String!) {
    repository(owner: $owner, name: $name) {
      id
      ref(qualifiedName: $ref) { id target { oid } }
    }
  }
`;

async function refOf(files, branch) {
  const { owner, name } = config.repo;
  const data = await files.graphql(REF, { owner, name, ref: `refs/heads/${branch}` });
  return { repository: data.repository.id, id: data.repository.ref?.id ?? null, commit: data.repository.ref?.target?.oid ?? null };
}

export async function createBranch(env, branch, commit, ctx, token = env.GITHUB_PUBLISH_TOKEN) {
  const files = filesOf(env, token, ctx);
  try {
    const old = await refOf(files, branch);
    if (old.id) await files.graphql('mutation ($id: ID!) { deleteRef(input: { refId: $id }) { clientMutationId } }', { id: old.id });
    await files.graphql(
      'mutation ($repo: ID!, $name: String!, $oid: GitObjectID!) { createRef(input: { repositoryId: $repo, name: $name, oid: $oid }) { ref { id } } }',
      { repo: old.repository, name: `refs/heads/${branch}`, oid: commit },
    );
  } finally {
    await files.finish('Worker saves');
  }
}

export async function deleteBranch(env, branch, ctx, token = env.GITHUB_PUBLISH_TOKEN) {
  const files = filesOf(env, token, ctx);
  try {
    const old = await refOf(files, branch);
    if (old.id) await files.graphql('mutation ($id: ID!) { deleteRef(input: { refId: $id }) { clientMutationId } }', { id: old.id });
  } finally {
    await files.finish('Worker saves');
  }
}

export async function fastForward(env, commit, ctx, token = env.GITHUB_PUBLISH_TOKEN) {
  const files = filesOf(env, token, ctx);
  try {
    const main = await refOf(files, config.repo.branch);
    await files.graphql(
      'mutation ($id: ID!, $oid: GitObjectID!) { updateRef(input: { refId: $id, oid: $oid, force: false }) { ref { id } } }',
      { id: main.id, oid: commit },
    );
  } finally {
    await files.finish('Worker saves');
  }
}
