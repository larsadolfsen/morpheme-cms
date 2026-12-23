import type { ReactNode } from 'react';
import { useAtLeast } from '../hooks/useAtLeast';
import { siteCardClass } from '../../themeUi';

export function FormColumns({
  first,
  main,
  side,
  cards = true,
  sticky = false,
  pane,
}: {
  first?: ReactNode;
  main: ReactNode;
  side?: ReactNode;
  cards?: boolean;
  sticky?: boolean;
  pane?: ReactNode;
}) {
  const carded = useAtLeast('large') && cards;
  const right = `mo-editor-rhythm-300 mo-editor-screen-column ${carded ? siteCardClass('outlined') : ''} ${sticky ? 'mo-editor-screen-column-sticky' : ''}`;
  return (
    <div className={`mo-stack mo-editor-screen-layout ${pane ? '' : 'mo-editor-screen-grid'}`}>
      {first && <div className={`${right} ${side ? 'mo-editor-screen-row-first' : 'mo-editor-screen-row-span'}`}>{first}</div>}
      <div className="mo-editor-rhythm-300 mo-editor-screen-primary">{main}</div>
      {side && <div className={`${right} ${first ? 'mo-editor-screen-row-second' : 'mo-editor-screen-row-span'}`}>{side}</div>}
      {pane && (
        <div className="mo-editor-section-pane mo-editor-section-pane">
          <div className="mo-editor-section-pane-inner">{pane}</div>
        </div>
      )}
    </div>
  );
}
