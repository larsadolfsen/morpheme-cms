import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type ChangeEvent,
} from 'react';
import { ArrowLink } from './editor/components/ArrowLink';
import { ChipField } from './editor/components/ChipField';
import { editorDatePickerTexts, DateTimeField } from './editor/components/DateTimeField';
import { FieldGroup } from './editor/components/FieldGroup';
import { FormField } from './editor/components/FormField';
import type { InField } from './editor/components/InField';
import { IconPicker } from './editor/components/IconPicker';
import { ImagePick, Label, Group, listClass, SupportingText, ProblemNote } from './ui';
import { MultiChoice } from './editor/components/MultiChoice';
import { PhoneField } from './editor/components/PhoneField';
import { Select } from './editor/components/Select';
import { SheetActions } from './editor/components/SheetActions';
import { SheetBody } from './editor/components/SheetBody';
import { SheetLink } from './editor/components/SheetLink';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { ShownValue } from './editor/components/ShownValue';
import { subListClass } from './editor/components/subListClass';
import type { Pickable } from './editor/components/Pickable';
import { atLeastNow } from './editor/components/atLeastNow';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import SingleSelectList from '@theme/ui/SingleSelectList';
import Button from '@theme/ui/Button';
import { SiteList, SiteListItem } from './themeUi';
import Checkbox from '@theme/ui/Checkbox';
import ChoiceGroup from '@theme/ui/ChoiceGroup';
import DatePicker from '@theme/ui/DatePicker';
import Switch from '@theme/ui/Switch';
import TextField from '@theme/ui/TextField';
import { usePane } from './PaneHost';
import type { Edit, Field, Relation, Template } from './schema';
import type { SiteData } from '@site/editor';
import { ask, closeChanged } from './ask';
import MarkdownEditor, { type MarkdownHandle } from './MarkdownEditor';
import { IMAGE, useBlockDialog } from './BlockDialog';
import PagePicker, { PageListItem, PageSheet } from './editor/blocks/fields/PagePicker';
import SectionsField from './SectionsField';
import { leaveTo } from './FormFrame';
import { shownAt } from './images';
import { oneLine } from '../lib/one-line.mjs';
import { drawnAddress, isSafeImage } from '../lib/section-marker.mjs';
import { addressOf } from './editor/data/lists/addresses';
import { LinkList } from './editor/blocks/fields/LinkList';
import { ToolSelect } from './editor/components/ToolSelect';
import { MoveButtons } from './editor/components/MoveButtons';
import { movedList } from '@theme/behaviors/sortable/moveItem.mjs';
import { iconColorOf, iconColorOptions } from './iconColor';
import { choiceSample, sampleTextOf } from './choiceSamples';
import {
  clean,
  fieldProblem,
  inPairs,
  inUse,
  newItem,
  phoneParts,
  phoneText,
  problemAt,
  type Around,
  type Problem,
} from './editor/data/save/check';
import { Icon, useAllIconNames } from './icon';
import { t } from './i18n';
import { shownLibraryAlt } from './imageAlt.mjs';
import { snackbar } from '../lib/snackbar';
import { ListItem } from '@theme/ui/List';

export type Option = Pickable & { on?: { everywhere: boolean; pages: string[] }; text?: string; as?: string };
export type { PageState } from './editor/components/PageState';

export const onThePage = (options: Option[], page?: string) =>
  options.filter((o) => !o.on || o.on.everywhere || (!!page && o.on.pages.includes(page)));

const manyChoices = 10;

export type ListRows = Record<string, Record<string, unknown>[]>;

export type TestimonialRow = {
  slug: string;
  name: string;
  image?: string;
  alt?: string;
  context?: string;
  quote: string;
  categories?: string[];
  frontPage: boolean;
};

export type FieldContext = {
  relations: Record<Relation, Option[]>;
  lists: ListRows;
  testimonials: TestimonialRow[];
  site: SiteData;
  page?: string;
  libraryAlt?: (src: string) => { alt?: string; decorative?: boolean } | undefined;
  pickImage?: () => Promise<string | null>;
  pageOf?: (field: string) => string;
  standardFile?: (key: string) => string | undefined;
};

export const Fields = createContext<FieldContext | null>(null);

type Props = { field: Field; value: unknown; onChange: (value: unknown) => void };

const PathHere = createContext('');
const joined = (base: string, name: string | number) => (base ? `${base}.${name}` : String(name));

export type Wrong = { path: string; at: number; clear: () => void };
export const WrongField = createContext<Wrong | null>(null);

