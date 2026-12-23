# Campus Polls

A student demo polling app (React and Redux Toolkit). Vote on the open poll as soon as the page loads, watch the bars move, or create your own poll with four options. Each poll takes one vote and closes after 5 minutes; closed polls stay listed with their winner. Light and dark appearance.

Live: https://abdullah-polls.vercel.app

![An open poll after voting, with result bars, percentages and the time left](my-app/public/og.png)

## Run

Needs Node 26.

```sh
cd my-app
npm ci
npm start
```

Production build: `npm run build`.

## Tests

```sh
cd my-app
CI=true npm test       # Jest
npm run lint
npm run build && npm run test:e2e   # Playwright; locally uses the installed Chrome
```

GitHub Actions runs them in Chromium, Firefox and WebKit, plus a Lighthouse check.

## Limits

- No backend. Polls and votes are stored only in your browser (localStorage) and are not shared with other people.
- "One vote per poll" is per browser. Clearing site data resets it.
- Google login is optional and appears only when `REACT_APP_GOOGLE_CLIENT_ID` is set at build time. It is in the menu; everyone else is a guest.
