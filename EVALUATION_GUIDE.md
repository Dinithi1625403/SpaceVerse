# Orbit evaluation guide

Use this to explain the code you have reviewed. Do not claim authorship, device tests or personal decisions you cannot substantiate. The actual assignment requirements/marking table were supplied in chat: the video must be ≤3 minutes, with about 1 minute app flow and 2 minutes voice-narrated code/technical explanation. A local PDF remains unavailable.

```mermaid
flowchart TD
  App[App.tsx: Redux and safe areas] --> Theme[ThemePersistence]
  Theme --> Root[RootNavigator: verify SecureStore session]
  Root --> Auth[AuthStack: Login / Register]
  Root --> Tabs[MainTabs]
  Tabs --> Home[HomeStack: Home / Details]
  Tabs --> Fav[FavouritesStack: FavouritesList / Details]
  Tabs --> List[NotesStack: NotesList / AddNote / NoteEditor / Details]
  Tabs --> Profile[Profile: real profile / statistics / appearance / logout]
  Home --> API[RTK Query: Spaceflight News]
  Fav --> Notes[NotesSection: NoteEditor / PhotoAttachments]
  Notes --> Commands[changeNotes serialized transaction]
  List --> Notes
  Profile --> Stats[selectNotesStats: derived counts]
  Commands --> Meta[Account-specific AsyncStorage metadata]
  Commands --> Files[FileSystem document directory]
  Commands --> Picker[ImagePicker camera / gallery]
```

`index.ts` registers `App`; `App.tsx` supplies Redux and safe area context. `src/navigation` contains typed stack/tab navigators. `src/components` contains reusable controls. `src/features/auth`, `discovery`, `favourites`, and `notes` separate domain UI/state/services. `src/store` configures middleware and typed hooks. `src/theme` contains palettes, shared styles and preference persistence. Tests are colocated beside implementation. `assets` holds bundled artwork/icons; generated exports and coverage are ignored.

| Feature | Exact file and functions to understand | Data flow / error handling |
| --- | --- | --- |
| Login | src/features/auth/screens/LoginScreen.tsx: handleLogin; utils/validation.ts: validateLogin | Local controlled inputs → validation → signInSession → profile action; ref blocks duplicate requests |
| Auth requests | src/features/auth/services/authApi.ts: request, loginUser, getCurrentUser, registerUser | HTTPS and AbortController timeout; checks HTTP status and user response; registration is simulated |
| Session | src/features/auth/services/authSession.ts: signInSession, restoreSession, signOutSession | Token saved before profile is returned; 401/403 removes token; network failure preserves it |
| Secure token | src/features/auth/services/tokenStorage.ts: saveToken/getToken/removeToken | SecureStore only; storage failures become actionable errors |
| Navigation | src/navigation/RootNavigator.tsx: restore/retry; types.ts: route lists | Startup gate → guest or authenticated tree; Details receives id and optional section |
| Shared state | src/store/store.ts: configureStore; hooks.ts: useAppDispatch/useAppSelector | auth profile, favourites, notes, theme and spaceApi reducer; listeners plus API middleware |
| News | src/features/discovery/services/spaceAPI.ts: spaceApi, parseArticle, parseArticles | Home query by offset; Details query by ID; cache/request states belong to RTK Query |
| Discovery UI | src/features/discovery/screens/HomeScreen.tsx; DetailsScreen.tsx: openOriginal | Refresh/refetch, pagination; Details uses saved metadata if remote service fails |
| Favourites | src/features/favourites/favouritesSlice.ts: toggleFavourite/restoreFavourites; services/favouritesPersistence.ts: createFavouritesPersistence | Edit after hydration → immutable snapshot → queued account-keyed write → revision acknowledgement |
| Notes access | src/features/favourites/screens/FavouritesScreen.tsx; notes/components/NotesPreview.tsx and NotesSection.tsx | Card action navigates with section:'notes'; Details puts editor before long article content |
| Notes | src/features/notes/components/NoteEditor.tsx: save/discardDraft; services/notesActions.ts: changeNotes | Local draft → validated thunk → durable metadata → fulfilled reducer; usePreventRemove protects unsaved edits |
| Photos | src/features/notes/services/photoPicker.ts: photoPicker.pick/selectedPhoto | Permission for camera; system gallery selection; cancel returns null; format and size validation |
| Owned files | src/features/notes/services/photoStorage.ts: copy/remove/cleanup/resolvePhotoUri; photoPaths.ts: validPhotoPath | Selected cache file → document directory copy; store relative reference; commit metadata before deleting unreferenced copies |
| Notes persistence | src/features/notes/services/notesServices.ts: createNotesServices; notesPersistence.ts: createNotesPersistence; notesStorage.ts: validateNotes | Serialized queue, account/version checks, metadata hydration before cleanup; bad stored data preserved |
| Theme | src/theme/themeSlice.ts; themePersistence.ts: createThemePersistence; themeStorage.ts: loadTheme/saveTheme; useTheme.ts | Device-wide dark/light preference; failures permit app use with retry; queued revisions avoid out-of-order saves |
| Testing | src/features/notes/notesNavigation.test.tsx: openFavourites/makeStore; service *.test.ts | Render real navigators/screens with mocked native services; service tests use injected storage/picker/files and deferred promises |

