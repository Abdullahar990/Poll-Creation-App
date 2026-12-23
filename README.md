# Campus Voice

A student demo polling app (React and Redux Toolkit). Create a poll with four options, vote once per poll, and watch results until the 5 minute timer closes it.

Live: https://abdullah-polls.vercel.app

![An active poll with vote percentages and a countdown](my-app/public/og.png)

## Run

Needs Node 26.

```sh
cd my-app
npm ci
npm start
```

Tests: `CI=true npm test -- --watchAll=false`. Production build: `npm run build`.

## Limits

- No backend. Polls and votes are stored only in your browser (localStorage) and are not shared with other people.
- "One vote per poll" is per browser. Clearing site data resets it.
- Google login is optional and appears only when `REACT_APP_GOOGLE_CLIENT_ID` is set at build time. Without it, you continue as a guest.
