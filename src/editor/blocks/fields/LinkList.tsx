import { useEffect, useId, useRef, useState, type ReactNode, type ChangeEvent } from 'react';
import { networkOf, type NetworkId } from '../../../../site/social.mjs';
import { nameOf, problemOf, shownAddress, typedLink } from './linkAddress.mjs';
import { CreateFab } from '../../components/CreateFab';
import { MoveButtons } from '../../components/MoveButtons';
import { movedList } from '@theme/behaviors/sortable/moveItem.mjs';
import type { Field } from '../../../schema';
import { BottomSheet } from '../../components/BottomSheet';
import { EmptyNote, Label, listClass } from '../../../ui';
import { SheetBody } from '../../components/SheetBody';
import { SheetTitle } from '../../components/SheetTitle';
import { atLeastNow } from '../../components/atLeastNow';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { usePane } from '../../../PaneHost';
import { t } from '../../../i18n';
import { type IconRef } from '../../../icon';
import { ListItem } from '@theme/ui/List';

const networkIcons: Record<NetworkId, IconRef> = {
  facebook: 'facebook-logo',
  x: 'x-logo',
  linkedin: 'linkedin-logo',
  pinterest: 'pinterest-logo',
};

type Link = { url?: string } & Record<string, unknown>;

const iconOf = (url: string): IconRef => {
  const network = networkOf(url);
  return network ? networkIcons[network.id] : 'globe';
};
export function LinkList({
  field,
  value,
  onChange,
  hint,
  wrong,
}: {
  field: Field;
  value: Link[];
  onChange: (v: Link[]) => void;
  hint?: ReactNode;
  wrong?: { index: number; at: number } | null;
}) {
  const address = field.fields?.find((f) => f.name === 'url');
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<{ index: number | null; typed: string } | null>(null);
  const [problem, setProblem] = useState('');
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const open = (index: number | null) => {
    setEditing({ index, typed: index === null ? '' : String(value[index]?.url ?? '') });
    setProblem('');
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const wide = atLeastNow('medium');
    setInPane(wide);
    if (!wide) dialog.current?.showModal();
  };
  const close = () => {
    if (inPane) {
      pane.close();
      setEditing(null);
      setInPane(false);
    } else dialog.current?.close();
  };
  useEffect(() => {
    if (!wrong || !value[wrong.index]) return;
    open(wrong.index);
    setProblem(problemWith(String(value[wrong.index].url ?? '')) ?? '');
  }, [wrong?.at]);

  const problemWith = (url: string, index: number | null = null) =>
    problemOf(
      url,
      index,
      value.map((l) => l.url),
      { pattern: address?.pattern, noAddress: t.forms.links.noAddress, twice: t.forms.links.twice },
    );

  function done() {
    if (!editing) return;
    const url = typedLink(editing.typed);
    const wrongWith = problemWith(url, editing.index);
    if (wrongWith) return setProblem(wrongWith);
    if (editing.index === null) onChange([...value, { url }]);
    else onChange(value.map((l, i) => (i === editing.index ? { ...l, url } : l)));
    close();
  }

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
    close();
  };
  const move = (i: number, to: number) => onChange(movedList(value, i, to));

  const typed = editing ? typedLink(editing.typed) : '';
  const network = typed ? networkOf(typed) : null;
  const buttons = (
    <>
      <Button type="submit">{editing?.index === null ? t.forms.links.addButton : t.forms.links.done}</Button>
      {editing && editing.index !== null && (
        <Button kind="outlined" icon="delete" onClick={() => remove(editing.index!)}>
          {t.forms.links.remove}
        </Button>
      )}
    </>
  );
  const pane = usePane(
    inPane && editing
      ? {
          headline: editing.index == null ? t.forms.links.add : nameOf(String(value[editing.index]?.url ?? '')),
          headlineId: headingId,
          beforeClose: async () => {
            close();
            return false;
          },
          opener: opener.current,
          onBack: () => close(),
          backLabel: t.common.back,
          children: (
            <form
              className="mo-editor-stack-250"
              onSubmit={(e) => {
                e.preventDefault();
                done();
              }}
            >
              <div>
                <TextField
                  id="link-url"
                  label={address?.label ?? t.forms.links.address}
                  supporting={network ? t.forms.links.found(network.name) : t.forms.links.hint}
                  error={problem || undefined}
                  value={editing.typed}
                  inputMode="url"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    setEditing({ ...editing, typed: e.target.value });
                    setProblem('');
                  }}
                />
              </div>
              {buttons}
            </form>
          ),
        }
      : null,
  );
  return (
    <div>
      <Label hint={hint}>{field.label}</Label>
      <ul className={listClass}>
        {value.length ? (
          value.map((link, i) => {
            const url = String(link.url ?? '');
            return (
              <ListItem
                key={i}
                leadingIcon={iconOf(url)}
                headline={nameOf(url) || t.forms.empty}
                supporting={shownAddress(url)}
                truncate
                onClick={() => open(i)}
                actions={
                  value.length > 1 && (
                    <span className="mo-editor-move-buttons">
                      <MoveButtons index={i} length={value.length} onMove={(to) => move(i, to)} name={nameOf(url) || t.forms.empty} />
                    </span>
                  )
                }
              />
            );
          })
        ) : (
          <EmptyNote item>{t.forms.links.none}</EmptyNote>
        )}
      </ul>
      <BottomSheet
        ref={dialog}
        onClose={(e) => e.target === e.currentTarget && setEditing(null)}
        onClick={(e) => e.target === dialog.current && close()}
      >
        <SheetTitle title={editing?.index == null ? t.forms.links.add : nameOf(String(value[editing.index]?.url ?? ''))} onClose={close} />
        {editing && !inPane && (
          <SheetBody
            onSubmit={(e) => {
              e.preventDefault();
              done();
            }}
          >
            <div>
              <TextField
                id="link-url"
                label={address?.label ?? t.forms.links.address}
                supporting={network ? t.forms.links.found(network.name) : t.forms.links.hint}
                error={problem || undefined}
                value={editing.typed}
                inputMode="url"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setEditing({ ...editing, typed: e.target.value });
                  setProblem('');
                }}
              />
            </div>
            {buttons}
          </SheetBody>
        )}
      </BottomSheet>
      {pane.portal}
      <CreateFab label={t.forms.links.add} onClick={() => open(null)} />
    </div>
  );
}
