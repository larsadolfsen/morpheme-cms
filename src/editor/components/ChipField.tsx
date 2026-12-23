import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { SiteTextField } from '../../themeUi';
import { isActionEnter } from '../../../lib/enterKey.mjs';
import Chip from '@theme/ui/Chip';
import { t } from '../../i18n';

export function ChipField({
  id,
  value,
  one,
  onChange,
}: {
  id?: string;
  value: string[];
  one?: boolean;
  onChange: (value: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const typing = draft.trim() !== '' && value.at(-1) === draft.trim();
  const chips = typing ? value.slice(0, -1) : value;
  const known = (word: string, among: string[]) => among.some((w) => w.toLowerCase() === word.toLowerCase());
  const type = (typed: string) => {
    const parts = typed.split(',');
    const rest = parts.pop()!;
    const words = [...chips];
    for (const w of parts.map((p) => p.trim()).filter(Boolean)) if (!known(w, words) && !(one && words.length)) words.push(w);
    const last = rest.trim() && !(one && words.length) ? [rest.trim()] : [];
    setDraft(last.length ? rest : '');
    onChange([...words, ...last]);
  };
  const done = () => {
    setDraft('');
    if (typing && known(draft.trim(), chips)) onChange(chips);
  };
  const remove = (word: string) => {
    onChange([...chips.filter((w) => w !== word), ...(typing ? [draft.trim()] : [])]);
    if (one) requestAnimationFrame(() => input.current?.focus());
  };
  const field = !(one && chips.length) && (
    <SiteTextField
      ref={input}
      id={id}
      value={typing ? draft : ''}
      enterKeyHint="done"
      onChange={(e: ChangeEvent<HTMLInputElement>) => type(e.target.value)}
      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
        if (isActionEnter(e)) {
          e.preventDefault();
          done();
        }
      }}
      onBlur={done}
    />
  );
  return (
    <div className="mo-editor-gapped-100">
      {chips.length > 0 && (
        <div className="mo-editor-chip-row">
          {chips.map((w) => (
            <Chip kind="input" key={w} removeLabel={t.forms.removeOne(w)} onRemove={() => remove(w)} label={w} />
          ))}
        </div>
      )}
      {field}
    </div>
  );
}
