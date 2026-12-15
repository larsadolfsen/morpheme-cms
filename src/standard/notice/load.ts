import { inlineHtml } from '../../../lib/inline';
import { isOver, untilTime } from '../../../lib/notice.mjs';
import type { Load } from '../view';
import type { NoticeView } from './view';

export const load: Load<NoticeView> = async (props) =>
  isOver(props.until) ? null : { html: await inlineHtml(props.text ?? ''), until: untilTime(props.until) };

export const after = (view: NoticeView) =>
  view.until === null
    ? undefined
    : '<script>(() => { const n = document.currentScript.previousElementSibling; if (Date.now() >= +n.dataset.until) n.remove(); })();</script>';
