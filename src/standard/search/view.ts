import type { ViewOf } from '../view';

export type SearchView = { label: string };

export const searchViewOf = (props: Record<string, any>): SearchView => ({ label: String(props.name ?? '').trim() });

export const viewOf: ViewOf<SearchView> = (props) => searchViewOf(props);
