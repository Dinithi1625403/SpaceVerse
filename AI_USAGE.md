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

Pending: Redux Toolkit, live discovery API, persistent favourites, personal notes/photos and bonus features. No claim is made that these exist.

## Student review required

Read the auth context and services, validate image credits, perform the device checklist, and rewrite draft key decisions in your own words. Be ready to explain why passwords are preserved, session validity is checked remotely, network failures retain tokens and logout waits for secure deletion.

## A genuine student correction ? to complete after review

**Not yet supplied.** Record an actual issue you personally identify and correct:
- What AI output was wrong?
- How did you identify it?
- What did you change and why?
- How did you verify the correction?

Do not claim a correction occurred until it actually happens.
