import type { ButtonView } from '../../buttons';
import type { Image } from '../view';

export type PopupView = { id: string; headline: string; supportingText?: string; image?: Image; buttons: ButtonView[] };
