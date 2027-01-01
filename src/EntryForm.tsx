import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { slugify, slugOf, type Field, type MarkdownCollection } from './schema';
import { isUploadPath, livePathOf } from '../lib/storage/pagePaths.mjs';
import { config, frontLeads, headingLooks, sectionLooks, sharing, standardPages, standardPaths } from '@site/editor';
import { apps, asWritten, placeOf, standardPageAt } from './editor/data/settings/site';
import { ConflictError, isLocal, type Change, type RepoFile } from './editor/data/save/github';
import { addressOf, moveRedirects, REDIRECTS, retarget } from './editor/data/lists/addresses';
import { changesOf, flatten, readAll, REDIRECT_FILES, setRedirect } from './editor/data/lists/redirectData';
import { TAB_ROUTES } from './Redirects';
import { choose } from './ask';
import { firstEmptyRow, withoutEmptyRows } from './pageEmptyRows';
import { freeTitle } from '../lib/freeTitle.mjs';
import { offeredTemplatesOf, shownTemplate, templateFieldOf } from './editor/page-editor/templateField';
import { hasSidebar, templateOf, templateWritten } from '../lib/page-template.mjs';
import { booleanRead, booleanWrite, readFields, splitFrontmatter, writeFields } from '../lib/frontmatter.mjs';
import MarkdownEditor, { type MarkdownHandle } from './MarkdownEditor';
import { useBlockDialog } from './BlockDialog';
import { blockHtml } from '../lib/blocks.mjs';
import { sectionBlocks } from './blocks';
import { looksOf, pageH1 } from './sections.mjs';
import { h1FromTitle, titleFromH1 } from './editor/page-editor/titleH1.mjs';
import { useFormSections } from './formSections';
import { sectionsWithFields } from './formSectionList.mjs';
import { publicPath, shownAt } from './images';
import { creditedIn, useUploads } from './editor/data/files/uploads';
import { filerAddresses } from './editor/screens/files/files';
import { useMediaPicker } from './editor/screens/files/useMediaPicker';
import { autoTagChanges, newlyUsed } from './editor/page-editor/autoTags.mjs';
import { creditChanges, recordsIn } from './fileRecords.mjs';
import { libraryAltOf } from './imageAlt.mjs';
import { changedFields } from './editor/blocks/fields/changedFields.mjs';
import { inUse, problemAt, problemsAt } from './editor/data/save/check';
import { localTime, timeOfMoment } from '../lib/notice.mjs';
import { cropOf, splitPicture } from '../lib/crop.mjs';
import { asStandardTemplate, blockProblems, notOffered, siteBlocks } from './editor/data/blocks/registry';
import { useAnnounce } from './editor/hooks/useAnnounce';
import { BLOCK_PROBLEM, Fields, type FieldContext } from './editor/blocks/fields/context';
import { FieldInput } from './editor/blocks/fields/FieldInput';
import { HeadImage } from './editor/blocks/fields/HeadImage';
import { HeadTitle } from './editor/blocks/fields/HeadTitle';
import { useWrongField, WrongField } from './editor/blocks/fields/wrongField';
import { SearchPreview } from './editor/components/SearchPreview';
import { searchedAs } from './editor/data/lists/googleResult.mjs';
import { CheckList } from './editor/components/CheckList';
import { FoldSection } from './editor/components/FoldSection';
import { FormColumns } from './editor/components/FormColumns';
import { LoadingIndicator } from './ui';
import type { NavigationItem } from './editor/components/NavigationItem';
import { SectionPane } from './editor/components/SectionPane';
import { SharePreview } from './editor/components/SharePreview';
import { SheetList } from './editor/components/SheetList';
import { useInView } from './editor/hooks/useInView';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import FormFrame, { savedStatus, useSavedAt, type Status } from './editor/shell/FormFrame';
import { askToNotify } from './editor/data/notifications/notificationData';
import {
  clean,
  discard as discardWaiting,
  saveDraft,
  migrateScheduled,
  versionsOf,
  schedule,
  timeOf,
  draftPath,
  isDraftPage,
  published as isPublished,
  publish as publishPage,
  unpublish as unpublishPage,
} from '../lib/versions.mjs';
import { commitChanges } from './editor/data/save/pageVersions.mjs';
import { isPagePath } from '../lib/autosave.mjs';
import { entryName, untouched } from '../lib/entryNames.mjs';
import { loadAutosave, restorable } from './editor/data/save/autosave.mjs';
import { useAutosave, type AutosaveState } from './editor/page-editor/useAutosave';
import { useFocusWhile } from './editor/hooks/focus';
import VersionSwitch, { versionTabs, WaitingNotice } from './VersionSwitch';
import { activeApps, versionSwitchOf } from './apps';
import { usePagePreview } from './pagePreview';
import { redirectGroups, ScheduleDialog } from './ScheduleDialog';
import type { ChangedTimes, Draft as DraftTimes } from './scheduleTimes.mjs';
import { ScreenHidden } from './editor/shell/screenHidden';
import { migrateStatus } from '../lib/status.mjs';
import { timeZone, when, zoneName } from './when';
import { savedOn, VersionList, VersionNotice, WithVersions, type ShownVersion } from './editor/blocks/versions/Versions';
import type { Env } from './editor/shell/App';
import { kindAndName, savedText } from './editor/data/save/deploy';
import { siteT, siteText, t } from './i18n';
import { firstImage, SEO_FIELDS, seoInputOf, seoRating, SHARE_FIELDS, sharedAs, type SeoCheck } from './editor/data/seo/seo';
import { ListItem } from '@theme/ui/List';
import Badge from '@theme/ui/Badge';

const TOP = ['title', 'heading'];
const POST_HEAD = ['title', 'image', 'imageDecorative', 'imageAlt', 'date', 'categories'];
const STATUS = ['status', 'publishAt'];
const SEO = SEO_FIELDS;
const SHARE = SHARE_FIELDS;
type Section = 'settings' | 'content' | 'seo' | 'share' | 'versions' | 'danger';
const isOwnSetting = (collection: MarkdownCollection, name: string) =>
  STATUS.includes(name) ||
  name === 'unlisted' ||
  (!!collection.blocks && name === 'title') ||
  collection.fields.some((f) => f.name === name && f.offered === 'templates');
const sectionOf = (collection: MarkdownCollection, path: string): Section => {
  const name = path.split('.')[0];
  return isOwnSetting(collection, name)
    ? 'settings'
    : TOP.includes(name) || (collection.id === 'blog' && POST_HEAD.includes(name))
      ? 'content'
      : SEO.includes(name)
        ? 'seo'
        : SHARE.includes(name)
          ? 'share'
          : 'settings';
};
let opening: Section | null = null;
export const openAtSeo = () => {
  opening = 'seo';
};
const inSection = (collection: MarkdownCollection, id: Section) => (f: Field) => sectionOf(collection, f.name) === id;
const FIRST = [...STATUS, 'title'];
const rank = (collection: MarkdownCollection) => (f: Field) =>
  FIRST.includes(f.name) ? FIRST.indexOf(f.name) : isOwnSetting(collection, f.name) ? FIRST.length : FIRST.length + 1;
const fieldsIn = (collection: MarkdownCollection, id: Section) =>
  collection.fields.filter(inSection(collection, id)).sort((a, b) => rank(collection)(a) - rank(collection)(b));

export const newMarkdown = (collection: MarkdownCollection, off: string[] = []): RepoFile => ({
  path: '',
  oid: '',
  text:
    collection.id === 'blog'
      ? `---\ndate: ${new Date().toLocaleDateString('sv', { timeZone })}\nstatus: "draft"\n---\n`
      : `---\nstatus: "draft"\n---\n${(collection.template?.start ?? [])
          .filter((type) => !off.includes(type))
          .map((type) => `\n${blockHtml(type)}\n`)
          .join('')}`,
});

