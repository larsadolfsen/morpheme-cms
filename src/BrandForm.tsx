import { useEffect, useState } from 'react';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import FormFrame from './editor/shell/FormFrame';
import { Group, SupportingText } from './ui';
import Button from '@theme/ui/Button';
import { SiteCard, SiteLoadingIndicator } from './themeUi';
import { pickImage } from './images';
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
  const dirty = Object.keys(changes).length > 0;

  useEffect(() => {
    env
      .load(BRAND_FILES)
      .then((files) => setLoaded(Object.fromEntries(files.map((f) => [f.path, f]))))
      .catch((e) => notify({ text: t.company.brand.notLoaded((e as Error).message), error: true }));
  }, []);

  async function pick(): Promise<Image | null> {
    const file = await pickImage();
    if (!file) return null;
    try {
      const image = await openImage(file);
      notify(null);
      return image;
    } catch (e) {
      notify({ text: (e as Error).message, error: true });
      return null;
    }
  }

  async function newLogo() {
    const image = await pick();
    if (!image) return;
    const text = logoFile(image);
    setLogo(svgUrl(text));
    setChanges((c) => ({ ...c, [LOGO]: text }));
  }

  async function newIcon() {
    const image = await pick();
    if (!image) return;
    setDrawing(true);
    try {
      const { files, preview } = await iconFiles(image, colorsOf(env.files).light.bg);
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
    const files = paths.map((path) => ({ path, content: changes[path], oid: loaded[path]?.oid ?? null }));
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
        <span className="mo-editor-brand-icon-box">
          {drawing ? (
            <SiteLoadingIndicator label="" aria-hidden />
          ) : (
            <img data-icon-preview src={icon} alt="" className="mo-keep mo-editor-brand-icon" />
          )}
        </span>
        <div className="mo-row">
          <Button kind="outlined" disabled={saving || drawing} onClick={newIcon}>
            {t.company.brand.newIcon}
          </Button>
        </div>
      </Group>
    </FormFrame>
  );
}
