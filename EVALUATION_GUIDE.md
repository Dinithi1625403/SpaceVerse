# Orbit evaluation guide

Use this to explain the code you have reviewed. Do not claim authorship, device tests or personal decisions you cannot substantiate. The actual assignment PDF was unavailable.

```mermaid
flowchart TD
  App[App.tsx: Redux and safe areas] --> Theme[ThemePersistence]
  Theme --> Root[RootNavigator: verify SecureStore session]
  Root --> Auth[AuthStack: Login / Register]
  Root --> Tabs[MainTabs]
  Tabs --> Home[HomeStack: Home / Details]
  Tabs --> Fav[FavouritesStack: FavouritesList / Details]
  Home --> API[RTK Query: Spaceflight News]
  Fav --> Journal[JournalSection: NoteEditor / PhotoAttachments]
  Journal --> Commands[changeJournal serialized transaction]
  Commands --> Meta[Account-specific AsyncStorage metadata]
  Commands --> Files[FileSystem document directory]
  Commands --> Picker[ImagePicker camera / gallery]
```

`index.ts` registers `App`; `App.tsx` supplies Redux and safe area context. `src/navigation` contains typed stack/tab navigators. `src/components` contains reusable controls. `src/features/auth`, `discovery`, `favourites`, and `journal` separate domain UI/state/services. `src/store` configures middleware and typed hooks. `src/theme` contains palettes, shared styles and preference persistence. Tests are colocated beside implementation. `assets` holds bundled artwork/icons; generated exports and coverage are ignored.

| Feature | Exact file and functions to understand | Data flow / error handling |
| --- | --- | --- |
| Login | src/features/auth/screens/LoginScreen.tsx: handleLogin; utils/validation.ts: validateLogin | Local controlled inputs → validation → signInSession → profile action; ref blocks duplicate requests |
| Auth requests | src/features/auth/services/authApi.ts: request, loginUser, getCurrentUser, registerUser | HTTPS and AbortController timeout; checks HTTP status and user response; registration is simulated |
| Session | src/features/auth/services/authSession.ts: signInSession, restoreSession, signOutSession | Token saved before profile is returned; 401/403 removes token; network failure preserves it |
| Secure token | src/features/auth/services/tokenStorage.ts: saveToken/getToken/removeToken | SecureStore only; storage failures become actionable errors |
| Navigation | src/navigation/RootNavigator.tsx: restore/retry; types.ts: route lists | Startup gate → guest or authenticated tree; Details receives id and optional section |
| Shared state | src/store/store.ts: configureStore; hooks.ts: useAppDispatch/useAppSelector | auth profile, favourites, journal, theme and spaceApi reducer; listeners plus API middleware |
| News | src/features/discovery/services/spaceAPI.ts: spaceApi, parseArticle, parseArticles | Home query by offset; Details query by ID; cache/request states belong to RTK Query |
| Discovery UI | src/features/discovery/screens/HomeScreen.tsx; DetailsScreen.tsx: openOriginal | Refresh/refetch, pagination; Details uses saved metadata if remote service fails |
| Favourites | src/features/favourites/favouritesSlice.ts: toggleFavourite/restoreFavourites; services/favouritesPersistence.ts: createFavouritesPersistence | Edit after hydration → immutable snapshot → queued account-keyed write → revision acknowledgement |
| Journal access | src/features/favourites/screens/FavouritesScreen.tsx; journal/components/JournalPreview.tsx and JournalSection.tsx | Card action navigates with section:'journal'; Details puts editor before long article content |
| Notes | src/features/journal/components/NoteEditor.tsx: save/discardDraft; services/journalActions.ts: changeJournal | Local draft → validated thunk → durable metadata → fulfilled reducer; usePreventRemove protects unsaved edits |
| Photos | src/features/journal/services/photoPicker.ts: photoPicker.pick/selectedPhoto | Permission for camera; system gallery selection; cancel returns null; format and size validation |
| Owned files | src/features/journal/services/photoStorage.ts: copy/remove/cleanup/resolvePhotoUri; photoPaths.ts: validPhotoPath | Selected cache file → document directory copy; store relative reference; commit metadata before deleting unreferenced copies |
| Journal persistence | src/features/journal/services/journalServices.ts: createJournalServices; journalPersistence.ts: createJournalPersistence; journalStorage.ts: validateJournal | Serialized queue, account/version checks, metadata hydration before cleanup; bad stored data preserved |
| Theme | src/theme/themeSlice.ts; themePersistence.ts: createThemePersistence; themeStorage.ts: loadTheme/saveTheme; useTheme.ts | Device-wide dark/light preference; failures permit app use with retry; queued revisions avoid out-of-order saves |
| Testing | src/features/journal/journalNavigation.test.tsx: openFavourites/makeStore; service *.test.ts | Render real navigators/screens with mocked native services; service tests use injected storage/picker/files and deferred promises |