Important hooks: `useState` keeps forms/drafts/loading local; `useRef` blocks immediate duplicate submission and holds ScrollView/mounted refs; `useEffect` starts restoration and synchronizes appearance; `useCallback` stabilizes restore; `useMemo` builds the navigation theme; typed selectors subscribe to shared state. RTK Query hooks expose currentData/loading/fetching/error/refetch. Route types and `SpaceArticle`, `AuthUser`, `NoteEntry`, `PhotoAttachment`, `NoteTarget`, and discriminated `NotesChange` document allowed values. Runtime parsing remains necessary because TypeScript cannot validate network JSON.

## Likely questions and short answers

1. **What is Orbit?** A space-news discovery app with account-specific favourites, personal notes/photos and persistent themes.
2. **What is the compulsory twist?** Personal Notes & Photos attached to saved articles.
3. **Where does the app start?** index.ts registers App.tsx.
4. **Why Expo?** It supplies the project runtime, tooling and native modules used here.
5. **Which SDK is installed?** package.json declares Expo ~58.1.3; use SDK 58 docs.
6. **What does TypeScript provide?** Compile-time checks for component props, route params and application state.
7. **Does TypeScript validate API JSON?** No; parseArticle and parseArticles check runtime data.
8. **Why Redux Toolkit?** It provides shared state, reducers, middleware and async action tooling.
9. **What belongs in Redux?** Shared profile, favourites, notes metadata, theme and API cache.
10. **What stays local?** Password inputs, draft text, visibility and temporary screen feedback.
11. **Are tokens in Redux?** No; authSlice whitelists only id, username and firstName.
12. **Where is the access token persisted?** Expo SecureStore via tokenStorage.ts.
13. **Why not AsyncStorage for tokens?** AsyncStorage is the ordinary metadata store, not the encrypted credential store chosen here.
14. **How does login work?** Validate → loginUser → securely save token → dispatch public profile.
15. **How are repeated submissions blocked?** A ref changes synchronously before loading state rerenders.
16. **Does registration create a permanent user?** No; DummyJSON simulates user creation and the UI explains this.
17. **What happens on launch?** RootNavigator waits for SecureStore and /auth/me verification.
18. **What if startup is offline?** Keep the token and show Retry; offline does not prove expiration.
19. **What if the token is invalid?** HTTP 401/403 triggers removal and returns to the guest flow.
20. **Is refresh implemented?** No; expired sessions require signing in again.
21. **What happens on logout storage failure?** The current profile remains so logout can be retried.
22. **Why conditional navigators?** Changing authentication state unmounts the other navigation tree.
23. **Why pass article IDs?** Small typed route params avoid copying stale article objects.
24. **What is RTK Query?** Redux Toolkit's fetching and cache layer for server state.
25. **Where is the real API URL?** spaceAPI.ts uses https://api.spaceflightnewsapi.net/v4/.
26. **What does middleware do here?** It runs API requests and asynchronous persistence side effects.
27. **Why keep reducers pure?** Predictable state changes are easier to test and reason about.
28. **Can slice reducers appear to mutate state?** Yes; Toolkit's Immer produces immutable updates from draft changes.
29. **What is hydration?** Loading saved data into memory before edits are permitted.
30. **Why queue storage writes?** An older slow write must not overwrite a newer choice.
31. **How are accounts separated?** Storage keys and photo directories include user IDs; session versions reject stale results.
32. **What is a session version?** A counter identifying an account/hydration generation, including A→B→A transitions.
33. **What happens when a favourite is removed?** Notes/photos remain accessible through retained notes.
34. **Where do I add a note?** Notes → Add Note → select a favourite → NoteEditor; Favourites/Details also access the same saved data.
35. **How long may notes be?** Up to 1000 characters; whitespace-only saves are rejected.
36. **Where are photos stored?** Application document storage under orbit-photos/user-ID/article-ID/.
37. **Why copy picker images?** Picker URIs can point to temporary cache files.
38. **Does deleting an attachment delete the gallery original?** No; deletion accepts only validated application-owned paths.
39. **Are images stored as Base64?** No; metadata contains a relative file reference, ID and timestamp.
40. **What happens if permission is denied?** Explain the camera requirement; gallery remains available; permanent denial offers Settings.
41. **How many photos can be attached?** Four per article, 40 per account, each at most 8 MB.
42. **Why save metadata before deleting files?** A failed metadata save must not destroy an attachment still referenced by saved data.
43. **How is a missing image handled?** Article images have a bundled fallback; personal photos show an unavailable state.
44. **How does theme persistence work?** Redux changes the active palette and a listener queues the AsyncStorage preference write.
45. **Does logout reset the theme?** No; it is device-wide.
46. **What if theme storage fails?** App access continues with a visible error and retry.
47. **What do automated tests prove?** The assertions for mocked services, reducers and rendered flows, within their test environment.
48. **What do they not prove?** Actual native permissions, camera capture, file persistence, device layout or physical restart.
49. **How are errors displayed?** Form feedback, ArticleState retry panels and persistence status components.
50. **Is Android export an installed app test?** No; it verifies bundling and Hermes compilation, not an APK installation.

