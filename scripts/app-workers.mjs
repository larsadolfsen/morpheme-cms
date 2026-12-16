import { writeAppWorkers } from '../lib/apps.mjs';

const root = `${process.cwd()}/`;
if (writeAppWorkers(root)) console.log('worker/apps.js er skrevet igen.');
