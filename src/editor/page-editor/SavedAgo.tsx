import { useEffect, useState } from 'react';
import { t } from '../../i18n';
import { when } from '../../when';

const MINUTE = 60_000;

/** How long ago a page was saved, kept up to date while it shows. Without `at`, only that it is saved. */
export function SavedAgo({ at }: { at?: Date }) {
  const [, update] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => update((times) => times + 1), MINUTE);
    return () => clearInterval(timer);
  }, []);
  if (!at) return t.forms.versions.autosave.saved;
  const minutes = Math.floor((Date.now() - at.getTime()) / MINUTE);
  if (minutes < 1) return t.app.savedNow;
  return minutes < 60 ? t.app.savedMinutesAgo(minutes) : t.app.savedOn(when(at));
}
