import type { BlockData } from '../src/blocks';
import type { KindPart } from '../src/schema';
import { buttonsOf } from '../src/standard/buttons/view';
import { shownImage } from '../src/standard/view';
import PopupView from '@theme/components/PopupView';
import BottomSheet from '@theme/ui/BottomSheet';
import Button from '@theme/ui/Button';
import Toolbar from '@theme/ui/Toolbar';
import List, { ListItem } from '@theme/ui/List';
import type { PopupButtonView } from '@theme/components/PopupButton';
import { siteT } from '../src/i18n';

function buttonOf(p: Record<string, any>, data: BlockData): PopupButtonView | undefined {
  const own = String(p.label ?? '').trim();
  if (p.button === 'file') return { file: { href: '', label: own || 'Download PDF' } };
  if (p.button !== 'booking' && p.button !== 'phone' && p.button !== 'page') return undefined;
  const icon = p.button === 'phone' ? 'call' : 'arrow_forward';
  return { buttons: buttonsOf([{ to: p.button, label: own, href: p.href, kind: 'filled', icon }], data) };
}

export function drawPopup(p: Record<string, any>, data: BlockData, part?: KindPart) {
  const popup = {
    slug: 'preview',
    image: p.image ? shownImage(p.image) : undefined,
    heading: String(p.heading ?? ''),
    text: String(p.text ?? '')
      .split(/\n\s*\n/)
      .map((t) => t.trim())
      .filter(Boolean),
    button: buttonOf(p, data),
  };
  if (part?.surface === 'bottom-sheet')
    return (
      <div className="mo-is-not-prose mo-popup-preview">
        <BottomSheet label={String(p.heading ?? '').trim() || siteT.theme.close} closeLabel={siteT.theme.close} startAt="half" wide="sheet">
          <part.View view={part.viewOf(p, data)} button={null} />
        </BottomSheet>
      </div>
    );
  return (
    <div className="mo-is-not-prose mo-popup-preview">
      <PopupView popup={popup} Part={part?.View} part={part?.viewOf(p, data)} />
    </div>
  );
}

export function drawActionBar(p: Record<string, any>, data: BlockData) {
  const pageName = (href: string) =>
    [...(data.relations.fixed ?? []), ...(data.relations.pages ?? [])].find((o) => o.value === href)?.label;
  const buttons = (
    (p.buttons ?? []) as { type?: string; heading?: string; text?: string; label?: string; to?: string; href?: string; open?: string }[]
  ).slice(0, 2);
  if (!buttons.length) return null;
  const first = buttons.findIndex((b) => b.type !== 'text');
  return (
    <BottomSheet
      kind="standard"
      wide="sheet"
      dragHandle={false}
      states={['expanded']}
      label={siteT.theme.actions}
      className="mo-action-bar mo-is-drawn mo-is-not-prose"
    >
      <Toolbar label={siteT.theme.actions} className="mo-action-bar__row">
        {buttons.map((b, i) => {
          if (b.type === 'text')
            return (
              <List key={i} dividers="none" className="mo-action-bar__text">
                <ListItem headline={String(b.heading ?? '').trim()} supporting={String(b.text ?? '').trim() || undefined} />
              </List>
            );
          const own = String(b.label ?? '').trim();
          const opens = b.to === 'promotion' ? data.relations.promotions?.find((o) => o.value === b.open) : undefined;
          const to = opens?.as ?? b.to;
          const text =
            to === 'phone'
              ? own || data.site.labels.call
              : to === 'page'
                ? own || pageName(b.href ?? '') || ''
                : to === 'promotion'
                  ? own || opens?.text || ''
                  : own || data.site.labels.book;
          const arrow = to === 'page' || to === 'promotion';
          return (
            <Button
              key={i}
              href=""
              kind={i === first ? 'filled' : 'outlined'}
              icon={arrow ? undefined : to === 'phone' ? 'call' : 'calendar_today'}
              trailingIcon={arrow ? 'arrow_forward' : undefined}
            >
              {text}
            </Button>
          );
        })}
      </Toolbar>
    </BottomSheet>
  );
}
