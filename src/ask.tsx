import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { DateTimeField, Dialog } from './ui';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { t } from './i18n';

type Choice = { value: string; label: string };
type Question = {
  title?: string;
  notes?: { title: string; text: string }[];
  text: string;
  choices: Choice[];
  input?: { label: string; value: string; type?: 'datetime' };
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

export function Ask() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [text, setText] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    open = (q) => {
      setQuestion(q);
      setText(q.input?.value ?? '');
      dialog.current?.showModal();
    };
  }, []);

  const answer = (choice: string | null) => {
    question?.resolve(choice === null ? null : { choice, text });
    dialog.current?.close();
  };

  const choices = question?.choices ?? [];
  const showCancel = question?.confirmLast ? false : choices.length > 1 ? question?.cancel !== false : true;
  return (
    <Dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={question?.title ? titleId : question?.text ? textId : undefined}
      aria-describedby={question?.title && question.text ? textId : undefined}
      onCancel={() => answer(null)}
      className="mo-editor-ask-dialog"
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (choices[0]) answer(choices[0].value);
        }}
      >
        {question?.title && (
          <h2 id={titleId} className="mo-editor-ask-title">
            {question.title}
          </h2>
        )}
        {!!question?.notes?.length && (
          <div className="mo-editor-ask-notes">
            {question.notes.map((n) => (
              <section key={n.title}>
                <h3 className="mo-editor-settings-strong">{n.title}</h3>
                {n.text.split(/\n\s*\n/).map((p, i) => (
                  <p key={i} className="mo-editor-ask-note">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        )}
        {question?.text && (
          <p id={textId} className={question.notes?.length ? 'mo-editor-ask-text mo-editor-ask-follow' : 'mo-editor-ask-text'}>
            {question.text}
          </p>
        )}
        {question?.input && (
          <div className="mo-editor-ask-follow">
            {question.input.type === 'datetime' ? (
              <DateTimeField id="ask-input" label={question.input.label} value={text} onChange={setText} />
            ) : (
              <TextField
                id="ask-input"
                label={question.input.label}
                autoFocus
                value={text}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setText(e.target.value)}
              />
            )}
          </div>
        )}
        <div className="mo-editor-ask-buttons">
          {choices.map((c, i) => (
            <Button key={c.value} kind="text" tone={question?.danger && i === 0 ? 'error' : undefined} onClick={() => answer(c.value)}>
              {c.label}
            </Button>
          ))}
          {showCancel && (
            <Button kind="text" onClick={() => answer(null)}>
              {t.common.cancel}
            </Button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
