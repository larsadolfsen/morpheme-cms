/** The site's cookie files, each as parsed, by its path. @returns {Record<string, Record<string, any>>} */
export const cookieFiles = () => import.meta.glob('@data/cookie-list/*.json', { eager: true, import: 'default' });
