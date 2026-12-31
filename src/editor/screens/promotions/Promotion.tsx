import { useEffect, useMemo, useState } from 'react';
import { isOpened, showsByItself } from '../../../../lib/promotions.mjs';
import { isUploadPath } from '../../../../lib/storage/pagePaths.mjs';
import { ask } from '../../../ask';
import type { SiteBlock } from '../../../blocks';
import { siteT, t } from '../../../i18n';
import { ScheduleDialog } from '../../../ScheduleDialog';
import type { ChangedTimes, Draft } from '../../../scheduleTimes.mjs';
import { LoadingIndicator, Notice, ProblemNote } from '../../../ui';
import { Fields, type FieldContext } from '../../blocks/fields/context';
import { FieldList } from '../../blocks/fields/FieldList';
import { hrefOf } from '../../blocks/fields/LinkSheet';
import { useWrongField, WrongField } from '../../blocks/fields/wrongField';
import { siteBlocks } from '../../data/blocks/registry';
import { useUploads } from '../../data/files/uploads';
import { clean, newValue, problemAt } from '../../data/save/check';
import { promotionList, takesUploads, type PromotionEntry, type PromotionList } from '../../data/save/github';
import type { Env } from '../../shell/App';
import FormFrame, { savedStatus } from '../../shell/FormFrame';
import Screen from '../../shell/Screen';
import { useMediaPicker } from '../files/useMediaPicker';
import { stateLine } from '../menus/Menu';
import { blockOf, conflictTexts, isMade, nameOf, timesText } from './promotionTexts';
import { ownValuesOf, rowOf, shownValuesOf } from './promotionValues.mjs';
import { shownFields } from './shownFields';

const back = { href: '#promotions', label: t.common.parts.promotions };
const say = t.promotions;

const newOf = ({ componentType }: SiteBlock): PromotionEntry => ({
  promotion: { '@type': 'WebPageElement', componentType },
  state: 'draft',
  archived: false,
});

/** A promotion of its own: a stored one by its `id`, or a new one made with the block `type`. */
export default function Promotion({ id, type, env }: { id?: string; type?: string; env: Env }) {
  const [list, setList] = useState<PromotionList>();
  const [problem, setProblem] = useState('');
  useEffect(() => {
    promotionList('list').then(setList, (e: Error) => setProblem(e.message));
  }, []);

  const made = type && siteBlocks.find((block) => block.type === type && isMade(block));
  const opened = made ? newOf(made) : list?.promotions.find((entry) => entry.promotion['@id'] === id && !entry.archived);
  const block = opened && blockOf(opened.promotion);
  if (list && opened && block) return <Form block={block} opened={opened} first={list} env={env} />;
  const missing = list && (opened || type ? say.noBlock : say.gone);
  return (
    <Screen title={t.common.parts.promotions} back={back}>
      {problem || missing ? <ProblemNote alert>{problem || missing}</ProblemNote> : <LoadingIndicator>{t.app.loading}</LoadingIndicator>}
    </Screen>
  );
}

type FormProps = { block: SiteBlock; opened: PromotionEntry; first: PromotionList; env: Env };

