import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import PagePicker, { type Group } from './PagePicker';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetActions } from '../../components/SheetActions';
import { SheetBody } from '../../components/SheetBody';
import { SheetTitle } from '../../components/SheetTitle';
import { atLeastNow } from '../../components/atLeastNow';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import TextField from '@theme/ui/TextField';
import { usePane } from '../../../PaneHost';
import { closeChanged } from '../../../ask';
import { t } from '../../../i18n';
import { isActionEnter } from '../../../../lib/enterKey.mjs';

export type LinkAnswer = { href: string; text: string } | null;

let open: (href: string, resolve: (a: LinkAnswer) => void) => void = () => {};

export const askLink = (href: string) => new Promise<LinkAnswer>((resolve) => open(href, resolve));

type Kind = 'page' | 'address';

export function hrefOf(typed: string) {
  const s = typed.trim();
  if (!s || /^[/#]/.test(s) || /^[a-z][a-z+.-]*:/i.test(s)) return s;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  if (/^\+?[\d\s()-]{6,}$/.test(s)) return `tel:${s.replace(/[\s()-]/g, '')}`;
  if (/^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(s)) return `https://${s}`;
  return s;
}

const typedOf = (href: string) => href.replace(/^(mailto|tel):/, '');

export function LinkAsk({ groups }: { groups: Group[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const answer = useRef<(a: LinkAnswer) => void>(() => {});
  const [old, setOld] = useState('');
  const [kind, setKind] = useState<Kind>('page');
  const [page, setPage] = useState('');
  const [address, setAddress] = useState('');

  const pages = useRef(groups);
  pages.current = groups;
  const pageOf = (href: string) => {
    const all = pages.current.flatMap((g) => g.options);
    return all.find((o) => o.value === href) ?? all.find((o) => o.value === href.replace(/#.*/, ''));
  };

  useEffect(() => {
    open = (href, resolve) => {
      answer.current = resolve;
      const onSite = !href || !!pageOf(href);
      setOld(href);
      setKind(onSite ? 'page' : 'address');
      setPage(onSite ? href : '');
      setAddress(onSite ? '' : typedOf(href));
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const wide = atLeastNow('medium');
      setInPane(wide);
      if (!wide) dialog.current?.showModal();
    };
  }, []);

  const href = kind === 'page' ? page : hrefOf(address);
  const done = (a: LinkAnswer) => {
    answer.current(a);
    answer.current = () => {};
    if (inPane) {
      pane.close();
      setInPane(false);
    } else dialog.current?.close();
  };
  const use = () => href && done({ href, text: kind === 'page' ? (pageOf(href)?.label ?? href) : address.trim() });
  async function leave() {
    if (href === old || !href) return done(null);
    const choice = await closeChanged();
    if (choice === 'keep') use();
    else if (choice === 'discard') done(null);
  }

  const fields = (
    <>
      <ButtonGroup
        kind="connected"
        label={t.text.linkTo}
        selection="required"
        value={[kind]}
        onChange={([next]) => next && setKind(next as typeof kind)}
      >
        <Button kind="filled" value="page">
          {t.text.linkPage}
        </Button>
        <Button kind="filled" value="address">
          {t.text.linkAddress}
        </Button>
      </ButtonGroup>
      {kind === 'page' ? (
        <PagePicker id="link-page" inField={{ label: t.text.linkPage }} value={page} groups={groups} required onChange={setPage} />
      ) : (
        <TextField
          id="link-address"
          label={t.forms.address}
          supporting={t.text.linkAddressHint}
          inputMode="url"
          autoCapitalize="off"
          autoCorrect="off"
          value={address}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setAddress(e.target.value)}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => isActionEnter(e) && (e.preventDefault(), use())}
        />
      )}
    </>
  );
  const remove = old && (
    <Button kind="text" icon="delete" onClick={() => done({ href: '', text: '' })}>
      {t.text.removeLink}
    </Button>
  );
  const pane = usePane(
    inPane
      ? {
          headline: t.text.link,
          headlineId: headingId,
          beforeClose: async () => {
            await leave();
            return false;
          },
          opener: opener.current,
          onBack: () => void leave(),
          backLabel: t.common.back,
          actions: (
            <>
              <Button disabled={!href} onClick={use}>
                {old ? t.common.save : t.text.insertLink}
              </Button>
              <Button kind="outlined" onClick={() => void leave()}>
                {t.common.cancel}
              </Button>
              {remove}
            </>
          ),
          children: <div className="mo-editor-stack-250">{fields}</div>,
        }
      : null,
  );

  return (
    <>
      <BottomSheet
        ref={dialog}
        aria-label={t.text.link}
        onClose={(e) => e.target === e.currentTarget && answer.current(null)}
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          void leave();
        }}
        onClick={(e) => e.target === dialog.current && void leave()}
      >
        <SheetTitle title={t.text.link} onClose={() => void leave()} />
        {!inPane && <SheetBody>{fields}</SheetBody>}
        {!inPane && (
          <SheetActions
            onCancel={() => void leave()}
            onDone={use}
            disabled={!href}
            done={old ? t.common.save : t.text.insertLink}
            start={remove}
          />
        )}
      </BottomSheet>
      {pane.portal}
    </>
  );
}
