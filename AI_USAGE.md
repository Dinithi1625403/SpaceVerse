# AI-assisted development record

Application: Orbit. Assignment: IN3210 Mobile Applications Development Assignment 2. Updated 12 December 2026.

This record separates evidence from personal reflection. Current source and Git history establish implementation changes, not who typed every earlier line. Historical notes are attributed as historical records, not independently verified student experiences. The actual assignment requirements/AI rules were supplied in chat on 12 December 2026; earlier references to an unavailable rubric describe the audit's historical information gap.

## Tools and evidence

**Confirmed in this conversation:** OpenAI Codex (through ChatGPT/API development tools) inspected local files/history, proposed and edited code/documentation, ran terminal checks, and consulted official Expo/DummyJSON documentation. Terminal tools included npm, TypeScript, ESLint, Jest, Expo CLI/Doctor and Git. They are verification/development tools, not additional AI models. The exact model/version for every historical phase is not established. No other AI product is confirmed by available evidence.

Evidence sources: this conversation's audit and documentation requests; existing phase notes in the earlier AI_USAGE.md (retained in Git history); current source/tests; package files; Git commits; TEST_REPORT.md; and ignored local test logs/JSON. The student must add any other tools they actually used. Git author names alone do not prove manual versus AI authorship.

## Major prompts and development phases

Two exact excerpts are available from attached requests in this conversation:

- Final audit: “conduct a complete assignment compliance audit, identify missing functionality, fix existing bugs, improve reliability and prepare the application for submission.” The request prioritized compulsory notes/photos, reliability, tests and accurate evidence.
- Submission documentation: “Prepare complete, professional and accurate submission documentation.” It requested README/AI disclosure, real screenshot organization, a short demo script, final checklist, quality checks and local commits without automatic push.

The earlier phase requests below are **summaries reconstructed from repository records**, not verbatim prompt transcripts. Original wording/model details are unavailable here; do not present the summaries as exact quotations.

| Phase | Request summary and recorded AI assistance | Evidence / limits |
| --- | --- | --- |
| Initial auth/UI audit | Connect the existing app foundations; add validation/registration/password toggles, session restoration/retry, logout, shared controls and test tooling | Earlier record reports App returned null, import casing was wrong and login logging was removed. Existing login/storage/navigation foundations were observed, but per-line authorship is not independently proven |
| Redux authentication | Complete store/hooks/auth slice and migrate profile readers from AuthContext to typed Redux selectors/actions | Current authSlice, store and authSession; history includes prior foundations. Tokens excluded from Redux; earlier empty student-created files are reported by historical notes |
| Live news / RTK Query | Implement typed real list/detail service, Home refresh/pagination, Details fetching by ID, API registration and fallback/error states | discovery source/tests; earlier record reports CommonJS mappings and expo-asset correction required by test/runtime resolution |
| Persistent favourites | Implement account-keyed collection, shared heart controls, hydration, queued persistence/retry and Favourites stack | favourites source/tests; historical record reports SDK-compatible AsyncStorage installation and 29 added tests |
| Personal Notes & Photos | Add notes state/storage, note editor, camera/gallery, durable owned copies, safe cleanup, account isolation and tests | notes source/tests, app config; earlier record says FileSystem/ImagePicker dependencies were already present and reused, so their initial installation is not attributed to AI |
| Theme | Add centralized dark/light palettes, preference state/storage, controls, appearance integration and tests | theme source, ThemePersistence and ThemeToggle; prior record reports no dependency installation for this phase |
| Notes visibility | Make notes controls reachable from the active Favourites/Details flow and exercise real mounted navigators | 49ff8b2 visibility fix; ae3ab43 direct access; f75e6c9 integration tests |
| Final audit | Harden API response parsing/identity, fix test environment usage, review ignores and document compliance/test/evaluation evidence | 83eddec, 91edd8f, f399240; the previous user request and tool results are directly available |
| Submission documentation | Expand README, organize screenshot destinations, write demo/checklist, consolidate this disclosure and rerun checks | This documentation phase changes no application code or dependencies; screenshot/device/reflection work remains pending |

## Suggestions accepted and trade-offs to review

AI-assisted suggestions reflected in the source include separating secure session services from Redux, ID-based typed navigation, RTK Query server-state management, account-specific metadata keys, queued storage writes/session version checks, persistent app-owned photo copies, metadata-first file removal and centralized theme tokens. They improve testability and reduce stale writes/unsafe deletion, but add queue/rollback logic and do not provide cloud sync or production account privacy. Read the three design decisions in README and explain them yourself.

AI also recommended explicit DummyJSON registration disclosure, preserving tokens after temporary network failure, refusing unsupported photo formats, retrying storage errors, and distinguishing mocked checks from real device evidence. No automatic grading claim or simulated screenshot was accepted.

## Corrections and limitations actually recorded

