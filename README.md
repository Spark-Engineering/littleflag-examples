# Little Flag examples

Try [browser geofencing](https://littleflag.app/guides/browser-geofencing) with the published CLI and JavaScript SDK. The offline examples use sample data. The hosted demo uses test mode and a browser with location access.

## Start offline with Node 24.7 or newer

Run these in the cloned directory without signing up or installing dependencies.

```sh
node boundary.mjs
node boundary.mjs 67 20 80
node radar-circle.mjs circle.json
node --test trial.test.mjs
```

[Boundary example](./boundary.mjs) compares distance, accuracy and fence radius in metres for a fresh reading. At 67 metres from the centre of an 80 metre fence, changing accuracy from 5 to 20 metres changes inside to inconclusive. This exercise runs locally and issues no receipt.

[Circle converter](./radar-circle.mjs) reads a single [Radar API geofence](https://docs.radar.com/api/geofences) with a GeoJSON centre. It prints the proposed Little Flag fence to your terminal. Use the synthetic fixture first. For your own trial, keep the file outside the repository. The script copies geometry only. Keep IDs, tags and business rules in your system. Polygons and isochrones need a separate design.

## Try a theatre keepsake

Run `node theatre/server.mjs` and open [the local demo](http://127.0.0.1:41739/). Try a simulated area check or ask staff for a cast card after admission. The [walkthrough](theatre/README.md) also covers an optional signed check with a test project.

## Create a test project and fence

Run these commands in a fresh clone in a private terminal. Keep the generated keys, claim link and check link private. Use the CLI option with your own coordinates for a check at your location.

```sh
unset LITTLEFLAG_SECRET_KEY
npm ci
npx littleflag init --name "Pickup demo"
npx littleflag project
```

Confirm the intended project and test mode. Pick one of these two ways to create a fence. Run the chosen command once and save its ID.

```sh
# Use the sample Radar circle with the test SDK client
node --env-file=.env radar-circle.mjs circle.json --create

# Or specify your own location in the CLI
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
