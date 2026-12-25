// What "Tickets" shows: the tickets that have a name.
export type TicketsView = { tickets: { name: string; description?: string }[] };

export const ticketsOf = (block: Record<string, any>): TicketsView => ({
  tickets: ((block.itemListElement ?? []) as { item?: { name?: string; description?: string } }[]).flatMap(({ item }) =>
    item?.name?.trim() ? [{ name: item.name, description: item.description }] : [],
  ),
});
