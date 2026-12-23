import { createContext, useContext, useState, type ReactNode } from 'react';
import { t } from '../../i18n';

const Slot = createContext<HTMLElement | null>(null);

export const useTopBarSlot = () => useContext(Slot);

export function TopBarLayout({ above, aside, children }: { above?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  return (
    <div>
      <a
        href="#main-content"
        className="mo-skip-link"
        onClick={(e) => {
          e.preventDefault();
          const main = [...document.querySelectorAll<HTMLElement>('main#main-content')].find((m) => m.offsetParent !== null);
          if (!main) return;
          main.setAttribute('tabindex', '-1');
          main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
          main.focus();
          main.scrollIntoView({ block: 'start' });
        }}
      >
        {t.app.skipToContent}
      </a>
      {above}
      <div className="mo-editor-frame">
        {aside}
        <div className="mo-editor-frame-main">
          <div ref={setSlot} className="mo-editor-top-bar-slot" />
          <Slot.Provider value={slot}>{slot && children}</Slot.Provider>
        </div>
      </div>
    </div>
  );
}
