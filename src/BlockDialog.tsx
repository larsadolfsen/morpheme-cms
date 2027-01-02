import { useCallback, useEffect, useId, useRef, useState, type ReactElement } from 'react';
import { flushSync } from 'react-dom';
import { ActionSheet } from './editor/components/ActionSheet';
import { Choice, Filters, SearchRow, EmptyNote, ProblemNote, listClass } from './ui';
import { Preview } from './editor/components/Preview';
import { BottomSheet } from './editor/components/BottomSheet';
import { ModalSideSheet } from './editor/components/ModalSideSheet';
import { SheetActions } from './editor/components/SheetActions';
import { SheetBody } from './editor/components/SheetBody';
import { SheetTitle } from './editor/components/SheetTitle';
import { SheetList } from './editor/components/SheetList';
import { atLeastNow } from './editor/components/atLeastNow';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import { ScreenAppBar } from './editor/shell/ScreenAppBar';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Button from '@theme/ui/Button';
import { blockGroups, htmlBlock, type BlockData, type BlockProps, type SiteBlock } from './blocks';
import { clean, newValue, problemAt, savedValue } from './editor/data/save/check';
import { BLOCK_PROBLEM } from './editor/blocks/fields/context';
import { EditLink } from './editor/blocks/fields/EditLink';
import { FieldList } from './editor/blocks/fields/FieldList';
import { FieldPageSheet } from './editor/blocks/fields/FieldPageSheet';
import { useWrongField, WrongField } from './editor/blocks/fields/wrongField';
import { HTML } from './markdown.mjs';
import { byText, type Field, type Template } from './schema';
import { preview, siteBlocks } from './editor/data/blocks/registry';
import { isInsertable } from './editor/data/settings/actions';
import { apps } from './editor/data/settings/site';
import { headed, letterOf } from './Sheet';
import { cropView, type Cut } from './editor/blocks/fields/CropView';
import { shownAt } from './images';
import MediaPanel, { type MediaPanelSpec } from './MediaPanel';
import { t } from './i18n';
import { snackbar } from '../lib/snackbar';
import { accepted, choose as askChoice, closeChanged } from './ask';
import SectionSettings, { type SectionValues } from './SectionSettings';
import { liveSheet, sheetLook } from './editor/shell/sheetPlacement.mjs';
import { sheetSteps } from './liveSheet.mjs';
import { usePane } from './editor/shell/PaneHost';
import { siteFollowKeyboard, siteSheetLeft } from './themeUi';
import { typedInPlace } from './typedInPlace.mjs';
import { useSheetBack } from './editor/hooks/useSheetBack';
import { drop as dropCopy, keep as keepCopy, matches as copyMatches, take as takeCopy } from './editor/page-editor/sheetCopy.mjs';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';
import { isDynamic } from './standard/rows/rows.mjs';
import { isEmptyRow } from './inlineRows.mjs';

export type EditFocus = 'alt';

export function reachField(name: string) {
  let tries = 0;
  const go = () => {
    const sheet = [...document.querySelectorAll<HTMLElement>('dialog[open], .mo-editor-side-sheet')].at(-1);
    const label = [...(sheet?.querySelectorAll('label') ?? [])].find((l) => l.textContent?.trim() === name);
    const target = label?.htmlFor ? sheet?.querySelector<HTMLElement>(`[id="${CSS.escape(label.htmlFor)}"]`) : null;
    if (!target) return void (tries++ < 40 && setTimeout(go, 50));
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) target.select();
  };
  setTimeout(go);
}

