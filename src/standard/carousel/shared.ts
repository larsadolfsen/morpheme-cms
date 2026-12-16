import { siteT, t } from '../../i18n';
import { defineShared } from '../../shared';

export const example = { items: siteT.blocks.carousel.example.map((c) => ({ media: 'icon', card: true, ...c })) };

export default defineShared({
  fields: [{ name: 'more', label: t.blocks.carousel.more, type: 'string', required: true, max: 30 }],
  values: { more: siteT.blocks.carousel.moreText },
  preview: {
    props: example,
    variants: [
      { label: t.blocks.cards.designOutlined, props: { layout: 'uncontained' } },
      { label: t.blocks.cards.designFilled, props: { layout: 'uncontained', design: 'filled' } },
      { label: t.blocks.cards.designElevated, props: { layout: 'uncontained', design: 'elevated' } },
    ],
  },
});
