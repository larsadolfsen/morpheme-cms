import { copyright } from '../lib/footerLinks.mjs';

export default function FooterCopyright() {
  return <span className="mo-type-body-medium mo-editor-footer-copyright">{copyright(new Date().getFullYear())}</span>;
}
