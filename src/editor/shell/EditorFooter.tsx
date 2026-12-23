import { useEffect, useState } from 'react';
import FooterCopyright from './FooterCopyright';
import FooterLinks from './FooterLinks';
import { serviceStatus } from '../data/save/statusReport';
import type { ServiceState } from '../../../lib/serviceStatus.mjs';

export default function EditorFooter() {
  const [state, setState] = useState<ServiceState>('unknown');
  useEffect(() => {
    let on = true;
    serviceStatus().then((report) => on && setState(report?.state ?? 'unknown'));
    return () => {
      on = false;
    };
  }, []);

  return (
    <footer className="mo-footer mo-editor-footer-spacing">
      <div className="mo-footer__bottom">
        <FooterLinks state={state} />
        <div className="mo-footer__settings">
          <FooterCopyright />
        </div>
      </div>
    </footer>
  );
}
