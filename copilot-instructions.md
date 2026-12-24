# VASTRAA project rules

VASTRAA is an AI-powered personal wardrobe and fashion assistant.
Opening phrase: THE ART OF DRESSING. Brand: VASTRAA. Subtitle: EVERY THREAD CONNECTS.

## Sources of truth
- `docs/requirements.md` defines features and product rules.
- `design/vastraa-reference.html` defines the look, layout, copy and animation of the Phase 1 screens. Recreate it in React Native. Do not wrap it in a WebView.
- Where they disagree, ask me before choosing.

## Stack
- React Native, Expo, TypeScript (strict), Expo Router.
- expo-sqlite for data, local file storage for images.
- react-native-reanimated for animation, react-native-svg for drawings.
- Fonts: Bodoni Moda (headings) and Jost (body) through @expo-google-fonts.
- Install packages with `npx expo install`. Use an SDK that the Expo Go app on my phone supports, and check current Expo docs before assuming versions.

## Theme colours
| Token | Light | Dark |
|---|---|---|
| bg | #F1E6CF | #191A18 |
| bg2 | #E8D8BB | #17231C |
| card | #F8F0DD | #232522 |
| ink | #2E241B | #EDE3CE |
| mute | #6B5C49 | #B3A893 |
| line | #D3BF9C | #3B3D36 |
| accent | #6E1F31 | #C79A55 |
| onAccent | #F8F0DD | #1C1710 |
| bronze | #8C6231 | #C79A55 |
| flatLay | #E4D3B2 | #2D322C |

All colours come from one theme file. Never hard-code them in screens.

## Product rules
- Outfits use only the user's own clothes (sample items are clearly labelled).
- No model or people photos. Items and outfits are flat-lay.
- Never change the colour or pattern of a user's clothing.
- Items in Laundry or Archived never appear in outfit suggestions.
- Track wear and laundry per item.
- Never call a similar online product an exact match.
- Respect reduced motion and keep text contrast readable.

## How to work with me
- I am building this step by step. Do one prompt at a time and stop.
- Explain in plain words how to run and test what you built.
- Run the type check before saying a step is done, and fix errors.
- Never put API keys or secrets in the app code or in Git.
