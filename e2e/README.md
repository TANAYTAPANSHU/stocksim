# e2e tests for StockSim

StockSim's smoke test started as an [agent-device](https://github.com/callstack/agent-device) replay script,
[`StockSim/e2e/smoke.ad`](../StockSim/e2e/smoke.ad). This folder runs the same journey with
[e2e](https://e2e.com), whose mobile engine is built on agent-device.

[`tests/smoke.e2e.ts`](tests/smoke.e2e.ts) is `smoke.ad` ported step for step: the same flow (log in, buy
one share of TCHN, find it in the portfolio) and the same accessibility labels, as exact taps with no
model. It runs on every pull request in [`.github/workflows/e2e-ios.yml`](../.github/workflows/e2e-ios.yml),
next to the original agent-device workflow, so the two can be compared on the same build.

The folder has its own `package.json` and lockfile. Adding e2e to the app's npm workspace moved 63 of the
app's packages to the repository root, where Metro would not find them while bundling the app, so the test
tooling stays out of the app's dependency tree.

## From smoke.ad to e2e

| agent-device (`smoke.ad`) | e2e (`smoke.e2e.ts`) |
| --- | --- |
| `open org.reactjs.native.example.StockSim --relaunch` | `await app.open()`, with the bundle id in [`e2e.config.ts`](e2e.config.ts) |
| `wait 'label="Username"' 360000` | nothing: actions and `expect` wait for their element, and the runner warms up before the test clock starts |
| `fill 'label="Username"' "trader"` | `await screen.getByLabel('Username').fill('trader')` |
| `keyboard enter` | `await username.press('Enter')` |
| `wait 'label="TCHN, Techno Labs"' 20000` | `await techno.waitFor()` |
| `press 'label="TCHN, Techno Labs"'` | `await techno.tap()` |
| `fill 'label="Quantity"' "1"` | `await screen.getByLabel('Quantity').fill('1')` |
| `press 'label="Done"'` | `await screen.getByRole('button', 'Done').tap()` |
| `press 'label="BUY TCHN"'` | `await screen.getByRole('button', 'BUY TCHN').tap()` |
| `wait text "placed." 10000` | `await screen.getByText(/^BUY 1 TCHN at ₹[\d,.]+ placed\.$/).waitFor()` |
| `back` | `await device.back()` |
| `press 'label="Portfolio, tab, 3 of 5"'` | `await screen.getByLabel(/^Portfolio, tab/).tap()` |
| `wait text "TCHN"`, `wait text "1 shares"` | `await expect(screen.getByText(...)).toBeVisible()` |

What changed besides syntax:

- **No timeouts in the test.** `smoke.ad` gives its first wait 360 seconds because a fresh CI runner builds
  agent-device's XCUITest runner inside the test. e2e does that in a warm-up before the test starts, and
  every action waits for its element on its own.
- **Checks at the end.** e2e's guide keeps every `expect` at the end of a test and uses `.waitFor()` for
  states along the way, so a failure names the step that broke.
- **Exact text.** `smoke.ad` waits for any text containing `placed.`; the port matches the whole
  confirmation (`BUY 1 TCHN at ₹412.50 placed.`), and the portfolio check reads `1 shares · avg ₹`.
- **Visible matches only.** Other tabs keep their screens mounted, so the portfolio checks pass
  `{ visible: true }` to ignore copies of `TCHN` on screens behind it.
- **The fixture is `device`.** In `@e2e-dev/mobile` 0.13 the device controls (`device.back()`) are on the
  `device` fixture; the online docs already show the newer `context` name.

## Run it locally

Build the app once. A Release build embeds the JavaScript bundle, so no Metro server is needed.

```bash
npm ci
(cd StockSim/ios && pod install)
xcodebuild -workspace StockSim/ios/StockSim.xcworkspace -scheme StockSim -configuration Release \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath StockSim/ios/build CODE_SIGNING_ALLOWED=NO build
xcrun simctl boot "iPhone 17 Pro"
xcrun simctl install booted StockSim/ios/build/Build/Products/Release-iphonesimulator/StockSim.app
```

Then run the test with Node 24 (e2e needs 22.22.3+ or 24.8+):

```bash
cd e2e
nvm use
npm ci
npm run doctor     # agent-device, Xcode, the simulator and the installed app
npm run test:ios
```

`npm run test:ios:ci` runs what CI runs, with a JUnit report. Results, traces and screenshots go to
`.e2e/`, which is git-ignored.

## Next

The same journey as plain-English `agent.act` goals, recorded once and replayed from a committed
`.e2e/cache`, so CI can run agent steps with `--strict-cache` and no model key.
