# Orbit assignment compliance audit

Date: 12 December 2026. Assignment: IN3210 Assignment 2; Space & Science; Personal Notes & Photos.

No assignment PDF was found among project files (excluding dependencies and Git internals). The actual rubric, marking breakdown, minimum test count, bonus rules, Git minimums and submission format are **UNVERIFIED**. No marks or grade are predicted. This checklist uses the supplied request; obtain the PDF before submission. Typed React Navigation was retained as explicitly requested; the general AGENTS.md preference for Expo Router differs from that request.

PASS means supported by an executed automated or HTTP check, within the evidence stated. PARTIAL means implementation exists but some required behavior remains untested. UNVERIFIED means unavailable evidence. Mocks never establish native-device correctness. Criterion labels below refer to prompt sections, not invented university marking categories.

| Requirement / prompt criterion | Status | Source and verification evidence | Remaining limitation / manual check |
| --- | --- | --- | --- |
| Actual compulsory/domain/twist rubric, marks (§1) | UNVERIFIED | No project PDF found | Obtain and reconcile every rubric item |
| TypeScript, Expo, Redux Toolkit (§2,6) | PASS | package.json; src/store/store.ts; typecheck, Doctor, Android export | Device runtime still required |
| Typed hooks, pure serializable reducers (§6) | PASS | store/hooks.ts; auth/favourites/notes/theme slices; reducer and integration tests | Redux Toolkit uses Immer draft updates |
| Secure tokens excluded from Redux (§3,11) | PASS | authSlice whitelist tests; authSession tests; tokenStorage tests | Tokens exist transiently in API/session function memory |
| Valid/invalid login (§3) | PASS | authApi/authSession tests; live HTTP 200/400 | Rendered login interaction not exercised |
| Empty/whitespace inputs, registration email/password confirmation (§3) | PASS | auth/utils/validation.ts and validation tests | Native keyboard/form behavior manual |
| Duplicate submission, password visibility, disabled/loading UI (§3) | PARTIAL | LoginScreen/RegisterScreen refs; AppInput/AppButton inspected | Rapid tapping, visibility toggles and screen readers manual |
| Simulated registration and success flow (§3) | PARTIAL | registerUser request tests; RegisterScreen replaces Login; disclosure on both screens | Fresh live registration and full UI flow NOT RUN |
| Network/API errors and 15-second HTTP timeout (§3) | PASS | authApi tests; authSession temporary error tests | Native connectivity transitions manual |
| Secure saving, logout failures, restoration and invalid sessions (§3) | PASS | authSession/tokenStorage tests; live /auth/me 200 and invalid token 401 | Real SecureStore/relaunch NOT RUN |
| Account switching (§3,7,8) | PASS | favouritesPersistence and notesIntegration tests, including A→B→A | Physical account switch manual |
| Separate auth/protected flows and unauthorized access (§4) | PARTIAL | RootNavigator verifies startup then conditionally mounts stacks | Hardware Back, logout stack removal and real restart manual |
| Login/Register navigation and successful login to Home (§4) | PARTIAL | AuthStack and screens inspected; typecheck | Rendered auth flow NOT RUN |
| Home/Favourites tabs, Details ID params, notes route (§4) | PASS | navigation/types.ts; notesNavigation mounted real navigators; API ID tests | Device gestures/back and header warnings manual |
| Real news endpoints, reducer, middleware (§5,6) | PASS | spaceAPI.ts; store.ts; query tests; live list/detail 200 with matching ID | API availability can change |
| Runtime API validation (§5,11) | PASS | parseArticle/parseArticles tests; mismatched detail rejected, duplicate IDs removed | No hardcoded news fallback used |
| List/card fields, empty/error/retry states (§5) | PASS | discovery component/query tests | Visual layout and remote image decoding manual |
| Pull refresh, pagination, broken image fallback (§5) | PARTIAL | HomeScreen, ArticleImage inspected; typed Android export | Real gestures, bad image URL and offline refresh manual |
| Original article link safety (§5,11) | PASS | safeArticleUrl tests accept only HTTP(S); Details catches Linking failure | Native browser opening manual |
| Add/remove/deduplicate favourites and synchronized hearts (§7) | PASS | favouritesSlice and FavouriteButton tests | Native tapping manual |
| Hydration before edits, account-scoped persistence, ordered writes (§7) | PASS | favouritesStorage/Persistence/Integration tests | Actual disk restart manual |
| Read/write failure and retry (§7) | PASS | favouritesPersistence tests preserve stored data and retry latest snapshot | A permanently hung native write can stall its queue |
| Removing favourite retains notes (§7,8) | PASS | notesIntegration retention test; RetainedNotes inspected | Retained notes re-save/delete flow on device |
| Visible Add/Edit Note & Photos for every saved card (§8) | PASS | active FavouritesScreen→NotesPreview; mounted notesNavigation dark/light tests | Physical screen clipping/scrolling manual |
| Create/view/edit/save/delete note; empty/max length (§8) | PASS | mounted editor CRUD; validNote/storage tests; maxLength=1000 | Native keyboard, unsaved-draft alerts manual |
| Camera/gallery, multiple photos, preview/removal (§8) | PARTIAL | mounted photo controls and mocked metadata; photoPicker tests | Real camera/gallery/decoding NOT RUN; up to four added individually |
| Granted/denied/permanent permission, cancellation (§8) | PASS | photoPicker.test.ts mocks branch behavior; Settings action inspected | Actual permission dialogs and Settings manual |
| Durable owned copies, missing files, copy/deletion failure (§8) | PASS | photoStorage tests; Paths.document and relative path validation | Real FileSystem persistence NOT RUN |
| Metadata only, safe deletion of app copies (§8,11) | PASS | photoPaths and photoStorage traversal/account tests; base64:false | No original gallery URI is stored for deletion |
| Notes storage failure, stale async operations, account isolation (§8,11) | PASS | notesIntegration tests include delayed picker/copy/save/account transitions | Hung native operations can block queued work |
| Theme toggle, persistence/logout, invalid values/failures (§9) | PASS | themeSlice/Storage/Persistence tests; contrast tests | Device restart manual |
| Dynamic headers/tabs/status bar/input/notes colours (§9) | PARTIAL | centralized palettes, useTheme, navigation and ThemePersistence inspected | Native status/navigation bars and large fonts manual |
| Feather icons, labels, touch sizes, safe areas, keyboard layouts (§10) | PARTIAL | shared components/screens inspected; minimum shared controls 48–52 points | Full accessibility/layout audit requires devices |
| HTTPS, secrets/logging, unsafe any, env/cache ignores (§11) | PARTIAL | source search; SecureStore-only token persistence; .gitignore hardened | Not a full historical secret scan or security penetration test |
| Automated minimum test requirement (§12) | UNVERIFIED | Actual rubric unavailable; see TEST_REPORT.md for executed counts | Compare against university minimum |
| Meaningful mocks and regression tests (§12,14) | PASS | auth, API, favourites, notes, theme tests; rendered notes flow | Native modules remain mocked |
| Typecheck/lint/Doctor/dependency check/Android bundle (§13) | PASS | Actual commands and limitations in TEST_REPORT.md | Export is not an APK/device installation |
| README, AI attribution, audit/test/evaluation guides (§16–19) | PASS | README.md, AI_USAGE.md, ASSIGNMENT_AUDIT.md, TEST_REPORT.md, EVALUATION_GUIDE.md | Student must review and personalize required reflections |
| Meaningful Git commits, selective staging, no push (§15) | PASS | Current audit commits recorded by git log; initial tree clean | University commit-count/branch rules unknown |
| Screenshots, personal reflection, submission artefacts (§18,20) | UNVERIFIED | No final submission package verified | Student must supply device evidence, rubric-specific materials and upload |

