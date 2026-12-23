import { splitLead } from '../../../../lib/lead.mjs';

/** @param {{ post?: boolean }} draft */
export const isPostPage = (draft) => draft.post === true;

/** @param {string} html the text as HTML @param {boolean} isPost @returns {{ lead: string, rest: string }} */
export const leadFill = (html, isPost) => (isPost ? splitLead(html) : { lead: '', rest: html });