export type BlockAsk = {
  list: SiteBlock[];
  canCrop: boolean;
  template?: Template;
  data: BlockData;
  /** Closes what is open, and asks first when something is filled in. Whether anything was open. */
  close: () => boolean;
  choose: (offer?: {
    image?: boolean;
    have?: string[];
    live?: boolean;
  }) => Promise<{ type: string; props: BlockProps; open?: boolean } | null>;
  edit: (
    type: string,
    props: BlockProps,
    isNew?: boolean,
    live?: () => LiveBlock | null,
    focus?: EditFocus,
    keep?: KeepAt,
    remove?: () => void,
  ) => Promise<BlockProps | null>;
  copy?: string;
  offer: (find: (index: number) => SheetTarget | null) => void;
  alt: (
    image: { src: string; alt: string; decorative: boolean },
    mode: 'new' | 'edit',
  ) => Promise<{ alt: string; decorative: boolean } | null>;
  page: (field: Field, value: string, title: string) => Promise<string | null>;
  section: (
    current: SectionSettingsOf,
    options?: { image?: boolean; width?: boolean; live?: () => LiveBlock | null },
  ) => Promise<SectionSettingsOf | null>;
  row: (spec: RowSpec | null, open?: boolean) => void;
};

export type KeepAt = { at: number; start?: BlockProps };

export type SheetTarget = { index: number; type: string; props: BlockProps; open: (values: BlockProps) => void };

export type RowSpec = {
  headline: string;
  fields: Field[];
  value: BlockProps;
  onChange: (value: BlockProps) => void;
  closes?: boolean;
  media?: MediaPanelSpec;
};

export type LiveBlock = {
  write: (props: BlockProps, step: { fresh: boolean; group: number }) => void;
  follow: (to: ((props: BlockProps | null) => void) | null) => void;
  end: () => void;
  target?: () => HTMLElement | null;
};

export type SectionSettingsOf = { color: string | null; image?: string | null; alt?: string | null; width?: string | null };

type Open = (
  | { step: 'choose'; image?: boolean; have?: string[]; live?: boolean }
  | { step: 'fields'; type: string; isNew: boolean; live?: boolean }
  | { step: 'section'; image: boolean; width: boolean; live?: boolean }
  | { step: 'row'; live?: undefined }
  | { step: 'alt'; mode: 'new' | 'edit'; live?: undefined }
) & { wide?: boolean; expanded?: boolean; compact?: boolean };

const sectionValues = (v: BlockProps): SectionValues => ({
  color: String(v.color ?? ''),
  image: String(v.image ?? ''),
  alt: String(v.alt ?? ''),
  width: String(v.width ?? ''),
});

const altWritten = (v: BlockProps) => JSON.stringify([String(v.alt ?? '').trim(), v.decorative === true]);

const SECTION = 'section';

export const IMAGE = 'image';
const image: SiteBlock = {
  type: IMAGE,
  group: 'media',
  label: t.blocks.picture.label,
  icon: materialIcon('image'),
  hint: t.blocks.picture.hint,
  fields: [
    { name: 'src', label: t.blocks.picture.src, type: 'image', required: true },
    {
      name: 'decorative',
      label: t.blocks.picture.decorative,
      type: 'boolean',
      toggle: t.blocks.picture.decorativeToggle,
      hint: t.blocks.picture.decorativeHint,
    },
    {
      name: 'alt',
      label: t.blocks.picture.alt,
      type: 'text',
      hint: t.blocks.picture.altHint,
      libraryText: 'src',
      only: { field: 'decorative', is: ['', 'false'] },
    },
  ],
};
const altFields = image.fields.filter((f) => f.name !== 'src');
type Answer = { type: string; props: BlockProps; open?: boolean } | null;

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');

type InsertSort = 'az' | 'za' | 'group';
const INSERT_SORTS: InsertSort[] = ['az', 'za', 'group'];
const INSERT_SORT_KEY = 'editor-sort-insert';

const groupOf = (b: SiteBlock) => (b.app ? (apps.find((a) => a.id === b.app)?.label ?? b.app) : t.blockSettings.groups[b.group ?? 'media']);
const standardGroups: string[] = blockGroups.map((g) => t.blockSettings.groups[g]);

