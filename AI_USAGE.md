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

## Lesson 08 RTK Query — 12 December 2026

AI audited the existing Redux/auth/navigation/theme/card/screens and recent Git history, then completed the student's empty spaceAPI.ts and article.ts files. AI added typed paginated/detail requests and generated hooks, registered the API reducer/middleware beside auth, changed Home to a real API FlatList with page controls and refresh, and changed Details to independent ID fetching and safe original-article links. AI added local NASA image fallback, shared loading/error/empty panels, date/link utilities and focused API/component/utility tests. Existing auth tests were preserved. The auth selectors now require only the auth part of RootState so isolated auth stores remain valid after the new reducer is registered.

AI added a Jest-only react-redux CommonJS mapping after the test runtime rejected its ESM entry. Tests also exposed expo-font's unresolved expo-asset import; AI used Expo's SDK-compatible installer to add expo-asset at project root and its generated config plugin. No new Redux library or test-rendering dependency was installed.

Live list and detail ID 41418 returned HTTP 200, confirming the actual v4 response fields. Tests inspect static component element content/callbacks and mocked RTK Query network/cache behavior, not mounted/device navigation or image decoding. AI updated README with the data flow, concepts, evaluation questions, limitations and device checklist. Physical-device testing remains the student's task; no personal student corrections or manual tests are invented.

Unrelated pre-existing tsconfig.json, .vscode, debug.log and favouritesSlice.ts work remains outside lesson commits. No favourites, notes/photos or persistent theme feature was implemented. Final executed verification results are appended below.

Final executed results: TypeScript passed; ESLint passed without warnings/errors; Jest passed 8 suites / 47 tests, including all 34 existing auth tests; Expo Doctor passed 20/20 after asset installation. No device/emulator, mounted component renderer, image-decoding or browser-opening test was performed. Selective feature commits exclude the student's unrelated work; nothing is pushed.

## Lesson 09 persistent favourites - 12 December 2026

AI audited the requested project structure and relevant source/dependencies/Git state. The student's favouritesSlice.ts was empty, FavouritesScreen was a placeholder, and AsyncStorage was absent. Prior Redux authentication, RTK Query and typed React Navigation were retained. No manual contributions or personal corrections are invented.

AI installed SDK-compatible AsyncStorage 2.2.0 using Expo's installer. AI implemented the typed favourites reducer/actions/selectors, shared FavouriteButton, storage validation/error handling, account-specific keys and Redux listener middleware with a serialized read/write queue. Account transitions clear visible memory synchronously; version checks ignore stale results, pre-hydration edits are blocked, and hydration does not queue an empty initial write. Pending writes capture their account key. Logout preserves saved disk collections. Read/write failures show retry UI.

AI integrated the button into SpaceCard and Details, with sibling article/heart press targets, and replaced the saved-screen placeholder with a count, FlatList, reusable cards and empty state. A typed FavouritesStack returns Details back to the saved list. AI updated the existing static card test for the changed wrapper and added 29 reducer/storage/listener/integration/static-component tests, including a fresh Redux store restoring JSON through mocked AsyncStorage. Existing authentication/discovery tests were preserved.

AI updated README with implementation inventory, architecture, heart/restoration flows, concept explanations, 22 evaluation questions, offline/storage limits and a physical-device checklist. No notes editor, camera/gallery, photo persistence or theme bonus was implemented. Pre-existing tsconfig.json, .vscode and debug.log work is untouched and excluded from lesson commits. No push or history rewrite is performed.

Actual executed results: TypeScript passed; ESLint passed without warnings/errors; Jest passed 13 suites / 76 tests including all 47 prior tests; Expo Doctor passed 20/20. Native storage/hooks are mocked in automated tests. No device/emulator UI interaction, physical restart, native touch/navigation test, image decoding test or fresh live HTTP request was performed during this lesson. Saved metadata is local and account-specific, not encrypted/cloud-synced; tokens remain in SecureStore. The existing cold-start authentication verification still depends on network availability. The installer reported 22 moderate audit findings; no forced dependency upgrades were applied.

## Personal Notes & Photos - 12 December 2026

Before this phase, the student had already added/installed expo-image-picker ~58.0.10 and expo-file-system ~58.0.18 in uncommitted package changes. AI reused these SDK-compatible dependencies and included the observed dependency changes with the implemented feature; AI did not install them or invent their authorship. No journal source or assignment PDF was present. Existing authentication, SecureStore, RTK Query, favourites, typed navigation and theme were preserved. Unrelated tsconfig.json, .vscode and debug.log work remains untouched.

AI added journal types, selectors, Redux state, account-specific AsyncStorage validation, serialized transactional commands and hydration listeners. Journal metadata commits to Redux only after a successful save. AI implemented modern File/Directory/Paths persistent photo copies, strict owned relative paths, existence/size checks, metadata-first removal and unused-copy cleanup. Camera/gallery services handle permissions, permanent denial/settings, cancellation, asset validation and picker locking. The app config plugin sets purpose strings and disables microphone permission.

