import { siteT, t } from '../../i18n';
import { defineShared } from '../../shared';

export const example = { items: siteT.blocks.cards.example.map((c) => ({ ...c, href: '/' })) };

export default defineShared({
  fields: [{ name: 'more', label: t.blocks.cards.more, type: 'string', required: true, max: 30 }],
  values: { more: siteT.blocks.cards.moreText },
  preview: {
    props: example,
    variants: [
      { label: t.blocks.cards.designOutlined, props: {} },
      { label: t.blocks.cards.designFilled, props: { design: 'filled' } },
      { label: t.blocks.cards.designElevated, props: { design: 'elevated' } },
      {
        label: `${t.blocks.cards.designFilled}, ${t.blocks.cards.colorPrimary.toLowerCase()}`,
        props: { design: 'filled', color: 'primary' },
      },
      {
        label: `${t.blocks.cards.designFilled}, ${t.blocks.cards.colorSecondary.toLowerCase()}`,
        props: { design: 'filled', color: 'secondary' },
      },
      {
        label: `${t.blocks.cards.designFilled}, ${t.blocks.cards.colorTertiary.toLowerCase()}`,
        props: { design: 'filled', color: 'tertiary' },
      },
    ],
  },
});