export function useBlockDialog(
  list: SiteBlock[] = siteBlocks,
  data: BlockData,
  template?: Template,
  { crop = true, copy, back, allFields }: { crop?: boolean; copy?: string; back?: string; allFields?: boolean } = {},
): [BlockAsk, ReactElement] {
  const blockOf = (type: string) =>
    type === IMAGE ? image : type === HTML ? htmlBlock : [...list, ...siteBlocks].find((b) => b.type === type);
  const dialog = useRef<HTMLDialogElement>(null);
  const pageDialog = useRef<HTMLDialogElement>(null);
  const modalSheet = useRef<HTMLDialogElement>(null);
  const copyOf = useRef<{ index: number; type: string; before: BlockProps } | null>(null);
  const offerMade = useRef<string | undefined>(undefined);
  const headingId = useId();
  const answer = useRef<(a: Answer) => void>(() => {});
  const removeImage = useRef<(() => void) | null>(null);
  const rowSpec = useRef<RowSpec | null>(null);
  const [pageAsk, setPageAsk] = useState<{ field: Field; value: string; title: string; end: (v: string | null) => void } | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const openNow = useRef<Open | null>(null);
  const lookNow = useRef('sheet');
  const closing = useRef<Promise<void>>(Promise.resolve());
  const trigger = useRef<HTMLElement | null>(null);
  const show = (next: Open | null) => {
    const shown: Open | null = next && {
      ...next,
      wide: atLeastNow('medium'),
      expanded: atLeastNow('expanded'),
      compact: !atLeastNow('medium'),
    };
    openNow.current = shown;
    setOpen(shown);
    return shown;
  };
  const live = useRef<LiveBlock | null>(null);
  const steps = useRef(sheetSteps());
  const [values, setValues] = useState<BlockProps>({});
  const [problem, setProblem] = useState('');
  const wrongField = useWrongField((text) => {
    snackbar({ text: t.blocks.notSaved(text), error: true });
    setProblem(text);
  });
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<InsertSort>(() => {
    try {
      const saved = localStorage.getItem(INSERT_SORT_KEY);
      if (INSERT_SORTS.some((s) => s === saved)) return saved as InsertSort;
    } catch {}
    return 'group';
  });
  const [group, setGroup] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const shown = useRef('');

  const ask = async (
    first: Open,
    props: BlockProps = {},
    linked?: () => LiveBlock | null,
    start?: BlockProps,
    kept?: { index: number; type: string; before: BlockProps },
  ): Promise<Answer> => {
    const from = document.activeElement;
    await closing.current;
    if (openNow.current && !(await latest.current.leave())) return null;
    await closing.current;
    if (from instanceof HTMLElement && from !== document.body) trigger.current = from;
    return new Promise<Answer>((resolve) => {
      answer.current = resolve;
      const link = linked && (allFields || liveSheet(first.step, atLeastNow('medium'))) ? linked() : null;
      copyOf.current = link ? null : (kept ?? null);
      const opened = show(link && (first.step === 'fields' || first.step === 'section') ? { ...first, live: true } : first)!;
      if (link) {
        live.current = link;
        steps.current = sheetSteps();
        link.follow((now) => {
          if (openNow.current !== opened) return;
          if (!now) return void queueMicrotask(() => openNow.current === opened && done(null));
          setValues(opened.step === 'fields' ? savedValue(blockOf(opened.type)?.fields ?? [], now) : sectionValues(now));
        });
      }
      setValues(start ?? props);
      if (link && start && first.step === 'fields') writeLive(clean(blockOf(first.type)?.fields ?? [], start));
      if (first.step === 'fields') shown.current = asWritten(first.type, props);
      if (first.step === 'section') shown.current = JSON.stringify(sectionValues(props));
      if (first.step === 'alt') shown.current = altWritten(props);
      setProblem('');
      wrongField.stop(null);
      setQuery('');
      setGroup('');
    });
  };

  const look: string = open ? sheetLook(open.step, !!open.wide, !!(allFields && open.live && !open.expanded)) : 'sheet';
  lookNow.current = look;
  useEffect(() => {
    const sheet = dialog.current;
    if (open && look === 'sheet') {
      if (sheet && !sheet.open) sheet.showModal();
    } else if (sheet?.open) sheet.close();
  }, [look, open]);

  useEffect(() => {
    const d = pageDialog.current;
    if (look !== 'subpage' || !d) return;
    if (!d.open) d.showModal();
    d.focus({ preventScroll: true });
    document.documentElement.style.overflow = 'hidden';
    const stop = siteFollowKeyboard(d);
    return () => {
      stop();
      if (d.open) d.close();
      document.documentElement.style.overflow = '';
    };
  }, [look]);
  const onBack = useCallback(async () => {
    if (!(await latest.current.leave())) history.pushState({ ...history.state, sheet: 'mo-editor-block-page' }, '');
  }, []);
  useSheetBack(!!open && (allFields || look === 'subpage'), onBack, 'mo-editor-block-page');

  useEffect(() => {
    const at = copyOf.current;
    if (!copy || !at || open?.step !== 'fields' || look === 'side-sheet') return;
    const changed = asWritten(open.type, values) !== shown.current;
    const timer = window.setTimeout(() => {
      if (copyOf.current !== at) return;
      if (changed) keepCopy(copy, at, values);
      else dropCopy(copy);
    }, 300);
    return () => clearTimeout(timer);
  }, [values, open, look]);

  const beforeClose = async () => {
    await latest.current.leave();
    return false;
  };

  const choosing = open?.step === 'choose';
  useEffect(() => {
    if (choosing && matchMedia('(pointer: fine)').matches) search.current?.focus();
  }, [choosing]);

  const altStep = open?.step === 'alt';
  useEffect(() => {
    if (!altStep) return;
    const id = setTimeout(() => dialog.current?.querySelector<HTMLElement>('textarea, input[type=text]')?.focus(), 150);
    return () => clearTimeout(id);
  }, [altStep]);

  const done = (a: Answer) => {
    removeImage.current = null;
    answer.current(a);
    answer.current = () => {};
    openNow.current = null;
    if (copyOf.current) {
      copyOf.current = null;
      dropCopy(copy);
    }
    const ended = live.current;
    live.current = null;
    steps.current.end();
    const card = ended && !trigger.current?.isConnected ? ended.target?.() : null;
    ended?.follow(null);
    ended?.end();
    closing.current = (async () => {
      if (pageDialog.current?.open) pageDialog.current.close();
      else if (lookNow.current === 'side-sheet') pane.close();
      else if (dialog.current?.open) dialog.current.close();
      card?.focus();
      modalSheet.current?.close();
      for (const sheet of [dialog.current, modalSheet.current]) if (sheet) await siteSheetLeft(sheet);
      if (!openNow.current) flushSync(() => setOpen(null));
    })();
  };

  const typedIn = () => {
    const at = document.activeElement;
    const typing = 'input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea, [contenteditable="true"]';
    return at instanceof HTMLElement && at.closest('.mo-editor-side-sheet, dialog') && at.matches(typing) ? at : null;
  };
  const writeLive = (props: BlockProps) => live.current?.write(props, steps.current.change(typedIn()));
  const setFields = (next: BlockProps) => {
    setValues(next);
    if (open?.step === 'fields' && open.live) writeLive(clean(blockOf(open.type)?.fields ?? [], next));
  };

  const changeFields = (next: BlockProps) => {
    const fields = block?.fields ?? [];
    const turns = !isDynamic(fields, values) && isDynamic(fields, next);
    const entries = turns && Array.isArray(next.items) ? next.items.filter((i) => !isEmptyRow(i)).length : 0;
    const warnings = [
      ...(entries ? [{ title: t.blocks.dynamicBlock.showDynamic, text: t.blocks.dynamicBlock.keepsEntries(entries) }] : []),
      ...(block?.warnings?.(values, next, data) ?? []),
    ];
    if (!warnings.length) return setFields(next);
    void accepted(warnings).then((ok) => ok && setFields(next));
  };

  const settingsFields = (b: NonNullable<typeof block>) => {
    const inline = b.inline;
    if (allFields || !typedInPlace(b) || !inline?.blockSettings) return b.fields;
    if (inline.single) return b.fields.filter((f) => !inline.fields.includes(f.name));
    const own = new Set([
      ...inline.fields,
      ...(inline.media ?? []),
      ...(inline.settings ?? []),
      ...(inline.onItem ?? []),
      ...(inline.kept ?? []),
      ...(inline.typed ?? []),
      ...(inline.link ? [inline.link] : []),
      ...(inline.icon ? [inline.icon] : []),
    ]);
    return b.fields.filter((f) => f.name !== inline.item || !(f.fields ?? []).every((x) => own.has(x.name)));
  };

  const asker: BlockAsk = {
    list,
    canCrop: crop && !data.page,
    template,
    data,
    close: () => {
      if (!openNow.current) return false;
      void latest.current.leave();
      return true;
    },
    choose: (offer) => ask({ step: 'choose', image: offer?.image, have: offer?.have, live: offer?.live }),
    section: async (current, options) => {
      const answered = await ask(
        { step: 'section', image: !!options?.image, width: !!options?.width },
        sectionValues(current as BlockProps),
        options?.live,
      );
      if (!answered) return null;
      const v = sectionValues(answered.props);
      return { color: v.color || null, image: v.image || null, alt: v.alt || null, width: v.width || null };
    },
    row: (spec, show_ = true) => {
      if (!spec) {
        if (openNow.current?.step === 'row') done(null);
        return;
      }
      if (openNow.current && openNow.current.step !== 'row') return;
      if (!openNow.current && !show_) return;
      rowSpec.current = spec;
      if (!openNow.current) {
        const at = document.activeElement;
        trigger.current = at instanceof HTMLButtonElement ? at : null;
        show({ step: 'row' });
      }
      setValues(spec.value);
    },
    edit: async (type, props, isNew = false, linked, focus, keep, remove) => {
      removeImage.current = type === IMAGE && remove ? remove : null;
      const fields = blockOf(type)?.fields ?? [];
      if (focus === 'alt') reachField(t.blocks.picture.alt);
      const values = isNew ? { ...newValue(fields), ...props } : savedValue(fields, props);
      const a = await ask(
        { step: 'fields', type, isNew },
        values,
        linked,
        keep?.start && { ...values, ...keep.start },
        keep && { index: keep.at, type, before: props },
      );
      return a && a.props;
    },
    copy,
    offer: (find) => {
      if (!copy || offerMade.current === copy) return;
      offerMade.current = copy;
      const kept = takeCopy(copy);
      if (!kept) return;
      const here = find(kept.block.index);
      if (!here || !copyMatches(kept, here)) return dropCopy(copy);
      void askChoice({
        title: t.blocks.restoreTitle,
        text: t.blocks.restoreText(blockOf(here.type)?.label ?? here.type),
        choices: [
          { value: 'restore', label: t.history.restore },
          { value: 'discard', label: t.app.discard },
        ],
        cancel: false,
      }).then((a) => {
        if (a?.choice === 'restore') {
          here.open(kept.values);
          if (atLeastNow('medium')) dropCopy(copy);
        } else if (a?.choice === 'discard') dropCopy(copy);
      });
    },
    page: (field, value, title) =>
      new Promise((resolve) => {
        setPageAsk((was) => {
          was?.end(null);
          return { field, value, title, end: resolve };
        });
      }),
    alt: async (picture, mode) => {
      const a = await ask({ step: 'alt', mode }, { src: picture.src, alt: picture.alt, decorative: picture.decorative });
      return a ? { alt: String(a.props.alt ?? ''), decorative: a.props.decorative === true } : null;
    },
  };

  function asWritten(type: string, props: BlockProps) {
    const cut = type === IMAGE ? [String(props.format ?? ''), props.crop ?? null] : null;
    return JSON.stringify([clean(blockOf(type)?.fields ?? [], props), cut]);
  }

  function pick(type: string) {
    const fields = blockOf(type)!.fields;
    if (!fields.length) return done({ type, props: {} });
    if (!allFields && typedInPlace(blockOf(type))) return done({ type, props: newValue(fields) });
    if (open?.step === 'choose' && open.live && liveSheet('fields', atLeastNow('medium')))
      return done({ type, props: newValue(fields), open: true });
    shown.current = asWritten(type, newValue(fields));
    setValues(newValue(fields));
    show({ step: 'fields', type, isNew: true });
  }

  function save(type: string) {
    const fields = blockOf(type)!.fields;
    if (wrongField.stop(problemAt(fields, values))) return false;
    done({ type, props: clean(fields, values) });
    return true;
  }

  async function leave(): Promise<boolean> {
    const finish = (a: Answer) => {
      done(a);
      return true;
    };
    if (open?.step === 'row' || open?.live) return finish(null);
    if (open?.step === 'section') {
      if (JSON.stringify(sectionValues(values)) === shown.current) return finish(null);
      const choice = await closeChanged();
      if (choice === 'keep') return (saveSection(), true);
      return choice === 'discard' && finish(null);
    }
    if (open?.step === 'alt') {
      if (altWritten(values) === shown.current) return finish(null);
      const choice = await closeChanged();
      if (choice === 'keep') return (saveAlt(), true);
      return choice === 'discard' && finish(null);
    }
    if (open?.step !== 'fields' || asWritten(open.type, values) === shown.current) return finish(null);
    const choice = await closeChanged();
    if (choice === 'keep') return save(open.type);
    return choice === 'discard' && finish(null);
  }
  const latest = useRef({ leave });
  latest.current = { leave };

  function saveAlt() {
    done({
      type: IMAGE,
      props: { alt: values.decorative === true ? '' : String(values.alt ?? '').trim(), decorative: values.decorative === true },
    });
  }

  function saveSection() {
    done({ type: SECTION, props: sectionValues(values) });
  }

  function pickSort(next: InsertSort) {
    setSort(next);
    try {
      localStorage.setItem(INSERT_SORT_KEY, next);
    } catch {}
  }

  const block = open?.step === 'fields' ? blockOf(open.type) : undefined;
  useEffect(() => {
    if (!block) return;
    const marked = () => wrongField.mark(problemAt(block.fields, values));
    window.addEventListener(BLOCK_PROBLEM, marked);
    return () => window.removeEventListener(BLOCK_PROBLEM, marked);
  });
  const room = (b: SiteBlock) => {
    const max = template?.max?.[b.type];
    const have = open?.step === 'choose' ? (open.have ?? []).filter((t) => t === b.type).length : 0;
    return (b.type === IMAGE || !template?.blocks || template.blocks.includes(b.type)) && (max === undefined || have < max);
  };
  const offered =
    open?.step === 'choose'
      ? [...(open.image && room(image) ? [image] : []), ...list.filter((b) => isInsertable(b) && room(b))].sort((a, b) =>
          byText(a.label, b.label),
        )
      : [];
  const rank = (g: string) => (standardGroups.includes(g) ? standardGroups.indexOf(g) : standardGroups.length);
  const groupNames = [...new Set(offered.map(groupOf))].sort((a, b) => rank(a) - rank(b) || byText(a, b));
  const grouped = groupNames.length > 1;
  const shownGroup = grouped && groupNames.includes(group) ? group : '';
  const shownSort = sort === 'group' && !grouped ? 'az' : sort;
  const q = plain(query.trim());
  const found = offered
    .filter((b) => plain(`${b.label} ${b.hint ?? ''}`).includes(q) && (!shownGroup || groupOf(b) === shownGroup))
    .sort((a, b) => (shownSort === 'za' ? -1 : 1) * byText(a.label, b.label));
  const headings =
    shownSort === 'group'
      ? groupNames
          .filter((g) => !shownGroup || g === shownGroup)
          .map((g) => ({ key: g as string | null, items: found.filter((b) => groupOf(b) === g) }))
          .filter((g) => g.items.length > 0)
      : headed(found, (b) => letterOf(b.label));
  const title =
    open?.step === 'row'
      ? (rowSpec.current?.headline ?? '')
      : open?.step === 'alt'
        ? t.blocks.picture.alt
        : open?.step === 'section'
          ? t.text.sectionSettings
          : block
            ? block.label
            : t.blocks.insert;
  const rowFields = open?.step === 'row' && rowSpec.current && (
    <>
      {rowSpec.current.media && <MediaPanel spec={rowSpec.current.media} />}
      <FieldList
        fields={rowSpec.current.fields}
        value={values}
        onChange={(v) => {
          setValues(v as BlockProps);
          rowSpec.current?.onChange(v as BlockProps);
          if (rowSpec.current?.closes) done(null);
        }}
      />
    </>
  );
  const sectionSettings = (
    <SectionSettings
      values={sectionValues(values)}
      image={open?.step === 'section' && open.image}
      width={open?.step === 'section' && open.width}
      onChange={(next) => {
        setValues({ ...next });
        if (open?.step === 'section' && open.live) writeLive({ ...next });
      }}
    />
  );
  const blockFields = block && (
    <>
      {block?.edit && (
        <p className="mo-editor-block-dialog-note">
          <EditLink edit={block.edit} />
        </p>
      )}
      {block?.preview && <Preview>{preview(block.type, values, data)}</Preview>}
      <WrongField.Provider value={wrongField.field}>
        <FieldList
          fields={settingsFields(block!)}
          value={values}
          onChange={(v) =>
            changeFields(
              block!.type === IMAGE && (v as BlockProps).src !== values.src
                ? { ...(v as BlockProps), format: '', crop: null }
                : (v as BlockProps),
            )
          }
        />
      </WrongField.Provider>
      {block!.type === IMAGE && crop && !data.page && !!values.src && (
        <ul className={listClass}>
          <ListItem
            headline={t.media.crop.ratio}
            trailingSupporting={String(values.format ?? '') || t.media.crop.original}
            trailingIcon="keyboard_arrow_right"
            onClick={async () => {
              const next = await cropView({
                src: String(values.src),
                format: String(values.format ?? ''),
                crop: (values.crop as Cut) ?? null,
              });
              if (next) changeFields({ ...values, format: next.format, crop: next.crop });
            }}
          />
        </ul>
      )}
      {block!.type === IMAGE && removeImage.current && (
        <Button
          kind="text"
          onClick={() => {
            const remove = removeImage.current;
            done(null);
            remove?.();
          }}
        >
          {t.common.remove}
        </Button>
      )}
      {problem && <ProblemNote>{problem}</ProblemNote>}
    </>
  );
  const inPane = look === 'side-sheet' && open && (open.step === 'section' || open.step === 'row' || block);
  const pane = usePane(
    inPane
      ? {
          headline: open.step === 'fields' && open.isNew ? t.blocks.insert : title,
          headlineId: headingId,
          beforeClose,
          opener: trigger.current,
          keepFocus: open.step === 'row',
          onBlur: () => steps.current.end(),
          actions:
            open.step === 'row' || open.live ? undefined : (
              <>
                <Button onClick={() => (open.step === 'fields' ? save(open.type) : saveSection())}>
                  {open.step === 'fields' && open.isNew ? t.blocks.insert : t.common.save}
                </Button>
                <Button kind="outlined" onClick={() => void leave()}>
                  {t.common.cancel}
                </Button>
              </>
            ),
          children: open.step === 'row' ? rowFields : open.step === 'section' ? sectionSettings : blockFields,
        }
      : null,
  );
  const leaves = open?.live ? t.common.close : t.common.backTo(back || t.forms.text);
  const element = (
    <>
      <BottomSheet
        ref={dialog}
        aria-label={title}
        onClose={(e) => e.target === e.currentTarget && lookNow.current === 'sheet' && openNow.current && done(null)}
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          void leave();
        }}
        onClick={(e) => e.target === dialog.current && void leave()}
      >
        <SheetTitle title={title} onClose={() => void leave()} />
        {open?.step === 'choose' && (
          <>
            <SearchRow
              collapse={false}
              inputRef={search}
              value={query}
              onChange={setQuery}
              label={t.blocks.searchInsert}
              sort={
                <Choice
                  title={t.library.sort}
                  icon={materialIcon('swap_vert')}
                  value={shownSort}
                  options={INSERT_SORTS.filter((s) => grouped || s !== 'group').map((s) => ({ value: s, label: t.library.sorts[s] }))}
                  onChange={pickSort}
                />
              }
              filter={
                grouped && (
                  <Filters
                    title={t.library.filter}
                    selected={!!shownGroup}
                    groups={[
                      {
                        title: t.library.groupFilter,
                        value: shownGroup,
                        options: [{ value: '', label: t.library.allGroups }, ...groupNames.map((g) => ({ value: g, label: g }))],
                        onChange: setGroup,
                      },
                    ]}
                  />
                )
              }
            />
            {shownGroup && (
              <ChipSet label={t.library.filter}>
                <Chip kind="input" removeLabel={t.library.removeFilter(shownGroup)} onRemove={() => setGroup('')} label={shownGroup} />
              </ChipSet>
            )}
            <SheetList div>
              {headings.map((h) => (
                <SheetList key={h.items[0].type} title={h.key ?? ''}>
                  {h.items.map((b) => (
                    <ListItem
                      key={b.type}
                      leadingIcon={<b.icon />}
                      headline={b.label}
                      supporting={b.hint}
                      onClick={() => (b.type === IMAGE ? done({ type: IMAGE, props: {} }) : pick(b.type))}
                    />
                  ))}
                </SheetList>
              ))}
              {!offered.length && <EmptyNote>{t.blocks.noneHere}</EmptyNote>}
              {offered.length > 0 && !found.length && (
                <EmptyNote>{query.trim() ? t.blocks.noneNamed(query.trim()) : t.common.noMatch}</EmptyNote>
              )}
            </SheetList>
          </>
        )}
        {look === 'sheet' && open?.step === 'row' && <SheetBody>{rowFields}</SheetBody>}
        {open?.step === 'alt' && (
          <>
            <SheetBody>
              <img src={safeImageSrc(shownAt(String(values.src ?? '')))} alt="" className="mo-editor-block-dialog-image" />
              <FieldList fields={altFields} value={values} onChange={(v) => setValues(v as BlockProps)} />
            </SheetBody>
            <SheetActions
              cancel={open.mode === 'new' ? t.media.altSkip : undefined}
              onCancel={() => (open.mode === 'new' ? done(null) : void leave())}
              onDone={saveAlt}
              done={t.common.save}
            />
          </>
        )}
      </BottomSheet>
      {look === 'subpage' && ((block && open?.step === 'fields') || open?.step === 'section') && (
        <dialog
          ref={pageDialog}
          className="mo-editor-block-page"
          tabIndex={-1}
          aria-labelledby={headingId}
          onCancel={(e) => {
            if (e.target !== e.currentTarget) return;
            e.preventDefault();
            void leave();
          }}
        >
          <ScreenAppBar scrollBehavior="Static">
            <div className="mo-editor-block-dialog-bar">
              <Tooltip text={leaves}>
                <IconButton icon={open.live ? 'close' : 'arrow_back'} label={leaves} onClick={() => void leave()} />
              </Tooltip>
              <h1 id={headingId} className="mo-truncate mo-editor-block-dialog-title">
                {title}
              </h1>
            </div>
          </ScreenAppBar>
          <main className="mo-editor-block-page-main">
            <div className="mo-editor-block-dialog-fields">{open.step === 'section' ? sectionSettings : blockFields}</div>
          </main>
          {!open.live && (
            <ActionSheet label={t.common.saveChanges}>
              <Button kind="filled" onClick={() => (open.step === 'section' ? saveSection() : save(open.type))}>
                {open.step === 'fields' && open.isNew ? t.blocks.insert : t.common.save}
              </Button>
            </ActionSheet>
          )}
        </dialog>
      )}
      {look === 'modal' && (
        <ModalSideSheet dialog={modalSheet} headline={title} beforeClose={beforeClose}>
          {blockFields}
        </ModalSideSheet>
      )}
      {pane.portal}
      {pageAsk && (
        <FieldPageSheet
          key={pageAsk.title + pageAsk.value}
          field={pageAsk.field}
          value={pageAsk.value}
          title={pageAsk.title}
          onPick={(v) => {
            pageAsk.end(v);
            setPageAsk(null);
          }}
          onClosed={() => {
            pageAsk.end(null);
            setPageAsk(null);
          }}
        />
      )}
    </>
  );
  return [asker, element];
}