Primary issues discovered: unchecked API response objects could reach Text/Image/FlatList; duplicated API IDs could produce duplicate keys; a detail response could carry the wrong identity; the notes test used raw React act rather than the environment-aware testing wrapper; README contained obsolete claims about pending implemented features; environment files/coverage/debug output needed broader ignore rules. Fixes preserve current UI and dependencies. Unused sampleDiscoveries.ts is not imported by production discovery; it was left untouched to avoid unrelated cleanup.

Submission blockers: missing actual rubric and physical-device verification. Follow TEST_REPORT.md's checklist; an automated PASS must not be presented as physical-device verification. Data is locally account-separated, not encrypted personal-notes storage or cloud sync. Public DummyJSON users are demo identities, not a production privacy boundary.

## Notes and four-tab enhancement addendum

Current feature names, paths, state, action prefixes, route section and theme tokens consistently use Notes. The former storage-key spelling appears only in `notesMigration.ts` and its migration tests. Earlier evidence in this report describes historical phases with current file pointers; Git history was not rewritten.

| Enhancement / requested criterion | Status | Evidence and limits |
| --- | --- | --- |
| Home, Favourites, Notes, Profile typed tabs | PASS | MainTabs/NotesStack/types; mounted Notes-to-Profile-to-Details/Favourites tests in both themes |
| Notes creation from favourite selection; existing note reuse | PASS | NotesScreen, SelectArticleScreen, NoteEditorScreen; mounted save flow |
| Shared Notes state, text/photo deletion distinction, retained editing | PASS | notesActions and notesIntegration/navigation tests; no duplicated database |
| Notes search, date/title sorting, photo/text filters | PASS | queryNotes selector tests and mounted search/filter/sort controls |
| Profile identity/statistics/appearance/logout | PARTIAL | Real saved public profile, derived counts and theme UI tested; native logout/session flows remain subject to device checks |
| Home search/categories and Favourites search | PASS | filterArticles tests; loaded-page scope/inferred-category disclosure; no fake data or extra requests |
| Current-key storage migration and photo-reference preservation | PASS | notesMigration tests cover account isolation, verification before deletion, failure/retry, idempotence, unknown dates and unchanged photo references |
| Conflicting old/new versions of the same article | PARTIAL | Fail-safe conflict error preserves both originals without overwriting newer content; explicit recovery/repair required, no in-app merge UI |
| Physical migration/persistence/camera/permission/layout | UNVERIFIED | Native services mocked; manual checklist in TEST_REPORT.md |
| APOD, space facts, extra animation | UNVERIFIED | Optional features deliberately skipped to prioritize compulsory content and reliability; not claimed implemented |
| Actual assignment marking, minimum tests, bonus/submission rules | UNVERIFIED | PDF still unavailable; product enhancements do not establish rubric compliance |

Fresh results: 26 suites / 184 tests, zero failures; typecheck/lint passed; Doctor 20/20; dependency compatibility passed. Coverage is for exercised files, detailed in TEST_REPORT.md. No dependencies or new image assets were installed. Record actual device outcomes before submission.