export const BLOCK_PROBLEM = 'morpheme:block-problem';

export function useWrongField(say: (text: string) => void, open?: (path: string) => void) {
  const [wrong, setWrong] = useState<{ path: string; at: number } | null>(null);
  const field = useMemo<Wrong | null>(() => wrong && { ...wrong, clear: () => setWrong(null) }, [wrong]);
  const stop = (found: Problem | Problem[] | null) => {
    const all = Array.isArray(found) ? found : found ? [found] : [];
    const problem = all[0] ?? null;
    mark(problem);
    if (problem) say(all.length > 1 ? `${t.common.problems(all.length)}. ${problem.text}` : problem.text);
    return !!problem;
  };
  const mark = (problem: Problem | null) => {
    if (problem) open?.(problem.path);
    setWrong(problem && { path: problem.path, at: Date.now() });
  };
  return { field, stop, mark };
}

function useMarked<T extends HTMLElement>(props: Props) {
  const path = joined(useContext(PathHere), props.field.name);
  const wrong = useContext(WrongField);
  const here = wrong?.path === path;
  const box = useRef<T>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || !here) return;
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.querySelector<HTMLElement>('input:not([type=hidden]), textarea, select, [contenteditable=true], [role=textbox], button')?.focus({
      preventScroll: true,
    });
  }, [here, wrong?.at]);
  const onChange = (v: unknown) => {
    if (here) wrong.clear();
    props.onChange(v);
  };
  return { path, box, onChange };
}

export function FieldInput(props: Props) {
  const { path, box, onChange } = useMarked<HTMLDivElement>(props);
  return (
    <PathHere.Provider value={path}>
      <div ref={box}>
        <FieldControl {...props} onChange={onChange} />
      </div>
    </PathHere.Provider>
  );
}

export function HeadTitle(props: Props) {
  const { box, onChange } = useMarked<HTMLDivElement>(props);
  const area = useRef<HTMLTextAreaElement>(null);
  const text = props.value == null ? '' : String(props.value);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);
  return (
    <div ref={box}>
      <textarea
        ref={area}
        rows={1}
        value={text}
        aria-label={props.field.label}
        placeholder={props.field.label}
        className="mo-page-title mo-editor-theme-title-input"
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        onChange={(e) => onChange(oneLine(e.target.value))}
      />
    </div>
  );
}

