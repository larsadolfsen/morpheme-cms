import { schemeInUse } from '../lib/motion';
import theme from '@theme/theme.json';
import standard from '@saturn/theme.json';

type Manifest = { motion?: unknown };
const chosen = import.meta.glob<{ scheme?: unknown }>('/src/data/motion.json', { eager: true, import: 'default' })['/src/data/motion.json'];

export const motionScheme = schemeInUse(chosen?.scheme, (theme as Manifest).motion, (standard as Manifest).motion);
