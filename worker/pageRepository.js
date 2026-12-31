import { config } from '@site/config';
import { HistoryLimit, repairCopies } from '../lib/storage/copiedPages.mjs';
import { isPageFilePath } from '../lib/storage/pagePaths.mjs';
import { filesOf, toBase64 } from './files.js';

const FOLDERS = ['src/content/pages', 'src/content/blog', 'src/drafts', 'src/data'];
const ARCHIVED = FOLDERS.slice(0, 2);
const LATEST = 40;
/** After this many requests to GitHub, a repair of copied pages reads no more of the history, because a host can stop a save that makes over 50. */
const HISTORY_REQUESTS = 28;
/** How many it may always make for the history, also when it took more than that to read the pages of a large site. */
const LEAST_HISTORY = 6;
/** How many files' histories one request reads. */
const HISTORIES = 10;
/** How the message of a commit with an app's save starts. Such a commit never removes a file. */
export const APP_SAVE = 'Save from the app ';
const NODE = 'oid tree { oid } committedDate author { name user { name login } }';

const encoder = new TextEncoder();
const isMarkdown = (path) => path.endsWith('.md');
const PAGE_FOLDERS = FOLDERS.slice(0, 3);
/**
 * What the last repair with nothing to change found: the page folders then, the pages that share an ID, and those a person has to choose
 * between. A repair that was stopped isn't kept on a site with R2, which holds what it read, so the next one gets further.
 */
let checked = { folders: '', shared: '', unclear: [] };
const textsByPath = (entries, texts) =>
  new Map(entries.flatMap(({ path, oid }) => (typeof texts.get(oid) === 'string' ? [[path, texts.get(oid)]] : [])));
const byOf = (author) => author.user?.name || author.name || author.user?.login || '';

/**
 * The page, post and data files of the site's repository, as `githubProvider` reads and writes them (`PageFiles`), for one request. The
 * files are read at the head of the branch as it was when the repository first needed it, and a commit is made on that head, so a
 * branch that moved in between is refused by GitHub and the provider's conflict check never sees a half-saved set.
 *
 * @param {Record<string, any>} env @param {{ waitUntil?: Function }} ctx @param {string} token
 * @param {ReturnType<typeof filesOf>} files
 */