function Form({ block, opened, first, env }: FormProps) {
  const [list, setList] = useState(first);
  const [entry, setEntry] = useState(opened);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [typedTimes, setTypedTimes] = useState<Draft>();
  const { promotion } = entry;
  const id = promotion['@id'];

  const isPage = (address: string) => [...env.relations.pages, ...env.relations.fixed].some((page) => page.value === address);
  const valuesOf = (row: Record<string, any>) => {
    const shown = shownValuesOf(row);
    const fields = showsByItself(row) ? shownFields(row.componentType === 'BasicDialog', shown) : [];
    return {
      fields,
      own: { ...newValue(block.fields), ...ownValuesOf(row, block.fields, isPage) },
      shown: { ...newValue(fields), ...shown } as Record<string, unknown>,
    };
  };
  const before = useMemo(() => valuesOf(promotion), [promotion]);
  const [own, setOwn] = useState<Record<string, unknown>>(before.own);
  const [shown, setShown] = useState(before.shown);
  const dirty = JSON.stringify([own, shown]) !== JSON.stringify([before.own, before.shown]);

  const wrongField = useWrongField((text) => env.notify({ text, error: true }));
  const images = useUploads(env);
  const [pickImage, picker] = useMediaPicker(
    takesUploads() ? env.media : env.media.filter(({ path }) => !isUploadPath(path)),
    images,
    env.files,
  );
  const context: FieldContext = {
    relations: {
      ...env.relations,
      promotions: list.promotions
        .filter((other) => isOpened(other.promotion) && !other.archived && other.promotion['@id'] !== id)
        .map((other) => ({ value: other.promotion['@id'], label: nameOf(other.promotion) })),
    },
    lists: env.lists,
    testimonials: env.testimonials,
    site: env.site,
    pickImage,
  };
  const placing: FieldContext = {
    ...context,
    relations: { ...env.relations, pages: list.pages.map((page) => ({ value: page.id, label: page.name })) },
  };

  const live = entry.state !== 'draft';
  const row = rowOf(promotion, block.fields, clean(block.fields, own), shown, hrefOf);
  const conflicts = conflictTexts(
    { ...entry, promotion: row, state: live && dirty ? 'waiting' : entry.state },
    list.promotions,
    list.pages,
  );

  const show = (answer: PromotionList) => {
    const saved = answer.promotions.find((other) => other.promotion['@id'] === answer.id)!;
    const values = valuesOf(saved.promotion);
    setList(answer);
    setEntry(saved);
    setOwn(values.own);
    setShown(values.shown);
    if (!id) history.replaceState(history.state, '', `#promotions/${answer.id}`);
    return saved.promotion;
  };

  async function run(action: string, input: () => object | Promise<object>) {
    setSaving(true);
    try {
      show(await promotionList(action, await input()));
      return true;
    } catch (e) {
      env.notify({ text: (e as Error).message, error: true, kind: 'failed' });
      return false;
    } finally {
      setSaving(false);
    }
  }
  const send = async (action: string, input: object = {}) => {
    if (wrongField.stop(problemAt(block.fields, own) ?? problemAt(before.fields, shown))) return false;
    return run(action, async () => {
      const used = images.usedIn(JSON.stringify(row));
      if (used.length) {
        const changes = used.map(({ path, bytes }) => ({ path, content: bytes, oid: null }));
        await env.commit(siteT.promotions.commitImage, changes, say.addedImage);
        images.markSaved(used);
      }
      const change = { promotion: row, openedAt: promotion.dateModified ?? null };
      if (id || action !== 'schedule') return { ...change, ...input };
      const saved = show(await promotionList('save', change));
      return { promotion: saved, openedAt: saved.dateModified, ...input };
    });
  };
  const remove = async () => {
    if (!(await ask(say.deleteAsk(nameOf(promotion)), t.common.delete, true))) return;
    setDeleting(true);
    if (await run('archive', () => ({ id }))) location.hash = 'promotions';
    setDeleting(false);
  };

  const save = () => send('save');
  const status = saving
    ? savedStatus({ saving, deleting })
    : [id ? stateLine[entry.state] : t.app.notSavedYet, ...timesText(entry)].join(' · ');
  return (
    <WrongField.Provider value={wrongField.field}>
      <FormFrame
        title={id ? nameOf(promotion) : block.label}
        back={back}
        status={status}
        dirty={dirty}
        saving={saving}
        deleting={deleting}
        onSave={save}
        onDelete={id ? remove : undefined}
        publish={{
          label: dirty || entry.state !== 'published' ? t.forms.versions.publish : undefined,
          onPublish: () => send('publish'),
          actions: [
            ...(list.timed ? [{ label: t.forms.versions.schedule, onClick: () => setScheduling(true) }] : []),
            ...(live && !dirty ? [{ label: t.forms.versions.unpublish, onClick: () => void run('unpublish', () => ({ id })) }] : []),
          ],
        }}
      >
        {conflicts.map(({ id: key, title, text }) => (
          <Notice key={key} title={title}>
            {text}
          </Notice>
        ))}
        <Fields.Provider value={context}>
          <FieldList fields={block.fields} value={own} onChange={(value) => setOwn(value as Record<string, unknown>)} />
        </Fields.Provider>
        {before.fields.length > 0 && <h2 className="mo-typescale-title-large">{say.shownWhen}</h2>}
        <Fields.Provider value={placing}>
          <FieldList fields={before.fields} value={shown} onChange={(value) => setShown(value as Record<string, unknown>)} />
        </Fields.Provider>
      </FormFrame>
      {picker}
      {scheduling && (
        <ScheduleDialog
          times={entry}
          typed={typedTimes}
          live={live}
          text={say.scheduleText}
          standard={false}
          groups={[]}
          onSave={async (times: ChangedTimes, typed) => {
            setTypedTimes(typed);
            if (await send('schedule', { times })) setTypedTimes(undefined);
          }}
          onClose={() => {
            setScheduling(false);
            setTypedTimes(undefined);
          }}
        />
      )}
    </WrongField.Provider>
  );
}
