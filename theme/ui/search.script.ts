import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import { lightDismiss } from '@theme/ui/lightDismiss';
import { isActionEnter } from '@morphemecms/cms/lib/enterKey.mjs';
import trackInputModality from '@theme/behaviors/focus-ring/inputModality';

const fold = (text: string) => text.toLocaleLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').trim();

export default function search() {
  trackInputModality();
  const wide = matchMedia(atLeast('medium'));

  document.querySelectorAll<HTMLElement>('[data-search]').forEach((search) => {
    const opener = search.querySelector<HTMLButtonElement>('[data-search-open]');
    const bar = search.querySelector<HTMLElement>('.mo-search-bar') ?? opener;
    const view = search.querySelector<HTMLDialogElement>('[data-search-view]');
    const input = view?.querySelector<HTMLInputElement>('[data-search-input]');
    const empty = view?.querySelector<HTMLElement>('[data-search-empty]');
    const body = view?.querySelector<HTMLElement>('[data-search-body]');
    if (!bar || !opener || !view || !input) return;
    const results = view.querySelector<HTMLElement>('.mo-search-view__results');
    const template = view.querySelector<HTMLTemplateElement>('[data-search-template]');
    const source = search.dataset.searchSource;
    let options = [...view.querySelectorAll<HTMLElement>('[data-search-option]:not(template *)')];
    let loaded = !source;
    let ready = !source;
    const shown = () => options.filter((o) => !o.closest('li')!.hidden);
    let active: HTMLElement | undefined;

    const place = () => {
      view.classList.toggle('mo-search-view__docked', wide.matches);
      if (!wide.matches) return;
      const at = bar.getBoundingClientRect();
      const width = bar === opener ? Math.min(576, innerWidth - 16) : at.width;
      const left = bar === opener ? Math.max(8, at.right - width) : at.left;
      view.style.setProperty('--mo-comp-search-view-top', `${at.top}px`);
      view.style.setProperty('--mo-comp-search-view-left', `${left}px`);
      view.style.setProperty('--mo-comp-search-view-width', `${width}px`);
    };
    const choose = (option?: HTMLElement) => {
      active?.setAttribute('aria-selected', 'false');
      active = option;
      if (option) {
        option.setAttribute('aria-selected', 'true');
        input.setAttribute('aria-activedescendant', option.id);
        option.scrollIntoView({ block: 'nearest' });
      } else input.removeAttribute('aria-activedescendant');
    };
    const narrow = () => {
      const q = fold(input.value);
      for (const o of options) o.closest('li')!.hidden = !!q && !fold(o.textContent ?? '').includes(q);
      if (body) body.hidden = !!source && !q;
      if (empty) empty.hidden = !ready || shown().length > 0;
      choose(undefined);
    };

    const load = async () => {
      if (loaded || !source || !template || !results) return;
      loaded = true;
      const found: { name: string; description: string; url: string }[] = await fetch(source).then((r) => r.json());
      const rows = found.map((f, i) => {
        const row = template.content.cloneNode(true) as DocumentFragment;
        const option = row.querySelector<HTMLElement>('[data-search-option]')!;
        option.setAttribute('href', f.url);
        option.id = `${results.id}-${i}`;
        row.querySelector('[data-search-name]')!.textContent = f.name;
        row.querySelector('[data-search-description]')!.textContent = f.description;
        return row;
      });
      results.replaceChildren(...rows);
      ready = true;
      options = [...results.querySelectorAll<HTMLElement>('[data-search-option]')];
      narrow();
    };
    const open = () => {
      if (view.open) return;
      void load();
      place();
      view.showModal();
      opener.setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden';
      input.focus();
    };
    const close = () => {
      if (!view.open) return;
      view.close();
    };
    view.addEventListener('close', () => {
      opener.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
      choose(undefined);
      opener.focus();
    });

    opener.addEventListener('click', open);
    view.querySelector('[data-search-close]')?.addEventListener('click', close);
    view.querySelector('[data-search-clear]')?.addEventListener('click', () => {
      input.value = '';
      narrow();
      input.focus();
    });
    lightDismiss(view, close);
    addEventListener('resize', () => view.open && place(), { passive: true });
    input.addEventListener('input', narrow);
    input.addEventListener('keydown', (e) => {
      const list = shown();
      if (!list.length) return;
      const at = active ? list.indexOf(active) : -1;
      if (e.key === 'ArrowDown') choose(list[(at + 1) % list.length]);
      else if (e.key === 'ArrowUp') choose(list[at <= 0 ? list.length - 1 : at - 1]);
      else if (isActionEnter(e) && (active ?? list[0])) (active ?? list[0]).click();
      else return;
      e.preventDefault();
    });
    narrow();
  });
}
