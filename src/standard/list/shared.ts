import { siteT, t } from '../../i18n';
import { defineShared } from '../../shared';

export default defineShared({
  fields: [{ name: 'showMore', label: t.blocks.list.showMore, type: 'string', required: true, max: 30 }],
  values: { showMore: siteT.blocks.list.showMoreText },
  preview: {
    props: {
      maxRows: 3,
      design: 'segmented',
      items: Array.from({ length: 5 }, (_, i) => ({
        title: `${siteT.blocks.list.exampleTitle} ${i + 1}`,
        text: siteT.blocks.list.exampleText,
      })),
    },
  },
});
