import { ring } from './ring';
import { useRef, useState, useEffect } from 'react';
import { scoreOf } from '../../../lib/score.mjs';
import { toneOf, statusTones } from './ScoreRing';
import { Icon as MaterialIcon } from '../../icon';
import { ListItem } from '@theme/ui/List';
import { t } from '../../i18n';
import { SiteCircularProgressIndicator } from '../../themeUi';
import { Group } from '../../ui';

export type Check = { ok: boolean; text: string; fix?: string };

export function CheckList({ title, items }: { title?: string; items: Check[] }) {
  const ring = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ring.current;
    if (!el || seen) return;
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setSeen(true), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  const bad = items.filter((i) => !i.ok);
  const good = items.filter((i) => i.ok);
  const score = scoreOf(items);
  const tone = toneOf(score);
  const mark = (ok: boolean) => {
    const own = statusTones[ok ? 'good' : 'bad'];
    return <MaterialIcon name={own.icon} size={20} className={`mo-keep ${own.mark}`} />;
  };
  const row = (item: Check) => (
    <ListItem
      key={item.text}
      leading={mark(item.ok)}
      headline={
        <span className="mo-fill">
          <span className="mo-visually-hidden">{`${item.ok ? t.common.check.ok : t.common.check.notOk}: `}</span>
          {item.text}
        </span>
      }
      supporting={item.fix}
    />
  );
  return (
    <div>
      <div className="mo-stack mo-editor-score">
        <div ref={ring} className={`mo-editor-score-ring-large ${tone.ring}`}>
          <SiteCircularProgressIndicator value={seen ? score / 100 : 0} label={t.common.check.score(good.length, items.length)} />
          <span aria-hidden="true" className="mo-typescale-display-small mo-editor-score-ring-value-large">
            {score}
          </span>
        </div>
        {title && <h3 className="mo-typescale-title-large">{title}</h3>}
      </div>
      {bad.length > 0 && <Group title={`${t.common.check.notOk} (${bad.length})`}>{bad.map(row)}</Group>}
      {good.length > 0 && <Group title={`${t.common.check.ok} (${good.length})`}>{good.map(row)}</Group>}
    </div>
  );
}
