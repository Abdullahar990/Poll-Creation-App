import { base } from './tests/playwright.base.mjs';

// Needs `npm run build` first. PORT picks another local port.
const port = Number(process.env.PORT) || 3480;
export default base({ port, command: `node scripts/serve.mjs ${port}`, workers: 2 });
