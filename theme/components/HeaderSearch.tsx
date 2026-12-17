import SearchBlock from '@theme/components/SearchBlock';

export const headerSearchClass = 'mo-header__search';

export default function HeaderSearch({ label }: { label?: string | null }) {
  if (label === null || label === undefined) return <span data-editor="header-search" hidden />;
  return (
    <div data-editor="header-search" className={headerSearchClass}>
      <SearchBlock form="icon" label={label} />
    </div>
  );
}
