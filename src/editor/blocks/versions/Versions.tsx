import { Component, Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { EmptyNote, listClass, Notice, ProblemNote } from '../../../ui';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetTitle } from '../../components/SheetTitle';
import { SheetBody } from '../../components/SheetBody';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import { mayLeave } from '../../shell/FormFrame';
import { timeZone, when } from '../../../when';
import type { Env } from '../../shell/App';
import type { Publication, Version } from '../../data/save/github';
import { locale, siteLocale, t } from '../../../i18n';
import { ListItem } from '@theme/ui/List';

export type ShownVersion = { text: string; at: Date };

const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

export const savedOn = (v: ShownVersion) => v.at.toLocaleString(siteLocale, { timeZone, dateStyle: 'medium', timeStyle: 'short' });

export function WithVersions({
  notify,
  children,
}: {
  notify: Env['notify'];
  children: (version: ShownVersion | null, onVersion: (v: ShownVersion | null) => void) => ReactNode;
}) {
  const [version, setVersion] = useState<ShownVersion | null>(null);
  if (!version) return <Fragment key="now">{children(null, setVersion)}</Fragment>;
  return (
    <Unreadable
      key={version.at.getTime()}
      onError={() => {
        setVersion(null);
        notify({ text: t.history.cannotShow, error: true });
      }}
    >
      {children(version, setVersion)}
    </Unreadable>
  );
}

class Unreadable extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useVersionList(env: Env, path: string, onPick: (v: ShownVersion) => void) {
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [more, setMore] = useState<string | null>(null);
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);

  async function load(after?: string) {
    setLoading(true);
    setProblem('');
    try {
      const page = await env.versions(path, after);
      setVersions((was) => [...(after ? (was ?? []) : []), ...page.versions]);
      if (!after) setPublications(page.publications ?? []);
      setMore(page.more);
    } catch (e) {
      setProblem(t.history.notLoaded((e as Error).message));
    } finally {
      setLoading(false);
    }
  }

  async function pick(v: Version) {
    if (!(await mayLeave())) return false;
    env.notify({ text: t.history.opening });
    try {
      const text = await env.versionText(v, path);
      if (text === null) {
        env.notify({ text: t.history.notThere, error: true });
        return false;
      }
      onPick({ text, at: v.at });
      env.notify(null);
      return true;
    } catch (e) {
      env.notify({ text: t.history.notOpened((e as Error).message), error: true });
      return false;
    }
  }

  return { versions, publications, more, problem, loading, load, pick };
}

function VersionRows({ list, onPick }: { list: ReturnType<typeof useVersionList>; onPick: (v: Version) => void }) {
  const { versions, publications, more, problem, loading, load } = list;
  const rows = [
    ...publications.map(({ id, operation, at, by }) => ({
      key: id,
      at,
      supporting: operation === 'publish' ? t.history.published(by) : t.history.unpublished(by),
      onClick: undefined,
    })),
    ...(versions ?? []).map((v, i) => ({
      key: v.commit,
      at: v.at,
      supporting: i === 0 ? t.history.current : v.by && t.history.by(v.by),
      onClick: i === 0 ? undefined : () => onPick(v),
    })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());
  return (
    <>
      {problem && <ProblemNote>{problem}</ProblemNote>}
      {!versions && !problem && <EmptyNote busy>{t.history.loading}</EmptyNote>}
      {versions && rows.length < 2 && !more && <p className="mo-editor-muted">{t.history.none}</p>}
      {rows.length > 0 && (
        <ul className={listClass}>
          {rows.map(({ key, at, supporting, onClick }) => (
            <ListItem key={key} onClick={onClick} headline={capital(when(at))} supporting={supporting} truncate />
          ))}
        </ul>
      )}
      {more && (
        <Button kind="outlined" busy={loading} onClick={() => load(more)}>
          {t.history.more}
        </Button>
      )}
    </>
  );
}

export function VersionsButton({ env, path, onPick }: { env: Env; path: string; onPick: (v: ShownVersion) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useVersionList(env, path, onPick);

  function open() {
    dialog.current?.showModal();
    void list.load();
  }

  return (
    <>
      <Tooltip text={t.history.versions}>
        <IconButton icon="history" label={t.history.versions} aria-haspopup="dialog" onClick={open} />
      </Tooltip>
      <BottomSheet ref={dialog} aria-label={t.history.versions} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <SheetTitle title={t.history.versions} onClose={() => dialog.current?.close()} />
        <SheetBody>
          <VersionRows
            list={list}
            onPick={(v) => {
              dialog.current?.close();
              void list.pick(v);
            }}
          />
        </SheetBody>
      </BottomSheet>
    </>
  );
}

export function VersionList({ env, path, oid, onPick }: { env: Env; path: string; oid: string; onPick: (v: ShownVersion) => void }) {
  const list = useVersionList(env, path, onPick);
  useEffect(() => {
    void list.load();
  }, [oid]);
  const pick = async (v: Version) => {
    if (!(await list.pick(v))) return;
    requestAnimationFrame(() => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };
  return (
    <div className="mo-editor-stack-200">
      <VersionRows list={list} onPick={(v) => void pick(v)} />
    </div>
  );
}

export function VersionNotice({ version, onCurrent }: { version: ShownVersion; onCurrent: () => void }) {
  return (
    <Notice
      title={t.history.shownTitle(when(version.at))}
      action={
        <Button kind="text" onClick={onCurrent}>
          {t.history.showCurrent}
        </Button>
      }
    >
      {t.history.shownText}
    </Notice>
  );
}
