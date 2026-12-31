import type { Load } from '@morphemecms/cms/src/standard/view';
import { noteOf, type NoteView } from './viewOf';

export const load: Load<NoteView> = async (props) => noteOf(props);
