import { useMemo, useState } from 'react';
import Screen from './editor/shell/Screen';
import { Choice, EmptyNote, Filters, Group, listClass, scoreOf, SearchRow, useKept } from './ui';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import ScoreRing from './editor/components/ScoreRing';
import type { RepoFile } from './editor/data/save/github';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { fileRating } from './editor/data/seo/seo';
import type { Env } from './editor/shell/App';
import { openAtSeo } from './EntryForm';
import { collections } from './editor/data/settings/site';
import { byText, type Collection, type MarkdownCollection } from './schema';
import { t } from './i18n';
import { materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';

export const SEO_SCORES_ROUTE = 'seo/rating';

type Sort = 'low' | 'high' | 'az' | 'za';
const SORTS: Sort[] = ['low', 'high', 'az', 'za'];
const SORT_KEY = 'editor-sort-seo';

function savedSort(): Sort {
  try {
    const s = localStorage.getItem(SORT_KEY);
    if (SORTS.some((x) => x === s)) return s as Sort;
  } catch {}
  return 'low';
}

type Rated = { path: string; title: string; keyword: string; score: number };

type Rating = 'good' | 'average' | 'bad';
const RATINGS: Rating[] = ['good', 'average', 'bad'];
const ratingOf = (score: number): Rating => (score >= 90 ? 'good' : score >= 50 ? 'average' : 'bad');
type HasKeyword = 'with' | 'without';

const rated = () => collections.filter(isRated).sort((a, b) => Number(a.id === 'blog') - Number(b.id === 'blog'));

function rate(collection: MarkdownCollection, file: RepoFile, relations: Env['relations']): Rated {
  const checks = fileRating(file.text, collection.id === 'blog', relations);
  const d = readFields(splitFrontmatter(file.text).yaml);
  const title = String(d.title ?? '');
  return { path: file.path, title: title || file.path, keyword: String(d.keyword ?? '').trim(), score: scoreOf(checks) };
}

export const isRated = (c: Collection): c is MarkdownCollection => c.kind === 'markdown' && c.fields.some((f) => f.name === 'seoTitle');

export default function SeoScores({ files, env }: { files: RepoFile[]; env: Env }) {
  const [query, setQuery] = useKept('seo-search', '');
  const [sort, setSort] = useState(savedSort);
  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {}
  }
  const groups = useMemo(
    () =>
      rated().map((c) => ({
        collection: c,
        items: files.filter((f) => f.path.startsWith(`${c.folder}/`) && f.path.endsWith('.md')).map((f) => rate(c, f, env.relations)),
      })),
    [files, env.relations],
  );
  const all = groups.flatMap((g) => g.items);
  const average = all.length ? Math.round(all.reduce((sum, r) => sum + r.score, 0) / all.length) : null;
  const [rating, setRating] = useKept<Rating | ''>('seo-rating', '');
  const [hasKeyword, setHasKeyword] = useKept<HasKeyword | ''>('seo-keywords', '');
  const [kind, setKind] = useKept('seo-kind', '');
  const shownKind = groups.some((g) => g.collection.id === kind) ? kind : '';
  const kindName = groups.find((g) => g.collection.id === shownKind)?.collection.label ?? '';
  const filters = [
    {
      title: t.seo.ratingFilter,
      value: rating,
      options: [{ value: '', label: t.seo.allRatings }, ...RATINGS.map((r) => ({ value: r, label: t.seo.ratings[r] }))],
      onChange: (v: string) => setRating(v as Rating | ''),
    },
    {
      title: t.seo.keywordFilter,
      value: hasKeyword,
      options: [
        { value: '', label: t.seo.allKeywords },
        { value: 'with', label: t.seo.keywords.with },
        { value: 'without', label: t.seo.keywords.without },
      ],
      onChange: (v: string) => setHasKeyword(v as HasKeyword | ''),
    },
    groups.length > 1 && {
      title: t.seo.kindFilter,
      value: shownKind,
      options: [{ value: '', label: t.seo.allKinds }, ...groups.map((g) => ({ value: g.collection.id, label: g.collection.label }))],
      onChange: setKind,
    },
  ].filter((f) => !!f);
  const chips = [
    rating && { key: 'rating', label: t.seo.ratings[rating], clear: () => setRating('') },
    hasKeyword && { key: 'keyword', label: t.seo.keywords[hasKeyword], clear: () => setHasKeyword('') },
    shownKind && { key: 'kind', label: kindName, clear: () => setKind('') },
  ].filter((c) => !!c);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (r: Rated) =>
    words.every((w) => `${r.title} ${r.keyword}`.toLowerCase().includes(w)) &&
    (!rating || ratingOf(r.score) === rating) &&
    (!hasKeyword || !!r.keyword === (hasKeyword === 'with'));
  const order = (a: Rated, b: Rated) =>
    sort === 'low'
      ? a.score - b.score || byText(a.title, b.title)
      : sort === 'high'
        ? b.score - a.score || byText(a.title, b.title)
        : (sort === 'za' ? -1 : 1) * byText(a.title, b.title);
  const shown = groups
    .filter((g) => !shownKind || g.collection.id === shownKind)
    .map((g) => ({ ...g, items: g.items.filter(fits).sort(order) }))
    .filter((g) => g.items.length);

  return (
    <Screen
      title={t.seo.title}
      wide
      back={{ href: '#seo', label: t.common.parts.seo }}
      status={average === null ? undefined : t.seo.average(average)}
    >
      <p className="mo-typescale-body-medium mo-editor-note">{t.seo.intro}</p>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={t.seo.searchLabel}
        sort={
          <Choice
            title={t.library.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={SORTS.map((s) => ({ value: s, label: t.seo.sorts[s] }))}
            onChange={pickSort}
          />
        }
        filter={<Filters title={t.library.filter} selected={chips.length > 0} groups={filters} />}
        className="mo-editor-list-lead"
      />
      {chips.length > 0 && (
        <ChipSet label={t.library.filter}>
          {chips.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {shown.length ? (
        shown.map((g) => (
          <Group key={g.collection.id} title={g.collection.label}>
            {g.items.map((r) => (
              <ListItem
                key={r.path}
                href={`#${r.path}`}
                leading={<ScoreRing score={r.score} label={t.seo.scoreLabel(r.score)} onClick={openAtSeo} />}
                headline={r.title}
                supporting={r.keyword || t.seo.noKeyword}
                truncate
                trailingIcon="keyboard_arrow_right"
              />
            ))}
          </Group>
        ))
      ) : (
        <ul className={listClass}>
          <EmptyNote item>{t.seo.none}</EmptyNote>
        </ul>
      )}
    </Screen>
  );
}
