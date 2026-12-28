# Dino Dash

[Play Dino Dash](https://dinodash.creekapps.com/) in a phone or desktop browser.

Each player starts with addition and subtraction within ten. A short initial placement adapts to independent answers. The game adjusts each skill separately, offers illustrated clues and worked examples, and brings back tricky facts. Multiplication and division unlock as earlier skills develop. Five answers earn an egg. Both bonus games are optional.

## Local players

Use the player button to add a player or switch players. Change names in the gear menu. There are no age settings or accounts.

This browser saves progress automatically in localStorage. Tabs in the same browser profile on the same origin share updates. Play each player in one tab at a time. Clearing site data clears progress. Other devices, browser profiles and standalone files have separate saves.

## Development

Use a current Node.js LTS, npm and Chromium. Set CHROMIUM to the browser executable if it is outside /usr/bin/chromium.

```sh
npm ci
npm run build
npm test
```

The build creates a self-contained Dino Dash.html for offline use and public/index.html for hosting. Tests cover arithmetic, adaptation, retries, migration, multiple tabs, player switching, saves, rewards and bonus games.

## Hosting

Publish the built public/ directory as static assets. No server code, database or credentials are required. The production target is the existing creekapps-dinodash Worker at https://dinodash.creekapps.com/.

### Cloudflare Workers Builds

Cloudflare Workers Builds watches pushes to `main`. It runs `npm run build:production` from the repository root, then `npm run deploy` if the build succeeds. Other branches do not deploy to production. Workers Builds manages its own deployment credential.

The production command checks the math engine before bundling. Only the contents of `public/` are published. Run `npm test` locally for browser coverage. To inspect the deploy without publishing, run `npm run build:production && npm run deploy -- --dry-run`.

To verify a release, compare the `dinodash-revision` meta tag in the live page source with the full commit SHA on `main`. Local builds use `local` unless a CI revision is provided.