- The early AuthContext implementation was later replaced with the requested Redux architecture; current code uses authSlice and authSession. Historical references to pending Redux/API/favourites/notes/theme are superseded by current source.
- Test/runtime resolution required Jest-only CommonJS mappings for Immer/react-redux; the earlier record reports adding compatible expo-asset after expo-font import resolution failed. These are historical recorded corrections, not claimed personal student fixes.
- Existing notes visibility problems led to direct saved-card access and a notes-first Details route. Mounted tests demonstrate the editor appears despite failed article fetching or slow photo cleanup.
- The final audit found API types did not validate network JSON. AI added runtime article/list parsers, optional-field normalization, duplicate-ID filtering and wrong-detail-ID rejection, with nine regression cases (83eddec).
- The notes integration test imported raw React act and emitted environment warnings. AI replaced it with Testing Library's wrapper (91edd8f); no assertions were weakened or timeouts raised.
- One initial 5-second notes timeout occurred during concurrent coverage/build work. Subsequent isolated runs passed; this does not establish the precise timeout cause. Cache writes and Hermes execution initially hit sandbox permissions; project-local cache configuration and required execution permission allowed checks to finish.
- README accumulated obsolete pending-feature statements. The audit replaced them; this phase adds missing diagram, screenshot plan, design decisions and explicit submission steps. This record is reorganized as valid UTF-8 because the earlier file contained legacy mixed encoding.

No physical Android/iOS device, emulator UI, native camera/gallery permission dialog, native storage relaunch, screen-reader/layout review or signed build installation has been performed by AI in this conversation. Public GitHub visibility could not be confirmed. The PDF, final video/screenshots and personal reflection remain unavailable. A bounded tracked-text credential-pattern scan is not a full security or Git-history audit.

## Actual verification evidence

Historical totals below are from the previous repository record, not fresh reruns of every old commit:

| Historical phase | Recorded Jest result |
| --- | --- |
| Initial auth audit | 3 suites / 15 tests |
| Redux auth | 5 suites / 34 tests |
| RTK Query | 8 suites / 47 tests |
| Favourites | 13 suites / 76 tests |
| Notes | 17 suites / 117 tests |
| Theme | 21 suites / 143 tests |

**Directly observed final audit:** 22 suites / 160 passed, zero failures; TypeScript/ESLint passed; Expo Doctor 20/20; SDK compatibility passed; Android Hermes export succeeded (1026 modules, 2.9 MB bundle). Coverage: statements 88.25%, branches 81.79%, functions 85.66%, lines 90.99% of files exercised by Jest, not whole-source coverage. Live valid/invalid login/session and news list/detail-ID checks succeeded without printing tokens. Full command/initial-failure details are in TEST_REPORT.md.

**Fresh documentation-phase checks:** TypeScript and ESLint passed; Jest passed 22 suites / 160 tests; Expo Doctor passed 20/20 using local npm cache and EXPO_NO_CACHE=1. Coverage, live HTTP and Android export were not repeated for documentation-only changes. Native APIs remain mocked in automated tests.

## Technical lessons supported by the code — student reflection pending

These are observations the student can evaluate, not a claim about personal learning:

- TypeScript response interfaces cannot replace validation of unknown network JSON.
- Secure token persistence must succeed before authenticating the UI; a network error does not prove token expiration.
- Account IDs alone do not reject obsolete A-to-B-to-A completions; session versions and captured snapshots matter.
- File metadata and image bytes have different lifecycles; persist metadata before deleting app-owned files.
- A passing mocked camera/storage test does not establish real Android permissions or restart persistence.
- AI-generated documentation can become stale and must be checked against current source and executed results.

## Student-owned sections — complete honestly before submission

1. **Tools I actually used:** add any AI products outside this confirmed Codex conversation, their purpose and model/version only if known.
2. **My actual contribution:** identify specific files/functions/commits you wrote or materially reviewed, and what evidence supports the distinction from AI assistance. Do not attribute earlier uncommitted work from inference alone.
3. **My correction/change case:** review the evidenced student-directed Notes naming change below and explain the reason in your own words. No manually typed student code fix or personally performed test is claimed. Add another case only if it actually happened.
4. **What I learned:** explain two or three concepts in your own words and name the relevant Orbit functions; do not submit the technical observations above as a fabricated personal experience.
5. **My verification:** enter actual phone model/OS/client, test date, outcomes and remaining failures after completing the checklist; currently NOT RUN.
6. **Critical evaluation:** explain one benefit and one limitation of AI assistance you actually experienced, and how you checked output independently.
7. **Policy review:** check the actual university AI-disclosure requirements and ensure this record and any required prompt appendix comply.

No personal reflection, student correction, manual contribution, screenshot or grade has been invented. Local commits preserve history and nothing is automatically pushed.

## UI refinement phase — 12 December 2026

The user explicitly requested a visual redesign while preserving all existing functionality. AI inspected active screens/shared components/navigation/theme tokens and consulted Expo SDK 58, React Native 0.88 style/interaction documentation and the existing NASA Saturn asset source/usage guidelines. It modified presentation in the theme, shared controls, authentication screens, discovery cards/Home/Details, Favourites, notes/photo components and navigator styling. Business reducers, session/API/storage services, routes and dependencies were unchanged. Existing artwork was reused; no generated screenshots, fake articles, heavy animations or extra native libraries were added. Native React Native backgroundImage gradients have solid-colour fallbacks.

