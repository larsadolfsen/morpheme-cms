import { type Option, Fields, PathHere, AroundHere } from './context';
import type { Props } from './Props';
import { useContext, useId, useState, type ChangeEvent } from 'react';
import { WrongField } from './wrongField';
import { fieldProblem, phoneParts, phoneText, inPairs } from '../../data/save/check';
import { shownLibraryAlt } from '../../../imageAlt.mjs';
import type { InField } from '../../components/InField';
import { t } from '../../../i18n';
import { hintOf } from './hintOf';
import { defaultOf } from './defaultOf';
import Switch from '@theme/ui/Switch';
import Checkbox from '@theme/ui/Checkbox';
import { FieldGroup } from '../../components/FieldGroup';
import { FieldList } from './FieldList';
import { Links } from './Links';
import { ListInput } from './ListInput';
import SectionsField from '../../../SectionsField';
import type { Item } from './item';
import { MarkdownWithBlocks, MarkdownField } from './MarkdownField';
import { ShownValue } from '../../components/ShownValue';
import TextField from '@theme/ui/TextField';
import DatePicker from '@theme/ui/DatePicker';
import { editorDatePickerTexts, DateTimeField } from '../../components/DateTimeField';
import { ToolSelect } from '../../components/ToolSelect';
import { iconColorOptions } from '../../../iconColor';
import { sampleTextOf, choiceSample } from '../../../choiceSamples';
import ChoiceGroup from '@theme/ui/ChoiceGroup';
import { ProblemNote, ImagePick } from '../../../ui';
import SingleSelectList from '@theme/ui/SingleSelectList';
import { IconField } from './IconField';
import { Select } from '../../components/Select';
import { ThemeColorField } from '../../components/color-picker/ThemeColorField';
import { MultiRelation } from './MultiRelation';
import PagePicker from './PagePicker';
import { pageGroups } from './pageGroups';
import { shownAt } from '../../../images';
import { ChipField } from '../../components/ChipField';
import { addressOf } from '../../data/lists/addresses';
import { PhoneField } from '../../components/PhoneField';
import { FormField } from '../../components/FormField';

const manyChoices = 10;

export function FieldControl({ field, value, onChange }: Props) {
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
      const offered = (colored?.options ?? field.options!).filter((o) => !o.stored || o.value === text);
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
        const byDefault = defaultOf(field);
        const shown = text || byDefault;
        const sampleLabel = field.sample ? sampleTextOf(field.sample, around?.value, context) : undefined;
        const named =
          !field.defaultToken || offered.some((o) => o.value === byDefault)
            ? offered
            : [{ label: t.forms.themeDefault, value: byDefault }, ...offered];
        const choices = named.map(({ value, label, icon: Glyph, swatch, disabled }) => ({
          value,
          label,
          icon: Glyph && <Glyph />,
          swatch,
          disabled,
          sample: field.sample ? choiceSample(field.sample, value, { label: sampleLabel }) : undefined,
        }));
        const pick = (chosen: string) => onChange(field.defaultToken && chosen === byDefault ? '' : chosen);
        control = <ChoiceGroup label={field.label} value={shown} choices={choices} dots={field.dots} labelHidden onChange={pick} />;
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
            value={text || defaultOf(field)}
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
      if (field.defaultColor) {
        inside = true;
        control = (
          <ThemeColorField
            id={id}
            {...inField}
            title={field.label}
            value={text}
            options={offered}
            defaultColor={field.defaultColor}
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
      const options = context.relations[field.to!];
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
