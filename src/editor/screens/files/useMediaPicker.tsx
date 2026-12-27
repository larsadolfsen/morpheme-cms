import type { RepoFile } from '../../data/save/github';
import { publicPath } from '../../../images';
import type { Uploads } from '../../data/files/uploads';
import { type ReactElement, useRef, useState } from 'react';
import { mediaOf } from './files';
import { mediaProvidersOf, activeApps } from '../../../apps';
import { apps } from '../../data/settings/site';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import { type MediaItem, providerFile, trackProviderDownload } from '../../data/files/mediaProviders';
import { t } from '../../../i18n';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetTitle } from '../../components/SheetTitle';
import { SheetBody } from '../../components/SheetBody';
import { Gallery } from './Gallery';
import { SiteToolbar } from '../../../themeUi';
import Button from '@theme/ui/Button';
import Chip from '@theme/ui/Chip';
import { Notice } from '../../../ui';
import MediaProviderPicker from '../../../MediaProviderPicker';

export function useMediaPicker(
  media: RepoFile[],
  images: Uploads,
  files: RepoFile[] = [],
): [() => Promise<string | null>, ReactElement, () => Promise<string[] | null>] {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(src: string | null) => void>(() => {});
  const answerMany = useRef<(srcs: string[] | null) => void>(() => {});
  const [many, setMany] = useState(false);
  const srcs = [...new Set([...images.added, ...mediaOf(media)].map((f) => publicPath(f.path)))];
  const providers = mediaProvidersOf(apps, activeApps(files));
  const [source, setSource] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const provider = providers.find((p) => `${p.app}/${p.id}` === source);

  const selection = useSelection({ order: srcs, enabled: many, spaceStarts: true, root: dialog });
  const done = (src: string | null) => {
    answer.current(src);
    answer.current = () => {};
    answerMany.current(null);
    answerMany.current = () => {};
    dialog.current?.close();
  };
  const answerer = () => {
    const asked = answer.current;
    return (src: string) => asked === answer.current && done(src);
  };
  const finish = () => {
    answerMany.current([...selection.keys]);
    answerMany.current = () => {};
    dialog.current?.close();
  };
  const ask = () =>
    new Promise<string | null>((resolve) => {
      answer.current = resolve;
      setMany(false);
      setProblem(null);
      dialog.current?.showModal();
    });
  const askMany = () =>
    new Promise<string[] | null>((resolve) => {
      answerMany.current = resolve;
      selection.clear();
      setMany(true);
      setProblem(null);
      dialog.current?.showModal();
    });

  async function pickFrom(item: MediaItem) {
    if (!provider) return;
    const reply = answerer();
    setAdding(true);
    setProblem(null);
    try {
      const upload = await images.addFile(await providerFile(provider, item), { ...item.credit, source: provider.label });
      trackProviderDownload(provider, item);
      reply(publicPath(upload.path));
    } catch (e) {
      setProblem((e as Error).message === 'image' ? t.media.providers.failed : (e as Error).message);
    } finally {
      setAdding(false);
    }
  }

  const element = (
    <BottomSheet
      ref={dialog}
      aria-label={many ? t.media.pickMany : t.media.pick}
      onClose={(e) => e.target === e.currentTarget && done(null)}
      onClick={(e) => e.target === dialog.current && done(null)}
    >
      <SheetTitle title={many ? t.media.pickMany : t.media.pick} onClose={() => done(null)} />
      <SheetBody>
        {many ? (
          <>
            <Gallery
              srcs={srcs}
              selection={selection}
              onPick={(src) => {
                const made = selection.row(src);
                if (made && 'selectable' in made) made.onSelectedChange?.();
              }}
            />
            {selection.count > 0 && (
              <SiteToolbar label={t.media.pick} kind="docked" className="mo-editor-media-pick-bar">
                <Button onClick={finish}>{t.media.addPicked(selection.count)}</Button>
              </SiteToolbar>
            )}
          </>
        ) : null}
        {many ? null : providers.length ? (
          <div className="mo-editor-media-providers" role="group" aria-label={t.media.pick}>
            <Chip kind="filter" selected={!provider} onClick={() => setSource(null)} label={t.media.providers.own} />
            {providers.map((p) => (
              <Chip
                kind="filter"
                key={`${p.app}/${p.id}`}
                selected={provider === p}
                onClick={() => setSource(`${p.app}/${p.id}`)}
                label={p.label}
              />
            ))}
          </div>
        ) : null}
        {many ? null : provider ? (
          <>
            {problem ? (
              <Notice role="alert" title={problem}>
                {null}
              </Notice>
            ) : null}
            <MediaProviderPicker
              key={`${provider.app}/${provider.id}`}
              provider={provider}
              busy={adding || images.uploading}
              onPick={(item) => void pickFrom(item)}
            />
          </>
        ) : (
          <>
            <Button
              kind="outlined"
              icon="upload"
              busy={images.uploading}
              onClick={async () => {
                const reply = answerer();
                const added = await images.upload();
                if (added) reply(publicPath(added.path));
              }}
            >
              {t.media.uploadNew}
            </Button>
            <Gallery srcs={srcs} onPick={done} />
          </>
        )}
      </SheetBody>
    </BottomSheet>
  );
  return [ask, element, askMany];
}