const redirectsPath = () => [placeOf('redirects'), t.common.parts.redirects, t.redirects.all].filter(Boolean).join(' › ');

function addressNow(collection: MarkdownCollection, file: RepoFile, data: Record<string, unknown>) {
  if (!file.path) return '';
  return (collection.id === 'pages' && data.path ? String(data.path) : '') || `/${slugOf(file.path, collection.folder)}/`;
}

function valuesOf(collection: MarkdownCollection, file: RepoFile): Record<string, unknown> {
  const data = migrateStatus(readFields(splitFrontmatter(file.text).yaml), collection.id === 'blog' ? 'post' : 'page');
  return Object.fromEntries(
    collection.fields.map((f) => {
      const v = data[f.name];
      if (f.name === 'path') return [f.name, addressNow(collection, file, data)];
      if (f.type === 'boolean') return [f.name, booleanRead(v, f.missing)];
      if (f.multiple) return [f.name, Array.isArray(v) ? v.map(String) : []];
      return [f.name, v == null ? '' : String(v)];
    }),
  );
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const inForm = (fields: Field[], values: Record<string, unknown>, offered: string[]) =>
  Object.fromEntries(
    fields.map((f) => [
      f.name,
      !inUse(f, fields, values)
        ? ''
        : f.offered === 'templates'
          ? templateWritten(values[f.name], offered)
          : f.type === 'boolean'
            ? booleanWrite(values[f.name], f.missing)
            : values[f.name],
    ]),
  );

const withoutPublishTime = (times: RepoFile['times']) => times && { ...times, publishTime: undefined };

type Intent = 'save' | 'draft' | 'publish' | 'schedule';
type Props = { collection: MarkdownCollection; file: RepoFile; env: Env; preview?: boolean };

export default function EntryForm(props: Props) {
  useFocusWhile(true);
  return (
    <WithVersions notify={props.env.notify}>
      {(version, onVersion) => <Form {...props} version={version} onVersion={onVersion} />}
    </WithVersions>
  );
}

function Form({
  collection,
  file,
  env,
  preview = false,
  version,
  onVersion,
}: Props & { version: ShownVersion | null; onVersion: (v: ShownVersion | null) => void }) {
  const [live, setLive] = useState(file);
  const [waiting, setWaiting] = useState<RepoFile | null>(() =>
    file.path ? (env.files.find((f) => f.path === draftPath(file.path)) ?? null) : null,
  );
  const [base, setBase] = useState<RepoFile>(() => (waiting ? { ...file, text: waiting.text } : file));
  const livePublished = !!live.path && isPublished(live.text);
  const state = !livePublished ? 'draft' : waiting ? 'waiting' : 'published';
  const appSwitch = versionSwitchOf(apps, activeApps(env.files));
  const Switch = appSwitch ?? VersionSwitch;
  const coreSwitch = !appSwitch;
  const [editing, setEditing] = useState<'waiting' | 'live'>('waiting');
  const editsLive = editing === 'live' && !!waiting;
  const [era, setEra] = useState(0);
  const [restoredBody, setRestoredBody] = useState<{ era: number; body: string } | null>(null);
  const eraNow = useRef(0);
  eraNow.current = era;
  const parts = useMemo(() => splitFrontmatter(base.text), [base]);
  const initial = useMemo(() => valuesOf(collection, base), [collection, base]);
  const [shown] = useState(() => version && splitFrontmatter(version.text));
  const [values, setValues] = useState(() =>
    version ? { ...valuesOf(collection, { ...base, text: version.text }), path: initial.path } : initial,
  );
  const [bodyChanged, setBodyChanged] = useState(() => !!shown && shown.body !== parts.body);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [timesOpen, setTimesOpen] = useState(false);
  const [typedTimes, setTypedTimes] = useState<DraftTimes>();
  const text = useRef<MarkdownHandle>(null);
  const url = String(initial.path);
  const off = useMemo(() => notOffered(env.files), [env.files]);
  const paths = standardPaths(env.files.find((f) => f.path === config.standardPages)?.text);
  const standard = url ? standardPages.find((p) => paths[p.key] === url) : undefined;
  const front = standard?.key === 'front';
  const template = useMemo(() => asStandardTemplate(collection.template, standard), [standard, collection]);
  const insertable = useMemo(
    () =>
      off.length ? { ...template, blocks: (template?.blocks ?? siteBlocks.map((b) => b.type)).filter((t) => !off.includes(t)) } : template,
    [off, template],
  );
  const fileRecords = useMemo(() => recordsIn(env.files, config.fileRecords), [env.files]);
  const libraryAlt = useMemo(() => (src: string) => libraryAltOf(fileRecords, src), [fileRecords]);
  const pickMany = useRef<() => Promise<string[] | null>>(() => Promise.resolve(null));
  const pickImages = useCallback(() => pickMany.current(), []);

  const [copyReady, setCopyReady] = useState(false);
  const isNew = !live.path;
  const redirectPages = useMemo(() => (timesOpen ? redirectGroups(env.files, live.path) : []), [timesOpen, env.files, live.path]);
  const inDatabase = isNew ? env.pages.inDatabase() : !!live.times;
  const storedTime = live.times?.publishTime ?? (waiting ? timeOf(waiting.text) : undefined);
  const scheduledAt = timeOfMoment(storedTime) === null ? undefined : storedTime;
  const waitingVersions = waiting
    ? versionsOf({ path: live.path, text: live.text, drafts: { waiting: waiting.text } }).map((v) =>
        v.id === 'live' ? v : { ...v, publishAt: scheduledAt },
      )
    : [];
  const formTitle = isNew ? collection.create! : String(initial.title || collection.singular);
  const [blockAsk, blockDialog] = useBlockDialog(
    useMemo(() => (front ? sectionBlocks(siteBlocks, frontLeads) : undefined), [front]),
    {
      lists: env.lists,
      testimonials: env.testimonials,
      site: env.site,
      relations: env.relations,
      path: url,
      libraryAlt,
      pickImages,
      ...(standard ? { page: { file: `${config.standardPages}#${standard.key}`, values } } : {}),
    },
    insertable,
    { copy: copyReady && live.path ? live.path : undefined, back: formTitle },
  );
  const [savedAt, setSavedAt] = useSavedAt(env, file.path);

  const offered = useMemo(() => offeredTemplatesOf(env.files), [env.files]);
  const asSaved = useMemo(() => inForm(collection.fields, values, offered), [collection, values, offered]);
  const was = useMemo(() => inForm(collection.fields, initial, offered), [collection, initial, offered]);
  const changed = collection.fields.filter((f) => !same(asSaved[f.name], was[f.name]));
  const dirty = bodyChanged || changed.length > 0;
  const migrated = !isNew && readFields(parts.yaml).status === 'unlisted' ? (collection.id === 'blog' ? 'unlisted' : 'noindex') : '';
  const newImage = changed.some((f) => f.name === 'image');
  const writtenOf = (saved: Record<string, unknown>) => {
    const fields = (
      isNew
        ? collection.fields.filter((f) => !same(saved[f.name], []) && f.type !== 'readonly')
        : collection.fields.filter((f) => changed.includes(f) || f.name === migrated)
    ).filter((f) => f.name !== 'path');
    return { ...Object.fromEntries(fields.map((f) => [f.name, saved[f.name]])), ...(newImage ? { imageCrop: '' } : {}) };
  };

  const set = (name: string, value: unknown) => setValues((v) => changedFields(collection.fields, v, name, value, libraryAlt));
  const notify = env.notify;
  const title = useRef(String(values.title ?? ''));
  title.current = String(values.title ?? '');
  const onTitle = (typed: string) => {
    const before = title.current;
    title.current = typed;
    set('title', typed);
    const h1 = collection.blocks ? text.current?.h1() : undefined;
    const next = h1 === undefined || !text.current?.bare() ? null : h1FromTitle(before, h1, typed);
    if (next != null) text.current?.setH1(next);
  };
  const onH1 = (now: string | null, before: string | null) => {
    const next = titleFromH1(title.current, before, now);
    if (next == null) return;
    title.current = next;
    set('title', next);
  };
  const wrongField = useWrongField(
    (text) => notify({ text, error: true }),
    (path) => unfold(sectionOf(collection, path)),
  );
  const fieldShown = (f: Field) =>
    f.name !== 'status' &&
    f.name !== 'publishAt' &&
    inUse(f, collection.fields, values) &&
    !(f.name === 'title' && collection.blocks && isNew) &&
    !(f.offered && !templateFieldOf(f, env.files));
  const withFields = sectionsWithFields(collection.fields, (name) => sectionOf(collection, name), fieldShown);
  const has = (id: Section) => withFields.has(id);
  const post = collection.id === 'blog';
  const sections: NavigationItem[] = [
    ...(has('settings') ? [{ id: 'settings', label: post ? t.forms.sections.postSettings : t.forms.sections.pageSettings }] : []),
    { id: 'content', label: t.forms.sections.content },
    ...(has('seo') ? [{ id: 'seo', label: t.forms.seo }] : []),
    ...(has('share') ? [{ id: 'share', label: t.forms.share }] : []),
    ...(isNew ? [] : [{ id: 'versions', label: t.history.versions }]),
    ...(!isNew && (dirty || waiting || collection.deletable) ? [{ id: 'danger', label: t.forms.danger }] : []),
  ];
  const shows = (id: Section) => sections.some((s) => s.id === id);
  const [start] = useState<Section[]>(() => ['content', ...(opening === 'seo' ? ['seo' as const] : [])]);
  const { section, steer, unfold, goTo, pick, sectionProps } = useFormSections<Section>(sections, start);
  const textBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (opening !== 'seo') return;
    opening = null;
    if (shows('seo')) goTo('seo');
  }, []);
  useEffect(() => {
    if (wrongField.field) steer(sectionOf(collection, wrongField.field.path));
  }, [wrongField.field?.at]);

  const seoBox = useRef<HTMLDivElement>(null);
  const seoNear = useInView(seoBox, '200px');
  const shareBox = useRef<HTMLDivElement>(null);
  const shareNear = useInView(shareBox, '200px');
  const textNear = seoNear || shareNear;
  const near = useRef(textNear);
  near.current = textNear;
  const [body, setBody] = useState(() => shown?.body ?? parts.body);
  const readBody = () => setBody(text.current?.markdown() ?? shown?.body ?? parts.body);
  const reading = useRef(0);
  useEffect(() => {
    if (textNear && bodyChanged) readBody();
  }, [textNear]);
  useEffect(() => () => clearTimeout(reading.current), []);
  const typedAddress = addressOf(String(values.path ?? ''), post ? 'post' : 'page');
  const [placeholder] = useState(() => `${collection.folder}/new-entry-${Math.random().toString(36).slice(2, 10)}.md`);
  const [followsH1, setFollowsH1] = useState(false);
  const ownNames = useMemo(
    () =>
      new Set(
        env.files
          .filter((f) => f.path.startsWith(`${collection.folder}/`) && f.path.endsWith('.md'))
          .map((f) => slugOf(f.path, collection.folder))
          .filter((name) => !name.includes('/')),
      ),
    [env.files, collection],
  );
  const fileName = live.path ? slugOf(live.path, collection.folder) : '';
  const target = entryName({
    create: collection.create ?? collection.singular,
    title: String(values.title ?? ''),
    typed: typedAddress && (isNew || typedAddress !== url) ? (typedAddress.split('/').at(-2) ?? '') : '',
    taken: (name) => name !== fileName && ownNames.has(name),
    slugify,
  });
  const targetPath = `${collection.folder}/${target.name}.md`;
  const autosaves =
    !version &&
    (isNew
      ? isPagePath(placeholder)
      : !editsLive &&
        (livePublished || !!waiting || isDraftPage(live.text)) &&
        isPagePath(live.path) &&
        (!typedAddress || typedAddress === url));
  function autosaveText(): string | null {
    const given = isNew ? { ...values, title: target.title } : values;
    if (problemAt(collection.fields, given)) return null;
    const saved = inForm(collection.fields, given, offered);
    const own = isNew && !post && target.byHand && typedAddress !== `/${target.name}/` ? { path: typedAddress } : {};
    const yaml = writeFields(isNew ? '' : parts.yaml, {
      ...writtenOf(saved),
      ...own,
    });
    const markdown = bodyChanged ? text.current?.markdown() : null;
    const body = markdown == null ? parts.body : `\n${markdown.trim()}\n`;
    if (blockProblems(body, template, front ? frontLeads : undefined)[0]) return null;
    const next = `---\n${yaml}\n---\n${body}`;
    return images.usedIn(next).length ? null : next;
  }
  const isUntouched = () =>
    untouched({
      changed: changed.filter((f) => f.name !== 'title' || String(values.title ?? '').trim() !== '').map((f) => f.name),
      bodyChanged,
      bare: text.current?.bare() ?? true,
      h1: text.current?.h1() ?? null,
      markdown: text.current?.markdown() ?? '',
      start: parts.body,
    });
  async function takeFlushed(wrote?: string) {
    try {
      if (isNew || (wrote && wrote !== live.path)) {
        const [file] = await env.load([wrote ?? live.path]);
        if (!file?.text) return;
        const was = live.path;
        const oldUrl = url;
        const taken = { ...file, path: file.path };
        const titled = isNew && !String(values.title ?? '').trim() ? target.title : null;
        if (titled) title.current = titled;
        setLive(taken);
        setBase((b) => ({ ...b, path: taken.path, oid: taken.oid }));
        if (isNew) setFollowsH1(!target.byHand);
        setValues((v) => ({
          ...v,
          ...(titled && !String(v.title ?? '').trim() ? { title: titled } : {}),
          path: String(v.path ?? '') === oldUrl || !v.path ? addressNow(collection, taken, {}) : v.path,
        }));
        env.onSaved(taken, { files: [], removed: was ? [was] : [] });
        autosave.touch();
        return;
      }
      if (isDraftPage(live.text) && !waiting) {
        const [file] = await env.load([live.path]);
        if (!file?.text) return;
        setLive(file);
        env.onSaved(file, { files: [], removed: [] });
        return;
      }
      const [file] = await env.load([draftPath(live.path)]);
      if (!file?.text) return;
      setWaiting(file);
      env.onSaved(live, { files: [file], removed: [] });
    } catch {}
  }
  const autosave = useAutosave({
    on: autosaves,
    path: isNew ? placeholder : live.path,
    dirty,
    text: autosaveText,
    flushed: takeFlushed,
    make: () =>
      isNew
        ? { create: true, to: targetPath }
        : followsH1 && !livePublished && !waiting && !target.byHand && targetPath !== live.path
          ? { to: targetPath }
          : {},
    skip: () => isNew && isUntouched(),
  });
  useAnnounce(autosaves && dirty ? t.forms.versions.autosave[autosave.state] : undefined, { delay: 800 });
  useEffect(() => {
    if (!autosaves || isNew) {
      setCopyReady(true);
      return;
    }
    const start = eraNow.current;
    let alive = true;
    void (async () => {
      try {
        await restoreKept();
      } finally {
        if (alive) setCopyReady(true);
      }
    })();
    async function restoreKept() {
      const stored = await loadAutosave(live.path);
      if (!stored || !alive) return;
      const gitPath = waiting?.path ?? live.path;
      const at = await env.savedAt([gitPath]).then(
        (times) => times[gitPath],
        () => undefined,
      );
      if (!alive || eraNow.current !== start || !restorable(stored, base.text, at)) return;
      const file = { ...base, text: stored.text };
      setValues({ ...valuesOf(collection, file), path: initial.path });
      setRestoredBody({ era: start + 1, body: splitFrontmatter(stored.text).body });
      setEra(start + 1);
      setBodyChanged(true);
      setBody(splitFrontmatter(stored.text).body);
      notify({ text: t.forms.versions.autosave.restored });
      autosave.touch();
    }
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (dirty) autosave.touch();
  }, [values]);
  const saveKey = useRef(() => {});
  saveKey.current = () => {
    if (!dirty || saving || deleting) return;
    void (async () => {
      if (autosaves && (await autosave.now())) return;
      askToNotify();
      await save();
    })();
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== 's') return;
      e.preventDefault();
      if (e.repeat || document.querySelector('dialog:modal')) return;
      saveKey.current();
    };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, []);
  const onText = () => {
    setBodyChanged(true);
    autosave.touch();
    if (!near.current) return;
    clearTimeout(reading.current);
    reading.current = window.setTimeout(readBody, 600);
  };
  const lastRating = useRef<SeoCheck[] | null>(null);
  const rating = useMemo(
    () => (seoNear || !lastRating.current ? seoRating(seoInputOf(values, body, post, env.relations)) : lastRating.current),
    [seoNear, post, body, values, env.relations],
  );
  lastRating.current = rating;
  const shared = {
    title: (!post && pageH1(body).heading) || String(values.title ?? ''),
    front,
    seoTitle: String(values.seoTitle ?? ''),
    seoDescription: String(values.seoDescription ?? ''),
    description: String(values.description ?? ''),
    site: sharing,
  };
  const card = sharedAs({
    ...shared,
    shareTitle: String(values.shareTitle ?? ''),
    shareDescription: String(values.shareDescription ?? ''),
    shareImage: String(values.shareImage ?? ''),
    image: front ? undefined : String(values.image ?? '') || firstImage(body),
  });
  const result = searchedAs(shared);
  const resultPath = front
    ? '/'
    : addressOf(String(values.path ?? ''), post ? 'post' : 'page') || (isNew ? `/${slugify(String(values.title ?? ''))}/` : url);

  const tagged = collection.fields.some((f) => f.name === 'categories' && f.type === 'relation' && f.to === 'categories');
  const inGit = !inDatabase && isLocal();
  const images = useUploads(env, { inGit });
  const media = inGit ? env.media.filter(({ path }) => !isUploadPath(path)) : env.media;
  const [pickImage, picker, askImages] = useMediaPicker(media, images, env.files);
  pickMany.current = askImages;

  const fields: FieldContext = {
    relations: env.relations,
    lists: env.lists,
    testimonials: env.testimonials,
    site: env.site,
    pickImage,
    libraryAlt,
    page: collection.id === 'pages' && url ? url : undefined,
  };

  const named = () => (isNew && !String(values.title ?? '').trim() ? { ...values, title: target.title } : values);

  async function otherTitle(title: string, loaded: RepoFile[], also?: string) {
    const used = (candidate: string) => {
      const free = slugify(candidate);
      return (
        candidate === also ||
        !!env.taken(`/${free}/`, loaded) ||
        env.files.some((f) => f.path.startsWith(`${collection.folder}/`) && slugOf(f.path, collection.folder) === free)
      );
    };
    let proposal = freeTitle(title, used);
    let text = t.forms.entry.titleTakenText(post);
    for (;;) {
      const answer = await choose({
        title: t.forms.entry.titleTakenTitle,
        text,
        input: { label: t.forms.entry.titleLabel, value: proposal },
        choices: [{ value: 'save', label: t.common.save }],
      });
      if (!answer) return null;
      const chosen = answer.text.trim();
      if (!slugify(chosen)) text = t.forms.entry.titleNeedsLetters;
      else if (!used(chosen)) return chosen;
      else {
        proposal = freeTitle(chosen, used);
        text = t.forms.entry.titleStillTaken;
      }
    }
  }

  function saveTitled(chosen: string, values: Record<string, unknown>, intent: Intent, at: string): Promise<RepoFile | void> {
    onTitle(chosen);
    return save(undefined, { ...values, title: chosen }, intent, at);
  }

  async function save(
    other?: string,
    values = named(),
    intent: Intent = 'save',
    at = '',
    changedTimes?: ChangedTimes,
  ): Promise<RepoFile | void> {
    if (wrongField.stop(problemsAt(collection.fields, values))) return;
    if (
      standard &&
      (asSaved.status === 'draft' || asSaved.status === 'scheduled') &&
      wrongField.stop({ text: t.forms.entry.standardPage(siteText(standard.label), standardPageAt(standard.key)), path: 'status' })
    )
      return;
    const slug = slugify(values.title as string);
    if (isNew && !slug) return notify({ text: t.forms.entry.titleNeedsLetters, error: true });
    const renaming =
      followsH1 &&
      !isNew &&
      !livePublished &&
      !waiting &&
      !version &&
      !target.byHand &&
      intent !== 'schedule' &&
      other === undefined &&
      targetPath !== live.path;
    const typed = addressOf(other ?? (renaming ? `/${target.name}/` : String(values.path ?? '')), post ? 'post' : 'page');
    const address = typed || (isNew ? `/${slug}/` : url);
    const moved = !isNew && address !== url;
    if (moved && intent === 'schedule') return notify({ text: t.forms.versions.scheduleWithAddress, error: true });
    if (moved && waiting) return notify({ text: t.forms.versions.addressWaiting, error: true });
    const name = post || isNew || renaming ? address.split('/').at(-2)! : slugOf(base.path, collection.folder);
    const path = isNew || renaming || (post && moved) ? `${collection.folder}/${name}.md` : base.path;
    let loaded: RepoFile[] = [];
    if (isNew || (moved && !renaming))
      try {
        loaded = await env.load(REDIRECT_FILES);
      } catch (e) {
        return notify({ text: t.forms.entry.redirectsNotLoaded((e as Error).message), error: true });
      }
    const reason = isNew || (moved && !renaming) ? env.taken(address, loaded) : null;
    const freeing = !!reason?.redirect;
    if (reason?.redirect) {
      const { name, via } = reason.redirect;
      const answer = await choose({
        title: t.forms.entry.takenTitle(address),
        text: t.forms.entry.takenText(address, name, via, post),
        choices: [
          { value: 'free', label: t.forms.entry.freeAndSave },
          { value: 'other', label: t.forms.entry.pickOther },
        ],
      });
      if (!answer) return;
      if (answer.choice === 'other') {
        const next = await choose({
          title: t.forms.entry.otherTitle,
          text: t.forms.entry.otherText(post),
          input: { label: t.forms.address, value: address },
          choices: [{ value: 'save', label: t.common.save }],
        });
        const chosen = next && addressOf(next.text, post ? 'post' : 'page');
        if (!next) return;
        if (!chosen) return notify({ text: t.forms.writeAddress, error: true });
        set('path', chosen);
        return save(chosen);
      }
    } else if (reason && isNew && !typed) {
      const chosen = await otherTitle(String(values.title), loaded);
      return chosen ? saveTitled(chosen, values, intent, at) : undefined;
    } else if (reason)
      return notify({
        text: t.forms.entry.taken(reason.text, !!typed, post),
        error: true,
      });

    if (
      path !== base.path &&
      env.files.some(
        (f) => f.path !== base.path && slugOf(f.path, collection.folder) === name && f.path.startsWith(`${collection.folder}/`),
      )
    ) {
      if (isNew && !typed) {
        const chosen = await otherTitle(String(values.title), loaded);
        return chosen ? saveTitled(chosen, values, intent, at) : undefined;
      }
      return notify({ text: t.forms.entry.fileExists(name), error: true });
    }

    const saved = inForm(collection.fields, values, offered);
    const own = !post && ((moved && !renaming) || (isNew && address !== `/${name}/`)) ? { path: address } : {};
    const yaml = writeFields(isNew ? '' : parts.yaml, {
      ...writtenOf(saved),
      ...own,
    });
    const markdown = bodyChanged ? text.current?.markdown() : null;
    if (isNew && !markdown?.trim()) {
      goTo('content', textBox.current);
      return notify({ text: t.forms.entry.empty(post), error: true });
    }
    let body = markdown == null ? parts.body : `\n${markdown.trim()}\n`;
    const emptyRow = firstEmptyRow(body);
    if (emptyRow) {
      goTo('content', textBox.current);
      text.current?.showBlock(emptyRow.at);
      const action = intent === 'publish' ? 'Publish' : intent === 'schedule' ? 'Schedule' : 'Save';
      const labels = {
        Publish: [t.forms.versions.publish, t.forms.entry.deleteAndPublish],
        Schedule: [t.forms.versions.schedule, t.forms.entry.deleteAndSchedule],
        Save: [t.forms.versions.saveDraft, t.forms.entry.deleteAndSave],
      }[action];
      const whole = emptyRow.kind === 'block';
      const answer = await choose({
        text: whole ? t.forms.entry.emptyBlock(emptyRow.name, emptyRow.items) : t.forms.entry.emptyRow(emptyRow.name, emptyRow.word),
        choices: whole
          ? [{ value: 'save', label: labels[1] }]
          : [
              { value: 'remove', label: t.forms.entry.removeItem },
              { value: 'save', label: labels[0] },
            ],
      });
      if (!answer) return;
      if (answer.choice === 'remove') return text.current?.removeEmptyRows(emptyRow.at);
      text.current?.removeEmptyRows();
      const now = markdown == null ? null : text.current?.markdown();
      body = now == null ? withoutEmptyRows(body) : `\n${now.trim()}\n`;
    }
    const [wrongBlock] = blockProblems(body, template, front ? frontLeads : undefined);
    if (wrongBlock) {
      goTo('content', textBox.current);
      window.dispatchEvent(new Event(BLOCK_PROBLEM));
      return notify({ text: wrongBlock, error: true });
    }
    let next = `---\n${yaml}\n---\n${body}`;

    let redirectChanges: Change[] = [];
    if (isNew || (moved && !renaming)) {
      let all = readAll(loaded);
      if (freeing) {
        const flat = flatten(all);
        if (typeof flat === 'string') return notify({ text: flat, error: true });
        all = setRedirect(flat, address, null);
      }
      const own = moveRedirects(all.own, moved ? url : null, address);
      if (typeof own === 'string') return notify({ text: own, error: true });
      const flat = flatten({ ...all, own });
      if (typeof flat === 'string') return notify({ text: flat, error: true });
      redirectChanges = changesOf(flat, loaded);
    }
    const others: RepoFile[] = [];
    if (moved) {
      next = retarget(next, url, address);
      const was = slugOf(base.path, collection.folder);
      for (const f of env.files) {
        if (f.path === base.path || f.path === REDIRECTS || !/\.(md|json)$/.test(f.path)) continue;
        let changedText = retarget(f.text, url, address);
        if (post && f.path.startsWith(`${config.folders.pages}/`)) changedText = pickedRenamed(changedText, was, name);
        if (changedText !== f.text) others.push({ ...f, text: changedText });
      }
    }
    const scheduling = intent === 'schedule';
    const viaDraft =
      scheduling ||
      (!isNew && !moved && (intent === 'draft' || (intent === 'save' && !version && !editsLive)) && (livePublished || !!waiting));
    const foldWaiting = !!waiting && !viaDraft && intent === 'publish';
    const legacy = scheduling && !isNew ? migrateScheduled({ path: live.path, text: live.text })[0] : undefined;
    const legacyText = legacy ? (legacy.text ?? '') : undefined;
    if (intent === 'publish') next = clean(next);
    if (intent !== 'publish' && intent !== 'schedule' && next === base.text && !moved && !redirectChanges.length) {
      setBodyChanged(false);
      if (intent === 'draft') return live;
      return notify({ text: t.forms.nothingToSave });
    }
    const used = images.usedIn(next);
    const removed = base.path && path !== base.path ? [base.path] : [];
    const autoRecordChanges = tagged
      ? autoTagChanges(
          recordsIn(env.files, config.fileRecords),
          config.fileRecords,
          newlyUsed(isNew ? '' : intent === 'publish' ? live.text : base.text, next, [
            ...new Set([...filerAddresses(env.files), ...used.map((u) => publicPath(u.path))]),
          ]),
          Array.isArray(saved.categories) ? (saved.categories as string[]) : [],
        )
      : [];
    const recordChanges = creditChanges(autoRecordChanges, recordsIn(env.files, config.fileRecords), config.fileRecords, creditedIn(used));
    const waitingPath = viaDraft ? draftPath(isNew ? path : live.path) : '';
    const asDraft = (text: string) =>
      saveDraft({ path: isNew ? path : live.path, text, drafts: waiting ? { waiting: waiting.text } : {} }, next)[0].text ?? '';
    const draftText = viaDraft ? asDraft(isNew ? next : live.text) : '';
    const waitingText =
      viaDraft && scheduling
        ? (schedule({ path: isNew ? path : live.path, text: next, drafts: { waiting: draftText } }, at)[0].text ?? '')
        : draftText;
    const known =
      !isNew && live.times && (viaDraft || !isPublished(next)) ? { publishTime: live.times.publishTime ?? null, times: changedTimes } : {};
    const changes: Change[] = viaDraft
      ? [
          { path: waitingPath, content: waitingText, oid: waiting?.oid || null, ...known },
          ...(isNew ? [{ path, content: next, oid: null }] : []),
          ...(legacyText !== undefined ? [{ path: live.path, content: legacyText, oid: live.oid || null }] : []),
          ...used.map((u) => ({ path: u.path, content: u.bytes, oid: null })),
        ]
      : [
          { path, content: next, oid: path === base.path ? live.oid || null : null, from: removed[0], ...known },
          ...removed.map((p) => ({ path: p, content: null, oid: live.oid })),
          ...(foldWaiting && waiting ? [{ path: waiting.path, content: null, oid: waiting.oid }] : []),
          ...others.map((f) => ({ path: f.path, content: f.text, oid: f.oid })),
          ...redirectChanges,
          ...used.map((u) => ({ path: u.path, content: u.bytes, oid: null })),
          ...recordChanges,
        ];
    const what = `"${slugOf(path, collection.folder)}"`;
    const singular = asWritten(collection).singular;
    const message = moved
      ? siteT.forms.commit.move(asWritten(collection).singular, url, address)
      : scheduling
        ? siteT.forms.versions.commit.schedule(singular, what, localTime(at, timeZone).replace('T', ' '))
        : viaDraft
          ? siteT.forms.versions.commit.saveChanges(singular, what)
          : intent === 'publish'
            ? siteT.forms.versions.commit.publish(singular, what)
            : isNew
              ? siteT.forms.commit.create(asWritten(collection).create!, what)
              : version
                ? siteT.history.commit.restoreVersion(`${asWritten(collection).singular} ${what}`, savedOn(version))
                : siteT.forms.commit.editOne(asWritten(collection).singular, what);
    const entry = kindAndName(collection.singular, String(values.title ?? '').trim() || name);
    const change = moved
      ? t.app.changes.moved(entry, address)
      : intent === 'publish'
        ? t.forms.versions.published(entry)
        : isNew
          ? t.app.changes.created(entry)
          : version
            ? t.app.changes.restored(entry)
            : t.app.changes.edited(entry);
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const oids = await env.commit(message, changes, change, !viaDraft || isNew || legacyText !== undefined);
      if (viaDraft) {
        const draft = { path: waitingPath, oid: oids[waitingPath], text: waitingText };
        const kept = isNew
          ? { path, oid: oids[path], text: next }
          : legacyText !== undefined
            ? { ...live, oid: oids[live.path], text: legacyText }
            : changedTimes
              ? { ...live, times: await timesOf(live.path) }
              : live;
        images.markSaved(used);
        setLive(kept);
        setWaiting(draft);
        setBase({ ...kept, text: waitingText });
        setValues(valuesOf(collection, { ...kept, text: waitingText }));
        setBodyChanged(false);
        setSavedAt(new Date());
        env.onSaved(kept, { files: [draft], removed: [] });
        notify({
          text: scheduling
            ? t.forms.versions.savedScheduled(when(new Date(at)))
            : changedTimes
              ? t.forms.versions.savedTimes(entry)
              : t.forms.versions.savedWaiting,
        });
        return kept;
      }
      const file = path in oids ? path : livePathOf({ '@type': post ? 'BlogPosting' : 'WebPage', url: address });
      const nowLive = isPublished(next);
      const kept = nowLive ? withoutPublishTime(live.times) : live.times;
      const times = isNew || changedTimes || nowLive !== livePublished ? await timesOf(file) : kept;
      const saved = { path: file, oid: oids[file], text: next, times };
      setLive(saved);
      if (intent === 'publish' || (moved && !renaming)) setFollowsH1(false);
      if (foldWaiting) setWaiting(null);
      images.markSaved(used);
      setBase(saved);
      setValues(valuesOf(collection, saved));
      setBodyChanged(false);
      setSavedAt(new Date());
      env.onSaved(saved, {
        files: [
          ...others.map((f) => ({ ...f, oid: oids[f.path] })),
          ...redirectChanges
            .filter((c) => c.path === REDIRECTS)
            .map((c) => ({ path: REDIRECTS, oid: oids[REDIRECTS], text: String(c.content) })),
          ...recordChanges
            .filter((c) => typeof c.content === 'string')
            .map((c) => ({ path: c.path, oid: oids[c.path], text: String(c.content) })),
        ],
        removed: [...(base.path && file !== base.path ? [base.path] : []), ...(foldWaiting && waiting ? [waiting.path] : [])],
      });
      notify({ text: changedTimes ? t.forms.versions.savedTimes(entry) : savedText(change), kind: 'saved' });
      if (version) onVersion(null);
      if (moved && !renaming) {
        void choose({
          title: t.forms.entry.movedTitle,
          text: t.forms.entry.movedText(address, url, post, redirectsPath()),
          choices: [
            { value: 'ok', label: t.forms.entry.ok },
            { value: 'see', label: t.forms.entry.seeRedirects },
          ],
          cancel: false,
        }).then((seen) => seen?.choice === 'see' && (location.hash = TAB_ROUTES.redirects));
      }
      return saved;
    } catch (e) {
      if (e instanceof ConflictError && e.exists && isNew && !typed) {
        const chosen = await otherTitle(String(values.title), loaded, String(values.title));
        if (chosen) {
          setSaving(false);
          return saveTitled(chosen, values, intent, at);
        }
        return;
      }
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  async function timesOf(path: string) {
    if (!inDatabase) return undefined;
    try {
      return (await env.load([path]))[0]?.times;
    } catch {
      return {};
    }
  }

  const nameForMessages = () => {
    const what = `"${slugOf(live.path, collection.folder)}"`;
    const entry = kindAndName(collection.singular, String(initial.title ?? '').trim() || slugOf(live.path, collection.folder));
    return { what, entry, singular: asWritten(collection).singular };
  };
  const act = (message: string, changes: Change[], change: string, onSite: boolean, done: (oids: Record<string, string>) => void) =>
    run(async () => {
      done(await env.commit(message, changes, change, onSite));
      return { text: onSite ? savedText(change) : change, ...(onSite ? { kind: 'saved' as const } : {}) };
    });
  async function run(work: () => Promise<Status>) {
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const done = await work();
      setSavedAt(new Date());
      notify(done);
      return true;
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }
  const showFile = (shown: RepoFile) => {
    setBase(shown);
    setValues(valuesOf(collection, shown));
    setBodyChanged(false);
    setBody(splitFrontmatter(shown.text).body);
    setEra((n) => n + 1);
  };
  async function publishNow() {
    if (waiting && livePublished && (await liveChangedAfter())) {
      const answer = await choose({
        title: t.forms.versions.overwriteTitle,
        text: t.forms.versions.overwriteText(post),
        choices: [{ value: 'publish', label: t.forms.versions.publish }],
      });
      if (!answer) return;
    }
    return save(undefined, named(), 'publish');
  }
  async function liveChangedAfter() {
    if (!waiting) return false;
    try {
      const at = await env.savedAt([live.path, waiting.path]);
      const [l, w] = [at[live.path], at[waiting.path]];
      return !!l && !!w && l > w;
    } catch {
      return false;
    }
  }
  async function unpublishNow() {
    if (standard) return notify({ text: t.forms.versions.standardPage, error: true });
    const answer = await choose({
      title: t.forms.versions.unpublishTitle(post),
      text: t.forms.versions.unpublishText(post),
      choices: [{ value: 'unpublish', label: t.forms.versions.unpublish }],
      input: inDatabase
        ? {
            label: t.forms.versions.redirectTo,
            value: live.times?.redirect ?? '',
            hint: t.forms.versions.redirectHint,
            pages: redirectGroups(env.files, live.path),
          }
        : undefined,
    });
    if (!answer) return;
    const { what, entry, singular } = nameForMessages();
    if (inDatabase)
      return run(async () => {
        const saved = await env.pages.unpublish(live, answer.text);
        setLive(saved);
        setWaiting(null);
        setEditing('waiting');
        showFile(saved);
        env.onSaved(saved, {
          files: [],
          removed: [...(saved.path === live.path ? [] : [live.path]), ...(waiting ? [waiting.path] : [])],
        });
        return { text: savedText(t.forms.versions.unpublished(entry)), kind: 'saved' as const };
      });
    const changes = commitChanges(unpublishPage({ path: live.path, text: live.text, drafts: waiting ? { waiting: waiting.text } : {} }), [
      live,
      ...(waiting ? [waiting] : []),
    ]);
    const kept = waiting && changes.length > 1 ? waiting : null;
    await act(siteT.forms.versions.commit.unpublish(singular, what), changes, t.forms.versions.unpublished(entry), true, (oids) => {
      const text = String(changes[0].content);
      const path = live.path in oids ? live.path : (Object.keys(oids).find((each) => each !== waiting?.path) ?? live.path);
      const saved = { path, oid: oids[path], text };
      setLive(saved);
      if (kept) setWaiting(null);
      if (kept || !waiting) {
        setBase(saved);
        setValues(valuesOf(collection, saved));
      }
      env.onSaved(saved, { files: [], removed: [...(path === live.path ? [] : [live.path]), ...(kept ? [kept.path] : [])] });
    });
  }
  async function discardNow(draft = !!waiting) {
    if (draft ? !waiting : !dirty) return;
    const answer = await choose({
      title: draft ? t.forms.versions.discardDraftTitle : t.forms.versions.discardTitle,
      text: t.forms.versions.discardText(post, livePublished),
      choices: [{ value: 'discard', label: draft ? t.forms.versions.discardDraft : t.app.discard }],
    });
    if (!answer) return;
    const { what, entry, singular } = nameForMessages();
    const back = draft || !waiting || editsLive ? live : { ...live, text: waiting.text };
    const reset = () => {
      setEditing(waiting && !draft && editsLive ? 'live' : 'waiting');
      showFile(back);
    };
    if (!draft || !waiting) {
      reset();
      notify({ text: t.forms.versions.discarded(entry) });
      return;
    }
    const changes = commitChanges(discardWaiting({ path: live.path, text: live.text, drafts: { waiting: waiting.text } }), [live, waiting]);
    await act(siteT.forms.versions.commit.discard(singular, what), changes, t.forms.versions.discarded(entry), false, () => {
      const kept = { ...live, times: withoutPublishTime(live.times) };
      setLive(kept);
      setWaiting(null);
      reset();
      env.onSaved(kept, { files: [], removed: [waiting.path] });
    });
  }
  async function switchTo(id: string) {
    const to = id === 'live' ? 'live' : 'waiting';
    if (!waiting || to === (editsLive ? 'live' : 'waiting')) return;
    if (dirty) {
      const answer = await choose({
        title: t.forms.versions.switchTitle,
        text: t.forms.versions.switchText,
        choices: [{ value: 'switch', label: t.forms.versions.switchAction }],
      });
      if (!answer) return;
    }
    setEditing(to);
    showFile(to === 'live' ? live : { ...live, text: waiting.text });
  }
  async function saveTimes(changed: ChangedTimes) {
    const same = !Object.keys(changed).length;
    if (same && !dirty) return true;
    if (!inDatabase) {
      const at = same ? scheduledAt : changed.publishTime;
      return at ? save(undefined, named(), 'schedule', at) : cancelSchedule();
    }
    if (!isNew && typedAddress && typedAddress !== url) return notify({ text: t.forms.versions.scheduleWithAddress, error: true });
    const savesText = isNew || (dirty && !(editsLive && changed.publishTime === null));
    const page = savesText ? await save(undefined, named(), 'draft', '', isNew || same ? undefined : changed) : live;
    if (page && version) onVersion(null);
    if (!page || same || (!isNew && page !== live)) return page;
    if (!page.times) return notify({ text: t.forms.versions.keptAsFile, error: true });
    setSaving(true);
    try {
      const next = { ...page, times: await env.pages.schedule(page.path, changed) };
      setLive(next);
      env.onSaved(next);
      notify({ text: t.forms.versions.savedTimes(kindAndName(collection.singular, String(values.title ?? '').trim())) });
      return next;
    } catch (e) {
      const { message } = e as Error;
      const text = isNew ? t.forms.versions.savedNotScheduled(message) : e instanceof ConflictError ? message : t.common.notSaved(message);
      notify({ text, error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }
  async function cancelSchedule() {
    if (!waiting) return;
    const { what, entry, singular } = nameForMessages();
    const changes = commitChanges(schedule({ path: live.path, text: live.text, drafts: { waiting: waiting.text } }, null), [live, waiting]);
    return act(
      siteT.forms.versions.commit.cancelSchedule(singular, what),
      changes,
      t.forms.versions.scheduledCancelled(entry),
      false,
      (oids) => {
        const draft = { path: waiting.path, oid: oids[waiting.path], text: String(changes[0].content) };
        setWaiting(draft);
        if (!editsLive) setBase({ ...base, text: draft.text });
        env.onSaved(live, { files: [draft], removed: [] });
      },
    );
  }
  const scheduleRow = { label: t.forms.versions.schedule, onClick: () => setTimesOpen(true) };
  const dangerRows: { label: string; icon?: string; onClick: () => void; filled?: boolean }[] = isNew
    ? []
    : [
        ...(dirty ? [{ label: t.app.discard, icon: 'undo', onClick: () => void discardNow(false) }] : []),
        ...(waiting ? [{ label: t.forms.versions.discardDraft, icon: 'draft', onClick: () => void discardNow(true) }] : []),
        ...(collection.deletable
          ? [{ label: t.forms.deleteOne(collection.singular), filled: true, onClick: () => env.remove(collection, live, setDeleting) }]
          : []),
      ];
  const dangerButtons = dangerRows.map((a) => (
    <Button
      key={a.label}
      kind={a.filled ? 'filled' : 'outlined'}
      tone="error"
      icon={a.icon ?? 'delete'}
      disabled={saving || deleting}
      onClick={a.onClick}
    >
      {a.label}
    </Button>
  ));
  const publishBar = editsLive
    ? {
        onPublish: publishNow,
        actions: [...(dirty ? [] : [{ label: t.forms.versions.unpublish, onClick: unpublishNow }])],
      }
    : state === 'draft'
      ? { label: t.forms.versions.publish, onPublish: publishNow, actions: [scheduleRow] }
      : {
          ...(state === 'waiting' || dirty ? { label: t.forms.versions.publish } : {}),
          onPublish: publishNow,
          actions: [scheduleRow, ...(dirty ? [] : [{ label: t.forms.versions.unpublish, onClick: unpublishNow }])],
        };

  const [openPreview, previewPage] = usePagePreview(file.path || `new/${collection.id}`, preview, formTitle);
  const showPreview = () =>
    openPreview(() => {
      const layout = collection.fields.filter((f) => f.layout);
      const relaid = !isNew && changed.some((f) => f.layout);
      const sameLayout = (data: Record<string, unknown>) =>
        layout.every((f) =>
          f.offered === 'templates'
            ? templateOf({ template: data[f.name] }, offered) === templateOf({ template: values[f.name] }, offered)
            : f.type === 'boolean'
              ? booleanRead(data[f.name], f.missing) === (values[f.name] === true)
              : String(data[f.name] || '') === String(values[f.name] || ''),
        );
      const changes = (...names: string[]) => isNew || relaid || !livePublished || changed.some((f) => names.includes(f.name));
      const others =
        isNew || relaid || !livePublished
          ? env.files
              .filter(
                (f) => f.path.startsWith(`${collection.folder}/`) && f.path.endsWith('.md') && f.path !== base.path && isPublished(f.text),
              )
              .map((f) => ({ f, data: readFields(splitFrontmatter(f.text).yaml) }))
              .filter(({ data }) => sameLayout(data))
              .map(({ f, data }) => addressNow(collection, f, data))
              .slice(0, 5)
          : [];
      const markdown = bodyChanged ? text.current?.markdown() : null;
      const h1 = collection.blocks ? pageH1(markdown ?? parts.body) : undefined;
      return {
        shell: isNew || !livePublished || (relaid && others.length) ? others : url,
        heading: h1?.heading ?? (changes('title', 'heading') ? String(values.heading || named().title) : undefined),
        headingHtml: h1?.html,
        post: collection.fields.some((f) => f.name === 'image'),
        image:
          collection.fields.some((f) => f.name === 'image') && changes('image', 'imageAlt', 'imageDecorative')
            ? values.image
              ? {
                  src: String(values.image),
                  alt: values.imageDecorative === true ? '' : String(values.imageAlt ?? ''),
                  decorative: values.imageDecorative === true,
                  crop: newImage ? undefined : cropOf(readFields(parts.yaml).imageCrop),
                }
              : null
            : undefined,
        body: markdown ?? shown?.body ?? parts.body,
        data: {
          lists: env.lists,
          testimonials: env.testimonials,
          site: env.site,
          relations: env.relations,
          path: url,
        },
      };
    });

  const field = (f: Field) => {
    if (f.name === 'status' || f.name === 'publishAt') return false;
    if (!inUse(f, collection.fields, values)) return false;
    if (f.name === 'title' && collection.blocks && isNew) return false;
    const shown = f.offered ? templateFieldOf(f, env.files, values[f.name]) : f;
    if (!shown) return false;
    const value = f.offered ? shownTemplate(shown, values[f.name]) : values[f.name];
    const change = f.name === 'title' ? (v: unknown) => onTitle(String(v ?? '')) : (v: unknown) => set(f.name, v);
    return <FieldInput key={f.name} field={shown} value={value} onChange={change} />;
  };

  const headField = (name: string) => collection.fields.find((f) => f.name === name);
  const titleField = headField('title');
  const author = env.site.contact;
  const postHead = post && titleField && (
    <header className="mo-editor-post-head" data-post-head>
      <HeadTitle field={titleField} value={values.title} onChange={(v) => onTitle(String(v ?? ''))} />
      {author.name && (
        <p>
          <span className="mo-typescale-title-small mo-editor-author-name">{author.name}</span>
          {author.role && <span className="mo-typescale-body-medium mo-editor-author-role">{author.role}</span>}
        </p>
      )}
      <div className="mo-stack">
        {headField('image') && <HeadImage field={headField('image')!} value={values.image} onChange={(v) => set('image', v)} />}
        {['imageDecorative', 'imageAlt'].map((n) => headField(n) && field(headField(n)!))}
      </div>
      <div className="mo-editor-post-meta">{['date', 'categories'].map((n) => headField(n) && field(headField(n)!))}</div>
    </header>
  );

  return (
    <Fields.Provider value={fields}>
      <WrongField.Provider value={wrongField.field}>
        <ScreenHidden.Provider value={preview}>
          <FormFrame
            appBar="Static"
            title={formTitle}
            back={{ href: `#list/${collection.id}`, label: collection.label }}
            status={versionStatus({
              state,
              editsLive,
              scheduledAt,
              unpublishAt: live.times?.unpublishTime,
              savedAt,
              saving,
              deleting,
              isNew,
              autosave: autosaves && dirty ? autosave.state : undefined,
            })}
            publish={publishBar}
            dirty={dirty}
            saving={saving || deleting}
            deleting={deleting}
            onSave={() => save()}
            saveLabel={t.forms.versions.saveDraft}
            tabs={
              coreSwitch && waiting && !isNew
                ? versionTabs({
                    versions: waitingVersions,
                    editing: editsLive ? 'live' : 'waiting',
                    busy: saving || deleting,
                    onEdit: (id) => void switchTo(id),
                  })
                : undefined
            }
          >
            {version && <VersionNotice version={version} onCurrent={() => onVersion(null)} />}
            {waiting && !isNew && (
              <>
                {!coreSwitch && (
                  <Switch
                    entry={{ path: live.path, collection: collection.id, title: String(initial.title ?? ''), post }}
                    versions={waitingVersions}
                    editing={editsLive ? 'live' : 'waiting'}
                    busy={saving || deleting}
                    onEdit={(id) => void switchTo(id)}
                    publish={() => publishNow()}
                    schedule={(at) => saveTimes({ publishTime: at })}
                    unpublish={unpublishNow}
                    discard={() => discardNow()}
                  />
                )}
                <WaitingNotice editsLive={editsLive} when={scheduledAt ? when(new Date(scheduledAt)) : undefined} />
              </>
            )}
            <FormColumns
              sticky
              main={
                <>
                  {shows('settings') && (
                    <FoldSection {...sectionProps('settings')}>{fieldsIn(collection, 'settings').map(field)}</FoldSection>
                  )}
                  <FoldSection {...sectionProps('content')} fixed>
                    {post ? postHead : fieldsIn(collection, 'content').map(field)}
                    <div ref={textBox} className="mo-editor-text-anchor">
                      <span className="mo-typescale-title-small mo-editor-field-title">{t.forms.text}</span>
                      <MarkdownEditor
                        key={era}
                        ref={text}
                        value={(restoredBody?.era === era ? restoredBody.body : undefined) ?? shown?.body ?? parts.body}
                        onChange={onText}
                        addImage={pickImage}
                        libraryAlt={libraryAlt}
                        blocks={collection.blocks ? blockAsk : undefined}
                        h1={!!collection.blocks}
                        startFocused={isNew}
                        onH1={collection.blocks ? onH1 : undefined}
                        sheet={blockAsk}
                        looks={
                          front
                            ? (items) =>
                                looksOf(items, { file: `${config.standardPages}#front`, leads: frontLeads, sectionLooks, headingLooks })
                            : undefined
                        }
                        sections={front}
                        frame
                        onPreview={showPreview}
                        viewOnSite={isNew ? undefined : url}
                      />
                    </div>
                  </FoldSection>
                  {shows('seo') && (
                    <FoldSection {...sectionProps('seo')} bodyRef={seoBox}>
                      {rating.length > 0 && <CheckList title={t.forms.seoRating.title} items={rating} />}
                      <SearchPreview
                        domain={config.domain}
                        path={resultPath}
                        siteName={sharing.name}
                        title={result.title}
                        description={result.description}
                        date={post ? String(values.date ?? '') : undefined}
                        keyword={String(values.keyword ?? '')}
                      />
                      {fieldsIn(collection, 'seo').map(field)}
                    </FoldSection>
                  )}
                  {shows('share') && (
                    <FoldSection {...sectionProps('share')} bodyRef={shareBox}>
                      <SharePreview
                        image={shownAt(splitPicture(card.image).src)}
                        domain={config.domain}
                        title={card.title}
                        description={card.description}
                      />
                      {fieldsIn(collection, 'share').map(field)}
                    </FoldSection>
                  )}
                  {shows('versions') && (
                    <FoldSection {...sectionProps('versions')}>
                      <VersionList env={env} path={base.path} oid={base.oid} onPick={onVersion} />
                    </FoldSection>
                  )}
                  {shows('danger') && (
                    <FoldSection {...sectionProps('danger')}>
                      {dangerButtons.length > 1 ? <ButtonGroup label={t.forms.danger}>{dangerButtons}</ButtonGroup> : dangerButtons}
                    </FoldSection>
                  )}
                </>
              }
              pane={
                <SectionPane title={formTitle}>
                  <nav aria-label={t.forms.sections.title}>
                    <SheetList inPane>
                      {sections.map(({ id, label, badge }) => (
                        <ListItem
                          key={id}
                          headline={label}
                          truncate
                          selected={id === section}
                          aria-current={id === section ? 'location' : undefined}
                          trailingSupporting={badge ? <Badge count={badge === true ? undefined : badge} /> : undefined}
                          onClick={() => pick(id)}
                        />
                      ))}
                    </SheetList>
                  </nav>
                </SectionPane>
              }
            />
          </FormFrame>
        </ScreenHidden.Provider>
        {blockDialog}
        {picker}
        {timesOpen && (
          <ScheduleDialog
            times={live.times ?? { publishTime: scheduledAt }}
            live={livePublished}
            text={(inDatabase ? t.forms.versions.scheduleText : t.forms.versions.scheduleFileText)(post, zoneName)}
            standard={!!standard}
            publishOnly={!inDatabase}
            groups={redirectPages}
            typed={typedTimes}
            onSave={async (changed, typed) => {
              setTypedTimes(typed);
              if (await saveTimes(changed)) setTypedTimes(undefined);
            }}
            onClose={() => {
              setTimesOpen(false);
              setTypedTimes(undefined);
            }}
          />
        )}
        {previewPage}
      </WrongField.Provider>
    </Fields.Provider>
  );
}

function versionStatus({
  state,
  editsLive,
  scheduledAt,
  unpublishAt,
  savedAt,
  saving,
  deleting,
  isNew,
  autosave,
}: {
  state: 'draft' | 'published' | 'waiting';
  editsLive?: boolean;
  scheduledAt?: string;
  unpublishAt?: string;
  savedAt?: Date | null;
  saving: boolean;
  deleting?: boolean;
  isNew?: boolean;
  autosave?: AutosaveState;
}) {
  if (deleting || saving) return savedStatus({ savedAt, saving, deleting, isNew });
  if (autosave === 'saving') return <LoadingIndicator>{t.forms.versions.autosave.saving}</LoadingIndicator>;
  if (autosave) return t.forms.versions.autosave[autosave];
  if (isNew) return savedStatus({ savedAt, saving, deleting, isNew });
  if (editsLive) return t.forms.versions.editingLive;
  if (scheduledAt) return t.forms.versions.scheduledLine(when(new Date(scheduledAt)));
  if (state === 'draft') return t.forms.versions.draftLine;
  if (unpublishAt) {
    const now = state === 'waiting' ? t.forms.versions.waitingLine : t.forms.versions.live;
    return `${now} · ${t.forms.versions.unpublishLine(when(new Date(unpublishAt)))}`;
  }
  if (state === 'waiting') return t.forms.versions.waitingLine;
  return savedAt ? t.forms.versions.publishedLine(when(savedAt)) : undefined;
}

const pickedRenamed = (text: string, was: string, name: string) =>
  text.replace(/^<div data-block="posts".*$/gm, (line) => line.replaceAll(`&quot;${was}&quot;`, `&quot;${name}&quot;`));
