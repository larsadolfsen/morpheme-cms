import type { ComponentType, ReactNode } from 'react';
import { previewStyle, type Image } from '@morphemecms/cms/src/standard/view';
import Dialog from '@theme/ui/Dialog';
import IconButton from '@theme/ui/IconButton';
import PopupButton, { type PopupButtonView } from '@theme/components/PopupButton';
import { siteT } from '@morphemecms/cms/src/i18n';
import { scopedPart } from '@morphemecms/cms/src/standard/appScope';
import ImageFrame from '@theme/ui/ImageFrame';

export type PopupBoxView = { slug: string; image?: Image; heading: string; text: string[]; button?: PopupButtonView };

export type PopupPart<V = any> = ComponentType<{ view: V; button: ReactNode }>;

export default function PopupView({ popup, Part, part, appId }: { popup: PopupBoxView; Part?: PopupPart; part?: unknown; appId?: string }) {
  const button = <PopupButton button={popup.button} />;
  const Scoped = Part && appId ? scopedPart(appId, Part) : Part;
  return (
    <Dialog className="mo-popup">
      <IconButton icon="close" label={siteT.theme.close} kind="tonal" className="mo-popup__close" data-popup-close="true" />
      {popup.image && (
        <ImageFrame className="mo-popup__image" sized={false}>
          <img
            src={popup.image.src}
            srcSet={popup.image.srcset}
            width={popup.image.width}
            height={popup.image.height}
            sizes="min(28rem, calc(100vw - 2rem))"
            alt=""
            style={previewStyle(popup.image.placeholder)}
          />
        </ImageFrame>
      )}
      <div className="mo-popup__body">
        <h2
          id={`popup-${popup.slug}`}
          className={popup.image ? 'mo-type-headline-small mo-popup__title' : 'mo-type-headline-small mo-popup__title mo-has-close-space'}
        >
          {popup.heading}
        </h2>
        {popup.text.map((t, i) => (
          <p key={i} className="mo-popup__text">
            {t}
          </p>
        ))}
        {Scoped ? <Scoped view={part} button={button} /> : button}
      </div>
    </Dialog>
  );
}
