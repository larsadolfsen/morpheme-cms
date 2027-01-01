import type { ButtonView } from '../../buttons';

export type ActionButtonView = Pick<ButtonView, 'href' | 'opens' | 'text'> & { icon: string; size: 'small' | 'medium' | 'large' };
