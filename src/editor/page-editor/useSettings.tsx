import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Tab, TabPanel, Tabs } from '@theme/ui/Tabs';
import type { BlockData, BlockProps, SiteBlock } from '../../blocks';
import { hasSameContent } from '../../../lib/storage/pageFileBlocks.mjs';
import { t } from '../../i18n';
import { sheetSteps, typedIn } from '../../liveSheet.mjs';
import type { Field } from '../../schema';
import { siteSheetLeft } from '../../themeUi';
import { FieldList } from '../blocks/fields/FieldList';
import { BlockForm } from '../blocks/fields/BlockForm';
import { FullScreenDialog } from '../components/FullScreenDialog';
import { ModalSideSheet } from '../components/ModalSideSheet';
import { SheetBody } from '../components/SheetBody';
import { clean, savedValue } from '../data/save/check';
import { useAtLeast } from '../hooks/useAtLeast';
import { useSheetBack } from '../hooks/useSheetBack';
import { usePane } from '../shell/PaneHost';
import { tabKeys } from '../shell/transitions';
import { changedBlockOf } from './newRows.mjs';
import type { Typed, Typing } from './pageTyping';
import { shownBlockOf } from './shownBlock';

type Row = Record<string, any>;
type Rows = Map<string, Row>;
type Level = 'page' | 'block';

const say = t.blockSettings.tabs;

function BlockSettings({
  row,
  props,
  made,
  data,
  onChange,
}: {
  row: Row;
  props: BlockProps;
  made: SiteBlock;
  data: BlockData;
  onChange: (row: Row) => void;
}) {
  const shown = () => savedValue(made.fields, props);
  const [values, setValues] = useState<BlockProps>(shown);
  const written = useRef(row);
  useEffect(() => {
    if (!hasSameContent(row, written.current)) setValues(shown());
    written.current = row;
  }, [row]);
  const change = (next: BlockProps) => {
    setValues(next);
    const changed = changedBlockOf(row, clean(made.fields, shown()), clean(made.fields, next));
    if (hasSameContent(changed, row)) return;
    written.current = changed;
    onChange(changed);
  };
  return <BlockForm block={made} fields={made.fields} values={values} data={data} onChange={change} />;
}

/** The page editor's Settings: the page's own, and those of the one selected block. It follows the selection while it is open, and
 * what a person changes there shows on the page at once. */
export function useSettings(typing: Typing | null, typed: Typed | null, rows: Rows, pageFields: Field[], data: BlockData) {
  const [isOpen, setOpen] = useState(false);
  const [tapped, setTapped] = useState<Level | null>(null);
  const [followed, setFollowed] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const steps = useRef(sheetSteps());
  const tabsId = useId();
  const headlineId = useId();
  const isMedium = useAtLeast('medium');
  const isExpanded = useAtLeast('expanded');
  const Sheet = isMedium ? ModalSideSheet : FullScreenDialog;

  const chosen = typed?.blocks.filter(({ selected }) => selected) ?? [];
  const id = chosen.length === 1 ? chosen[0].id : undefined;
  if (id !== followed) {
    setFollowed(id);
    setTapped(null);
  }
  const row = isOpen && id ? rows.get(id) : undefined;
  const { block, made } = shownBlockOf(row, rows);
  const levels: Level[] = made?.fields.length ? ['page', 'block'] : ['page'];
  const level: Level = made?.fields.length && tapped !== 'page' ? 'block' : 'page';

  useEffect(() => () => setOpen(false), [typing]);
  const isShown = isOpen && !!typing && !!typed;
  const groupOf = () => steps.current.change(typedIn()).group;
  const headline = level === 'block' ? made!.label : t.common.parts.settings;
  const content = isShown && (
    <>
      <Tabs kind="primary" scrollable={false} label={say.label} onKeyDown={tabKeys(levels, level, setTapped)}>
        {levels.map((value) => (
          <Tab key={value} id={`${tabsId}-tab-${value}`} data-tab={value} selected={value === level} onClick={() => setTapped(value)}>
            {say[value]}
          </Tab>
        ))}
      </Tabs>
      <TabPanel id={tabsId} value={level}>
        <SheetBody inPane>
          {level === 'block' ? (
            <BlockSettings
              key={id}
              row={row!}
              props={block!.props}
              made={made!}
              data={data}
              onChange={(next) => typing.change(next, groupOf())}
            />
          ) : (
            <FieldList
              fields={pageFields.filter(({ name }) => name === 'description')}
              value={typed}
              onChange={(next) => typing.edit({ description: (next as Typed).description || undefined }, groupOf())}
            />
          )}
        </SheetBody>
      </TabPanel>
    </>
  );
  const pane = usePane(
    isShown && isExpanded
      ? {
          headline,
          headlineId,
          children: content,
          opener: opener.current,
          onBlur: () => steps.current.end(),
          beforeClose: () => {
            void close();
            return false;
          },
        }
      : null,
  );
  const close = useCallback(async () => {
    const sheet = dialog.current;
    if (sheet) {
      sheet.close();
      await siteSheetLeft(sheet);
      if (sheet.open) return;
    } else pane.close();
    setOpen(false);
  }, []);
  useSheetBack(isShown, close, 'page-settings');
  return {
    toggle: () => {
      opener.current = document.activeElement as HTMLElement;
      const isLeaving = dialog.current && !dialog.current.open;
      if (isShown && !isLeaving) return void close();
      setTapped(null);
      if (isLeaving) dialog.current!.showModal();
      else setOpen(true);
    },
    close: () => isShown && (void close(), true),
    panel: (
      <>
        {pane.portal}
        {isShown && !isExpanded && (
          <Sheet dialog={dialog} headline={headline} onClose={close}>
            {content}
          </Sheet>
        )}
      </>
    ),
  };
}
