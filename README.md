# Dino Dash

[Play Dino Dash](https://dinodash.creekapps.com/) in a phone or desktop browser.

New players start with a mixed kindergarten trail. Tap the grade beside Hint to choose a starting level (K–5), focus on a topic, or return to the original arithmetic drills. Auto continues at your current levels. Each strand adapts independently. Moving up requires six independent successes in the last eight, including the last two, and success on each question type (twice for strands with three or more types). Two misses or guided attempts in three fresh questions move it down. Missed items return after two turns, then ten turns after a successful retry, then after a day. Reviews do not count toward promotion. Each strand also revisits earlier material. Grade labels describe the current questions, not an assessment of school readiness.

| Level | Example practice |
| --- | --- |
| K | Count and compare groups, recognize shapes, add and subtract within five |
| 1 | Tens and ones, numbers within twenty, clock faces and shape sides |
| 2 | Hundreds, skip counting, money, equal parts and operations within one hundred |
| 3 | Multiplication and division, rounding, fraction bars, area, perimeter and elapsed time |
| 4 | Place value, larger factors, equivalent fractions, angles and unit conversions |
| 5 | Decimals, two-digit divisors, fraction operations, volume, coordinates and expressions |

These are selected practice skills informed by the [Common Core math standards](https://www.thecorestandards.org/wp-content/uploads/Math_Standards.pdf). Five solves earn an egg. Jump for coins in Dino Dash, tap bubbles in Bubble Pop, order numbered eggs in Egg Trail, match equivalent values in Fossil Pairs or complete patterns in Spike Studio. Choose Just hatch to skip bonus play.

## Local players

Use the player button to add a player or switch players. Change names in the gear menu. Tap Listen to hear one question and its choices, or enable Read aloud in settings for that player. Speech depends on the browser and installed voices. Coins unlock 18 accessories under My dinos → Dino gear. There are no age settings or accounts.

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

### Script order and checks

The offline bundle uses classic scripts in the same order as index.html. MathQuest supplies arithmetic, then Trail defines the five topic generators. Arcade and wardrobe declare UI functions that use the active player, dialog and rendering helpers from game.js when invoked. Storage owns the local key, repair functions and legacy migration. Load game.js last so it can read the save, register handlers and draw the first question after all dependencies exist.

Run `npm run format:check` for JavaScript formatting. It is included in `npm test`.
