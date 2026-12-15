import code from './sw.js?raw';

export const GET = () => new Response(code, { headers: { 'content-type': 'text/javascript' } });
