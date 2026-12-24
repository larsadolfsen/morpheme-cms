import { standard } from '@site/standard';
import type { Load } from '../view';
import { siteTitleViewOf, type SiteTitleView } from './view';

export const load: Load<SiteTitleView> = async (props) => siteTitleViewOf(props, standard.identity);
