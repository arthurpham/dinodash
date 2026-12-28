# Dino Dash

[Play Dino Dash](https://dinodash.creekapps.com/) in a phone or desktop browser.

Two independent profiles start at ages 6 and 8. The game adjusts difficulty per skill, offers visual clues and worked examples, and schedules missed facts for review. Five answers earn an egg. Both bonus games are optional.

## Family sync

1. On the device with existing progress, open the gear menu and choose **Family sync → Create family code**.
2. Copy the code privately. On the next device, open the same website, go to **Family sync**, paste the code and select **Link this device**.
3. If that device already has progress, choose which save to keep for each child. The selected saves become shared.

Anyone with the code can read or change both saves. Store it privately. There is no account recovery. One player can play on each device at the same time. If the same player makes conflicting changes, the gear shows an alert and Family sync offers a choice. The game retries offline saves after reconnecting. Opening the standalone file uses separate local storage and does not sync.

## Development

Use a current Node.js LTS, npm and Chromium. Set CHROMIUM to the browser executable if it is outside /usr/bin/chromium.

```sh
npm ci
npm run build
npm test
```

The build creates a self-contained Dino Dash.html for offline use and public/index.html for hosting. Tests cover arithmetic, adaptation, retries, player switching, saves, rewards and bonus games.

To exercise a running HTTPS deployment, set SYNC_TEST_URL to its root URL including the trailing slash and run `npm run test:sync`. This creates a new synthetic family and tests simultaneous play, offline conflicts and reloads.

## Hosting

Deploy public/ as Cloudflare Workers Static Assets with worker.mjs as the module entry point. Leave static assets first. The Worker handles POST /api/sync. Bind FAMILIES to the exported Family Durable Object class. On the initial deployment only, add a migration tagged v1 with new_sqlite_classes set to ["Family"]. The live deployment already has this migration. This repository does not automatically deploy on push.

The browser generates a random family code and encrypts each player record with AES-GCM. A derived mailbox identifier goes in the authorization header. The Worker stores two encrypted records per family and checks revisions on writes. Codes and local progress stay in browser storage. Clearing browser data removes local access. No child email or real name is required. The public sync endpoint can consume shared Cloudflare quotas. See [Durable Objects limits and pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/).
