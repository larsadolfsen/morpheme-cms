import { useId, type ChangeEvent } from 'react';
import { t } from '../../i18n';
import { shownLibraryAlt } from '../../imageAlt.mjs';
import { SiteButton, SiteDatePicker, SiteSwitch, SiteTextField } from '../../themeUi';
import { editorDatePickerTexts } from '../components/DateTimeField';
import { PagePopover } from '../components/PagePopover';
import { altOf, withAlt } from './imageUse.mjs';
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
  const box = { place, frame, onClose: typing.closePicked };
  if (mark === 'date') {
    const at = datePublished && new Date(datePublished).toISOString();
    const time = datePublished && datePublished.length > 10 ? at!.slice(10) : '';
    return (
      <PagePopover {...box} title={t.common.datePicker.date}>
        <SiteDatePicker
          id={id}
          name={id}
          label={t.common.datePicker.date}
          kind="modal"
          value={at?.slice(0, 10)}
          texts={editorDatePickerTexts}
          onChange={(day: string) => day && typing.edit({ datePublished: day + time })}
        />
      </PagePopover>
    );
  }
  if (!image) return null;
  const inLibrary = library(image.contentUrl ?? record?.contentUrl);
  const base = record ?? { description: inLibrary?.alt, decorative: inLibrary?.decorative };
  const { alt, decorative } = altOf(image, base);
  const change = (changed: Alt, joins?: boolean) => typing.edit({ image: withAlt(image, base, changed) }, joins);
  return (
    <PagePopover {...box} title={t.text.image}>
      <SiteButton
        kind="outlined"
        icon="image"
        onClick={async () => {
          const contentUrl = await pickImage();
          if (contentUrl) typing.edit({ image: { contentUrl } });
        }}
      >
        {t.forms.changeImage}
      </SiteButton>
      <SiteTextField
        label={t.media.alt}
        supporting={t.media.altHint}
        value={alt}
        placeholder={shownLibraryAlt(inLibrary, alt)}
        autoComplete="off"
        disabled={decorative}
        onChange={(e: ChangeEvent<HTMLInputElement>) => change({ alt: e.target.value }, true)}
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
