import type { IconComponent as Icon } from '../../icon';

export type TabChoice<T extends string> = {
  label: string;
  value: T;
  kind?: 'primary' | 'secondary';
  options: { value: T; label: string; icon?: Icon }[];
  slow?: boolean;
  onChange: (v: T) => void;
};
