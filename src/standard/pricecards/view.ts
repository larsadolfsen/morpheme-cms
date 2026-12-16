import type { Button } from '../buttons/fields';
import { buttonsOf, type ButtonView } from '../buttons/view';
import type { ViewOf } from '../view';

export type PriceCardProps = {
  name?: string;
  price?: string;
  unit?: string;
  text?: string;
  features?: string[];
  buttons?: Button[];
  featured?: boolean;
  badge?: string;
};

export type PriceCard = {
  name: string;
  price: string;
  unit?: string;
  text?: string;
  features: string[];
  buttons: ButtonView[];
  featured: boolean;
  badge?: string;
};
export type PriceCardsView = { items: PriceCard[] };

export const priceCardOf = (c: PriceCardProps, buttons: ButtonView[]): PriceCard => ({
  name: c.name ?? '',
  price: c.price ?? '',
  unit: c.unit?.trim() || undefined,
  text: c.text?.trim() || undefined,
  features: (c.features ?? []).filter(Boolean),
  buttons,
  featured: c.featured === true,
  badge: (c.featured === true && c.badge?.trim()) || undefined,
});

export const viewOf: ViewOf<PriceCardsView> = (props, data) => ({
  items: ((props.items ?? []) as PriceCardProps[]).map((c) => priceCardOf(c, c.buttons?.length ? buttonsOf(c.buttons, data) : [])),
});
