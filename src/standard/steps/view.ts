import type { ViewOf } from '../view';

export type Step = { title: string; text: string };
export type StepsView = { items: Step[] };

export const stepsOf = (props: Record<string, any>): StepsView => ({ items: props.items ?? [] });

export const viewOf: ViewOf<StepsView> = stepsOf;
