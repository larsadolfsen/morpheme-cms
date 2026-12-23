import { useEffect, useRef, useState } from 'react';
import { autosaveClient, deleteAutosave, watchLeaving } from '../data/save/autosave.mjs';

export type AutosaveState = 'saving' | 'saved' | 'notSaved';

const READ_MS = 400;

export function useAutosave({
  on,
  path,
  dirty,
  text,
  flushed,
  make,
  skip,
}: {
  on: boolean;
  path: string;
  dirty: boolean;
  text: () => string | null;
  flushed: (wrote?: string) => void;
  make?: () => { create?: boolean; to?: string };
  skip?: () => boolean;
}) {
  const latest = useRef({ on, path, dirty, text, flushed, make, skip });
  latest.current = { on, path, dirty, text, flushed, make, skip };
  const client = useRef<ReturnType<typeof autosaveClient>>(null);
  client.current ??= autosaveClient(undefined, {
    onFlushed: (done: { path: string; wrote?: string }) => {
      if (done.wrote && done.wrote !== done.path) client.current!.forget(done.path);
      latest.current.flushed(done.wrote);
    },
  });
  const [state, setState] = useState<AutosaveState>('saved');
  const [blocked, setBlocked] = useState(false);
  const [reading, setReading] = useState(false);
  const timer = useRef(0);
  const kept = useRef(false);
  const keptAt = useRef('');

  const forgetIt = () => {
    clearTimeout(timer.current);
    if (!kept.current) return;
    kept.current = false;
    client.current!.forget(keptAt.current);
    void deleteAutosave(keptAt.current);
  };

  useEffect(() => {
    const c = client.current!;
    const stop = c.subscribe(setState);
    const stopLeaving = watchLeaving(c);
    const online = () => void c.retry();
    window.addEventListener('online', online);
    return () => {
      stop();
      stopLeaving();
      window.removeEventListener('online', online);
      forgetIt();
    };
  }, []);

  useEffect(() => {
    if (!dirty) {
      forgetIt();
      setBlocked(false);
      setReading(false);
    }
  }, [dirty]);

  function touch() {
    if (!latest.current.on) return;
    clearTimeout(timer.current);
    setReading(true);
    timer.current = window.setTimeout(() => {
      setReading(false);
      const now = latest.current;
      if (now.on && now.dirty && now.skip?.()) return forgetIt();
      const written = now.on && now.dirty ? now.text() : null;
      setBlocked(written === null && now.dirty);
      if (written === null) return;
      kept.current = true;
      keptAt.current = now.path;
      client.current!.autosave(now.path, written, 'waiting', now.make?.());
    }, READ_MS);
  }

  async function now() {
    const cur = latest.current;
    if (!cur.on) return false;
    clearTimeout(timer.current);
    setReading(false);
    if (!cur.dirty) return true;
    if (cur.skip?.()) {
      forgetIt();
      return true;
    }
    const written = cur.text();
    setBlocked(written === null);
    if (written === null) return false;
    kept.current = true;
    keptAt.current = cur.path;
    client.current!.autosave(cur.path, written, 'waiting', cur.make?.());
    return client.current!.send(cur.path);
  }

  return { touch, now, state: (blocked ? 'notSaved' : reading ? 'saving' : state) as AutosaveState };
}
