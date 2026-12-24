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

For web hosting, SQLite requires `Cross-Origin-Embedder-Policy: credentialless` and `Cross-Origin-Opener-Policy: same-origin` response headers. The local Metro server is configured for these.
