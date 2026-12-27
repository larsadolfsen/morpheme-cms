import { useMemo, useState } from 'react';
import { entryName, slugify, slugOf, type DataFile, type FilesCollection, type FolderCollection } from './schema';
import { config, header, keptBy, sharing, siteName, usesOf } from '@site/editor';
import { apps, asWritten, collections } from './editor/data/settings/site';
import { kindDraw } from './apps';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import { clean, newItem, newValue, problemAt } from './editor/data/save/check';
import { FieldInput } from './editor/blocks/fields/FieldInput';
import { FieldList } from './editor/blocks/fields/FieldList';
import { Fields, type FieldContext } from './editor/blocks/fields/context';
import { useWrongField, WrongField } from './editor/blocks/fields/wrongField';
import { CreateFab } from './editor/components/CreateFab';
import { DataFileFields } from './DataFileFields';
import { fieldsOf, valuesOf } from './editor/data/files/dataFileValues';
import SectionsField from './SectionsField';
import { notOffered, withPageBlocks } from './editor/data/blocks/registry';
import { shownAt } from './images';
import { creditedIn, useUploads } from './editor/data/files/uploads';
import { isUploadPath } from '../lib/storage/pagePaths.mjs';
import { creditChanges, recordsIn } from './fileRecords.mjs';
import { libraryAltOf } from './imageAlt.mjs';
import { splitPicture } from '../lib/crop.mjs';
import { useMediaPicker } from './editor/screens/files/useMediaPicker';
import FormFrame, { savedStatus, useSavedAt } from './FormFrame';
import { savedOn, VersionNotice, VersionsButton, WithVersions, type ShownVersion } from './editor/blocks/versions/Versions';
import { CheckList } from './editor/components/CheckList';
import { FoldSection } from './editor/components/FoldSection';
import { FormColumns } from './editor/components/FormColumns';
import { Group, Notice } from './ui';
import { Preview } from './editor/components/Preview';
import { SharePreview } from './editor/components/SharePreview';
import Button from '@theme/ui/Button';
import { SearchPreview } from './SearchPreview';
import { searchedAs } from './editor/data/lists/googleResult.mjs';
import { plain, SEO_FIELDS, seoRating, SHARE_FIELDS, sharedAs } from './editor/data/seo/seo';
import type { Env } from './editor/shell/App';
import { capital, kindAndName, lower, nameOf, savedText } from './editor/data/save/deploy';
import { siteT, t } from './i18n';
import { fileLabel, kindOf } from './editor/blocks/preview/FileView';
import { ListItem } from '@theme/ui/List';

type Props = {
  collection: FolderCollection | FilesCollection;
  dataFile?: DataFile;
  file: RepoFile;
  env: Env;
  kind?: string;
};

export default function DataForm(props: Props) {
  return (
    <WithVersions notify={props.env.notify}>
      {(version, onVersion) => <Form {...props} version={version} onVersion={onVersion} />}
    </WithVersions>
  );
}

