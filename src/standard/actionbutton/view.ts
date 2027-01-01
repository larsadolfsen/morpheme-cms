import type { ButtonView } from '../../buttons';

export type Action = Pick<ButtonView, 'href' | 'opens' | 'text'> & { icon: string };

export type ActionButtonView = (Action & { size: 'small' | 'medium' | 'large' }) | { name: string; icon: string; actions: Action[] };
