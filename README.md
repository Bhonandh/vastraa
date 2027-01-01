# VASTRAA

## Run on your phone

Photo analysis uses custom native code and requires an installed development build, **not Expo Go**:

1. Run `npm install` in this folder.
2. Set up Xcode and iOS signing for an iPhone, or Android Studio and the Android SDK for an Android phone. Connect the phone and enable its developer mode.
3. Run `npx expo run:ios --device` or `npx expo run:android --device`, and follow the CLI's device and application-identifier prompts.
4. With the build installed, run `npx expo start --dev-client`. Connect the phone and computer to the same Wi-Fi network and open the development build. If the network blocks local connections, use `npx expo start --dev-client --tunnel`.

Expo Go and web can still be used to explore the app and enter clothing manually, but they cannot run the native photo analysis. For Expo Go, start `npx expo start --go` and scan its QR code.

For EAS builds, run `npx eas-cli build --platform android --profile preview` (or `--platform ios`). Use `--profile production` for a production build. Confirm that `com.bhonandh.vastraa` is available for your Apple and Google accounts before publishing.

Edit screens in `src/app`. Theme tokens and the light, dark, and system preference types are in `src/theme`.

## Test the app

The opening runs once per launch, takes less than five seconds, and can be skipped. Turn on your phone's reduced-motion setting to see the static version. You can replay it from Profile.

On a physical development build, choose or take a flat-lay photo of one garment. The original is saved as a draft immediately. Wait for on-device analysis, check the suggested colour, category and any readable brand, then edit the details and choose either the original or clean-backdrop picture. The app never suggests a size. Tap **Add to closet**, reopen the item in My Wardrobe and check that its original and edits remain available. Try again with airplane mode enabled and verify that the original can still be saved and completed later.

Background removal uses Apple Vision on iOS 17 or newer and ML Kit subject segmentation on Android. Android requires Google Play services and an internet connection for its one-time model download; subsequent inference runs on the device. Image classification and text recognition also run locally. No photos or API keys are sent to a cloud AI service. Detection is not guaranteed: segmentation may fail or include other foreground objects, and a brand is suggested only when supported text is recognized on the detected foreground. On unsupported devices or when processing fails, the original remains available and details can be entered manually.

Add at least one top and one bottom. Add a second top and shoes to try replacements and complete looks. My Wardrobe lets you search, filter, edit and archive your items. Home searches your own wardrobe.

On Home, tap an occasion and swipe through your own-photo outfits. Replace an item, save a favourite, and choose **Wear This Outfit**. Pick which items to send to Laundry, then record the wear. Verify those items do not appear in new suggestions; return them from Laundry and they become available again. Profile links to favourites, wear history, wardrobe insights and fashion tips. Shopping offers gap suggestions, store searches and a wishlist.

Profile lets you change your username, theme, styles, colours, and brands; Size guide stores measurements in centimetres and your preferred fit. Close and reopen the app to check that settings and wardrobe data persist on your device.

The native icon and splash assets are configured for installed builds; Expo Go does not fully reproduce a standalone app's splash screen. Run `npx tsc --noEmit` and `node --test tests/*.test.mjs modules/wardrobe-vision/matching.test.cjs` on Node.js 22.18 or newer.

## Marketing website and web deployment

The independent, static marketing site is in `website/`. It does not import Expo or change the mobile application. Its HTML contains the landing page sections and FAQ; `styles.css` provides reusable layout, button, typography and color tokens, and `site.js` configures the app link. The app screenshots show the actual web app with a fresh, empty wardrobe. Fonts and the icon are copies of existing app assets, with their font licenses alongside them. The site uses relative asset paths and needs no build or additional dependencies.

To preview the site during development, run `npx expo start --web` and serve `website/` separately, for example with `python3 -m http.server 4173 --directory website`. On localhost the app links open the Expo server on port 8081. The published links target `/vastraa/app/`.

For GitHub Pages, set the repository's Pages source to **GitHub Actions**. The workflow in `.github/workflows/website.yml` builds the Expo app and publishes it together with the site on pushes to `main` or by manual dispatch. The intended URLs are `https://bhonandh.github.io/vastraa/` and `https://bhonandh.github.io/vastraa/app/`. The deployment is specific to the `/vastraa/` repository path; update the base path and redirect scripts together if that changes. GitHub Pages serves the app's deep links through `404.html`, which redirects to the app and restores the route, query and fragment. The initial deep-link response is a 404 and requires JavaScript.

To build and test the production artifact locally:

```sh
VASTRAA_PAGES=1 npx expo export --platform web --output-dir dist/app
node scripts/prepare-pages.cjs
npx tsc --noEmit
node --test tests/*.test.mjs modules/wardrobe-vision/matching.test.cjs
node --test tests/web-app.e2e.mjs
```

The browser test needs Chrome or Chromium installed; set `CHROME_PATH` if it is not in a standard location. It serves the export under `/vastraa/` without cross-origin isolation headers and tests real browser workflows and storage. The production artifact and live Pages deployment should also be checked in the browsers and devices you intend to support.

Web persistence uses the existing asynchronous Expo SQLite API, its WASM worker and the browser's Origin Private File System. Uploaded images are stored as data URLs in SQLite. A local Chrome test passed without COOP/COEP headers or `SharedArrayBuffer`, but Expo SQLite web is experimental: this does not establish compatibility for other browsers or synchronous SQLite operations. HTTPS (or localhost), OPFS support, available storage and browser permissions are required; a second open tab may encounter a database lock. Storage failures are reported in the app. Large photos consume quota, and clearing site data or browser eviction can remove the wardrobe and profile. Data remains local to that browser and is not synchronized or backed up across devices.

Web supports manual entry with or without a photo and browser file selection. Camera availability depends on the browser and its permissions. Apple Vision, ML Kit photo analysis and background removal are native-only; the browser does not claim to analyze images. Outfit suggestions are rule-based and use the actual saved wardrobe, not a cloud AI service. There is no backend or cross-device account sync.

The current app implements a local wardrobe, search, rule-based occasion outfits, favorites, wear and laundry tracking, insights, wishlist/store searches, profile and size guide. Photo analysis is native-only and can fail; the broader AI and exact product matching described in `requirements.md` are product goals, not web capabilities to promise. The existing React Native components and `src/theme/index.ts` are app-specific; the website mirrors their visual language instead of coupling its static deployment to the mobile runtime.

The app uses Expo Router's stack and five-tab navigation, React Native Web, and SQLite for wardrobe and profile persistence. Reusable app-side assets include the icon and light/dark splash images in `assets/images/`, Bodoni Moda and Jost font packages, theme tokens, and garment, flat-lay, navigation, screen and settings components. The static website reuses the icon and fonts; its palette uses champagne `#E9DCC3`, burgundy `#6E1F31`, olive `#5E6240`, dark brown `#30251D` and bronze `#C79A55`. Editorial headings use Bodoni Moda and body/UI use Jost. Navigation, `.wrap`, `.button`, `.text-link` and CSS custom properties form the initial reusable layout and design system; additional sections can be built on these without rebuilding app screens.
