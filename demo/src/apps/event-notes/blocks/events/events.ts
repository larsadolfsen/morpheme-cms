// What "Events" shows: the events that have a name, as a list or as cards.
export type EventsView = { cards: boolean; events: { name: string; startDate?: string; description?: string }[] };

export const eventsOf = (block: Record<string, any>): EventsView => ({
  cards: block.componentType === 'OutlinedCard',
  events: ((block.itemListElement ?? []) as { item?: { name?: string; startDate?: string; description?: string } }[]).flatMap(({ item }) =>
    item?.name?.trim() ? [{ name: item.name, startDate: item.startDate, description: item.description }] : [],
  ),
});
