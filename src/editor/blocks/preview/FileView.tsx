import { ArrowLink } from '../../components/ArrowLink';
import { fileKindOf, type FileKind } from '../../../images';
import { t } from '../../../i18n';
import { capital, kindAndName } from '../../data/save/deploy';
import { safeImageSrc } from '../../../../lib/safe-url.mjs';
import { materialIcon, type IconComponent as Icon } from '../../../icon';

export type Kind = 'image' | FileKind;
export const KINDS: Kind[] = ['image', 'pdf', 'video', 'zip'];
export const kindOf = (src: string): Kind => fileKindOf(src) ?? 'image';

export const fileLabel = (kind: Kind, name: string) => {
  return capital(kindAndName(t.media.kinds[kind].word, name));
};

export const fileIcons: Record<FileKind, Icon> = {
  pdf: materialIcon('picture_as_pdf'),
  video: materialIcon('video_file'),
  zip: materialIcon('folder_zip'),
};

export function FileView({ src, name }: { src: string; name: string }) {
  const kind = kindOf(name);
  const safe = safeImageSrc(src);
  if (!safe) return null;
  if (kind === 'image') return <img src={safe} alt="" className="mo-editor-file-preview mo-editor-file-preview-image" />;
  if (kind === 'video') return <video src={safe} controls preload="metadata" className="mo-editor-file-preview" />;
  return kind === 'pdf' ? (
    <ArrowLink href={safe} target="_blank" rel="noopener">
      {t.media.openPdf}
    </ArrowLink>
  ) : (
    <ArrowLink href={safe} download={name}>
      {t.media.download}
    </ArrowLink>
  );
}
