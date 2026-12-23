import type { Pickable } from '../../components/Pickable';
import type { Relation } from '../../../schema';
import type { SiteData } from '@site/editor';
import { createContext } from 'react';
import type { Around } from '../../data/save/check';

export type Option = Pickable & { on?: { everywhere: boolean; pages: string[] }; text?: string; as?: string };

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

export const PathHere = createContext('');

export const joined = (base: string, name: string | number) => (base ? `${base}.${name}` : String(name));

export const BLOCK_PROBLEM = 'morpheme:block-problem';

export const AroundHere = createContext<Around | undefined>(undefined);
