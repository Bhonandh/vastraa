# VASTRAA: Copilot prompts in 3 phases

## Setup (do once)
1. Install Node.js LTS, Git and VS Code. Sign in to GitHub in VS Code and enable Copilot.
2. Install the Expo Go app on your phone.
3. On GitHub, create a **private** repository named `vastraa`, then clone it in VS Code.
4. Add these files to the repository:
   - `.github/copilot-instructions.md` (from copilot-instructions.md)
   - `docs/requirements.md`
   - `design/vastraa-reference.html`
5. Open Copilot Chat and choose **Agent** mode.

Paste one prompt at a time. Test on your phone, then commit before the next one. If something breaks, paste the full error into Copilot.

---

## Phase 1: Design and foundation

**1.1 Project**
```
Read .github/copilot-instructions.md, docs/requirements.md and design/vastraa-reference.html.
Create an Expo TypeScript app in this repository without removing those files.
Add Expo Router, the theme file (light, dark, system) and the two fonts.
Tell me how to run it on my phone, then stop.
```

**1.2 Navigation and home**
```
Build the bottom navigation (Home, My Wardrobe, Add, Laundry, Profile) with a raised Add button.
Build Home as in the reference: brand, username, Size guide shortcut, search bar and six occasion cards
(Casual, Business Casual, Formal, Night Out, Shopping, Random Day).
Port the flat-lay clothing drawings from the reference into react-native-svg components.
```

**1.3 Opening experience**
```
Recreate the opening sequence with Reanimated: THE ART OF DRESSING, stitched-thread logo,
VASTRAA, EVERY THREAD CONNECTS, then "Welcome back, @username!" and "Let's find your style today."
Under 5 seconds, skippable, once per app launch, static when reduced motion is on.
```

**1.4 Profile and polish**
```
Build Profile (username, theme, preferred styles and colours, favourite brands, replay opening)
and Size guide (measurements and preferred fit). Save everything on the device.
Then compare every screen with the reference in light and dark and fix the differences.
Also make an app icon and splash screen from the thread logo.
```

**Phase 1 is done when:** it looks like the prototype on your phone in both themes, and your settings survive a restart.

---

## Phase 2: Development

**2.1 Wardrobe**
```
Create the SQLite schema for clothing items (all fields in section 6 of the requirements), outfits and wear history.
Build Add Clothing with camera or gallery, a details form and save.
Build My Wardrobe with grid, item details, edit, archive, filters and search.
```

**2.2 Outfits**
```
Build a rule-based outfit engine in TypeScript using occasion, category, colour, pattern, preferences,
wear history and availability. Show swipeable flat-lay outfits from my own photos, with replace item,
save favourite and Wear This Outfit. Add unit tests for the engine.
```

**2.3 Laundry**
```
After Wear This Outfit, let me choose Stay in Closet or Add to Laundry for each item.
Build the Laundry screen with date added and Return to Closet, with animations.
Test that laundry items never appear in outfits.
```

**2.4 Analytics, shopping and tips**
```
Add wardrobe charts and gap detection, the Shopping screen with store search links and a wishlist,
mark-as-purchased leading into Add Clothing, and a Fashion Tips section.
```

**2.5 AI features (last)**
```
Propose options for background removal and clothing recognition, with cost, privacy and whether each
works in Expo Go or needs a development build. Wait for my choice. Keep manual entry as the fallback,
let me correct every detected field, and keep any API key on a server.
```

**Phase 2 is done when:** you can add your real clothes, get outfits, wear them and manage laundry.

---

## Phase 3: Testing and publishing

**3.1 Quality**
```
Review the whole app for crashes, empty states, slow lists, large photos, accessibility and both themes.
List the problems by severity, then fix them. Add tests for the main flows.
```

**3.2 Privacy**
```
Audit what data and permissions the app uses. Add clear camera and photo permission messages,
a way to delete all data, and a privacy policy page I can host on GitHub Pages
(tell me if that needs a separate public repository).
```

**3.3 Build**
```
Set up EAS Build with app name VASTRAA, package ID, version numbers, icon and splash.
Walk me through an Android test build I can install on my phone.
```

**3.4 Store release**
```
Prepare store listing text, a screenshot checklist and the data safety answers.
Check the current Google Play and Apple rules, then guide me through submission step by step.
```

**Before Phase 3, budget for:**
- Google Play: a one-time registration fee (US$25). New personal accounts need a closed test with at least 12 testers for 14 days in a row before going public.
- Apple App Store: a yearly fee (US$99).
- AI services may charge per use.
