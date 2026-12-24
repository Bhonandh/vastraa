# Wardrobe Vision

Local Expo Modules API v1 module. Import `analyzeClothingAsync` from
`modules/wardrobe-vision`; it returns `{ cutoutUri, primaryColor, category,
brand, warnings }`. Inputs are local `file://` URIs on iOS and local `file://`
or readable `content://` URIs on Android. No photo is uploaded. Unsupported
platforms, Expo Go, inaccessible images, and individual inference failures
return null fields with warnings.

The transparent PNG is written in the app cache at the original oriented image
dimensions. Segmentation uses a binary foreground mask: it changes transparency,
not the visible subject's color or composition. Encoding normalizes orientation
and color space; it does not preserve EXIF metadata. Cached files are temporary;
the integrating app should copy a cutout it wants to keep into durable storage
and clean up unused files. Multiple detected foreground subjects are retained.
The basic color is estimated only from confident opaque foreground pixels, and
is unavailable without segmentation. Classification and OCR can still succeed
without segmentation; OCR runs only on the foreground cutout to avoid
interpreting background text as a brand. Category is a conservative label match, not a guarantee.
Brand requires an exact whole curated name in OCR text, preserving its case;
this is not proof of authenticity. No size is inferred.

## Platform requirements

- iOS 16.4+; foreground segmentation requires iOS 17+. Classification and OCR
  run independently on older supported versions.
- Android API 24+ with Google Play services. Subject segmentation uses Google's
  unbundled beta model, which Google Play services downloads on first use; the
  first request may fail while downloading, or when offline/unavailable. Retry
  once online. Bundled ML Kit image labeling and Latin OCR work independently.
- A custom development build is required, not Expo Go. The module is discovered
  automatically from the root `modules` directory; Gradle and CocoaPods declare
  its native dependencies. Rebuild the native app after adding this module.

## Validation and device testing

From the project root:

```sh
npx expo-modules-autolinking resolve --platform apple
npx expo-modules-autolinking resolve --platform android
node --test modules/wardrobe-vision/matching.test.cjs
npx tsc --noEmit
```

Once ready to generate native projects, use `npx expo prebuild`, then
`npx expo run:ios` or `npx expo run:android`. These commands create or modify
native project files outside this module. Call the API from a development build
with real local garment images, then inspect PNG dimensions, transparency,
colors and patterns. Exercise iOS 16 and 17+, Android with the model installed
and first-use/offline, invalid URIs, unrecognized labels/text, and Expo Go/web.

References: [Expo local modules](https://docs.expo.dev/modules/get-started/),
[Expo Modules API v1](https://docs.expo.dev/modules/module-api/),
[Apple foreground instance masks](https://developer.apple.com/documentation/vision/vngenerateforegroundinstancemaskrequest),
[ML Kit subject segmentation](https://developers.google.com/ml-kit/vision/subject-segmentation/android),
[bundled labeling](https://developers.google.com/ml-kit/vision/image-labeling/android),
and [bundled OCR](https://developers.google.com/ml-kit/vision/text-recognition/v2/android).