## Practical live coding exercises

Run typecheck/lint and the relevant test after each exercise. These are practice instructions, not changes already made.

1. **Change the note limit.** Update NOTE_LIMIT in notes/notesTypes.ts; NoteEditor and storage validation use it. Adjust limit assertions in notesStorage.test.ts and check persisted-data compatibility before lowering it.
2. **Add a reset-to-dark action.** Dispatch existing setTheme('dark') from a labelled AppButton. Test persistence with themePersistence.test.ts; do not write AsyncStorage directly in a reducer.
3. **Change the news page size.** Edit ARTICLE_PAGE_SIZE in spaceAPI.ts; update the URL assertion in spaceAPI.test.ts. Home pagination uses the same constant.
4. **Add a clear validation hint.** Update validateRegistration in auth/utils/validation.ts and add a valid/invalid test case. RegisterScreen already renders field errors.
5. **Add a safe article metadata field.** Extend SpaceArticle, parseArticle's whitelist and favouritesStorage's whitelist; add roundtrip tests. Never copy arbitrary server fields into persisted metadata.
6. **Show a note count.** Select the number of notes entries with nonempty note text in FavouritesScreen and render Text in its header; ensure no mutation in the selector.
7. **Improve an error message.** Edit an ArticleState message in DetailsScreen, retain its retry callback and verify the rendered error test.
8. **Add an API malformed-list case.** In spaceAPI.test.ts call parseArticles with a non-array results value; assert rejection and retain existing success tests.
9. **Change a theme colour.** Modify the semantic palette in theme/colors.ts; run ThemeToggle contrast tests and check both themes on-device.
10. **Add a photo-limit regression.** Extend notesIntegration.test.ts with an account at ACCOUNT_PHOTO_LIMIT; assert picker/copy are not called and metadata remains unchanged.
11. **Add a favourites count assertion.** Use selectFavouritesCount in favouritesSlice.test.ts before/after add/remove actions; hydrate first, reflecting real edit gating.
12. **Verify URL safety.** Add javascript:, file: and malformed URL cases in discovery/utils/article.test.ts; safeArticleUrl must continue returning undefined.

Before evaluation, complete the physical-device checklist in TEST_REPORT.md, study the exact source functions above, rehearse the two-minute technical segment in DEMO_SCRIPT.md and rewrite at least three README Key decisions in your own words. Confirm only the unspecified deadline/portal rules in the LMS; the core rubric is now known.

## Four-tab product update: exact code to study

