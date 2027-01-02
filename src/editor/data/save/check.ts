import type { Field, Only, Template } from '../../../schema';
import { addressOf } from '../lists/addresses';
import { codeAt, regionOf } from '../lists/countries';
import { blocksIn, isUnknownType } from '../../../../lib/blocks.mjs';
import { t } from '../../../i18n';

type Item = Record<string, unknown>;

export type Around = { fields: Field[]; value: Record<string, unknown> | undefined; around?: Around };

export function inUse(
  field: Field,
  fields: Field[],
  value: Record<string, unknown> | undefined,
  around?: Around,
  asked: Field[] = [],
): boolean {
  if (!field.only) return true;
  const here = [...asked, field];
  const holdsAll = (first: Only): boolean => {
    for (let only: Only | undefined = first; only; only = only.and) {
      const name = only.field;
      let at: Around = { fields, value, around };
      while (at.around && !at.fields.some((f) => f.name === name)) at = at.around;
      const by = at.fields.find((f) => f.name === name);
      const held = at.value?.[name] ?? by?.default ?? '';
      const fits = only.is.includes(String(held)) || (Array.isArray(held) && held.length >= (only.atLeast ?? Infinity));
      const holds =
        fits !== !!only.not && (!by || by === field || only.loose || here.includes(by) || inUse(by, at.fields, at.value, at.around, here));
      if (!holds) return false;
    }
    return true;
  };
  for (let only: Only | undefined = field.only; only; only = only.or) if (holdsAll(only)) return true;
  return false;
}

const blockOf = (field: Field, item: unknown) => field.blocks!.find((b) => b.type === (item as Item)?.type);

const kindOf = (f: Field) =>
  f.type === 'list' || f.type === 'blocks' || f.multiple
    ? 'list'
    : f.type === 'object'
      ? 'object'
      : f.type === 'number'
        ? 'number'
        : f.type === 'boolean'
          ? 'boolean'
          : 'text';
function ofItsKind(f: Field, v: unknown): boolean {
  if (f.type === 'readonly') return true;
  if (f.type === 'image' && typeof (v as { contentUrl?: unknown } | null)?.contentUrl === 'string') return true;
  switch (kindOf(f)) {
    case 'list':
      return Array.isArray(v);
    case 'object':
      return typeof v === 'object' && v !== null && !Array.isArray(v);
    case 'number':
      return typeof v === 'number' && Number.isFinite(v);
    case 'boolean':
      return typeof v === 'boolean';
    default:
      return typeof v === 'string';
  }
}

export const newItem = (field: Field) => (field.field ? '' : newValue(field.fields!));

export const withDefaults = (fields: Field[], value: Record<string, unknown>): Record<string, unknown> => ({
  ...value,
  ...Object.fromEntries(fields.filter((f) => f.default !== undefined && value?.[f.name] === undefined).map((f) => [f.name, f.default])),
});

export const savedValue = (fields: Field[], value: Record<string, unknown>): Record<string, unknown> => ({
  ...newValue(fields),
  ...Object.fromEntries(fields.filter((f) => f.missing !== undefined).map((f) => [f.name, f.missing])),
  ...Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)),
});

export function newValue(fields: Field[]): Record<string, unknown> {
  return Object.fromEntries(
    fields.map((f) => [
      f.name,
      f.default ??
        (f.type === 'list' || f.type === 'blocks' || f.multiple
          ? []
          : f.type === 'object'
            ? newValue(f.fields!)
            : f.type === 'boolean'
              ? false
              : ''),
    ]),
  );
}

function digitsOf(field: Field, text: string, abroad = false) {
  let digits = text.replace(/[\s.\-()]/g, '').replace(/^\+/, '');
  const own = !abroad && field.phone?.slice(1);
  if (own && typeof field.digitsInPairs === 'number' && digits.length === field.digitsInPairs + own.length && digits.startsWith(own))
    digits = digits.slice(own.length);
  return digits;
}
function pairsOf(field: Field, text: string) {
  const digits = digitsOf(field, text);
  return /^\d+$/.test(digits) ? digits.match(/\d{1,2}/g)!.join(' ') : text;
}

