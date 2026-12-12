# Little Flag examples

Try [browser geofencing](https://littleflag.app/guides/browser-geofencing) with the published CLI and JavaScript SDK. This demo uses test mode. You need Node 24.7 or later and a browser with location access.

## Create a test project and fence

Run these commands in a fresh clone. Replace the sample coordinates with the centre of your test area. Keep the generated keys and check link private.

```sh
npm ci
npx littleflag init --name "Pickup demo"
npx littleflag fences create --name "Entrance" --lat 51.4779 --lng -0.0015 --radius 120
```

## Send a hosted check

Copy the fence ID from the previous command.

```sh
npm start -- fen_...
```

Open the printed link and tap **Check my location**. Then run the following command in the same directory.

```sh
npm run verify
```

The [session example](./start.mjs) saves one pending visit locally. The [verification example](./verify.mjs) checks the signed receipt against the project, session, fence and reference. Exit codes are 0 for inside, 1 for an error, 2 for no reading and 3 for a verified outside or inconclusive result.

## Try the CLI instead

```sh
npx littleflag sessions create --fence fen_... --reference pickup_42
```

Open that link, then use the session and fence IDs with jq installed.

```sh
receipt=$(npx littleflag sessions get ses_... --json | jq -c '.check.receiptJws')
npx littleflag receipts verify "$receipt" --session ses_... --fence fen_... --reference pickup_42
```

## Adapting this to your app

For real orders, authenticate the visitor, store each session with its order on your server and accept a verified inside check ID only once. A browser can report a false location. Keep a manual fallback.

[React](https://littleflag.app/docs/react) · [Widget](https://littleflag.app/docs/widget) · [Receipt checks](https://littleflag.app/docs/receipts) · [Pricing](https://littleflag.app/pricing)
