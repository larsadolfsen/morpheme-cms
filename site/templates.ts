import { templatesOf } from '../lib/page-template.mjs';
import theme from '@theme/theme.json';

export const offeredTemplates: string[] = templatesOf(theme as { templates?: unknown });
