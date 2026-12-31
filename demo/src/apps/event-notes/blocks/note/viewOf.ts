import type { ViewOf } from '@morphemecms/cms/src/standard/view';

export type NoteView = { id: string; name: string; description?: string };

export const noteOf = ({ '@id': id, name, description }: Record<string, any>): NoteView => ({ id, name, description });

export const viewOf: ViewOf<NoteView> = noteOf;
