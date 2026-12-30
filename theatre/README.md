# A cast card after admission

Try a fictional performance of *The Last Light*. The theatre has already admitted the guest. A shared link opens the landing page. The guest can choose an area check or ask an usher for the same [cast card](cast.svg). Nothing here reads tickets, identifies guests, changes admission or proves anyone attended.

## Show it offline

From the repository root with Node 24.7 or newer, run `node theatre/server.mjs`. Open [the local demo](http://127.0.0.1:41739/) on the same computer. No setup, permissions or network service are needed.

1. Press **Simulate area check**, then **Save cast card**.
2. Restart and choose **Inconclusive** under **Sample result**. Try the check again. Outside, permission denied and service unavailable are also available.
3. Pick **Ask staff** and **Simulate staff handoff**. The file is identical. Try this route straight from the landing page too.

These are scripted outcomes. No location is read and no receipt is issued. The two-hour demo window begins at startup. Stop with Ctrl+C and restart to reset it.

## Optional Little Flag test

Use a test project and fence you control. From the repository root, run `npm ci` and follow [the test setup](../README.md#create-a-test-project-and-fence) if needed. Keep the test secret in the ignored root `.env`. Replace the fence ID below. Live keys are refused.

```sh
node --env-file=.env theatre/server.mjs --test fen_…
```

Open the same local address. Choose **Open one-time area check** and follow the widget prompt. This sends a real reading to Little Flag if you allow it. Test with your own device only. [Little Flag’s privacy notice](https://littleflag.app/privacy) describes storage, including coordinate cleanup after 30 days and longer retention of the decision and reference. The [widget](https://littleflag.app/docs/widget) uses `device: false`. There is no background watch or external user ID.

Each tap starts a fresh [session](https://littleflag.app/docs/sessions). Never print a session token on a shared sign. The browser gets a client token and a random visit reference. The server holds the expected session, fence and reference in memory for up to ten minutes. It consumes that visit before reading the session, then checks the signed receipt with the project’s SDK client. Only an inside decision within the demo window releases the card through this route. A failed request or a second claim needs a restart or staff help.

For the staff route, the usher opens the local file `theatre/cast.svg` directly and shares a copy. The simulation buttons and endpoints are unavailable in test mode. Keep a copy handy even if the page cannot load.

## Limits and checks

This is a loopback-only walkthrough. The sample artwork is public. A forwarded link can start another visit, a browser can report a false position, and indoor readings may be inconclusive. There is no one-per-ticket guarantee. Before any venue use, agree on artwork rights, privacy, the show window, hosting, network capacity and the staff handoff. Compare with simply giving out the file after admission.

Run `node --test` from the root after `npm ci`. The local tests use synthetic SDK responses and exercise the HTTP routes, concurrent claims, failures and closing time. They do not contact the hosted service.