Important hooks: `useState` keeps forms/drafts/loading local; `useRef` blocks immediate duplicate submission and holds ScrollView/mounted refs; `useEffect` starts restoration and synchronizes appearance; `useCallback` stabilizes restore; `useMemo` builds the navigation theme; typed selectors subscribe to shared state. RTK Query hooks expose currentData/loading/fetching/error/refetch. Route types and `SpaceArticle`, `AuthUser`, `JournalEntry`, `PhotoAttachment`, `JournalTarget`, and discriminated `JournalChange` document allowed values. Runtime parsing remains necessary because TypeScript cannot validate network JSON.

## Likely questions and short answers

1. **What is Orbit?** A space-news discovery app with account-specific favourites, personal notes/photos and persistent themes.
2. **What is the compulsory twist?** Personal Notes & Photos attached to saved articles.
3. **Where does the app start?** index.ts registers App.tsx.
4. **Why Expo?** It supplies the project runtime, tooling and native modules used here.
5. **Which SDK is installed?** package.json declares Expo ~58.1.3; use SDK 58 docs.
6. **What does TypeScript provide?** Compile-time checks for component props, route params and application state.
7. **Does TypeScript validate API JSON?** No; parseArticle and parseArticles check runtime data.
8. **Why Redux Toolkit?** It provides shared state, reducers, middleware and async action tooling.
9. **What belongs in Redux?** Shared profile, favourites, journal metadata, theme and API cache.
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
33. **What happens when a favourite is removed?** Notes/photos remain accessible through retained journals.
34. **Where do I add a note?** Favourites → Add Note & Photos → Details journal editor.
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

1. **Change the note limit.** Update NOTE_LIMIT in journal/types.ts; NoteEditor and storage validation use it. Adjust limit assertions in journalStorage.test.ts and check persisted-data compatibility before lowering it.
2. **Add a reset-to-dark action.** Dispatch existing setTheme('dark') from a labelled AppButton. Test persistence with themePersistence.test.ts; do not write AsyncStorage directly in a reducer.
3. **Change the news page size.** Edit ARTICLE_PAGE_SIZE in spaceAPI.ts; update the URL assertion in spaceAPI.test.ts. Home pagination uses the same constant.
4. **Add a clear validation hint.** Update validateRegistration in auth/utils/validation.ts and add a valid/invalid test case. RegisterScreen already renders field errors.
5. **Add a safe article metadata field.** Extend SpaceArticle, parseArticle's whitelist and favouritesStorage's whitelist; add roundtrip tests. Never copy arbitrary server fields into persisted metadata.
6. **Show a note count.** Select the number of journal entries with nonempty note text in FavouritesScreen and render Text in its header; ensure no mutation in the selector.
7. **Improve an error message.** Edit an ArticleState message in DetailsScreen, retain its retry callback and verify the rendered error test.
8. **Add an API malformed-list case.** In spaceAPI.test.ts call parseArticles with a non-array results value; assert rejection and retain existing success tests.
9. **Change a theme colour.** Modify the semantic palette in theme/colors.ts; run ThemeToggle contrast tests and check both themes on-device.
10. **Add a photo-limit regression.** Extend journalIntegration.test.ts with an account at ACCOUNT_PHOTO_LIMIT; assert picker/copy are not called and metadata remains unchanged.
11. **Add a favourites count assertion.** Use selectFavouritesCount in favouritesSlice.test.ts before/after add/remove actions; hydrate first, reflecting real edit gating.
12. **Verify URL safety.** Add javascript:, file: and malformed URL cases in discovery/utils/article.test.ts; safeArticleUrl must continue returning undefined.

Before evaluation, demonstrate the full physical-device checklist in TEST_REPORT.md, review the exact source functions above, obtain the assignment PDF, and write required reflections in your own words.
