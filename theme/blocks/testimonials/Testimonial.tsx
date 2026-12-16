import { useLayoutEffect, useRef, useState } from 'react';
import Card from '@theme/ui/Card';
import { Svg } from '@morphemecms/cms/src/icon';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { TestimonialTexts, TestimonialView } from '@morphemecms/cms/src/standard/testimonials/view';
import { Link, useOnSite } from '@morphemecms/cms/src/standard/view';
import Chip from '@theme/ui/Chip';
import ImageFrame from '@theme/ui/ImageFrame';

export default function Testimonial({
  testimonial: t,
  texts,
  full = false,
  short = false,
  className,
}: {
  testimonial: TestimonialView;
  texts: TestimonialTexts;
  full?: boolean;
  short?: boolean;
  className?: string;
}) {
  const onSite = useOnSite();
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(true);
  const text = useRef<HTMLQuoteElement>(null);
  useLayoutEffect(() => {
    const el = text.current;
    if (el && !open && !onSite) setCut(el.scrollHeight > el.clientHeight + 2);
  });
  const clamp = !full && !open && !onSite;
  return (
    <Card
      as="figure"
      className={className ? `mo-block-testimonials__testimonial ${className}` : 'mo-block-testimonials__testimonial'}
      data-testimonial=""
      id={full ? t.anchor : undefined}
    >
      <div className="mo-block-testimonials__testimonial-head">
        <span className="mo-block-testimonials__testimonial-quote-mark" aria-hidden="true">
          “
        </span>
        {t.tags.length > 0 && (
          <span className="mo-block-testimonials__testimonial-tags">
            {t.tags.map((tag) =>
              tag.href ? <Chip key={tag.name} href={tag.href} label={tag.name} /> : <Chip key={tag.name} plain label={tag.name} />,
            )}
          </span>
        )}
      </div>
      {short ? (
        <>
          <blockquote className="mo-block-testimonials__testimonial-text mo-block-testimonials__testimonial-short">
            {t.quote.join(' ')}
          </blockquote>
          <Link href={t.href} className="mo-block-testimonials__testimonial-more">
            {texts.more} <span className="mo-block-testimonials__sr-only">{siteT.blocks.testimonials.from(t.name)}</span>
            <Svg name="arrow_forward" size={16} />
          </Link>
        </>
      ) : (
        <blockquote
          ref={text}
          className="mo-block-testimonials__testimonial-text"
          data-clamp={full ? undefined : ''}
          style={
            clamp
              ? {
                  maxHeight: 'calc(1.625em * 7)',
                  overflow: 'hidden',
                  ...(cut ? { maskImage: 'linear-gradient(to bottom, #000 55%, transparent)' } : {}),
                }
              : undefined
          }
        >
          {t.context && <p className="mo-block-testimonials__testimonial-context">{t.context}</p>}
          {t.quote.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </blockquote>
      )}
      {!full && !short && (
        <button
          type="button"
          className="mo-block-testimonials__testimonial-more"
          aria-expanded={open}
          data-expand=""
          data-more={texts.more}
          data-less={texts.less}
          hidden={onSite || !cut}
          onClick={() => setOpen(!open)}
        >
          <span>{open ? texts.less : texts.more}</span>
          <Svg name="keyboard_arrow_down" size={16} />
        </button>
      )}
      <figcaption className="mo-block-testimonials__testimonial-name">
        {t.image ? (
          <ImageFrame className="mo-block-testimonials__testimonial-picture" sized={false}>
            <img
              src={t.image.src}
              srcSet={t.image.srcset}
              sizes={t.image.srcset ? '48px' : undefined}
              width={t.image.width}
              height={t.image.height}
              alt={t.image.alt ?? ''}
              loading="lazy"
              decoding="async"
            />
          </ImageFrame>
        ) : (
          <span
            className="mo-block-testimonials__testimonial-mark"
            aria-hidden="true"
            data-initial={[...t.name.trim()][0]?.toLocaleUpperCase()}
          ></span>
        )}
        {t.name}
      </figcaption>
    </Card>
  );
}