AI added six rendered control regressions across dark/light modes and extended existing contrast assertions to the notes surface. A new test initially used a matcher absent from the installed testing library; AI replaced that new assertion with its supported equivalent. All existing assertions/tests were retained. Actual final checks: TypeScript and ESLint passed; 23 suites / 166 tests passed; Expo Doctor 20/20. Coverage, live HTTP and Android export were not rerun in this phase. Test modules mock native behavior; no phone/emulator or visual screenshot inspection was performed. Final layout, large fonts, keyboard, camera permissions and physical persistence still need the checklist in TEST_REPORT.md. No personal student review or device result is invented.

## Notes naming and four-tab product enhancement — 12 December 2026

The user explicitly requested the official Notes name internally/externally, safe migration, four typed tabs, a dedicated Notes list/editor, Profile with real statistics and functional discovery search/filtering. AI reused the existing feature transactions, metadata schema, file services, auth gate and theme instead of creating another personal-content database. It renamed the feature folder/files/identifiers, Redux key/action prefixes, route section, theme token and current documentation. The old storage-key spelling remains only in isolated migration code/tests and the historical rename ledger in TEST_REPORT.md. Git history was preserved; historical entries in this document now use current feature/file terminology for readability.

AI implemented account-queued migration: validate current/legacy metadata, merge disjoint entries, write the new key, read back and verify, then remove old metadata. Existing orbit-photos files/references were not renamed or deleted by migration. Missing historical update dates use an unknown sentinel. Conflicting versions of the same article preserve both originals and show a recovery error; there is no in-app conflict merging. This is an explicit limitation, not a claim of automatic conflict resolution.

AI added NotesScreen, SelectArticleScreen, NoteEditorScreen, NoteCard, photo previews, derived search/sort/filter/statistics selectors, NotesStack, ProfileScreen, shared SearchBar/FilterChip/StatCard, Home loaded-page debounced search/inferred keyword categories/profile shortcut and Favourites search. It allowed existing retained content to be edited without re-favouriting and kept text-only deletion separate from full content removal. Profile uses actual minimal saved identity/initials and app version; it does not fabricate missing email/avatar information.

Real corrections: Windows initially blocked the directory rename; exact in-workspace paths were checked and required rename permission used. Two new FlatList empty-state props needed undefined rather than null under installed types. The first migrated storage test failed because its existing native mock lacked removeItem; AI added the missing mock without weakening assertions. Two duplicate-import lint warnings were fixed. All 166 previous tests remain; 18 meaningful migration/selector/search/retained-edit/mounted integration tests were added.

Actual final evidence: TypeScript/lint passed; 26 suites / 184 tests, zero failures; coverage statements 87.91%, branches 81.25%, functions 84.38%, lines 90.96% of exercised files; Expo Doctor 20/20; SDK compatibility passed; Android Hermes export passed, 1039 modules/2.9 MB. Native APIs remain mocked in automated tests. No physical phone/emulator, real native migration/restart, camera/gallery, screenshot capture or new live HTTP checks were performed. No dependency/image downloads or new API credentials were added. Optional APOD/facts/extra animation were skipped. Documentation/demo/evaluation guidance were updated; no personal reflection, student contribution, grade or successful university submission is invented.

## Actual student-directed change to AI output

**Evidence:** the earlier AI-assisted implementation used “Journal” as the feature name in the interface, feature folder, Redux state and storage key. The student then explicitly instructed: “Use Notes as the official feature name throughout the entire Orbit application, including the internal source code” and “Do not use Journal as a feature name anywhere in the active codebase.”

**What changed and why:** the student changed the naming requirement to make Notes the consistent official feature name across interface and implementation. They also required safe migration rather than deleting existing saved content. AI applied that direction by renaming the folder/modules/types, Redux references, routes, messages and current documentation, and adding verified account-specific migration to the new Notes storage key. Neutral photograph paths were preserved.

**Who did what:** this was a student-directed correction/change implemented with AI assistance. It is not described as a code patch manually typed by the student, a bug they independently diagnosed, or a personally executed device test. The student later said they did not remember another personal correction; none has been invented.

**Actual verification:** AI ran TypeScript, ESLint, migration/selector/component/integration tests and Android export. The complete current suite passed 184 tests in 26 suites; the active source scan retained the former spelling only in isolated migration code/tests. Native camera/storage/restart verification still requires the student's Android device. See TEST_REPORT.md for exact evidence and limitations.

**Student review required:** read notesSlice.ts, notesStorage.ts, notesMigration.ts and the rename ledger; confirm this account matches your instruction, then explain the naming/data-preservation decision in your own words. This record deliberately does not fabricate a more impressive personal coding experience. The university evaluator determines whether the disclosed change case meets its expectations.