AI created the controlled local-draft NoteEditor, character/whitespace validation, save/edit/delete/discard controls and navigation draft protection. AI added multi-photo thumbnails, preview/removal/fallback UI, journal status/retry controls, Details saved-metadata fallback, Favourites previews and retained-journal management. Removing a favourite retains personal content; confirmed explicit deletion and account/photo/entry limits prevent invisible unbounded accumulation. No cloud, chatbot, notification, sharing or theme feature was added.

AI added 41 mocked service/integration tests for notes, storage, picker permissions/cancellation, persistent copy/removal/path safety, failure coordination, fresh-store restoration and stale cross-account operations. The previous 76 tests remain passing. AI updated the existing FavouriteButton test's RootState fixture for the new reducer; it did not remove prior assertions. Actual checks: TypeScript passed, ESLint passed without errors/warnings, Jest passed 17 suites / 117 tests, and Expo Doctor passed 20/20. New file BOMs were corrected instead of suppressing the lint rule.

No device/emulator UI, native camera/gallery, keyboard, photo decoding, physical restart or fresh live API/auth verification was performed. Native APIs and storage are mocked in automated tests. README records all six flows, required beginner concepts, 30 evaluation questions, precise limitations and an Android checklist. The student must perform real device verification and review the university rubric; no personal correction or manual contribution is invented. No push or history rewrite is performed.

## Persistent dark/light mode - 12 December 2026

The working tree was clean following the student's acb18e9 settings/TypeScript commit. AI audited the existing static dark theme, application screens/components, navigation and persistence; it found no partial light-mode implementation. AI retained the compulsory feature logic and preserved all 117 prior tests. No new dependency was installed or upgraded.

AI created typed semantic palettes, cached shared styles, Redux theme state/selectors, useTheme, AsyncStorage preference storage, listener middleware and accessible ThemeToggle/ThemePersistence components. Device-wide @orbit/theme survives logout/account switching. Initial hydration does not write default dark over saved light; read failures/timeouts permit app access with visible retry, writes serialize captured modes/revisions, and failed writes keep the selected UI active with retry. Later retries do not intentionally unmount the app or its draft/navigation state.

AI changed shared components/screens to read dynamic theme tokens, preserving layouts, images and local form/journal state. It added sun/moon controls beside Logout and on authentication screens, synchronized the single NavigationContainer, status bar and app-level Appearance override, themed refresh/inputs/photo modal placeholders, and retained contrast-safe text over photographs/primary buttons. App config no longer forces dark mode. Native/system appearance is still platform-dependent and requires device validation.

AI added 26 reducer/storage/listener/static-component/contrast tests, updated the existing FavouriteButton RootState fixture for the new reducer and mocked useTheme in an existing static discovery test. Existing assertions were kept. Actual executed results: TypeScript passed, ESLint passed without errors/warnings, Jest passed 21 suites / 143 tests, and Expo Doctor passed 20/20. Tests verify the intended text/button token pairs meet 4.5:1 contrast; they are not a full rendered accessibility audit.

AI updated README with the file inventory, architecture, toggle/restart flows, required concepts, 22 evaluation questions, limitations and Android checklist. No phone/emulator interaction, native system-bar/keyboard/dialog verification, fresh live API/auth requests or production export was performed in this phase. No manual contribution, personal student correction or device result is invented. Feature commits use selective staging, preserve previous history and are not pushed.

## Final submission audit - 12 December 2026

AI inspected the existing architecture, authentication, navigation, API, persistence, journal/photo flows, theme, tests, configuration and Git history. The initial working tree was clean at f75e6c9. No assignment PDF was found; actual marking criteria, minimum tests and submission rules remain unverified.

AI added runtime article/list validation, optional metadata normalization, duplicate-ID filtering and wrong-detail-ID rejection with nine regression cases. It changed the journal test to use Testing Library's environment-aware act wrapper, expanded environment/coverage/debug ignore rules and removed debug.log from tracking while retaining the local file. No dependency or UI layout was changed.

AI ran TypeScript, ESLint, Jest/coverage, Expo Doctor, SDK compatibility and Android Hermes export checks. Final results: 22 suites, 160 passing tests, zero failures; coverage of exercised files: statements 88.25%, branches 81.79%, functions 85.66%, lines 90.99%. The initial concurrent coverage/build run had one journal test timeout; isolated final runs passed without weakening assertions or increasing timeouts. Cache restrictions were resolved with local cache configuration; build execution and requested local commits used required filesystem permission. Live HTTP checks confirmed valid/invalid login/session and news list/detail identity; tokens were not printed or written to files.

AI replaced outdated README content and created ASSIGNMENT_AUDIT.md, TEST_REPORT.md and EVALUATION_GUIDE.md. No physical device/emulator, native camera/gallery, native storage restart or signed build installation was tested. No student contribution, personal correction/reflection, screenshot or grade is invented. The student must review the source, obtain the rubric, complete device checks and supply personal submission materials. No remote push or history rewrite occurred. Earlier entries are historical phase records; current implementation and results are described in the final reports.