export function pageRepository(env, ctx, token = env.GITHUB_PUBLISH_TOKEN, files = filesOf(env, token, ctx)) {
  let at = null;
  let most;
  const headOf = async () => (at ??= await files.head());

  async function textsOf(paths) {
    const { tree } = await headOf();
    const entries = await files.entriesAt(tree, paths);
    const there = paths.flatMap((path, i) => (entries[i]?.type === 'blob' ? [{ path, oid: entries[i].oid }] : []));
    return textsByPath(
      there,
      await files.texts(
        there.map(({ oid }) => oid),
        { together: paths.every(isPageFilePath) && 'pages' },
      ),
    );
  }

  async function historyOf(paths, from, after = null) {
    const { repository } = await files.graphql(
      `query($owner: String!, $name: String!, $from: GitObjectID!, $after: String) { repository(owner: $owner, name: $name) {
        object(oid: $from) { ... on Commit { ${paths
          .map(
            (path, i) => `h${i}: history(first: 50, path: ${JSON.stringify(path)}, after: $after) {
              nodes { oid committedDate parents(first: 10) { nodes { oid } } file(path: ${JSON.stringify(path)}) { oid } }
              pageInfo { hasNextPage endCursor }
            }`,
          )
          .join('\n')} } }
      } }`,
      { owner: config.repo.owner, name: config.repo.name, from: from ?? (await headOf()).commit, after },
    );
    const pages = paths.map((_, i) => repository.object[`h${i}`]);
    await files.texts(
      pages.flatMap(({ nodes }) => nodes.flatMap(({ file }) => (file ? [file.oid] : []))),
      { leaveLong: true },
    );
    return pages.map((page) => ({ nodes: page.nodes, next: page.pageInfo.hasNextPage && page.pageInfo.endCursor }));
  }

  async function removed() {
    const { tree } = await headOf();
    const found = [];
    for (const folder of ARCHIVED) found.push(...(await removedIn(folder, tree)));
    const latest = found.filter(({ path }, i) => found.findIndex((file) => file.path === path) === i);
    return textsByPath(latest, await files.texts(latest.map(({ oid }) => oid)));
  }

  async function latestCommits(folder) {
    const commits = [];
    let page = { hasNextPage: true, endCursor: null };
    while (page.hasNextPage && commits.length < LATEST) {
      const data = await files.graphql(
        `query($owner: String!, $name: String!, $path: String!, $ref: String!, $after: String) { repository(owner: $owner, name: $name) {
          ref(qualifiedName: $ref) { target { ... on Commit {
            history(first: 100, path: $path, after: $after) {
              nodes { ${NODE} messageHeadline parents(first: 1) { nodes { tree { oid } } } }
              pageInfo { hasNextPage endCursor }
            }
          } } }
        } }`,
        {
          owner: config.repo.owner,
          name: config.repo.name,
          path: folder,
          ref: `refs/heads/${config.repo.branch}`,
          after: page.endCursor,
        },
      );
      const { nodes, pageInfo } = data.repository.ref.target.history;
      commits.push(...nodes.filter(({ messageHeadline }) => !messageHeadline.startsWith(APP_SAVE)));
      page = pageInfo;
    }
    return commits.slice(0, LATEST);
  }

  async function removedIn(folder, tree) {
    const commits = await latestCommits(folder);
    const gone = [];
    const added = new Set();
    let pairs = commits.map((commit, i) => ({
      commit: i,
      path: folder,
      now: commit.tree.oid,
      was: commit.parents.nodes[0]?.tree.oid ?? null,
    }));
    const roots = await files.foldersAt(
      pairs.flatMap((p) => [{ root: p.now, path: folder }, ...(p.was ? [{ root: p.was, path: folder }] : [])]),
    );
    let next = 0;
    pairs = pairs.map((p) => ({ ...p, now: roots[next++], was: p.was ? roots[next++] : null })).filter((p) => p.now !== p.was);
    while (pairs.length) {
      const trees = await files.treesOf(pairs.flatMap((p) => [p.now, p.was].filter(Boolean)));
      const deeper = [];
      for (const p of pairs) {
        const now = new Map((p.now ? (trees.get(p.now) ?? []) : []).map((entry) => [entry.name, entry]));
        const was = new Map((p.was ? (trees.get(p.was) ?? []) : []).map((entry) => [entry.name, entry]));
        for (const [name, entry] of was) {
          const there = now.get(name);
          if (there?.oid === entry.oid) continue;
          const path = `${p.path}/${name}`;
          if (entry.type === 'tree')
            deeper.push({ commit: p.commit, path, now: there?.type === 'tree' ? there.oid : null, was: entry.oid });
          else if (!there) gone.push({ commit: p.commit, path, oid: entry.oid });
        }
        for (const [name, entry] of now) if (!was.has(name) && (entry.type === 'blob' || entry.type === 'tree')) added.add(p.commit);
      }
      pairs = deeper;
    }
    const seen = new Set();
    const lost = gone.filter((file) => isMarkdown(file.path) && !added.has(file.commit) && !seen.has(file.path) && seen.add(file.path));
    const now = await files.entriesAt(
      tree,
      lost.map((file) => file.path),
    );
    return lost.filter((_, i) => !now[i]);
  }

  return {
    head: headOf,

    async list() {
      const { tree } = await headOf();
      const lists = await files.filesIn(tree, FOLDERS, 6);
      return lists
        .flat()
        .filter((file) => (isMarkdown(file.path) || file.path.endsWith('.json')) && !file.binary)
        .map((file) => file.path);
    },

    read: (paths) => textsOf(paths),

    async commit(message, changes) {
      files.stopAt(Infinity);
      const head = await headOf();
      at = null;
      const { commit } = await files.save(
        head,
        message,
        changes.map((change) => ({ path: change.path, contents: change.text === null ? null : toBase64(encoder.encode(change.text)) })),
      );
      return commit;
    },

    async history(path) {
      const data = await files.graphql(
        `query($owner: String!, $name: String!, $path: String!, $ref: String!) { repository(owner: $owner, name: $name) {
          ref(qualifiedName: $ref) { target { ... on Commit { history(first: 20, path: $path) { nodes { ${NODE} } } } } }
        } }`,
        { owner: config.repo.owner, name: config.repo.name, path, ref: `refs/heads/${config.repo.branch}` },
      );
      return data.repository.ref.target.history.nodes.map((node) => ({
        id: node.oid,
        savedAt: node.committedDate,
        savedBy: byOf(node.author),
      }));
    },

    async versionText(path, id) {
      const tree = await files.rootOf(id);
      const [entry] = await files.entriesAt(tree, [path]);
      if (entry?.type !== 'blob') return null;
      return (await files.texts([entry.oid])).get(entry.oid) ?? null;
    },

    removed,

    changesOf(paths, from) {
      most ??= Math.max(HISTORY_REQUESTS, files.asked() + LEAST_HISTORY);
      files.stopAt(most, new HistoryLimit());
      const firsts = new Map();
      const firstOf = async (i) => {
        const start = i - (i % HISTORIES);
        if (!firsts.has(start)) firsts.set(start, historyOf(paths.slice(start, start + HISTORIES), from));
        return (await firsts.get(start))[i - start];
      };
      return paths.map(async function* (path, i) {
        for (let page = await firstOf(i); page; [page] = page.next ? await historyOf([path], from, page.next) : [])
          for (const { oid, committedDate, parents, file } of page.nodes)
            yield {
              id: oid,
              savedAt: committedDate,
              parents: parents.nodes.map((parent) => parent.oid),
              text: file ? await files.wholeText(file.oid) : null,
            };
      });
    },

    async pagesAt(commits) {
      const lists = await files.filesUnder((await files.foldersOf(commits, PAGE_FOLDERS)).flat(), 6);
      const pages = commits.map((_, i) =>
        lists
          .slice(i * PAGE_FOLDERS.length, (i + 1) * PAGE_FOLDERS.length)
          .flat()
          .filter(({ path, binary }) => isPageFilePath(path) && !binary),
      );
      const texts = await files.texts(
        pages.flat().map(({ oid }) => oid),
        { together: commits.join('-') },
      );
      return pages.map((entries) => textsByPath(entries, texts));
    },

    textOf: files.wholeText,

    async settleCopies(answer) {
      try {
        const { tree } = await headOf();
        const folders = (await files.foldersAt(PAGE_FOLDERS.map((path) => ({ root: tree, path })))).join();
        if (!answer && folders === checked.folders) return { repaired: [], unclear: checked.unclear, isDone: true };
        most = undefined;
        const { shared, ...found } = await repairCopies(this, { ...answer, known: checked });
        const isUnchanged = !found.repaired.length;
        const isDone = found.isDone || (isUnchanged && !env.FILES);
        if (isUnchanged && isDone) checked = { folders, shared, unclear: found.unclear };
        return { ...found, isDone };
      } catch (error) {
        at = null;
        throw error;
      } finally {
        files.stopAt(Infinity);
      }
    },

    async repairCopies() {
      try {
        return await this.settleCopies();
      } catch (error) {
        console.error(`Copied pages could not get IDs of their own: ${error.message}`);
        return { repaired: [], unclear: [] };
      }
    },

    finish: () => files.finish('Worker page files'),
  };
}
