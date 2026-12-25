import { base } from './tests/playwright.base.mjs';

// Needs `npm run build` first. PORT picks another local port.
const port = Number(process.env.PORT) || 3480;
// The picture tour runs only when TOUR names a folder.
export default base({ port, command: `node scripts/serve.mjs ${port}`, workers: 2, testIgnore: process.env.TOUR ? [] : ['**/tour.spec.mjs'] });