export function phoneParts(field: Field, text: string): [code: string, number: string] {
  const typed = text.trim();
  const m = typed.match(/^(?:\+|00)(\d*)(.*)$/s);
  if (!m) return [field.phone!, typed];
  const whole = regionOf(`+${m[1]}`) ? `+${m[1]}` : undefined;
  const code = (m[2] && whole) || codeAt(m[1]) || whole;
  if (!code) return [field.phone!, typed];
  return [code, `${m[1].slice(code.length - 1)}${m[2]}`.trim()];
}

export function phoneText(field: Field, code: string, number: string) {
  const typed = number.trim();
  return !typed || /^(\+|00)/.test(typed) || code === field.phone ? number : `${code} ${number}`;
}

export function inPairs(field: Field, text: string) {
  if (!field.phone) return pairsOf(field, text);
  const [code, number] = phoneParts(field, text);
  return phoneText(field, code, code === field.phone ? pairsOf(field, number) : number.replace(/\s+/g, ' '));
}

export function problemOf(field: Field, typed: string): string | null {
  const text = typed.trim();
  if (!text) return null;
  if (field.pattern && !new RegExp(field.pattern[0]).test(text)) return field.pattern[1];
  if (field.address && !addressOf(text, field.address)) return t.check.address;
  if (field.digitsInPairs) {
    const [code, number] = field.phone ? phoneParts(field, text) : [field.phone, text];
    const abroad = code !== field.phone;
    const digits = digitsOf(field, number, abroad);
    if (!/^\d+$/.test(digits)) return t.check.onlyDigits;
    if (typeof field.digitsInPairs === 'number' && !abroad && digits.length !== field.digitsInPairs)
      return t.check.digits(field.digitsInPairs);
  }
  return null;
}

export type Problem = { text: string; path: string };

export function check(fields: Field[], value: Record<string, unknown>, where = '', around?: Around): string | null {
  return problemAt(fields, value, where, around)?.text ?? null;
}

export function fieldProblem(f: Field, v: unknown, label = f.label): { text: string; line: string } | null {
  const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);
  const both = (text: string) => ({ text, line: text });
  if (f.required && empty) return both(t.check.fillIn(label));
  if (!empty && !ofItsKind(f, v)) return both(t.check.wrong(label, t.check.kinds[kindOf(f)]));
  const anyIcon = f.icons && typeof v === 'string' && /^[a-z0-9_-]+$/.test(v);
  if (f.type === 'select' && f.options && !f.optionsFrom && !empty && !anyIcon && !f.options.some((o) => o.value === v))
    return both(t.check.notAnOption(label, String(v)));
  const form = typeof v === 'string' && problemOf(f, v);
  if (form) return { text: t.check.wrong(label, form), line: `${form}.` };
  return null;
}

export function problemAt(fields: Field[], value: Record<string, unknown>, where = '', around?: Around, at = ''): Problem | null {
  return problemsAt(fields, value, where, around, at, true)[0] ?? null;
}

