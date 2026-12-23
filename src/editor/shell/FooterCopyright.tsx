import { copyright } from '../../../lib/footerLinks.mjs';

export default function FooterCopyright() {
  return <span>{copyright(new Date().getFullYear())}</span>;
}
