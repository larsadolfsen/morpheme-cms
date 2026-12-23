import { parseDocument } from 'yaml';

const FENCE = /^---\r?\n(?:([\s\S]*?)\r?\n)?---\r?\n?/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATE_FIELDS = new Set(['date', 'updated']);
const STRINGIFY = { lineWidth: 0, flowCollectionPadding: false, doubleQuotedAsJSON: true };

export function splitFrontmatter(text) {
  const match = text.match(FENCE);
  return match ? { yaml: match[1] ?? '', body: text.slice(match[0].length) } : { yaml: '', body: text };
}

export function readFields(yaml) {
  return parseDocument(yaml).toJS() ?? {};
}

export function writeFields(yaml, changes) {
  const doc = parseDocument(yaml);
  for (const [key, value] of Object.entries(changes)) {
    if (value !== '' && value != null) doc.set(key, toNode(doc, key, value));
    else if (doc.has(key)) doc.delete(key);
  }
  if (!doc.contents?.items?.length) return '';
  const text = doc.toString(STRINGIFY).replace(/\n$/, '');
  return yaml.includes('\r\n') ? text.replace(/\n/g, '\r\n') : text;
}

function toNode(doc, key, value) {
  const node = doc.createNode(value);
  if (typeof value === 'string') node.type = DATE_FIELDS.has(key) && DATE.test(value) ? 'PLAIN' : 'QUOTE_DOUBLE';
  if (Array.isArray(value)) {
    node.flow = true;
    for (const item of node.items) item.type = 'QUOTE_DOUBLE';
  }
  return node;
}

export const booleanRead = (value, missing) => (value === undefined ? missing === true : value === true);
export const booleanWrite = (value, missing) => (missing !== undefined && value === missing ? '' : value);
