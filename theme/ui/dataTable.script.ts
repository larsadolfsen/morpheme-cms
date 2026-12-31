export default function dataTables() {
  document.querySelectorAll<HTMLElement>('[data-table-source]').forEach(async (region) => {
    const template = region.querySelector<HTMLTemplateElement>('[data-table-template]')!;
    const entries: Record<string, string>[] | false = await fetch(region.dataset.tableSource!, { priority: 'low' })
      .then((response) => response.ok && response.json())
      .catch(() => false);
    if (!entries) return;
    const rows = entries.map((entry) => {
      const row = template.content.cloneNode(true) as DocumentFragment;
      for (const value of row.querySelectorAll<HTMLElement>('[data-table-value]')) value.textContent = entry[value.dataset.tableValue!];
      return row;
    });
    region.querySelector('tbody')!.replaceChildren(...rows);
  });
}
