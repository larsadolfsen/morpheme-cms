import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  group: 'media',
  label: t.blocks.video.label,
  icon: materialIcon('videocam'),
  hint: t.blocks.video.hint,
  inline: {
    item: '',
    single: true,
    fields: ['title'],
    settings: ['url', 'thumbnail', 'alt'],
    blockSettings: true,
    texts: { addAbove: '', addBelow: '', row: t.blocks.video.label, settings: t.blocks.video.url, changeLink: t.blocks.video.changeUrl },
  },
  fields: [
    {
      name: 'url',
      label: t.blocks.video.url,
      type: 'string',
      required: true,
      pattern: ['(youtube(-nocookie)?\\.com|youtu\\.be|vimeo\\.com)/', t.blocks.video.urlProblem],
    },
    { name: 'title', label: t.blocks.video.title, type: 'string' },
    { name: 'thumbnail', label: t.blocks.video.thumbnail, type: 'image', hint: t.blocks.video.thumbnailHint },
    {
      name: 'alt',
      label: t.blocks.picture.alt,
      type: 'string',
      hint: t.blocks.picture.altHint,
      libraryText: 'thumbnail',
      only: { field: 'thumbnail', is: [''], not: true },
    },
  ],
  detail: (p) => [String(p.title || t.blocks.video.video), String(p.url ?? '')],
});
