# VASTRAA

## Run on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. From this folder, run `npm install`, then `npx expo start`.
3. Keep your phone and computer on the same Wi-Fi network. Scan the terminal QR code with the Camera app on iPhone, or with Expo Go on Android.
4. For a network that blocks local connections, start with `npx expo start --tunnel` instead.

On a physical iPhone, sign in to the same Expo account in Expo Go and the Expo CLI if prompted.

Edit screens in `src/app`. Theme tokens and the light, dark, and system preference types are in `src/theme`.

## Test the app

The opening runs once per launch, takes less than five seconds, and can be skipped. Turn on your phone's reduced-motion setting to see the static version. You can replay it from Profile.

On Home, tap each of the six text-only occasion cards: it should expand into a coloured panel, reveal the occasion, and slide away. Try tapping several cards quickly and use Back to return Home. With reduced motion enabled, the occasion should open without the animation. Also search for `blue` or `shoes` in the sample closet.

Profile lets you change your username, theme, styles, colours, and brands; Size guide stores measurements in centimetres and your preferred fit. Close and reopen the app to check that these settings persist on your device.

The clothing and outfits shown are labelled samples; adding your own clothes and laundry tracking come in later phases. The native icon and splash assets are configured for installed builds; Expo Go does not fully reproduce a standalone app's splash screen.

For web hosting, SQLite requires `Cross-Origin-Embedder-Policy: credentialless` and `Cross-Origin-Opener-Policy: same-origin` response headers. The local Metro server is configured for these.
