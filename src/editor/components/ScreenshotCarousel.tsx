import { useRef, useState } from 'react';
import { t } from '../../i18n';
import { SiteCarousel } from '../../themeUi';
import { BottomSheet } from './BottomSheet';
import { SheetBody } from './SheetBody';
import { SheetTitle } from './SheetTitle';

export function ScreenshotCarousel({ label, images }: { label: string; images: { src: string; label: string }[] }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<{ src: string; label: string } | null>(null);
  return (
    <>
      <SiteCarousel
        label={label}
        roleDescription={t.common.carousel.name}
        itemRoleDescription={t.common.carousel.item}
        indicatorLabels={images.map((_, i) => t.common.carousel.of(i + 1, images.length))}
        items={images.map((x) => ({
          key: x.src,
          label: x.label,
          content: (
            <button
              type="button"
              aria-haspopup="dialog"
              className="mo-editor-carousel-tile"
              onClick={() => {
                setShown(x);
                sheet.current?.showModal();
              }}
            >
              <img src={x.src} alt={x.label} loading="lazy" className="mo-editor-carousel-image" />
            </button>
          ),
        }))}
      />
      <BottomSheet
        ref={sheet}
        aria-label={shown?.label}
        onClose={(e) => e.target === e.currentTarget && setShown(null)}
        onClick={(e) => e.target === sheet.current && sheet.current?.close()}
      >
        <SheetTitle title={shown?.label ?? ''} onClose={() => sheet.current?.close()} />
        {shown && (
          <SheetBody>
            <img src={shown.src} alt={shown.label} className="mo-editor-lightbox-image" />
          </SheetBody>
        )}
      </BottomSheet>
    </>
  );
}