export function HeadImage(props: Props) {
  const { box, onChange } = useMarked<HTMLDivElement>(props);
  const context = useContext(Fields)!;
  const { field } = props;
  const text = props.value == null ? '' : String(props.value);
  const drawn = text && isSafeImage(text) ? drawnAddress(shownAt(text), location.origin) : null;
  const pick = async () => {
    const src = await context.pickImage?.();
    if (src) onChange(src);
  };
  return (
    <div ref={box} className="mo-editor-theme-picture-box">
      <button
        type="button"
        onClick={pick}
        {...(text ? { 'aria-hidden': true, tabIndex: -1 } : { 'aria-label': t.forms.pickImage })}
        className="mo-editor-theme-picture"
      >
        {drawn ? (
          <img src={drawn} alt="" className="mo-cover" />
        ) : (
          <span className="mo-editor-theme-picture-empty">{t.forms.pickImage}</span>
        )}
      </button>
      {text && (
        <div className="mo-editor-theme-picture-actions">
          <Button kind="tonal" onClick={pick}>
            {t.forms.changeImage}
          </Button>
          {!field.required && (
            <Button kind="tonal" onClick={() => onChange('')}>
              {t.common.remove}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function pageGroups(field: Field, context: FieldContext, options = context.relations[field.to!]) {
  const fixed = field.fixed ? context.relations.fixed.filter((f) => !options.some((o) => o.value === f.value)) : [];
  return fixed.length
    ? [
        { title: t.forms.fixedPages, options: fixed },
        { title: t.forms.pages, options },
      ]
    : [{ title: t.forms.pages, options }];
}

export function FieldPageSheet({
  field,
  value,
  title,
  onPick,
  onClosed,
}: {
  field: Field;
  value: string;
  title: string;
  onPick: (value: string) => void;
  onClosed: () => void;
}) {
  return (
    <PageSheet
      value={value}
      title={title}
      groups={pageGroups(field, useContext(Fields)!)}
      required={field.required}
      onChange={onPick}
      onClosed={onClosed}
    />
  );
}

export function FieldRows({
  fields,
  value,
  onChange,
}: {
  fields: Field[];
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <Group>
      {fields.map((f) => (
        <FieldRow key={f.name} field={f} value={value[f.name]} onChange={(v) => onChange({ ...value, [f.name]: v })} />
      ))}
    </Group>
  );
}

function FieldRow(props: Props) {
  const { box, onChange } = useMarked<HTMLButtonElement>(props);
  const { field, value } = props;
  return (
    <PageListItem
      ref={box}
      title={field.label}
      hint={field.hint}
      value={value == null ? '' : String(value)}
      groups={pageGroups(field, useContext(Fields)!)}
      required={field.required}
      onChange={onChange}
    />
  );
}

function FieldControl({ field, value, onChange }: Props) {
  const context = useContext(Fields)!;
  const own = useContext(PathHere) === field.name;
  const id = useId();
  const text = value == null ? '' : String(value);
  const wrongHere = useContext(WrongField)?.path === useContext(PathHere);
  const found = fieldProblem(field, value);
  const wrong: { invalid?: string; problem?: string } = { invalid: found?.line, problem: wrongHere ? found?.line : undefined };
  const [pickedCode, setPickedCode] = useState(() => (field.phone && text.trim() ? phoneParts(field, text)[0] : undefined));
  const around = useContext(AroundHere);
  const imageName = [field.libraryText ?? []].flat().find((n) => String(around?.value?.[n] ?? '').trim());
  const library = imageName ? context.libraryAlt?.(String(around?.value?.[imageName] ?? '')) : undefined;
  const fromLibrary = shownLibraryAlt(library, text);
  const inField: InField = {
    label: field.label,
    hint: fromLibrary ? t.media.altUsing : hintOf(field, text),
    limit: field.max,
  };
  const textProps = {
    label: field.label,
    supporting: inField.hint,
    limit: inField.limit,
    error: wrong.problem,
    invalid: !!wrong.invalid,
    invalidText: wrong.invalid,
  };
  let inside = false;
  let control;

  switch (field.type) {
    case 'boolean':
      if (field.toggle) {
        const on = value === true;
        return (
          <Switch
            label={field.label}
            supporting={hintOf(field)}
            icons="both"
            checked={on}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
          />
        );
      }
      return (
        <Checkbox
          label={field.label}
          supporting={hintOf(field)}
          checked={value === true}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
        />
      );
    case 'object':
      return (
        <FieldGroup label={field.label} hint={hintOf(field)}>
          <FieldList fields={field.fields!} value={(value ?? {}) as Record<string, unknown>} onChange={onChange} />
        </FieldGroup>
      );
    case 'list':
      if (field.links) return <Links field={field} value={value} onChange={onChange} />;
      return <ListInput field={field} value={(value ?? []) as unknown[]} onChange={onChange} />;
    case 'blocks':
      return <SectionsField field={field} value={(value ?? []) as Item[]} onChange={onChange} />;
    case 'markdown':
      control = field.template ? (
        <MarkdownWithBlocks value={text} template={field.template} onChange={onChange} />
      ) : (
        <MarkdownField value={text} onChange={onChange} />
      );
      break;
    case 'readonly':
      control = <ShownValue muted>{text || t.forms.fromTitle}</ShownValue>;
      break;
    case 'text':
      inside = true;
      control = (
        <TextField
          multiline
          id={id}
          {...textProps}
          rows={4}
          value={text}
          placeholder={fromLibrary ?? field.placeholder?.(context.site)}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value)}
        />
      );
      break;
    case 'date':
      inside = true;
      control = (
        <DatePicker
          id={id}
          name={id}
          label={field.label}
          supporting={inField.hint}
          value={text}
          texts={editorDatePickerTexts}
          onChange={onChange}
        />
      );
      break;
    case 'datetime':
      inside = true;
      control = <DateTimeField id={id} {...inField} value={text} onChange={onChange} />;
      break;
    case 'number':
      inside = true;
      control = (
        <TextField
          id={id}
          {...textProps}
          invalidText={wrong.invalid ?? t.check.notANumber}
          type="number"
          inputMode="numeric"
          value={text}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        />
      );
      break;
    case 'select': {
      if (field.optionsFrom)
        return (
          <ToolSelect field={{ ...field, optionsFrom: field.optionsFrom }} id={id} inField={inField} value={text} onChange={onChange} />
        );
      const colored = field.iconColor ? iconColorOptions(field, context.site.lowIconColors, text) : undefined;
      const offered = (colored?.options ?? field.options!).filter(
        (o) =>
          (!o.stored || o.value === text) &&
          (!o.onPage || o.value === text || onThePage(context.relations[o.onPage] ?? [], context.page).length > 0),
      );
      if (field.locked) {
        const chosen = field.options!.find((o) => o.value === text) ?? (text ? undefined : field.options![0]);
        control = (
          <ShownValue id={id} icon={chosen?.icon}>
            {chosen?.label ?? text}
          </ShownValue>
        );
        break;
      }
      if (field.segments) {
        const shown = text || String(field.default ?? '');
        const sampleLabel = field.sample ? sampleTextOf(field.sample, around?.value, context) : undefined;
        const choices = offered.map(({ value, label, icon: Glyph, swatch, disabled }) => ({
          value,
          label,
          icon: Glyph && <Glyph />,
          swatch,
          disabled,
          sample: field.sample ? choiceSample(field.sample, value, { label: sampleLabel }) : undefined,
        }));
        control = <ChoiceGroup label={field.label} value={shown} choices={choices} dots={field.dots} labelHidden onChange={onChange} />;
        if (colored?.low)
          control = (
            <>
              {control}
              <ProblemNote>{t.blocks.iconColor.low(colored.low)}</ProblemNote>
            </>
          );
        break;
      }
      if (field.cards) {
        control = (
          <SingleSelectList
            label={field.label}
            value={text || String(field.default ?? '')}
            items={offered.map(({ value: v, label: name, icon: Glyph, disabled }) => ({
              value: v,
              headline: name,
              trailing: Glyph && <Glyph size={24} aria-hidden="true" />,
              disabled,
            }))}
            onChange={onChange}
          />
        );
        break;
      }
      if (field.icons) {
        control = <IconField id={id} field={field} text={text} onChange={onChange} />;
        break;
      }
      {
        const none = !field.required && !offered.some((o) => o.value === '');
        const options = none ? [{ value: '', label: t.forms.noChoice }, ...offered] : offered;
        inside = true;
        control = (
          <Select
            id={id}
            {...inField}
            title={field.label}
            value={text}
            options={options}
            empty={t.forms.choose}
            search={options.length > manyChoices ? t.common.searchIn(field.label) : undefined}
            href={field.page && own && context.pageOf ? context.pageOf(field.name) : undefined}
            onChange={onChange}
          />
        );
        if (field.narrow) control = <div className="mo-editor-field-narrow">{control}</div>;
      }
      break;
    }
    case 'relation': {
      const options = field.onPage ? onThePage(context.relations[field.to!] ?? [], context.page) : context.relations[field.to!];
      if (field.multiple) {
        const all =
          field.to === 'pages' && field.fixed
            ? [...context.relations.fixed.filter((f) => !options.some((o) => o.value === f.value)), ...options]
            : options;
        control = <MultiRelation field={field} options={all} value={(value ?? []) as string[]} onChange={onChange} />;
        break;
      }
      if (field.to === 'pages' || field.to === 'standardPages') {
        inside = true;
        control = (
          <PagePicker
            id={id}
            inField={inField}
            value={text}
            groups={pageGroups(field, context, options)}
            required={field.required}
            onChange={onChange}
          />
        );
        break;
      }
      const missing = text && !options.some((o) => o.value === text);
      const choices = [
        ...(field.required ? [] : [{ value: '', label: t.forms.noChoice }]),
        ...(missing ? [{ value: text, label: t.forms.missing(text) }] : []),
        ...options,
      ];
      inside = true;
      control = (
        <Select
          id={id}
          {...inField}
          title={field.label}
          value={text}
          options={choices}
          empty={t.forms.choose}
          search={choices.length > manyChoices ? t.common.searchIn(field.label) : undefined}
          onChange={onChange}
        />
      );
      break;
    }
    case 'image':
      control = (
        <ImagePick
          id={id}
          src={text ? shownAt(text) : undefined}
          onPick={async () => {
            const src = await context.pickImage?.();
            if (src) onChange(src);
          }}
          onRemove={field.required ? undefined : () => onChange('')}
        />
      );
      break;
    default: {
      if (field.chips) {
        control = (
          <ChipField
            id={id}
            value={text
              .split(',')
              .map((w) => w.trim())
              .filter(Boolean)}
            one={field.chips === 'one'}
            onChange={(words) => onChange(words.join(', '))}
          />
        );
        break;
      }
      const [code, number] = field.phone ? phoneParts(field, text) : ['', text];
      const shownCode = text.trim() ? code : (pickedCode ?? code);
      const full = (typed: string) => (field.phone ? phoneText(field, shownCode, typed) : typed);
      inside = true;
      control = (
        <TextField
          id={id}
          {...textProps}
          value={number}
          placeholder={fromLibrary ?? field.placeholder?.(context.site)}
          inputMode={field.digitsInPairs ? 'tel' : field.type === 'string' && field.name === 'email' ? 'email' : undefined}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            const typed = full(e.target.value);
            onChange(typed);
            if (field.phone && typed.trim()) setPickedCode(phoneParts(field, typed)[0]);
          }}
          onBlur={
            field.pattern || field.digitsInPairs || field.address
              ? () => {
                  const typed = field.digitsInPairs
                    ? inPairs(field, text)
                    : field.address
                      ? addressOf(text, field.address) || text.trim()
                      : text.trim();
                  if (typed !== text) onChange(typed);
                }
              : undefined
          }
        />
      );
      if (field.phone)
        control = (
          <PhoneField
            code={shownCode}
            onCode={(c) => {
              setPickedCode(c);
              if (number.trim()) {
                const typed = inPairs(field, phoneText(field, c, number));
                onChange(typed);
              }
            }}
          >
            {control}
          </PhoneField>
        );
    }
  }

  if (inside) return control;
  return (
    <FormField
      label={field.label}
      htmlFor={id}
      hint={hintOf(field, text)}
      problem={wrongHere ? found?.line : undefined}
      count={field.max ? { length: text.length, max: field.max } : undefined}
    >
      {control}
    </FormField>
  );
}

const AroundHere = createContext<Around | undefined>(undefined);

export function ObjectFields({ field, value, onChange }: Props) {
  return (
    <PathHere.Provider value={joined(useContext(PathHere), field.name)}>
      <FieldList fields={field.fields!} value={(value ?? {}) as Record<string, unknown>} onChange={onChange} />
    </PathHere.Provider>
  );
}

function offeredOf(field: Field, fields: Field[], value: Record<string, unknown>, around?: Around): Field {
  if (field.type !== 'select' || !field.options?.some((o) => o.only)) return field;
  const chosen = String(value[field.name] ?? '');
  return {
    ...field,
    options: field.options.filter(
      (o) => !o.only || o.value === chosen || inUse({ name: '', label: '', type: 'string', only: o.only }, fields, value, around),
    ),
  };
}

export function FieldList({
  fields,
  value,
  onChange,
}: {
  fields: Field[];
  value: Record<string, unknown>;
  onChange: (v: unknown) => void;
}) {
  const around = useContext(AroundHere);
  const context = useContext(Fields);
  const asSwitch = (f: Field) => {
    if (!f.switchFor) return { value: value[f.name], change: (v: unknown) => onChange({ ...value, [f.name]: v }) };
    const target = fields.find((x) => x.name === f.switchFor);
    const first = (target?.to && context?.relations[target.to]?.[0]?.value) || '';
    return {
      value: String(value[f.switchFor] ?? '').trim() !== '',
      change: (on: unknown) => onChange({ ...value, [f.switchFor!]: on ? first : '' }),
    };
  };
  return (
    <AroundHere.Provider value={{ fields, value, around }}>
      {fields
        .filter((f) => inUse(f, fields, value, around))
        .map((f) => (
          <Fragment key={f.name}>
            {f.heading && (
              <div className="mo-editor-field-group-body">
                <Label hint={f.heading.hint}>{f.heading.label}</Label>
              </div>
            )}
            <FieldInput field={offeredOf(f, fields, value, around)} value={asSwitch(f).value} onChange={asSwitch(f).change} />
          </Fragment>
        ))}
    </AroundHere.Provider>
  );
}

function MarkdownField({ value, onChange }: { value: string; onChange: (v: unknown) => void }) {
  const editor = useRef<MarkdownHandle>(null);
  return (
    <MarkdownEditor
      ref={editor}
      short
      value={value}
      onChange={() => {
        const markdown = editor.current?.markdown();
        if (markdown != null) onChange(markdown.trimEnd());
      }}
    />
  );
}

function MarkdownWithBlocks({ value, template, onChange }: { value: string; template: Template; onChange: (v: unknown) => void }) {
  const editor = useRef<MarkdownHandle>(null);
  const context = useContext(Fields)!;
  const [blocks, dialog] = useBlockDialog(
    undefined,
    { lists: context.lists, testimonials: context.testimonials, relations: context.relations, site: context.site, path: context.page },
    template,
    { crop: false },
  );
  const images = !template.blocks || template.blocks.includes(IMAGE);
  return (
    <>
      <MarkdownEditor
        ref={editor}
        short
        value={value}
        blocks={blocks}
        addImage={images ? context.pickImage : undefined}
        onChange={() => {
          const markdown = editor.current?.markdown();
          if (markdown != null) onChange(markdown.trimEnd());
        }}
      />
      {dialog}
    </>
  );
}

function MultiRelation({
  field,
  options,
  value,
  onChange,
}: {
  field: Field;
  options: Option[];
  value: string[];
  onChange: (v: unknown) => void;
}) {
  const context = useContext(Fields);
  return (
    <MultiChoice
      label={field.label}
      options={options}
      value={value}
      add={field.add}
      max={field.maxItems}
      keep={field.to}
      footer={
        field.edit &&
        ((close) => (
          <SheetLink
            href={`#${editTarget(field.edit!, context)}`}
            onClick={(e) => {
              e.preventDefault();
              close();
              leaveTo(`#${editTarget(field.edit!, context)}`);
            }}
          >
            {field.edit!.text}
          </SheetLink>
        ))
      }
      onChange={onChange}
    />
  );
}

function hintOf(field: Field, value?: string): ReactNode {
  const edit = field.type === 'relation' && field.multiple ? undefined : field.edit;
  const hint = field.hint ?? field.options?.find((o) => o.value === value)?.hint;
  if (!hint && !edit) return undefined;
  return (
    <>
      {hint}
      {hint && edit && ' '}
      {edit && <EditLink edit={edit} />}
    </>
  );
}

export const editTarget = (edit: Edit, context: FieldContext | null) => (edit.page && context?.standardFile?.(edit.page)) || edit.to;

export function EditLink({ edit }: { edit: Edit }) {
  const to = editTarget(edit, useContext(Fields));
  return (
    <ArrowLink
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault();
        leaveTo(`#${to}`);
      }}
    >
      {edit.text}
    </ArrowLink>
  );
}

