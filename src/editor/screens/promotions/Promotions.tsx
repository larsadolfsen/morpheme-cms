import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import { Menu, MenuItem } from '@theme/ui/Menu';
import Tooltip from '@theme/ui/Tooltip';
import type { PromotionEntry } from '../../../../lib/promotions.mjs';
import { ask } from '../../../ask';
import { t } from '../../../i18n';
import { materialIcon } from '../../../icon';
import { Group, LoadingIndicator, ProblemNote } from '../../../ui';
import { notOffered, siteBlocks } from '../../data/blocks/registry';
import { changePromotions, loadPromotions, type PromotionList } from '../../data/save/github';
import { backFrom } from '../../data/settings/site';
import type { Env } from '../../shell/App';
import Screen from '../../shell/Screen';
import { ScreenFab } from '../../shell/ScreenFab';
import { conflictTexts, isMade, lineOf, nameOf } from './promotionTexts';

const back = backFrom('promotions');

export default function Promotions({ env }: { env: Env }) {
  const [list, setList] = useState<PromotionList>();
  const [problem, setProblem] = useState('');
  const [actions, setActions] = useState<{ anchor: HTMLElement; entry: PromotionEntry } | null>(null);
  const say = t.promotions;

  async function run(action?: string, input: object = {}) {
    setActions(null);
    try {
      const answer = action ? { ...list!, ...(await changePromotions(action, input)) } : await loadPromotions();
      setList(answer);
    } catch (e) {
      setProblem((e as Error).message);
      env.notify({ text: (e as Error).message, error: true, kind: 'failed' });
    }
  }
  useEffect(() => void run(), []);

  const remove = async ({ promotion }: PromotionEntry) => {
    setActions(null);
    if (await ask(say.deleteAsk(nameOf(promotion)), t.common.delete, true)) await run('archive', { id: promotion['@id'] });
  };

  const tagName = (tag: string) => env.relations.categories.find((option) => option.value === tag)?.label ?? tag;

  const conflicts = useMemo(() => {
    const { promotions = [], pages = [] } = list ?? {};
    return new Map(promotions.filter(({ archived }) => !archived).map((entry) => [entry, conflictTexts(entry, promotions, pages)]));
  }, [list]);

  const row = (entry: PromotionEntry) => {
    const { promotion, archived } = entry;
    const name = nameOf(promotion);
    return (
      <ListItem
        key={promotion['@id']}
        headline={name}
        supporting={[lineOf(entry, tagName), ...(conflicts.get(entry) ?? []).map(({ title, text }) => `${title}. ${text}`)].map((line) => (
          <div key={line}>{line}</div>
        ))}
        href={archived ? undefined : `#promotions/${promotion['@id']}`}
        actions={
          <Tooltip text={say.actions(name)}>
            <IconButton
              icon="more_vert"
              label={say.actions(name)}
              aria-haspopup="menu"
              onClick={(e: MouseEvent<HTMLButtonElement>) => setActions({ anchor: e.currentTarget, entry })}
            />
          </Tooltip>
        }
      />
    );
  };

  if (!list)
    return (
      <Screen title={t.common.parts.promotions} back={back}>
        {problem ? <ProblemNote alert>{problem}</ProblemNote> : <LoadingIndicator>{t.app.loading}</LoadingIndicator>}
      </Screen>
    );

  const off = notOffered(env.files);
  const blocks = siteBlocks.filter((block) => isMade(block) && !off.includes(block.type));
  const active = list.promotions.filter((entry) => !entry.archived);
  const archived = list.promotions.filter((entry) => entry.archived);
  const chosen = actions?.entry;
  const id = chosen?.promotion['@id'];
  return (
    <Screen title={t.common.parts.promotions} back={back}>
      {active.length > 0 && (
        <List kind="segmented" expand>
          {active.map(row)}
        </List>
      )}
      {archived.length > 0 && (
        <Group title={say.deleted} plain>
          <List kind="segmented" expand>
            {archived.map(row)}
          </List>
        </Group>
      )}
      <ScreenFab
        icon={materialIcon('add')}
        label={say.new}
        items={blocks.map(({ type, label, icon }) => ({ icon: icon ?? materialIcon('add'), label, href: `#promotions/new/${type}` }))}
      />
      <Menu anchor={actions?.anchor ?? null} label={chosen ? say.actions(nameOf(chosen.promotion)) : ''} onClose={() => setActions(null)}>
        {chosen?.archived ? (
          <MenuItem icon="unarchive" onClick={() => run('restore', { id })}>
            {say.restore}
          </MenuItem>
        ) : (
          chosen && (
            <>
              {chosen.state !== 'draft' && (
                <MenuItem icon="visibility_off" onClick={() => run('unpublish', { id })}>
                  {t.forms.versions.unpublish}
                </MenuItem>
              )}
              <MenuItem icon="delete" onClick={() => remove(chosen)}>
                {t.common.delete}
              </MenuItem>
            </>
          )
        )}
      </Menu>
    </Screen>
  );
}
