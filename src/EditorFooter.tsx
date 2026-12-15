import { useEffect, useState } from 'react';
import { SiteDivider } from './themeUi';
import FooterLinks from './FooterLinks';
import { serviceStatus } from './statusReport';
import type { ServiceState } from '../lib/serviceStatus.mjs';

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
    <footer className="mo-editor-footer mo-editor-footer-spacing">
      <SiteDivider />
      <div className="mo-editor-footer-row">
        <FooterLinks state={state} />
      </div>
    </footer>
  );
}