type Item = Record<string, unknown>;

const summaryOf = (field: Field, item: unknown) =>
  [field.summary ?? []]
    .flat()
    .map((name) => String((item as Item)?.[name] ?? '').trim())
    .find(Boolean) ?? '';

function Links({ field, value, onChange }: Props) {
  const path = useContext(PathHere);
  const wrong = useContext(WrongField);
  const index = wrong?.path.startsWith(`${path}.`) ? Number(wrong.path.slice(path.length + 1).split('.')[0]) : NaN;
  return (
    <LinkList
      field={field}
      value={(Array.isArray(value) ? value : []) as Record<string, unknown>[]}
      onChange={(v) => {
        if (Number.isInteger(index)) wrong?.clear();
        onChange(v);
      }}
      hint={hintOf(field)}
      wrong={Number.isInteger(index) ? { index, at: wrong!.at } : null}
    />
  );
}

export function ListInput({
  field,
  value,
  onChange,
  add: canAdd = true,
}: {
  field: Field;
  value: unknown[];
  onChange: (v: unknown) => void;
  add?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const length = useRef(value.length);
  const path = useContext(PathHere);
  const wrong = useContext(WrongField);
  useEffect(() => {
    if (!wrong?.path.startsWith(`${path}.`)) return;
    const i = Number(wrong.path.slice(path.length + 1).split('.')[0]);
    if (Number.isInteger(i)) setOpen(i);
  }, [wrong?.at]);
  useEffect(() => {
    if (value.length === length.current + 1) {
      setOpen(value.length - 1);
      requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    }
    length.current = value.length;
  }, [value.length]);
  const move = (i: number, to: number) => {
    onChange(movedList(value, i, to));
    if (open === i) setOpen(to);
  };
  const remove = async (i: number) => {
    if (!(await ask(t.forms.removeQuestion(field.singular ?? t.forms.theItem), t.common.remove))) return;
    onChange(value.filter((_, j) => j !== i));
    setOpen(null);
  };
  const add = () => onChange([...value, newItem(field)]);
  const context = useContext(Fields);
  const named = field.field?.type === 'relation' ? context?.relations[field.field.to!] : undefined;
  const title = (item: unknown, i: number) =>
    field.field
      ? (named?.find((o) => o.value === item)?.label ?? String(item ?? '')).slice(0, 80)
      : summaryOf(field, item) || t.forms.numbered(field.singular ?? t.forms.itemTitle, i + 1);
  return (
    <div>
      <Label hint={hintOf(field)}>{field.label}</Label>
      <SiteList ref={list} kind="segmented" expand>
        {value.map((item, i) => {
          const name = title(item, i) || t.forms.empty;
          return (
            <SiteListItem
              key={i}
              expand
              expandOpen={open === i}
              expandToggle={{ label: name, onToggle: () => setOpen(open === i ? null : i), row: true }}
              headline={name}
              truncate
              actions={
                <>
                  <MoveButtons index={i} length={value.length} onMove={(to) => move(i, to)} name={name} />
                  <Tooltip text={t.common.removeItem(name)}>
                    <IconButton icon="delete" label={t.common.removeItem(name)} onClick={() => remove(i)} />
                  </Tooltip>
                </>
              }
            >
              {open === i && (
                <div className="mo-editor-rhythm-200">
                  <PathHere.Provider value={joined(path, i)}>
                    {field.field ? (
                      <FieldInput field={field.field} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
                    ) : (
                      <FieldList
                        fields={field.fields!}
                        value={(item ?? {}) as Item}
                        onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))}
                      />
                    )}
                  </PathHere.Provider>
                </div>
              )}
            </SiteListItem>
          );
        })}
      </SiteList>
      {canAdd && !(field.maxItems !== undefined && value.length >= field.maxItems) && (
        <Button kind="text" icon="add" className="mo-editor-field-add" onClick={add}>
          {t.forms.addOne(field.singular ?? t.forms.item)}
        </Button>
      )}
    </div>
  );
}

const capitalFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function MenuList({
  field,
  value,
  onChange,
  depth = 0,
  add = false,
}: {
  field: Field;
  value: unknown[];
  onChange: (v: unknown) => void;
  depth?: number;
  add?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ i: number; value: Item; was: string; fresh: boolean } | null>(null);
  const [problem, setProblem] = useState('');
  const wrongField = useWrongField((text) => {
    snackbar({ text, error: true });
    setProblem(text);
  });
  const sheetRef = useRef<HTMLDialogElement>(null);
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const list = useRef<HTMLUListElement>(null);
  const length = useRef(value.length);
  const sub = (field.fields ?? []).find((f) => f.type === 'list');
  const own = (field.fields ?? []).filter((f) => f.type !== 'list');
  const nameOf = (item: unknown) => summaryOf(field, item);
  const singular = field.singular ?? t.forms.item;

  const edit = (i: number, fresh = false) => {
    setProblem('');
    wrongField.stop(null);
    const item = { ...((value[i] ?? {}) as Item) };
    setEditing({ i, value: item, was: JSON.stringify(clean(own, item)), fresh });
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const wide = atLeastNow('medium');
    setInPane(wide);
    if (!wide) requestAnimationFrame(() => sheetRef.current?.showModal());
  };
  const close = async () => {
    if (inPane) {
      await pane.close();
      setEditing(null);
      setInPane(false);
    } else {
      setEditing(null);
      sheetRef.current?.close();
    }
  };
  const save = () => {
    if (!editing) return;
    if (wrongField.stop(problemAt(own, editing.value))) return;
    onChange(value.map((x, j) => (j === editing.i ? { ...(x as Item), ...editing.value } : x)));
    close();
  };
  const cancel = () => {
    if (editing?.fresh) onChange(value.filter((_, j) => j !== editing.i));
    close();
  };
  const leave = async () => {
    if (!editing || JSON.stringify(clean(own, editing.value)) === editing.was) return cancel();
    const choice = await closeChanged();
    if (choice === 'keep') save();
    else if (choice === 'discard') cancel();
  };
  const remove = async () => {
    if (!editing) return;
    const children = sub ? (((value[editing.i] as Item)?.[sub.name] ?? []) as unknown[]).length : 0;
    const question = children ? t.forms.removeWithChildren(singular, children) : t.forms.removeQuestion(singular);
    if (!(await ask(question, t.common.remove))) return;
    onChange(value.filter((_, j) => j !== editing.i));
    if (open === editing.i) setOpen(null);
    close();
  };
  const move = (i: number, to: number) => {
    onChange(movedList(value, i, to));
    if (open === i) setOpen(to);
    else if (open === to) setOpen(i);
  };
  useEffect(() => {
    if (value.length === length.current + 1) {
      edit(value.length - 1, true);
      requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    }
    length.current = value.length;
  }, [value.length]);

  const itemFields = editing && (
    <>
      <PathHere.Provider value="">
        <WrongField.Provider value={wrongField.field}>
          <FieldList fields={own} value={editing.value} onChange={(v) => setEditing({ ...editing, value: v as Item })} />
        </WrongField.Provider>
      </PathHere.Provider>
      {problem && <ProblemNote>{problem}</ProblemNote>}
    </>
  );
  const pane = usePane(
    inPane && editing
      ? {
          headline: nameOf(editing.value) || capitalFirst(singular),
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
              <Button onClick={save}>{editing.fresh ? t.forms.add : t.common.save}</Button>
              <Button kind="outlined" onClick={() => void leave()}>
                {t.common.cancel}
              </Button>
              {!editing.fresh && (
                <Button kind="text" icon="delete" onClick={remove}>
                  {t.common.remove}
                </Button>
              )}
            </>
          ),
          children: <div className="mo-editor-field-item-fields">{itemFields}</div>,
        }
      : null,
  );
  return (
    <div>
      <ul ref={list} className={depth ? subListClass : listClass}>
        {value.map((item, i) => {
          const children = sub ? (((item as Item)?.[sub.name] ?? []) as unknown[]) : [];
          return (
            <ListItem
              key={i}
              onClick={() => edit(i)}
              headline={nameOf(item) || t.forms.empty}
              truncate
              actions={
                <span className="mo-keep mo-editor-field-item-actions">
                  <Tooltip text={t.forms.editOne(nameOf(item))}>
                    <IconButton icon="edit" label={t.forms.editOne(nameOf(item))} onClick={() => edit(i)} />
                  </Tooltip>
                  <MoveButtons index={i} length={value.length} onMove={(to) => move(i, to)} name={nameOf(item) || t.forms.empty} />
                  {sub && (
                    <Tooltip text={open === i ? t.forms.hideChildrenOf(nameOf(item)) : t.forms.showChildrenOf(nameOf(item))}>
                      <IconButton
                        icon="keyboard_arrow_down"
                        label={open === i ? t.forms.hideChildrenOf(nameOf(item)) : t.forms.showChildrenOf(nameOf(item))}
                        aria-expanded={open === i}
                        className={`mo-editor-field-item-toggle ${open === i ? 'mo-editor-field-item-toggle-open' : ''}`}
                        onClick={() => setOpen(open === i ? null : i)}
                      />
                    </Tooltip>
                  )}
                </span>
              }
            >
              {sub && open === i && (
                <div className="mo-editor-field-item-menu">
                  <MenuList
                    field={sub}
                    value={children}
                    onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...(x as Item), [sub.name]: v } : x)))}
                    depth={depth + 1}
                  />
                  <AddItem
                    field={sub}
                    sub
                    onClick={() =>
                      onChange(value.map((x, j) => (j === i ? { ...(x as Item), [sub.name]: [...children, newItem(sub)] } : x)))
                    }
                  />
                </div>
              )}
            </ListItem>
          );
        })}
      </ul>
      {add && <AddItem field={field} onClick={() => onChange([...value, newItem(field)])} />}
      <BottomSheet
        ref={sheetRef}
        aria-label={editing ? nameOf(editing.value) || capitalFirst(singular) : undefined}
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          void leave();
        }}
        onClick={(e) => e.target === sheetRef.current && void leave()}
      >
        {editing && !inPane && (
          <>
            <SheetTitle title={nameOf(editing.value) || capitalFirst(singular)} onClose={() => void leave()} />
            <SheetBody>{itemFields}</SheetBody>
            <SheetActions
              onCancel={() => void leave()}
              onDone={save}
              done={editing.fresh ? t.forms.add : t.common.save}
              start={
                !editing.fresh && (
                  <Button kind="text" icon="delete" onClick={remove}>
                    {t.common.remove}
                  </Button>
                )
              }
            />
          </>
        )}
      </BottomSheet>
      {pane.portal}
    </div>
  );
}

function AddItem({ field, sub = false, onClick }: { field: Field; sub?: boolean; onClick: () => void }) {
  return (
    <Button
      kind="text"

      icon="add"
      className={sub ? 'mo-editor-field-add-nested' : 'mo-editor-field-add-text'}
      onClick={onClick}
    >
      {t.forms.addOne(field.singular ?? t.forms.item)}
    </Button>
  );
}

function IconField({ id, field, text, onChange }: { id?: string; field: Field; text: string; onChange: (value: string) => void }) {
  const [wanted, setWanted] = useState(false);
  const all = useAllIconNames(wanted);
  const choices = [...(field.required ? [] : [{ label: t.forms.noIcon, value: '' }]), ...field.options!];
  const around = useContext(AroundHere);
  return (
    <IconPicker
      iconColor={field.name === 'icon' ? iconColorOf(around?.value?.iconColor) : undefined}
      id={id}
      label={field.label}
      value={text}
      options={choices}
      all={all}
      onSearch={() => setWanted(true)}
      startOpen={field.iconsOpen}
      icon={(name, size) => <Icon name={name} size={size} />}
      onChange={onChange}
    />
  );
}