- `src/navigation/MainTabs.tsx` registers HomeTab, FavouritesTab, NotesTab and ProfileTab. `types.ts` defines typed nested params; NotesStack registers NotesList, AddNote, NoteEditor and Details. Profile remains inside the authenticated tree.
- `src/features/notes/screens/NotesScreen.tsx` uses useState for temporary query/sort/filter, useMemo for the visible list and FlatList for saved entries. Conditional rendering distinguishes restoring/error/empty/no-results states. Add Note opens `SelectArticleScreen`, then `NoteEditorScreen` reuses NoteEditor/PhotoAttachments through NotesSection.
- `notesSlice.ts` contains pure saved-content state changes. `changeNotes` in `services/notesActions.ts` coordinates I/O; dispatch triggers pending/fulfilled/rejected actions. Reducers do not access storage. Local editor draft text becomes saved Redux state only after persistence succeeds.
- `notesSelectors.ts`: selectNoteByArticleId reads one article, selectNoteEntries excludes empty records, selectNotesStats counts text notes/photos/articles, queryNotes returns a filtered/sorted copy. Derived statistics are not a second stored counter; they recompute when saved entries change.
- `services/notesMigration.ts`: migrateNotesStorage validates old/new account keys, merges disjoint records, writes/reads back the new copy then removes old metadata. Differing records for the same article stop with an explicit conflict and preserve both originals for recovery. File paths remain unchanged. `notesStorage.ts` validates metadata, including account-owned photo paths.
- `src/features/discovery/utils/search.ts`: filterArticles matches title/summary/source and documented keyword patterns. Home debounces search by 250 ms in useEffect and cancels the timer on change/unmount. Categories/search apply only to the loaded page. Favourites reuses the helper without categories.
- `src/features/profile/screens/ProfileScreen.tsx` reads the real minimal auth profile and Redux-derived counts after hydration; app.json supplies version. Appearance dispatches setTheme, and the shared LogoutButton performs confirmed secure deletion before clearing auth state.

Important terminology: an **action** describes a change; **dispatch** sends it to the store; a **reducer** calculates state; a **slice** groups related reducers/actions; a **selector** reads/derives data. useState holds temporary UI choices, useEffect synchronizes timers/side effects, FlatList virtualizes list items, and conditional rendering chooses appropriate UI from state. One note/photo entry is keyed by article ID within the active account.

51. **Why a dedicated Notes tab?** It makes personal content directly discoverable and editable without going through the news feed.
52. **How is duplicate content prevented?** There is one saved entry per article ID; selecting an existing favourite opens its existing entry.
53. **What counts as a personal note?** An entry with nonempty text; a photo-only entry counts toward content articles/photos but not text-note count.
54. **How does search scope differ?** Home searches the loaded news page; Favourites searches its saved collection; Notes searches saved text and article titles.
55. **Are categories supplied by the API?** No; local keyword patterns infer them and the UI explicitly says so.
56. **Why debounce Home search?** Wait 250 ms for typing to settle; it does not send extra API requests.
57. **Does sorting mutate Redux?** No; queryNotes filters to a new array and sorts that copy.
58. **What happens if an old note has no update date?** It uses an unknown-date sentinel, displays date unavailable and sorts safely.
59. **When is old metadata deleted?** Only after the new account-scoped copy is validated and read back exactly.
60. **What if storage contains conflicting versions?** Both are preserved and editing is blocked with a recovery error; there is no automatic winner or in-app conflict-merging UI.
61. **Are photo files moved by this rename?** No; existing orbit-photos paths are neutral and remain valid.
62. **Does Delete Note erase photos?** No; deleteNote clears text. removePhoto removes one attachment; deleteEntry is a separate confirmed full-content deletion.
63. **How are Notes, Details and Favourites synchronized?** They select the same state.notes records and dispatch the same changeNotes transaction.
64. **Can retained notes be edited after unfavouriting?** Yes, existing content remains editable in Notes; creating new content still requires a favourite.
65. **Where is an email/avatar in Profile?** The current saved auth profile contains only ID, username and first name, so Profile uses real initials and does not invent missing fields.

Additional practical exercises:

13. **Add a Notes filter.** Extend NotesFilter/queryNotes in notesSelectors.ts, add a chip in NotesScreen and a fixture/assertion in notesSelectors.test.ts.
14. **Change a category pattern.** Edit the specific regex in discovery/utils/search.ts and add a positive/negative search.test.ts case. Keep the inferred/local-scope disclosure.
15. **Add a derived statistic.** Extend selectNotesStats and render a StatCard in ProfileScreen; test account reset and avoid a new mutable counter.
16. **Simulate migration failure.** In notesMigration.test.ts make setItem reject once; assert the old key remains and a retry succeeds. Never test by deleting real phone content.
17. **Exercise synchronization.** Extend notesNavigation.test.ts to edit in Details then inspect the Notes card/Profile statistic with the same Redux store, preserving its native mocks.