export function problemsAt(
  fields: Field[],
  value: Record<string, unknown>,
  where = '',
  around?: Around,
  at = '',
  first = false,
): Problem[] {
  const found: Problem[] = [];
  const here: Around = { fields, value, around };
  for (const f of fields) {
    if (first && found.length) break;
    if (!inUse(f, fields, value, around)) continue;
    const v = value?.[f.name];
    const label = where ? `${where} › ${f.label}` : f.label;
    const path = at ? `${at}.${f.name}` : f.name;
    const wrong = (text: string) => ({ text, path });
    const own = fieldProblem(f, v, label);
    if (own) {
      found.push(wrong(own.text));
      continue;
    }
    if (f.type === 'markdown' && f.template && typeof v === 'string') {
      const [rule] = textProblems(f.template, v);
      if (rule) {
        found.push(wrong(t.check.inField(label, rule)));
        continue;
      }
    }
    if (f.type === 'object') {
      const inside = problemsAt(f.fields!, v as Record<string, unknown>, label, here, path, first);
      if (inside.length) {
        found.push(...inside);
        continue;
      }
    }
    if (f.type === 'blocks' && Array.isArray(v) && f.template) {
      const name = (type: string) => f.blocks!.find((b) => b.type === type)?.label ?? type;
      const [rule] = templateProblems(f.template, v as Item[], name);
      if (rule) {
        found.push(wrong(t.check.inField(label, rule)));
        continue;
      }
    }
    if (f.type === 'blocks' && Array.isArray(v)) {
      for (const [i, item] of (v as Item[]).entries()) {
        const block = blockOf(f, item);
        if (item.hidden || !block) continue;
        found.push(...problemsAt(block.fields, item, `${label} › ${block.label}`, undefined, `${path}.${i}`, first));
        if (first && found.length) break;
      }
      if (found.length) continue;
    }
    if (f.type === 'list' && Array.isArray(v)) {
      if (f.maxItems !== undefined && v.length > f.maxItems) {
        found.push(wrong(t.check.atMostItems(label, f.maxItems)));
        continue;
      }
      for (const [i, item] of v.entries()) {
        const named = `${label} ${i + 1}`;
        found.push(
          ...(f.field
            ? problemsAt([f.field], { [f.field.name]: item }, named, here, `${path}.${i}`, first)
            : problemsAt(f.fields!, item as Record<string, unknown>, named, here, `${path}.${i}`, first)),
        );
        if (first && found.length) break;
      }
    }
  }
  return found;
}

export function clean(fields: Field[], value: Record<string, unknown>, around?: Around): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const here: Around = { fields, value, around };
  for (const [key, v] of Object.entries(value)) {
    const f = fields.find((x) => x.name === key);
    const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);
    if (f?.switchFor) continue;
    if (f && empty && !f.required) continue;
    if (f && (empty || !f.keep) && !inUse(f, fields, value, around)) continue;
    if (f?.digitsInPairs && typeof v === 'string') out[key] = inPairs(f, v);
    else if (f?.pattern && typeof v === 'string') out[key] = v.trim();
    else if (f?.type === 'object') out[key] = clean(f.fields!, v as Record<string, unknown>, here);
    else if (f?.type === 'list' && f.fields) out[key] = (v as Record<string, unknown>[]).map((item) => clean(f.fields!, item, here));
    else if (f?.type === 'blocks')
      out[key] = (v as Item[]).map(({ type, hidden, ...item }) => ({
        type,
        ...clean(blockOf(f, { type })?.fields ?? [], item),
        ...(hidden ? { hidden: true } : {}),
      }));
    else out[key] = v;
  }
  return out;
}

const IMAGES = /!\[(?:\\.|[^\\\]])*\]\([^)\s]+/g;

const nameOf = (type: string) =>
  type === 'image' ? t.blocks.picture.label : ((t.blocks as unknown as Record<string, { label?: string }>)[type]?.label ?? type);

export function textProblems(template: Template, markdown: string): string[] {
  const types = [...blocksIn(markdown).map((b) => b.type), ...[...markdown.matchAll(IMAGES)].map(() => 'image')];
  const problems: string[] = [];
  for (const type of new Set(types)) {
    if (template.blocks && !template.blocks.includes(type) && !isUnknownType(type)) problems.push(t.check.cannotBeInText(nameOf(type)));
    const max = template.max?.[type];
    if (max !== undefined && types.filter((x) => x === type).length > max) problems.push(t.check.atMostInText(nameOf(type), max));
  }
  return problems;
}

export function templateProblems(template: Template, blocks: Item[], name: (type: string) => string): string[] {
  const problems: string[] = [];
  const count = (type: string, shown = false) => blocks.filter((b) => b.type === type && !(shown && b.hidden)).length;
  for (const type of new Set(blocks.map((b) => String(b.type)))) {
    if (template.blocks && !template.blocks.includes(type) && !isUnknownType(type)) problems.push(t.check.cannotBeHere(name(type)));
    const max = template.max?.[type];
    if (max !== undefined && count(type) > max) problems.push(t.check.atMost(name(type), max));
  }
  for (const type of [...(template.required ?? []), ...(template.locked ?? [])]) {
    if (!count(type)) problems.push(t.check.mustBeOnPage(name(type)));
    else if (!count(type, true)) problems.push(t.check.mustBeShown(name(type)));
  }
  return [...new Set(problems)];
}
