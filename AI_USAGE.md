# AI assistance record

## Evidence available before this audit

The student stated that several features were implemented manually while learning React Native. Git already contained `26e096c Initial commit` and `d74dea8 feat:create reusable space card component`.

Before AI edits, uncommitted files included a controlled login form with basic validation/loading, DummyJSON login and /auth/me functions, SecureStore helpers, typed Home/Details and tab navigators, and basic Home/Details/Favourites screens. App.tsx returned null. These are observed pre-audit implementations; Git alone cannot independently prove authorship of each uncommitted line.

## AI reviewed and corrected

- Identified the blank app entry point and MainTabs import casing error.
- Reviewed existing API/storage helpers, navigation and screens.
- Added HTTP/network/timeout and response validation; removed login debug logging.
- Connected startup verification and secure storage error handling.
- Updated SpaceCard to navigate to real sample details; removed its misleading local-only favourite toggle.
- Preserved the feature layout and React Navigation foundations.

## AI added or improved

- Registration form, password toggles, pure validation and explicit simulated-account explanation.
- AuthContext session lifecycle, retry loading screen, conditional auth navigation and confirmed logout.
- Shared theme/UI controls, dark mobile layouts and local credited NASA images.
- Jest/ESLint configuration, 15 tests, missing expo-font dependency and package scripts.
- README architecture explanations, draft decisions, device checklist and evaluation practice.
- Feature-based commits combining observed uncommitted foundations with audit changes where separation would misrepresent the work.

## Verification and limits

Typecheck and lint passed. Three Jest suites with 15 tests passed. Expo Doctor passed 20/20. Android production export passed (953 modules, Hermes bytecode). Live DummyJSON valid/invalid login, valid/invalid session and simulated registration HTTP checks passed. These are not manual app tests.

No physical-device or emulator interaction was performed. Review responsive layout, accessibility, keyboard behavior, session restoration, encrypted storage and logout on Android/iOS. Dependency audit findings remain documented in README.

At the end of the earlier audit, pending: Redux Toolkit, live discovery API, persistent favourites, personal notes/photos and bonus features. No claim is made that these exist.

## Student review required

Read the auth slice, session services and RootNavigator, validate image credits, perform the device checklist, and rewrite draft key decisions in your own words. Be ready to explain why passwords are preserved, session validity is checked remotely, network failures retain tokens and logout waits for secure deletion.

## A genuine student correction ? to complete after review

**Not yet supplied.** Record an actual issue you personally identify and correct:
- What AI output was wrong?
- How did you identify it?
- What did you change and why?
- How did you verify the correction?

Do not claim a correction occurred until it actually happens.

## Lesson 07 Redux integration - 12 December 2026

The student requested an audit of their attempted Redux implementation. Before AI changes, package.json/package-lock.json already included @reduxjs/toolkit 2.16.0 and react-redux 9.3.1, and those packages were installed. The student had created empty store.ts, hooks.ts, authSlice.ts and favouritesSlice.ts files. No Redux Provider, slice reducer or typed hooks were connected. Shared authentication still used the earlier AuthContext.

AI completed the empty auth/store/hooks files, connected Redux Provider, migrated profile readers to selectors and login/logout/restoration to actions, extracted asynchronous authSession services, and removed redundant AuthContext. Only the public ID, username and first name enter actions/state. Authentication status is derived rather than duplicated. Form fields, password visibility, loading and errors remain local.

AI added six reducer tests and thirteen session/store tests, including ordering and failure paths. All five suites with 34 tests passed, along with TypeScript and ESLint. Expo Doctor initially required Expo 58.1.3; AI applied that SDK 58 patch using Expo's installer, then Doctor passed 20/20. A Jest-only Immer CommonJS mapping fixes its native ESM resolution in the installed test runtime. Existing Redux versions were reused without adding more libraries.

AI updated README with architecture, local/global state, SecureStore boundaries, actual flows, concept explanations and evaluation questions. The student must review and explain these themselves. No personal corrections are invented.

The existing empty favouritesSlice.ts was left untouched and uncommitted. RTK Query, real article data, persistent favourites, notes/photos and bonus features remain future work. Redux auth migration is now complete, superseding the pending Redux status in the earlier audit section.

No physical-device/emulator interaction was performed. Native storage, rendered navigation, keyboard/layout and hardware Back behavior still require the README checklist. The 11 December live HTTP checks are historical and were not repeated for Lesson 07.

Lesson 07 Android production export also passed: 963 modules bundled and Hermes bytecode generated. This verifies packaging, not device UI behavior.
