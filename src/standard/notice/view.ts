import { inlineNow } from '../../../lib/markdown';
import { untilTime } from '../../../lib/notice.mjs';
import type { ViewOf } from '../view';

export type NoticeView = { html: string; until: number | null };

export const viewOf: ViewOf<NoticeView> = (props) => ({ html: inlineNow(String(props.text ?? '')), until: untilTime(props.until) });
