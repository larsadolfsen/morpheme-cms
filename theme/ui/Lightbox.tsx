import { carouselClass } from '@theme/ui/Carousel';
import { dialogClass, dialogModalClass } from '@theme/ui/Dialog';
import IconButton from '@theme/ui/IconButton';

export const lightboxModalClass = `${dialogModalClass} mo-lightbox__modal`;

export default function Lightbox({
  label,
  closeLabel,
  previousLabel,
  nextLabel,
  zoomInLabel,
  zoomOutLabel,
  className,
  ...rest
}: {
  label: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
  className?: string;
} & Record<string, unknown>) {
  return (
    <dialog className={[lightboxModalClass, className].filter(Boolean).join(' ')} aria-label={label} data-lightbox="" {...rest}>
      <div className={`${dialogClass} mo-lightbox`}>
        <div className="mo-lightbox__header">
          <IconButton icon="close" label={closeLabel} data-dialog-close="" />
          <div className="mo-lightbox__zoom">
            <IconButton icon="remove" label={zoomOutLabel} data-lightbox-zoom-out="" disabled />
            <IconButton icon="add" label={zoomInLabel} data-lightbox-zoom-in="" disabled />
          </div>
        </div>
        <div className="mo-lightbox__content">
          <div className={`${carouselClass('full-screen')} mo-lightbox__stage`}>
            <IconButton icon="keyboard_arrow_left" label={previousLabel} className="mo-lightbox__previous" data-lightbox-previous="" />
            <ul className="mo-lightbox__track mo-carousel__items" data-lightbox-track="" tabIndex={0} aria-label={label} />
            <IconButton icon="keyboard_arrow_right" label={nextLabel} className="mo-lightbox__next" data-lightbox-next="" />
            <p className="mo-lightbox__count" data-lightbox-count="" aria-live="polite" />
          </div>
        </div>
      </div>
    </dialog>
  );
}
