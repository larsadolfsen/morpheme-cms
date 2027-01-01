import { useEffect, useState, type ReactElement, type ChangeEvent } from 'react';
import { EmptyNote, Notice, SupportingText } from './ui';
import { SheetBody } from './editor/components/SheetBody';
import { SearchBar } from './editor/components/SearchBar';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { SiteImageTile } from './themeUi';
import { ratioOf } from './editor/screens/files/Thumb';
import { t } from './i18n';
import {
  ProviderError,
  providerImage,
  providerNeedsKey,
  saveProviderKey,
  searchProvider,
  type MediaItem,
  type ProviderRef,
} from './editor/data/files/mediaProviders';

export default function MediaProviderPicker({
  provider,
  busy,
  onPick,
}: {
  provider: ProviderRef;
  busy: boolean;
  onPick: (item: MediaItem) => void;
}): ReactElement {
  const text = t.media.providers;
  const [needsKey, setNeedsKey] = useState<boolean | null>(null);
  const [key, setKey] = useState('');
  const [keyProblem, setKeyProblem] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[][]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    providerNeedsKey(provider)
      .then(setNeedsKey)
      .catch(() => setNeedsKey(false));
  }, [provider.app, provider.id]);

  useEffect(() => {
    if (needsKey !== false) return;
    let stale = false;
    setLoading(true);
    setError(null);
    const timer = setTimeout(
      () => {
        searchProvider(provider, query.trim(), 1)
          .then((r) => {
            if (stale) return;
            setResults(r.items.length ? [r.items] : []);
            setPages(r.totalPages);
            setPage(1);
          })
          .catch((e) => {
            if (stale) return;
            if (e instanceof ProviderError && e.status === 409) setNeedsKey(true);
            else setError(text.failed);
          })
          .finally(() => !stale && setLoading(false));
      },
      query ? 350 : 0,
    );
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [needsKey, query, provider.app, provider.id]);

  async function more() {
    setLoading(true);
    try {
      const r = await searchProvider(provider, query.trim(), page + 1);
      setResults((all) => {
        const added = r.items.filter((i) => !all.flat().some((a) => a.id === i.id));
        return added.length ? [...all, added] : all;
      });
      setPage(page + 1);
      setPages(r.totalPages);
    } catch {
      setError(text.failed);
    } finally {
      setLoading(false);
    }
  }

  async function connect() {
    setKeyProblem(null);
    try {
      await saveProviderKey(provider, key);
      setKey('');
      setNeedsKey(false);
    } catch (e) {
      setKeyProblem(e instanceof ProviderError && e.status === 403 ? text.needsSave : text.keyWrong);
    }
  }

  if (needsKey === null) return <EmptyNote busy>{text.loading}</EmptyNote>;
  if (needsKey)
    return (
      <SheetBody
        inPane
        onSubmit={(e) => {
          e.preventDefault();
          void connect();
        }}
      >
        <p className="mo-typescale-title-small">{text.keyTitle(provider.label)}</p>
        <SupportingText medium>{text.keyText(provider.label)}</SupportingText>
        <TextField
          label={text.keyLabel}
          type="password"
          autoComplete="off"
          value={key}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setKey(e.target.value)}
          error={keyProblem ?? undefined}
        />
        <Button type="submit" disabled={!key.trim()}>
          {text.saveKey}
        </Button>
      </SheetBody>
    );

  return (
    <>
      <SearchBar value={query} onChange={setQuery} label={text.search(provider.label)} />
      {error ? (
        <Notice role="alert" title={error}>
          {null}
        </Notice>
      ) : null}
      {results.length ? (
        results.map((items, n) => (
          <ul key={n} className="mo-staggered-grid">
            {items.map((item) => (
              <li key={item.id}>
                <SiteImageTile
                  label={item.alt || text.credit(item.credit.name, provider.label)}
                  ratio={ratioOf(item)}
                  disabled={busy}
                  onClick={() => onPick(item)}
                >
                  <img src={providerImage(provider, item.thumb)} alt="" loading="lazy" className="mo-cover" />
                </SiteImageTile>
              </li>
            ))}
          </ul>
        ))
      ) : loading ? (
        <EmptyNote busy>{text.loading}</EmptyNote>
      ) : (
        <EmptyNote>{text.none}</EmptyNote>
      )}
      {results.length && (pages === null || page < pages) ? (
        <Button kind="outlined" busy={loading} onClick={() => void more()}>
          {text.more}
        </Button>
      ) : null}
    </>
  );
}
