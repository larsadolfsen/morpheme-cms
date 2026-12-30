import { useFormPages } from './editor/shell/FormFrame';
import { useKeepScroll } from './editor/hooks/useKeepScroll';
import type { Field, Part } from './schema';

export function useFieldPages(
  part: Part,
  address: string | undefined,
  base: string | undefined,
  page: string | undefined,
): Field | undefined {
  const paged = base ? (part as Required<Part>).fields.filter((f) => f.page) : [];
  useFormPages(address ? [address, ...paged.map((f) => `${base}/${f.name}`)] : []);
  const open = paged.find((f) => f.name === page);
  useKeepScroll(!!open);
  return open;
}
