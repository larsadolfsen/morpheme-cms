import { useEffect, useId, useState, type ChangeEvent } from 'react';
import Tooltip from '@theme/ui/Tooltip';
import { cropOf } from '../../../lib/crop.mjs';
import { t } from '../../i18n';
import { altInUse, shownLibraryAlt } from '../../imageAlt.mjs';
import { postDateOf } from '../../pagePreview';
import { SiteDatePicker, SiteIconButton, SiteSwitch, SiteTextField } from '../../themeUi';
import { editorDatePickerTexts } from '../components/DateTimeField';
import { PagePopover } from '../components/PagePopover';
import { PageToolbar } from '../components/PageToolbar';
import { CropToolbar } from './CropToolbar';
import type { Typed, Typing } from './pageTyping';

type Alt = { alt?: string; decorative?: boolean };

/** Changes a post's featured image or date beside it. `record` is the media record of the image the page was opened with, and `library`
 * gives what the image library holds for an address. */
export function PostTopPopover({
  typed: { image, datePublished },
  picked: { mark, place },
  record,
  library,
  frame,
  typing,
  pickImage,
}: {
  typed: Typed;
  picked: NonNullable<Typed['picked']>;
  record?: Record<string, any>;
  library: (src: string) => Alt | undefined;
  frame: HTMLIFrameElement;
  typing: Typing;
  pickImage: () => Promise<string | null>;
}) {
  const id = useId();
  const [isPicking, setIsPicking] = useState(false);
  const [open, setOpen] = useState<'crop' | 'settings' | null>(null);
  const src: string | undefined = image?.contentUrl ?? record?.contentUrl;
  useEffect(() => setOpen((was) => (was === 'crop' ? null : was)), [src]);
  if (mark === 'date') {
    const shown = postDateOf(frame.contentDocument!)!.dateTime;
    const time = datePublished && datePublished.length > 10 ? shown.slice(10) : '';
    return (
      <PagePopover place={place} frame={frame} title={t.common.datePicker.date} onClose={typing.closePicked}>
        <SiteDatePicker
          id={id}
          name={id}
          label={t.common.datePicker.date}
          kind="modal"
          value={shown.slice(0, 10)}
          texts={editorDatePickerTexts}
          onChange={(day: string) => day && typing.edit({ datePublished: day + time })}
        />
      </PagePopover>
    );
  }
  if (!image || isPicking) return null;
  const inLibrary = library(src!);
  const { alt, decorative } = altInUse(image, record);
  const change = (changed: { description?: string; decorative?: boolean }, joins?: boolean) =>
    typing.edit({ image: { ...image, description: alt, decorative, ...changed } }, joins);
  const replace = async () => {
    setIsPicking(true);
    const contentUrl = await pickImage();
    setIsPicking(false);
    if (!contentUrl) return;
    const shown = { alt: '', decorative: false, ...library(contentUrl) };
    typing.edit({ image: { contentUrl, description: shown.alt, decorative: shown.decorative } });
  };
  if (open === 'crop')
    return (
      <CropToolbar
        place={place}
        frame={frame}
        crop={cropOf(image.crop)}
        onCrop={(crop) => typing.edit({ image: { ...image, crop } })}
        onDone={() => setOpen(null)}
      />
    );
  if (!open)
    return (
      <PageToolbar place={place} frame={frame} label={t.text.image} onScroll={typing.closePicked}>
        <Tooltip text={t.forms.changeImage}>
          <SiteIconButton icon="replace_image" label={t.forms.changeImage} onClick={replace} />
        </Tooltip>
        {src?.startsWith('/') && (
          <Tooltip text={t.media.crop.title}>
            <SiteIconButton icon="crop" label={t.media.crop.title} onClick={() => setOpen('crop')} />
          </Tooltip>
        )}
        <Tooltip text={t.media.imageSettings}>
          <SiteIconButton icon="settings" label={t.media.imageSettings} onClick={() => setOpen('settings')} />
        </Tooltip>
      </PageToolbar>
    );
  return (
    <PagePopover place={place} frame={frame} title={t.media.imageSettings} onClose={() => setOpen(null)}>
      <SiteTextField
        label={t.media.alt}
        supporting={t.media.altHint}
        value={alt}
        placeholder={shownLibraryAlt(inLibrary, alt)}
        autoComplete="off"
        disabled={decorative}
        onChange={(e: ChangeEvent<HTMLInputElement>) => change({ description: e.target.value }, true)}
      />
      <SiteSwitch
        label={t.media.decorative}
        supporting={t.media.decorativeHint}
        icons="both"
        checked={decorative}
        onChange={(e: ChangeEvent<HTMLInputElement>) => change({ decorative: e.target.checked })}
      />
    </PagePopover>
  );
}