function Form({
  collection,
  dataFile,
  file,
  env,
  kind,
  version,
  onVersion,
}: Props & { version: ShownVersion | null; onVersion: (v: ShownVersion | null) => void }) {
  const off = useMemo(() => notOffered(env.files), [env.files]);
  const fields = useMemo(
    () => withPageBlocks(dataFile ? fieldsOf(dataFile) : (collection as FolderCollection).fields),
    [dataFile, collection],
  );
  const [base, setBase] = useState(file);
  const isNew = !base.path;
  const kinds = collection.kind === 'folder' ? collection.kinds : undefined;
  const initial = useMemo(
    () =>
      isNew
        ? { ...newValue(fields), ...(kinds && kind ? { [kinds]: kind } : {}) }
        : valuesOf(base.text, fields, dataFile, collection, env.files),
    [base],
  );
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    version ? valuesOf(version.text, fields, dataFile, collection, env.files) : initial,
  );
  const notify = env.notify;
  const wrongField = useWrongField(
    (text) => notify({ text, error: true }),
    (path) => {
      const name = path.split('.')[0];
      if (SEO_FIELDS.includes(name)) setSeoOpen(true);
      if (SHARE_FIELDS.includes(name)) setShareOpen(true);
    },
  );
  const [seoOpen, setSeoOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  const fixed = collection.kind === 'files' && !!collection.pages;
  const [savedAt, setSavedAt] = useSavedAt(env, fixed ? base.path : '');

  const images = useUploads(env, { inGit: true });
  const [pickImage, picker] = useMediaPicker(
    env.media.filter(({ path }) => !isUploadPath(path)),
    images,
    env.files,
  );
  const fileRecords = useMemo(() => recordsIn(env.files, config.fileRecords), [env.files]);
  const context: FieldContext = {
    relations: env.relations,
    lists: env.lists,
    testimonials: env.testimonials,
    site: env.site,
    pickImage,
    libraryAlt: (src) => libraryAltOf(fileRecords, src),
    page: fixed && dataFile!.view.endsWith('/') ? dataFile!.view : undefined,
  };

  const view = fixed ? dataFile!.view : undefined;

  async function save() {
    if (wrongField.stop(problemAt(fields, values))) return;
    let data: unknown = clean(fields, values);
    if (collection.kind === 'folder' && collection.fresh) delete (data as Record<string, unknown>)[collection.fresh.field];
    let path = base.path;
    if (isNew) {
      const folder = collection as FolderCollection;
      const named = data as Record<string, unknown>;
      const from = [folder.slugFrom].flat().find((name) => String(named[name] ?? '').trim());
      const writtenKind = asWritten(folder)
        .fields.find((f) => f.name === folder.kinds)
        ?.options?.find((o) => o.value === kindNow)?.label;
      const slug = slugify(String((from && named[from]) || writtenKind || ''));
      if (!slug) return notify({ text: t.forms.nameNeedsLetters, error: true });
      path = `${folder.folder}/${slug}.json`;
      for (let n = 2; env.files.some((f) => f.path === path); n++) path = `${folder.folder}/${slug}-${n}.json`;
      if (folder.orderable) data = { order: env.nextOrder(folder), ...(data as object) };
    }
    const text = `${JSON.stringify(data, null, 2)}\n`;
    if (text === base.text) return notify({ text: t.forms.nothingToSave });
    const kept = !isNew && !dataFile ? keptBy(collection, path, data as Record<string, unknown>, env.files) : null;
    if (kept) return notify(kept);
    const what = dataFile ? asWritten(dataFile).label.toLowerCase() : `"${slugOf(path, (collection as FolderCollection).folder)}"`;
    const used = images.usedIn(text);
    const message = isNew
      ? siteT.forms.commit.create(asWritten(collection).create!, what)
      : version
        ? siteT.history.commit.restoreVersion(dataFile ? what : `${asWritten(collection).singular} ${what}`, savedOn(version))
        : dataFile
          ? siteT.forms.commit.edit(what)
          : siteT.forms.commit.editOne(asWritten(collection).singular, what);
    const recordChanges = creditChanges([], recordsIn(env.files, config.fileRecords), config.fileRecords, creditedIn(used));
    const changes = [
      { path, content: text, oid: base.oid || null },
      ...used.map((u) => ({ path: u.path, content: u.bytes, oid: null })),
      ...recordChanges,
    ];
    const entry = dataFile ? lower(dataFile.label) : kindAndName(collection.singular, nameOf(collection, { path, text }));
    const change = isNew ? t.app.changes.created(entry) : version ? t.app.changes.restored(entry) : t.app.changes.edited(entry);
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const oids = await env.commit(message, changes, change);
      images.markSaved(used);
      if (fixed) setSavedAt(new Date());
      const saved = { path, oid: oids[path], text };
      setBase(saved);
      setValues(JSON.parse(text));
      env.onSaved(saved);
      for (const c of recordChanges) if (typeof c.content === 'string') env.onSaved({ path: c.path, oid: oids[c.path], text: c.content });
      notify({ text: savedText(change), kind: 'saved' });
      if (version) onVersion(null);
      return true;
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  const text = fields.find((f) => f.type === 'blocks');
  const top = text ? fields.filter((f) => f.name === 'heading') : [];
  const others = text ? fields.filter((f) => f !== text && !top.includes(f) && f.name !== text.intro) : fields;
  const seoFields = others.filter((f) => SEO_FIELDS.includes(f.name));
  const shareFields = others.filter((f) => SHARE_FIELDS.includes(f.name));
  const rest = others.filter((f) => !seoFields.includes(f) && !shareFields.includes(f));
  const seoNow = JSON.stringify([
    values.heading,
    values.name,
    values.intro,
    values.seoTitle,
    values.seoDescription,
    values.keyword,
    values.noindex,
    values.nofollow,
    values.canonical,
  ]);
  const rating = useMemo(() => {
    if (!seoFields.length) return [];
    const h1 = String(values.heading ?? values.name ?? '');
    const intro = text?.intro ? String(values[text.intro] ?? '') : '';
    return seoRating({
      post: false,
      title: h1,
      h1,
      body: intro,
      seoTitle: String(values.seoTitle ?? ''),
      seoDescription: String(values.seoDescription ?? ''),
      descriptionFrom: intro.trim() ? t.forms.seoRating.fromIntro : t.forms.seoRating.fromCount,
      keyword: String(values.keyword ?? ''),
      noindex: values.noindex === true,
      canonical: String(values.canonical ?? ''),
      relations: env.relations,
    });
  }, [seoNow, seoFields.length]);
  const pageNow = () => {
    const name = String(values.heading ?? values.name ?? '');
    const intro = text?.intro ? plain(String(values[text.intro] ?? '')) : '';
    const tag = collection.kind === 'folder' && base.path ? slugOf(base.path, collection.folder) : '';
    const count = env.site.posts.filter((p) => p.categories.includes(tag)).length;
    return {
      title: name,
      seoTitle: String(values.seoTitle ?? ''),
      seoDescription: String(values.seoDescription ?? ''),
      description: intro || (collection.kind === 'folder' ? siteT.forms.tagShared(count, name) : ''),
      site: sharing,
    };
  };
  const card = () => sharedAs({ ...pageNow(), shareImage: String(values.shareImage ?? '') });
  const resultPath = () => {
    if (fixed) return dataFile!.view;
    if (collection.kind !== 'folder') return '/';
    return `/blog/tags/${base.path ? slugOf(base.path, collection.folder) : slugify(String(values.name ?? ''))}/`;
  };
  const result = seoFields.length > 0 && seoOpen ? searchedAs(pageNow()) : null;
  const seoSection = seoFields.length > 0 && (
    <FoldSection title={t.forms.seo} open={seoOpen} onToggle={() => setSeoOpen(!seoOpen)}>
      {rating.length > 0 && <CheckList title={t.forms.seoRating.title} items={rating} />}
      {result && (
        <SearchPreview
          domain={config.domain}
          path={resultPath()}
          siteName={sharing.name}
          title={result.title}
          description={result.description}
          keyword={String(values.keyword ?? '')}
        />
      )}
      <FieldList fields={seoFields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />
    </FoldSection>
  );
  const shared = shareFields.length > 0 && shareOpen ? card() : null;
  const shareSection = shareFields.length > 0 && (
    <FoldSection title={t.forms.share} open={shareOpen} onToggle={() => setShareOpen(!shareOpen)}>
      {shared && (
        <SharePreview
          image={shownAt(splitPicture(shared.image).src)}
          domain={config.domain}
          title={shared.title}
          description={shared.description}
        />
      )}
      <FieldList fields={shareFields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />
    </FoldSection>
  );
  const othersNow = JSON.stringify(Object.fromEntries(others.map((f) => [f.name, values[f.name]])));
  const page = useMemo(() => dataFile && { file: dataFile.file, values: JSON.parse(othersNow) as Record<string, unknown> }, [othersNow]);
  const field = (f: (typeof fields)[number]) => (
    <FieldInput key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues({ ...values, [f.name]: v })} />
  );

  const folder = collection.kind === 'folder' ? collection : null;
  const kindField = folder?.kinds ? folder.fields.find((f) => f.name === folder.kinds) : undefined;
  const kindNow = kindField ? String(values[kindField.name] ?? kindField.default ?? '') : '';
  const kindLabel = kindField?.options?.find((o) => o.value === kindNow)?.label ?? '';
  const appKind = apps.find((a) => a.id === kindNow)?.kinds?.[collection.id];
  const draw = (appKind && kindDraw(appKind, folder ?? undefined)) ?? folder?.draws?.[kindNow];
  const drawn =
    draw &&
    (appKind?.variants ?? [{ label: '', props: {} }]).map((v) => ({
      label: v.label,
      node: draw(
        { ...values, ...v.props },
        {
          lists: env.lists,
          testimonials: env.testimonials,
          relations: env.relations,
          site: env.site,
          libraryAlt: context.libraryAlt,
        },
      ),
    }));
  const root = dataFile?.root;
  const uses = useMemo(() => (folder && !isNew ? usesOf(folder, env.files)(base) : []), [folder, isNew, env.files, base]);
  const items = root ? ((values[root.name] ?? []) as unknown[]) : [];
  const setItems = (v: unknown) => setValues({ ...values, [root!.name]: v });

  return (
    <Fields.Provider value={context}>
      <WrongField.Provider value={wrongField.field}>
        <FormFrame
          title={dataFile ? dataFile.label : isNew ? collection.create! : entryName(folder!, clean(fields, initial)) || kindLabel}
          back={
            header.includes(collection.id)
              ? { href: '#global/header', label: t.common.parts.header }
              : collection.id === 'footer'
                ? { href: '#global/footer', label: t.common.parts.footer }
                : collection.kind === 'files' && collection.files.length === 1
                  ? { href: '#', label: siteName }
                  : { href: `#list/${collection.id}`, label: collection.label }
          }
          status={fixed ? savedStatus({ savedAt, saving, deleting }) : undefined}
          view={view}
          actions={!isNew && <VersionsButton env={env} path={base.path} onPick={onVersion} />}
          dirty={dirty}
          saving={saving || deleting}
          deleting={deleting}
          onSave={save}
          onDelete={folder?.deletable && !isNew ? () => env.remove(folder, base, setDeleting) : undefined}
          deleteLabel={t.forms.deleteOne(collection.singular)}
          panel={!!text || !!drawn}
          wide={!!root}
        >
          {version && <VersionNotice version={version} onCurrent={() => onVersion(null)} />}
          {folder?.fresh && values[folder.fresh.field] === true && (
            <Notice
              title={folder.fresh.label(values)}
              action={
                <Button kind="text" disabled={saving} onClick={() => void save()}>
                  {folder.fresh.approve}
                </Button>
              }
            >
              {folder.fresh.notice}
            </Notice>
          )}
          {text ? (
            <FormColumns
              main={
                <>
                  {top.map(field)}
                  <SectionsField
                    field={text}
                    value={(values[text.name] ?? []) as Record<string, unknown>[]}
                    intro={text.intro ? String(values[text.intro] ?? '') : undefined}
                    page={page}
                    off={off}
                    onChange={(sections, intro) =>
                      setValues((v) => ({ ...v, [text.name]: sections, ...(text.intro ? { [text.intro]: intro } : {}) }))
                    }
                  />
                </>
              }
              side={
                <>
                  <h2 className="mo-typescale-title-large mo-editor-form-heading mo-editor-form-heading-first">{t.forms.otherFields}</h2>
                  <FieldInput
                    field={{ name: 'path', label: t.forms.address, type: 'readonly' }}
                    value={dataFile!.view}
                    onChange={() => {}}
                  />
                  {rest.map(field)}
                  {seoSection}
                  {shareSection}
                </>
              }
            />
          ) : root ? (
            <div className="mo-editor-stack-300">
              <DataFileFields dataFile={dataFile!} value={values} onChange={setValues} />
            </div>
          ) : drawn ? (
            <FormColumns
              first={<FieldList fields={fields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />}
              main={
                <div>
                  <p className="mo-editor-subtitle">{t.company.preview}</p>
                  <div className="mo-editor-stack-300">
                    {drawn.map((d) => (
                      <section key={d.label}>
                        {d.label && <h3 className="mo-editor-preview-label">{d.label}</h3>}
                        <Preview>{d.node}</Preview>
                      </section>
                    ))}
                  </div>
                </div>
              }
            />
          ) : seoFields.length ? (
            <div className="mo-editor-stack-300">
              <FieldList fields={rest} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />
              {seoSection}
              {shareSection}
            </div>
          ) : (
            <FieldList fields={fields} value={values} onChange={(v) => setValues(v as Record<string, unknown>)} />
          )}
          {uses.length > 0 && (
            <Group title={t.forms.usedOn}>
              {uses.map((u) => (
                <ListItem
                  key={u.path}
                  href={`#${u.path}`}
                  headline={u.name}
                  trailingIcon="keyboard_arrow_right"
                  {...(u.path.startsWith('files/')
                    ? { 'aria-label': fileLabel(kindOf(u.path), u.name) }
                    : /\.(json|md)$/i.test(u.name)
                      ? { 'aria-label': capital(kindAndName(t.forms.itemTitle, u.name)) }
                      : {})}
                />
              ))}
            </Group>
          )}
          {root && <CreateFab label={t.forms.addOne(root.singular!)} onClick={() => setItems([...items, newItem(root)])} />}
        </FormFrame>
        {picker}
      </WrongField.Provider>
    </Fields.Provider>
  );
}
