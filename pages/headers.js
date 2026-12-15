import headers from './_headers.txt?raw';

export const GET = () => new Response(headers);
