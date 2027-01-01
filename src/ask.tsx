import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import PagePicker, { type Group as PageGroup } from './editor/blocks/fields/PagePicker';
import Button from '@theme/ui/Button';
import ChoiceGroup from '@theme/ui/ChoiceGroup';
import TextField from '@theme/ui/TextField';
import type { Crop } from '../lib/crop.mjs';
import { safeImageSrc } from '../lib/safe-url.mjs';
import type { Warning } from './blocks';
import { SiteDialog, SiteImage, siteDialogModalClass } from './themeUi';
import { Group, SupportingText } from './ui';
import { t } from './i18n';

type Choice = { value: string; label: string };
export type Picture = { src: string; crop?: Crop };
type Question = {
  title?: string;
  notes?: { title: string; text?: string; image?: Picture; rows?: ReactNode }[];
  text: string;
  choices: Choice[];
  input?: { label: string; value: string; hint?: string; pages?: PageGroup[]; options?: Choice[] };
  cancel?: boolean;
  confirmLast?: boolean;
  danger?: boolean;
  resolve: (answer: { choice: string; text: string } | null) => void;
};

let open: (q: Question) => void = () => {};

export const ask = (text: string, yes: string, danger = false) =>
  new Promise<boolean>((resolve) => open({ text, choices: [{ value: 'yes', label: yes }], danger, resolve: (a) => resolve(!!a) }));

export const choose = (question: Omit<Question, 'resolve'>) =>
  new Promise<{ choice: string; text: string } | null>((resolve) => open({ ...question, resolve }));

export async function accepted(warnings: Warning[]) {
  for (const warning of warnings) if (!(await choose({ ...warning, choices: [{ value: 'ok', label: t.common.ok }] }))) return false;
  return true;
}

export const chooseOriginal = (pages: Choice[]) =>
  choose({
    title: t.app.original.title,
    text: t.app.original.text,
    input: { label: t.app.original.pages, value: '', options: pages },
    choices: [{ value: 'original', label: t.app.original.confirm }],
  }).then((a) => a?.text);

export const closeChanged = () =>
  choose({
    title: t.app.unsavedSheetTitle,
    text: t.app.unsavedSheet,
    choices: [
      { value: 'keep', label: t.app.keep },
      { value: 'discard', label: t.app.discard },
    ],
    confirmLast: true,
  }).then((a) => (a?.choice ?? null) as 'keep' | 'discard' | null);

function NotePicture({ src, crop }: Picture) {
  const [size, setSize] = useState<{ width: number; height: number }>();
  return (
    <SiteImage
      image={{ src: safeImageSrc(src) ?? '', ...size }}
      crop={crop}
      alt=""
      ratio="16 / 9"
      loading="eager"
      onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => setSize({ width, height })}
    />
  );
}

export function Ask() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [text, setText] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const questions = useRef<Question[]>([]);
  const titleId = useId();
  const textId = useId();

  const show = (q: Question) => {
    setQuestion(q);
    setText(q.input?.value ?? '');
  };
  useEffect(() => {
    open = (q) => {
      questions.current.push(q);
      if (questions.current.length === 1) show(q);
    };
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (!question || !el || el.open) return;
    el.showModal();
    el.querySelector<HTMLElement>('#ask-input, [data-ask-confirm]')?.focus();
  }, [question]);

  const answer = (choice: string | null) => {
    if (!question || questions.current[0] !== question) return;
    question.resolve(choice === null ? null : { choice, text });
    dialog.current?.close();
    questions.current.shift();
    if (questions.current.length) show(questions.current[0]);
  };

  const choices = question?.choices ?? [];
  const needsOption = !!question?.input?.options && !text;
  const confirm = choices[0];
  const showCancel = question?.confirmLast ? false : choices.length > 1 ? question?.cancel !== false : true;
  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={question?.title ? titleId : question?.text ? textId : undefined}
      aria-describedby={question?.title && question.text ? textId : undefined}
      onCancel={(e) => e.target === e.currentTarget && answer(null)}
      className={siteDialogModalClass}
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (confirm && !needsOption && document.activeElement?.closest('dialog') === dialog.current) answer(confirm.value);
        }}
      >
        <SiteDialog
          headline={question?.title}
          headlineId={titleId}
          supportingText={question?.text && <p id={textId}>{question.text}</p>}
          actions={
            <>
              {showCancel && (
                <Button kind="text" onClick={() => answer(null)}>
                  {t.common.cancel}
                </Button>
              )}
              {[...choices].reverse().map((c) => (
                <Button
                  key={c.value}
                  kind="text"
                  tone={question?.danger && c === confirm ? 'error' : undefined}
                  disabled={needsOption}
                  data-ask-confirm={c === confirm ? '' : undefined}
                  onClick={() => answer(c.value)}
                >
                  {c.label}
                </Button>
              ))}
            </>
          }
        >
          {(!!question?.notes?.length || !!question?.input) && (
            <>
              {question?.notes?.map((n) =>
                n.rows ? (
                  <Group key={n.title} title={n.title}>
                    {n.rows}
                  </Group>
                ) : (
                  <Group key={n.title} title={n.title} text>
                    {n.image && <NotePicture {...n.image} />}
                    {n.text?.split(/\n\s*\n/).map((p, i) => (
                      <SupportingText key={i} medium>
                        {p}
                      </SupportingText>
                    ))}
                  </Group>
                ),
              )}
              {question?.input &&
                (question.input.options ? (
                  <ChoiceGroup
                    label={question.input.label}
                    labelHidden
                    form="list"
                    choices={question.input.options}
                    value={text}
                    onChange={setText}
                  />
                ) : question.input.pages ? (
                  <PagePicker
                    id="ask-input"
                    title={question.input.label}
                    groups={question.input.pages}
                    value={text}
                    inField={question.input}
                    onChange={setText}
                  />
                ) : (
                  <TextField
                    id="ask-input"
                    label={question.input.label}
                    value={text}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setText(e.target.value)}
                  />
                ))}
            </>
          )}
        </SiteDialog>
      </form>
    </dialog>
  );
}
