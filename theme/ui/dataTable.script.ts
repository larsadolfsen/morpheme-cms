export default function dataTables() {
  document.querySelectorAll<HTMLElement>('[data-table-source]').forEach(async (region) => {
    const response = await fetch(region.dataset.tableSource!, { priority: 'low' });
    if (!response.ok) return;
    const { table } = await response.json();
    const rows = new DOMParser().parseFromString(table, 'text/html').querySelector('tbody');
    if (rows) region.querySelector('tbody')?.replaceWith(rows);
  });
}
