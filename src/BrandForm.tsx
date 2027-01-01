import { useEffect, useRef, useState } from 'react';
import { config } from '@site/config';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import FormFrame from './editor/shell/FormFrame';
import { Group, SupportingText } from './ui';
import Button from '@theme/ui/Button';
import { SiteCard, SiteLoadingIndicator } from './themeUi';
import { shownAt } from './images';
import { creditedIn, type Original, useUploads } from './editor/data/files/uploads';
import { useMediaPicker } from './editor/screens/files/useMediaPicker';
import { creditChanges, recordsIn } from './fileRecords.mjs';
import List, { ListItem } from '@theme/ui/List';
import { BRAND_FILES, FAVICON, iconFiles, LOGO, logoFile, openImage, type Image } from './editor/data/files/brand';
import type { Env } from './editor/shell/App';
import { colorsOf } from './Colors';
import { savedText } from './editor/data/save/deploy';
import { siteName } from '@site/editor';
import { locale, siteT, t } from './i18n';

const svgUrl = (text: string) => URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));

export default function BrandForm({ env }: { env: Env }) {
  const notify = env.notify;
  const [loaded, setLoaded] = useState<Record<string, RepoFile> | null>(null);
  const [changes, setChanges] = useState<Record<string, string | Uint8Array>>({});
  const [logo, setLogo] = useState('/logo.svg');
  const [icon, setIcon] = useState('/editor/icon-192.png');
  const [saving, setSaving] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [sources, setSources] = useState<Record<string, string>>({});
  const original = useRef<Original | null>(null);
  const images = useUploads(env, { original });
  const [pickImage, picker] = useMediaPicker(env.media, images, env.files);
  const dirty = Object.keys(changes).length > 0;

  useEffect(() => {
    env
      .load(BRAND_FILES)
      .then((files) => setLoaded(Object.fromEntries(files.map((f) => [f.path, f]))))
      .catch((e) => notify({ text: t.company.brand.notLoaded((e as Error).message), error: true }));
  }, []);

  async function pick(path: string): Promise<Image | null> {
    const src = await pickImage();
    if (!src) return null;
    try {
      const image = await openImage(
        original.current?.src === src ? original.current.file : await fetch(shownAt(src)).then((res) => res.blob()),
      );
      setSources((all) => ({ ...all, [path]: src }));
      notify(null);
      return image;
    } catch (e) {
      notify({ text: (e as Error).message, error: true });
      return null;
    }
  }

  async function newLogo() {
    const image = await pick(LOGO);
    if (!image) return;
    const text = logoFile(image);
    setLogo(svgUrl(text));
    setChanges((c) => ({ ...c, [LOGO]: text }));
  }

  async function newIcon() {
    const image = await pick(FAVICON);
    if (!image) return;
    setDrawing(true);
    try {
      const { files, preview } = await iconFiles(image, colorsOf(env.files).light.surface);
      setIcon(preview);
      setChanges((c) => ({ ...c, ...files }));
    } catch (e) {
      notify({ text: (e as Error).message, error: true });
    } finally {
      setDrawing(false);
    }
  }

  async function save() {
    if (!loaded) return notify({ text: t.company.brand.notLoadedYet, error: true });
    const paths = Object.keys(changes);
    const message = siteT.company.commit.brand(LOGO in changes, FAVICON in changes);
    const used = images.usedIn(Object.values(sources).join('\n'));
    const records = creditChanges([], recordsIn(env.files, config.fileRecords), config.fileRecords, creditedIn(used));
    const files = [
      ...paths.map((path) => ({ path, content: changes[path], oid: loaded[path]?.oid ?? null })),
      ...used.map(({ path, bytes }) => ({ path, content: bytes, oid: null })),
      ...records,
    ];
    const change = t.app.changes.edited(
      new Intl.ListFormat(locale, { type: 'conjunction' }).format([
        ...(LOGO in changes ? [t.app.changes.logo] : []),
        ...(FAVICON in changes ? [t.app.changes.icon] : []),
      ]),
    );
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const oids = await env.commit(message, files, change);
      for (const { path, content } of records) if (typeof content === 'string') env.onSaved({ path, oid: oids[path], text: content });
      images.markSaved(used);
      setLoaded((all) => ({
        ...all,
        ...Object.fromEntries(
          paths.map((path) => [path, { path, oid: oids[path], text: typeof changes[path] === 'string' ? changes[path] : '' }]),
        ),
      }));
      setChanges({});
      notify({ text: savedText(change), kind: 'saved' });
      return true;
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormFrame
      title={t.common.parts.brand}
      back={{ href: '#company', label: t.common.parts.company }}
      dirty={dirty}
      saving={saving || drawing}
      onSave={save}
    >
      <Group title={t.company.brand.logo} text>
        <SupportingText medium>{t.company.brand.logoHint}</SupportingText>
        <div className="mo-row">
          <SiteCard kind="outlined" data-logo-preview="">
            <div className="mo-row">
              <img className="mo-keep" src={logo} alt="" width={36} height={40} />
              <span className="mo-typescale-title-medium">{siteName}</span>
            </div>
          </SiteCard>
        </div>
        <div className="mo-row">
          <Button kind="outlined" disabled={saving} onClick={newLogo}>
            {t.company.brand.newLogo}
          </Button>
        </div>
      </Group>
      <Group title={t.company.brand.icon} text>
        <SupportingText medium>{t.company.brand.iconHint}</SupportingText>
        <List kind="segmented">
          <ListItem
            leadingImage={drawing ? undefined : { src: icon, alt: '' }}
            leadingMedia={drawing && <SiteLoadingIndicator label="" aria-hidden />}
            headline={siteName}
          />
        </List>
        <div className="mo-row">
          <Button kind="outlined" disabled={saving || drawing} onClick={newIcon}>
            {t.company.brand.newIcon}
          </Button>
        </div>
      </Group>
      {picker}
    </FormFrame>
  );
}
