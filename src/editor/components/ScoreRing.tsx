import { SiteCircularProgressIndicator } from '../../themeUi';

export const statusTones = {
  good: { ring: 'mo-editor-score-good', mark: 'mo-editor-check-good-mark', icon: 'check_circle' },
  average: { ring: 'mo-editor-score-average', mark: 'mo-editor-check-average-mark', icon: 'warning' },
  bad: { ring: 'mo-editor-score-bad', mark: 'mo-editor-check-bad-mark', icon: 'error' },
};

export const toneOf = (score: number) => statusTones[score >= 90 ? 'good' : score >= 50 ? 'average' : 'bad'];

export default function ScoreRing({ score, label, onClick }: { score: number; label: string; onClick?: () => void }) {
  const tone = toneOf(score);
  return (
    <span onClick={onClick} className={`mo-keep mo-editor-score-ring ${tone.ring}`}>
      <SiteCircularProgressIndicator value={score / 100} label={label} />
      <span aria-hidden="true" className="mo-typescale-label-large mo-editor-score-ring-value">
        {score}
      </span>
    </span>
  );
}
