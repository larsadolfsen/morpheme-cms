import type { Load } from '../view';
import { searchViewOf, type SearchView } from './view';

export const load: Load<SearchView> = async (props, { area }) => ({ ...searchViewOf(props), bar: area === 'center' });
