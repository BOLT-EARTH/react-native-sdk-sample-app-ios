# BoltEarth React Native SDK — Sample App

A minimal React Native app that demonstrates how to integrate and use the [BoltEarth iOS SDK](https://github.com/debashish310/BoltEarthUiSdkCore) via the [BoltEarth React Native SDK](https://github.com/debashish310/bolt-earth-react-native-sdk).

> **Platform note:** The BoltEarth native bridge targets **iOS only**. Running on Android shows a placeholder screen.

---

## Prerequisites

| Tool | Required version |
|------|-----------------|
| Node | ≥ 22.11.0 |
| Ruby | ≥ 2.6.10 (rbenv / rvm recommended) |
| Bundler | any recent version (`gem install bundler`) |
| CocoaPods | managed via Bundler (see below — do **not** use global `pod`) |
| Xcode | 16.x |
| iOS Simulator / Device | iOS 15.1+ |

---

## 1. Clone

```bash
git clone https://github.com/BOLT-EARTH/react-native-sdk-sample-app-ios.git
cd react-native-sdk-sample-app-ios
```

---

## 2. Install JS dependencies

```bash
npm ci
```

The React Native bridge is pulled from GitHub (not npm registry):

```bash
npm install github:debashish310/bolt-earth-react-native-sdk#1.0.0
```

(`package.json` already declares this dependency; run the command above if you need to refresh `package-lock.json` after changing the tag or repo.)

### SDK versions

| Component | Version | Where it is set |
|-----------|---------|-----------------|
| React Native wrapper (`@boltearth/react-native-sdk`) | **1.0.0** | `package.json` → `github:debashish310/bolt-earth-react-native-sdk#1.0.0` |
| Native iOS SDK (`BoltEarthUiSdkCore`) | **1.0.1** | `ios/Podfile` → podspec on [`main`](https://github.com/debashish310/BoltEarthUiSdkCore) (`s.version = '1.0.1'` in that file) |

The npm tag and native pod version are independent: wrapper **1.0.0**, native **1.0.1** from the remote podspec. Do not add `'1.0.1'` next to `:podspec` — CocoaPods errors with *"A dependency with an external source may not specify version requirements"*.

---

## 3. Install iOS dependencies

This project pins CocoaPods and `xcodeproj` via Bundler to ensure compatibility with Xcode 16. Always use `bundle exec pod` instead of the global `pod` command.

```bash
# From the project root
bundle install

# Then install pods
cd ios
bundle exec pod install
cd ..
```

Open the workspace (not the `.xcodeproj`) in Xcode:

```bash
open ios/BoltEarthRNTest.xcworkspace
```

---

## 4. Add your credentials

Open `BoltEarthDemoScreen.tsx` and replace the placeholder on line 37:

```ts
// Before
const DEMO_DEFAULT_SDK_TOKEN = 'paste_your_registered_sdk_token_here';

// After
const DEMO_DEFAULT_SDK_TOKEN = 'your_actual_sdk_token';
```

You will also need to enter your **Client ID** in the app's UI on first launch. Both values are saved to AsyncStorage after the first successful initialize, so subsequent launches auto-fill them.

---

## 5. Run

### iOS (simulator)

```bash
npm run ios
```

### iOS (specific device / simulator)

```bash
npx react-native run-ios --simulator "iPhone 15"
```

### Android (placeholder screen only)

```bash
npm run android
```

> **Android fonts:** If font assets are missing on Android, run:
> ```bash
> npm run sync-fonts:android
> ```

---

## 6. Using the demo screen

| Field | What to enter |
|-------|--------------|
| **Client ID** | Your registered BoltEarth client identifier |
| **SDK token** | Your registered BoltEarth SDK token |

1. Tap **Initialize** — authenticates with the BoltEarth backend.
2. Tap **Start scan flow** — opens the charger QR-scan flow.
3. Tap **Booking listing** — opens booking history.
4. Tap **Log out** — clears the active session.

Theme colour, language, and font options are configurable directly on the screen.

---

## Project structure

```
BoltEarthDemoScreen.tsx   # Main demo screen (credentials, init, flows)
App.tsx                   # Root component
ios/
  Podfile                 # BoltEarthUiSdkCore podspec (debashish310/BoltEarthUiSdkCore) + RN pods
  SampleFont/             # Roboto TTF files for iOS UIAppFonts
android/
  app/src/main/assets/fonts/  # Roboto TTF files for Android (sync-fonts:android)
Gemfile                   # Ruby gem versions (CocoaPods, xcodeproj)
```

---

## Troubleshooting

### `pod install` fails with "Unable to find compatibility version string for object version `71`"

The released `xcodeproj` gem on RubyGems does not yet support Xcode 16.2's project format. This repo's `Gemfile` pins `xcodeproj` from the CocoaPods/Xcodeproj GitHub master branch which includes the fix. Make sure you are using **`bundle exec pod install`** and not the global `pod` command.

### CocoaPods version mismatch warning

If you see `[!] The version of CocoaPods used to generate the lockfile (x.y.z) is higher than the current executable`, run:

```bash
bundle install   # updates bundled CocoaPods to match Gemfile.lock
cd ios && bundle exec pod install
```

### Metro can't find a module

```bash
npm ci
npm start -- --reset-cache
```

---

## License

MIT
