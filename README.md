# Orbit ? Space & Science Discovery

IN3210 Mobile Applications Development, Assignment 2. Assigned domain: **2 ? Space & Science**. Assigned twist: **4 ? Personal Notes & Photos** (pending).

Orbit now covers authentication, live discovery, persistent favourites, Personal Notes & Photos and persistent dark/light mode. See the latest feature reports below for implementation, verification and device checklists.

## Run

Use Node.js and npm, then:

```sh
npm ci
npm start
```

Open the QR code with a compatible Expo Go version on Android or iOS, on the same network as the development machine. This project uses **Expo SDK 58**; the installed Expo Go must support it. No native folders need to be generated for this phase. Windows PowerShell users with blocked scripts can use `npm.cmd` and `npx.cmd`.

Demo login: username **emilys**, password **emilyspass**. These public credentials are a hint only; the app authenticates through DummyJSON.

Registration calls DummyJSON's simulated `POST /users/add`, then replaces the registration screen with Login and a success explanation. **New accounts are not persisted and cannot log in.** Use an existing DummyJSON user.

## Technologies and structure

Expo 58, React Native 0.88, React 19, TypeScript, React Navigation 7 native stack and bottom tabs, Expo SecureStore, Feather via @expo/vector-icons, Redux Toolkit 2.16, React Redux 9.3, ESLint and Jest with jest-expo.

- `src/features/auth`: screens, authSlice, session services, API, secure storage, types, pure validation and tests.
- `src/features/discovery`: typed API services, article utilities/components/tests and Home/Details screens.
- `src/features/favourites`: typed favourites state, account-specific AsyncStorage persistence, hydration/status UI and saved articles screen.
- `src/features/journal`: typed personal notes/photos, account-scoped metadata, persistent image files, transactional commands, UI and tests.
- `src/store`: configureStore, inferred RootState/AppDispatch and typed Redux hooks.
- `src/navigation`: typed route lists and navigators.
- `src/components`: reusable controls, auth layout, loading, logout and SpaceCard.
- `src/theme`: typed dark/light palettes, cached shared styles, Redux theme state, useTheme, device-wide storage and persistence tests.
- `assets/images`: local medium-size NASA JPEGs, approximately 269 KB combined.

Navigation has one NavigationContainer:

```text
RootNavigator
??? AuthStack
?   ??? Login
?   ??? Register
??? MainTabs
    ??? HomeTab ? HomeStack
    ?             ??? Home
    ?             ??? Details { id: number }
    ??? Favourites
```

## How the implementation works

1. **Validation:** controlled input state is checked by pure functions before submitting. Usernames and profile fields are trimmed; passwords are preserved exactly because spaces may be meaningful. Blank passwords are rejected. Registration also checks email, eight-character minimum and confirmation.
2. **Authentication:** the API service sends HTTPS requests to `https://dummyjson.com`. It handles HTTP status codes, network failures, a 15-second timeout and malformed successful responses. A ref blocks duplicate submissions immediately; disabled buttons and spinners communicate progress.
3. **Secure storage:** only the access token is stored with SecureStore, using a consistent key. Passwords and tokens are not logged. Native storage failures produce actionable messages; the app does not open the authenticated flow if saving fails. SecureStore uses native encrypted storage; see the [SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/).
4. **Restoration:** startup shows LoadingScreen, retrieves the token and calls `GET /auth/me`. A verified user opens MainTabs. HTTP 401/403 removes the invalid session; connectivity, server and storage failures retain the token and show Retry.
5. **Logout:** the Feather action asks for confirmation, deletes the saved token, then clears the user. Deletion failure leaves the current session visible and permits retry. Conditional navigator mounting removes the authenticated back stack after successful logout.
6. **Navigation:** route types catch invalid names and parameters during typechecking. Details receives only an ID and independently fetches that article. Invalid IDs and unavailable articles show a fallback. Native headers provide back navigation.
7. **UI:** shared tokens and components provide a consistent dark palette, labelled inputs, visible errors, password toggles, minimum 48-point controls, safe areas and keyboard-aware scrolling. Content width is capped for tablets. Device accessibility and responsive behavior still need manual review.

## Key decisions ? drafts for student review

Rewrite these explanations in your own words after reviewing the code.

- Retained the existing React Navigation architecture because this phase explicitly requires native stack and bottom tabs; did not migrate to Expo Router.
- Kept UI, validation, HTTP and token storage separate so each responsibility is understandable and service logic is testable.
- Redux Toolkit now owns the shared authenticated profile. AuthContext was removed. Authentication status is derived from the presence of the user, avoiding contradictory flags. Async session services finish secure storage work before components dispatch pure profile actions.
- Do not remove a potentially valid token when the network is unavailable. Only explicit authentication failures trigger removal.
- Favourites persist locally per account. DummyJSON registration remains simulated; notes/photos and bonus features are pending.
- The scoped lint exception in RootNavigator documents startup synchronization with secure storage and the server; state updates happen after asynchronous work.

## Checks

```sh
npm run typecheck
npm run lint
npm test -- --watch=false --runInBand
npx expo-doctor
```

Executed during the audit on 11 December 2026:

| Check | Result |
| --- | --- |
| TypeScript | Passed |
| ESLint | Passed, no errors or warnings |
| Jest | 3 suites, 15 tests passed |
| Expo Doctor | 20/20 checks passed |
| Android production export | Passed, 953 modules and Hermes bytecode generated |
| Live valid login | HTTP 200 |
| Live authenticated /auth/me | HTTP 200 |
| Live invalid login | HTTP 400 |
| Live invalid session | HTTP 401 |
| Live simulated registration | HTTP 201 |

Jest covers validation, API request/error behavior and secure storage calls/failures using mocks. Live HTTP checks verified the service contract separately; they do not prove the UI or native storage works on a device.

The installation reported 22 moderate dependency audit findings. A production-dependency audit reported three moderate findings through Expo, @expo/fingerprint and minimatch. No forced dependency upgrades were applied because SDK compatibility must be preserved.

## Physical-device checklist ? not yet verified

Run on Android and iOS where available:

- [ ] Login with the demo user, then confirm the name in Home and the header.
- [ ] Wrong password, empty/whitespace fields and repeated rapid submissions.
- [ ] Toggle both password fields, inspect screen-reader labels and large text.
- [ ] Register: invalid email, short/mismatched passwords, then a valid simulated registration.
- [ ] Verify the success message and that the new simulated account cannot authenticate.
- [ ] Observe spinners, disabled submission and network timeout/errors while offline.
- [ ] Restart after login: verify secure session restoration.
- [ ] Restart offline with a stored token: show retry; reconnect and restore.
- [ ] Expired/invalid token: return to Login.
- [ ] Confirm/cancel logout; hardware Back cannot reopen authenticated screens.
- [ ] Home ? Details ? Back; both tabs; Favourites ? Home.
- [ ] Small screens, tablets, keyboard scrolling, safe areas and image cropping.
- [ ] Native secure-store failures should show errors rather than silently logging in/out.

## Audit findings and scope

Initial branch: `dev`. Existing commits: `26e096c Initial commit` and `d74dea8 feat:create reusable space card component`. The working tree already contained changes to App.tsx, app.json, package files and untracked auth/navigation/discovery/favourites code.

Root causes found: App returned null; RootNavigator imported MainTabs with incorrect casing; no startup restoration wiring; no registration or logout; missing lint/test scripts and tooling; basic placeholder discovery screens; SpaceCard's local favourite toggle did not provide a real collection.

The audit connects and completes the existing foundations without rebuilding the app or rewriting Git history. Previously uncommitted work and AI corrections overlap, so commits describe the resulting features honestly rather than fabricating earlier manual feature commits. See AI_USAGE.md for attribution.

## Remaining assignment work and limitations

Current pending work: device verification, optional theme/bonus features and any remaining submission/rubric items. Live news, favourites and Personal Notes & Photos are implemented. No fake implementations are included. Token refresh is not implemented; expired sessions require login. SecureStore targets Android/iOS; browser authentication is not implemented. No physical device, emulator or interactive UI validation was performed during this audit.

## Image credits and rights

- `saturn.jpg`: **Saturn ? Four Years On**, PIA11141, NASA/JPL/Space Science Institute. [Source and metadata](https://images-assets.nasa.gov/image/PIA11141/metadata.json).
- `earth.jpg`: **Earth**, PIA18033, NASA (Suomi NPP/VIIRS composite). [Source and metadata](https://images-assets.nasa.gov/image/PIA18033/metadata.json).

Medium JPEGs downloaded from NASA's image library and stored locally. Credits were checked against the original metadata. Educational use follows [NASA's media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). No NASA endorsement is implied; branding/logos are not used as Orbit branding.

## Evaluation practice

**Why SecureStore instead of AsyncStorage?** It provides native encrypted storage appropriate for an access token. A normal key-value store is not the chosen place for authentication secrets.

**Does a saved token prove the user is authenticated?** No. Startup verifies it with /auth/me before showing authenticated screens.

**Why keep a token after network failure?** A network failure does not prove expiration. Retry avoids losing an otherwise valid session.

**Why use a ref as well as loading state?** The ref changes immediately; it prevents a second request before React renders the disabled button.

**Why pass only the item ID?** Route params remain small and typed; the destination retrieves the relevant data rather than receiving a potentially stale object.

**What prevents Back after logout?** Clearing user state unmounts MainTabs and mounts AuthStack, discarding the protected navigation history.

**Can a newly registered DummyJSON user log in?** No. Registration is simulated and not persisted.

**Where does Redux fit?** It owns the shared authenticated profile in authSlice. Session services perform async requests and secure storage; components dispatch profile actions after those operations succeed. RTK Query remains future work.

**What do the tests prove?** Pure validation and mocked service contracts behave as asserted. Device navigation, layout and real encrypted storage still require manual testing.

## Lesson 07: Redux authentication

Redux Toolkit owns the shared authenticated profile so Login, RootNavigator, HomeStack and HomeScreen all use the same source of truth. The store currently registers only `auth`. Add real favourites/theme reducers or RTK Query middleware when those lessons begin; no placeholder reducer is registered.

```ts
// src/store/store.ts
export const store = configureStore({ reducer: { auth: authReducer } });
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

State contains `{ auth: { user: null } }` at startup. After authentication, `user` contains only `id`, `username` and `firstName`. `selectIsAuthenticated` derives status from `user !== null`; there is no second boolean that could become inconsistent. This is an in-memory UI profile, not persistent proof of authentication.

`authSession.ts` handles asynchronous API/storage work. Components await it before dispatching actions. Reducers do not perform I/O. Credentials are not passed through Redux actions, and both action preparation and the reducer whitelist profile fields.

Local state remains appropriate for form inputs, password visibility, errors, submission indicators and startup retry/loading. Redux contains information used across screens. SecureStore persists the access token using native encrypted storage; Redux does not persist tokens or replace SecureStore.

### Complete data flows

```text
App -> Redux Provider + SafeAreaProvider -> RootNavigator

Startup:
LoadingScreen -> restoreSession -> getToken -> GET /auth/me
  verified profile -> dispatch(setAuthenticatedUser(profile)) -> MainTabs
  missing token -> dispatch(clearAuthenticatedUser()) -> AuthStack
  HTTP 401/403 -> removeToken -> clear profile -> AuthStack
  network/server/storage failure -> retain token -> show error + Retry

Login:
local inputs -> validation -> signInSession -> POST /auth/login
  -> await saveToken -> return public profile
  -> dispatch(setAuthenticatedUser(profile))
  -> selector updates RootNavigator -> MainTabs

Logout:
confirmation -> await signOutSession/removeToken
  -> dispatch(clearAuthenticatedUser()) -> AuthStack
  -> authenticated navigator unmounts, so Back cannot reopen it
  deletion failure -> leave Redux user intact and show error for retry
```

Redux is deliberately not persisted. Every cold start gates navigation behind server verification even if an in-memory profile already exists.

### Concepts in this project

| Concept | Meaning and actual project location |
| --- | --- |
| Redux | Shared state management; Home and navigation read the same auth profile. |
| Redux Toolkit | The library providing `configureStore` in store.ts and `createSlice` in authSlice.ts. |
| Store | `store` in src/store/store.ts holds the state and processes dispatches. |
| State | `AuthState` in authSlice.ts describes `user: AuthUser or null`. |
| Slice | `authSlice` groups the auth initial state, reducer logic and generated actions. |
| Action | `setAuthenticatedUser(user)` and `clearAuthenticatedUser()` describe profile changes. |
| Reducer | `authSlice.reducer` computes the next auth state synchronously, without requests/storage. |
| Payload | `action.payload` carries the whitelisted profile in setAuthenticatedUser. |
| Dispatch | LoginScreen calls `dispatch(setAuthenticatedUser(user))` after secure saving. Logout dispatches clear only after deletion. |
| Selector | `selectAuthUser` reads the profile; `selectIsAuthenticated` derives whether it exists. |
| Provider | `<Provider store={store}>` in App.tsx makes Redux available beneath the app root. |
| Immer | Toolkit's reducer support turns `state.user = ...` into an immutable update; previous state is unchanged. |
| Typed hooks | hooks.ts uses `useDispatch.withTypes<AppDispatch>()` and `useSelector.withTypes<RootState>()` for correct state/dispatch types. |
| Local vs global | Login inputs/errors stay in useState; the shared authenticated profile lives in Redux. |
| Redux vs SecureStore | Redux holds the temporary public UI profile; SecureStore holds the persisted secret token. |

RootState and AppDispatch are inferred rather than duplicated manually. Type-only imports avoid runtime import cycles. This follows the [Redux TypeScript setup](https://redux.js.org/usage/usage-with-typescript).

### Lesson 07 audit

Before this lesson, @reduxjs/toolkit 2.16.0 and react-redux 9.3.1 were already installed by the student. store.ts, hooks.ts and authSlice.ts were empty, as was an untracked favouritesSlice.ts. No Redux Provider or reducer was connected. AuthContext still owned the shared user.

Completed the store/hooks/auth slice, connected Provider, migrated consumers to selectors/actions, extracted session services and removed AuthContext. Kept existing validation, registration, route types, navigation structure, visuals and storage/API helpers. The empty favouritesSlice.ts is untouched and uncommitted.

Expo Doctor required a patch update within SDK 58, from 58.1.2 to 58.1.3. Jest's native export conditions selected Immer's ESM build, which this Jest/CommonJS runtime could not load. A test-only moduleNameMapper selects Immer's published CommonJS build; Metro's app resolution is unchanged. No additional Redux dependencies were needed.

### Lesson 07 evaluation practice

1. **Why use Redux here?** The authenticated profile is shared by navigation, the header and Home.
2. **Why Toolkit rather than hand-written Redux setup?** configureStore and createSlice provide standard setup and generate actions with less repetitive code.
3. **What is the shape of your store?** One auth slice with a user profile or null.
4. **How is authentication status represented?** A selector derives it from whether the user exists.
5. **Why not put inputs in Redux?** They belong to one form and include sensitive passwords.
6. **Where are the tokens?** The access token is saved only in SecureStore; neither token enters Redux actions/state.
7. **When is a login action dispatched?** After the API succeeds and secure saving completes.
8. **Are reducers asynchronous?** No. Async session services finish first, then components dispatch pure actions.
9. **Does Redux prove the server session is valid?** No. Startup calls /auth/me before opening the main flow.
10. **Why retain tokens on a network error?** Connectivity failure does not mean the session expired; Retry can succeed.
11. **Why clear Redux after secure deletion?** A storage failure must be visible and retryable rather than pretending logout succeeded.
12. **How can a reducer use assignment without mutating the old state?** Toolkit wraps slice reducers with Immer and produces a new immutable state.
13. **What do typed hooks add?** Compile-time checks and autocomplete for the actual store and dispatch types.
14. **How will future features fit?** Add real reducers to configureStore and later add RTK Query's reducer/middleware for article data.
15. **Why keep both a prepare callback and field selection in the reducer?** Preparation avoids sensitive action payloads; reducer selection also rejects extra fields in manually constructed actions.

### Lesson 07 verification - 12 December 2026

| Check | Actual result |
| --- | --- |
| npx tsc --noEmit | Passed |
| npm run lint | Passed, no errors or warnings |
| npm test -- --watch=false --runInBand | 5 suites, 34 tests passed |
| npx expo-doctor | 20/20 passed after Expo 58.1.3 patch update |
| Android production export | Passed; 963 modules, Hermes bytecode generated |

New tests: six reducer/store cases and thirteen async session cases. These cover initial/authenticated/logout state, profile field whitelisting in actions and reducers, immutable updates, save/delete ordering, failed credentials/storage, missing/invalid tokens, verification, and retry after temporary errors. All fifteen earlier validation/API/storage tests remain passing.

No physical-device or emulator UI testing was performed for Lesson 07. Registration navigation, tabs, Details navigation, the displayed name, confirmation dialog and native Back behavior require the device checklist above. New mocked service/store tests verify the underlying authentication transitions, not rendered navigation or native encrypted storage. Live HTTP results earlier in this README are from the 11 December audit and were not rerun for this lesson.

No new Redux libraries were installed: the existing @reduxjs/toolkit 2.16.0 and react-redux 9.3.1 were reused. Expo was updated to 58.1.3 as required by Doctor. The installer still reported 22 moderate audit findings; no forced upgrades were applied.

Completed files: src/store/store.ts, src/store/hooks.ts, src/features/auth/authSlice.ts. Added authSlice.test.ts, services/authSession.ts and services/authSession.test.ts. Updated App.tsx, LoginScreen.tsx, LogoutButton.tsx, RootNavigator.tsx, HomeStack.tsx, HomeScreen.tsx, package.json, package-lock.json and documentation. Removed AuthContext.tsx. Existing API/storage helpers, registration, AuthStack, MainTabs, Details, Favourites and all visual styling were retained.

Remaining: RTK Query with real Spaceflight News data, persistent favourites, notes, camera/gallery attachments and optional theme/bonus work. Async auth currently uses awaited session services followed by Redux actions; RTK Query endpoints and additional feature reducers are not implemented.

## Lesson 08: live space news � 12 December 2026

### Audit and completed scope

Authentication was already correctly connected through Provider, configureStore, typed hooks, public-profile selectors and awaited SecureStore/session services. Home/Details still used sample discoveries. Existing numeric Details route types already matched the lesson. The student's untracked spaceAPI.ts and article.ts were empty; this lesson completes them. Unrelated tsconfig.json, .vscode, debug.log and empty favouritesSlice.ts changes are excluded from lesson commits. Existing React Navigation is retained to preserve the working authentication and tab flows requested for this phase.

Home now renders real articles in FlatList with images, source, UTC publication date, summary and ID-only navigation. Details independently fetches the ID, displays the complete API summary and opens validated HTTP(S) links with a visible failure message. Existing navy theme, safe areas, width cap, touch controls, native back navigation and future notes placeholder are retained. Missing/broken images use the local Saturn NASA/JPL/Space Science Institute image (PIA11141). No favourite, note, photo or theme persistence was added.

### API and data flow

Base URL: https://api.spaceflightnewsapi.net/v4/

- `GET articles/?limit=10&offset=0`: paginated `{ count, next, previous, results }`.
- `GET articles/{id}/`: one article object.
- Used fields: numeric `id`, `title`, `image_url`, `url`, `summary`, `news_site`, `published_at`. Display fields permit null/missing values with UI fallbacks. Extra API fields such as authors, featured, launches and events are intentionally unused.

Opening Home subscribes through `useGetArticlesQuery(offset)` to the service in `src/features/discovery/services/spaceAPI.ts`. The generated action reaches middleware configured in `src/store/store.ts`, which performs fetchBaseQuery's HTTP request. The API reducer stores request status and cached data under `spaceApi`. The hook updates Home, and FlatList renders SpaceCard for each result. Pressing a card calls `navigate('Details', { id: item.id })`. The typed Details route supplies that numeric ID to `useGetArticleByIdQuery(id)`, which has its own cache and request; Details never requires the list's complete article object.

List and detail caches are separate, keyed by endpoint and arguments. Identical subscriptions share cached results and active requests. Default RTK Query retention keeps unused cache entries for 60 seconds. Data is not copied to another slice or component array. Auth remains a separate reducer.

Initial fetching shows the shared loading panel; an initial failure shows Retry; an empty successful response explains that no stories are available. Pull-to-refresh calls refetch and keeps cached stories visible. A failed background refresh shows a message alongside loaded stories. Invalid IDs and HTTP 404 show unavailable-article states. Details also supports independent loading, errors and Retry. Requests have a 15-second timeout.

Pagination intentionally uses explicit Next/Previous controls, ten articles per page. `currentData` prevents the previous page being shown under a new page number. Only page offset is local state. Refresh updates the current page; no accumulating duplicate article array or infinite-scroll complexity is introduced. The API supplies summaries, not full article bodies. The original publisher holds the full article.

### Concepts in this code

| Concept | Actual use in Orbit |
| --- | --- |
| RTK Query | Toolkit's request/cache layer owns article server data and query status. |
| createApi | spaceApi defines one service with list/detail endpoints and generates reducer, middleware and hooks. |
| fetchBaseQuery | Configures the HTTPS base URL, request execution, JSON handling and timeout. |
| Query endpoints | getArticles takes an optional numeric offset; getArticleById takes ArticleId. Their TypeScript generics describe results and arguments. |
| Generated query hooks | useGetArticlesQuery and useGetArticleByIdQuery subscribe screens to cached requests. |
| Redux middleware | spaceApi.middleware handles request and cache lifecycles; the API reducer stores their resulting state. |
| API caching | Same endpoint/argument uses one cache entry; list offset 0 differs from offset 10 and from detail ID 42. |
| FlatList | Home virtualizes the article list instead of rendering every card in a ScrollView. |
| keyExtractor | String(item.id) supplies stable keys based on the article ID. |
| renderItem | Builds SpaceCard and its ID-only navigation callback for an article. |
| isLoading | Initial query loading before data exists; used for the first loading panel. |
| isFetching | Any active request, including refresh and changed arguments; drives refresh/disabled page controls. |
| isError | The latest request failed; cached data may still exist, so Home retains it. |
| refetch | Explicitly requests the active endpoint/arguments again for Retry and pull-to-refresh. |
| Dynamic route parameters | HomeStackParamList requires Details { id: number }; Details reads route.params.id and validates it before fetching. These are typed React Navigation params, not filesystem routes. |

### Evaluation practice

1. **Why RTK Query?** It manages requests, loading/error status and caching without a hand-written article slice.
2. **Where is the base URL?** In fetchBaseQuery inside spaceAPI.ts.
3. **Why add both reducer and middleware?** The reducer holds cache state; middleware executes requests and manages their lifecycle.
4. **Why import from query/react?** That entry point generates React query hooks.
5. **What is an endpoint?** A typed definition of a request, its argument and returned data.
6. **What distinguishes isLoading from isFetching?** Initial loading has no result yet; fetching also includes background updates.
7. **How does Retry work?** It calls the active hook's refetch method.
8. **How does pull-to-refresh preserve stories?** RTK Query keeps the current cached data while the request runs.
9. **Why pass only an ID?** Route state stays small and Details can fetch independently.
10. **Does Details reuse the entire list object?** No; its endpoint/cache is independent of the list endpoint.
11. **Why FlatList and stable keys?** Virtualization limits mounted rows; numeric IDs converted to strings identify articles consistently.
12. **Where is pagination data stored?** Each offset has an RTK Query cache entry; only the selected offset is local UI state.
13. **How are broken images handled?** ArticleImage records a failed remote URI and switches to a bundled Saturn image.
14. **Why validate links?** The publisher action should only open HTTP(S) URLs; failures remain visible and retryable.
15. **Where are favourites and notes?** Pending later lessons; the placeholder has no fake functionality.

### Verification and limits

Live API verification on 12 December 2026 returned HTTP 200 for the list (count 37,437 at verification) and detail ID 41418. It confirmed snake_case fields, numeric IDs, ISO publication timestamps and nullable pagination URLs. Article 41418 was an ESA Themis story from European Spaceflight. Counts/content will change. Network checks initially failed through PowerShell/curl TLS but succeeded through Node fetch. A successful API response does not establish publisher image decoding or device UI correctness.

The existing Redux packages are reused. Added `expo-asset ~58.0.21` through `npx expo install expo-asset` because expo-font's asset import could not resolve from the original nested-only installation. The installer registered its config plugin. Jest maps react-redux to its published CommonJS entry, as it already did for Immer; app/Metro resolution is unchanged. npm still reports 22 moderate audit findings; no forced upgrades were applied.

New tests cover UTC/invalid dates, link validation, list URL arguments, duplicate-query caching, forced refetch, detail ID requests, HTTP error/retry, empty results, static card content/fallback text, its navigation callback and state/retry controls. Component tests inspect returned React elements; they are not mounted navigation, gesture, native-image or end-to-end tests. All 34 prior authentication tests remain preserved.

Final check results are recorded below after execution. No emulator or physical-device testing was performed.

### Physical-device checklist for this lesson

- [ ] Login, simulated registration, restart/session restoration and confirmed logout still work.
- [ ] Home and Favourites tabs, native Back and Android hardware Back behave correctly.
- [ ] Real news loads; long titles and summaries remain readable with large text and screen readers.
- [ ] Publisher images decode; missing and deliberately broken image URLs show the local Saturn image.
- [ ] Press several stories and confirm Details matches each selected numeric ID.
- [ ] Open the publisher link; simulate a browser-opening failure and retry.
- [ ] Offline initial loading shows Retry; reconnect and retry successfully.
- [ ] Pull-to-refresh retains stories, shows an indicator and handles offline failure.
- [ ] Exercise Next/Previous, an empty API result and a removed/404 article.
- [ ] Review Android/iOS safe areas, tablet width, contrast and touch targets.

Remaining assignment work: persistent favourites, personal notes, camera/gallery photos, persistent theme choice and any other rubric requirements. Registration remains DummyJSON simulation; this lesson does not change that limitation.

Final Lesson 08 checks executed successfully:

| Check | Actual result |
| --- | --- |
| npm run typecheck | Passed |
| npm run lint | Passed, no errors or warnings |
| npm test -- --watch=false --runInBand | 8 suites, 47 tests passed (34 existing auth tests preserved) |
| npx expo-doctor | 20/20 checks passed after dependency installation |

Files completed/created: discovery/services/spaceAPI.ts, discovery/types/article.ts, discovery/utils/article.ts and article.test.ts, discovery/components/ArticleImage.tsx, ArticleState.tsx and discovery.test.ts, discovery/services/spaceAPI.test.ts.

Existing files modified: src/store/store.ts, src/features/auth/authSlice.ts (selector input typing only), src/components/SpaceCard.tsx, both discovery screens, package.json, package-lock.json, app.json, README.md and AI_USAGE.md. The unused sample data file remains historical and is no longer imported by either screen.

Requested lesson commits group API/store/dependency setup, live discovery UI, focused tests, and documentation. No push or history rewrite is performed; use `git log --oneline` for their generated hashes.

References reviewed: [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [Expo Asset](https://docs.expo.dev/versions/v58.0.0/sdk/asset/), [RTK Query createApi](https://redux-toolkit.js.org/rtk-query/api/createApi), [FlatList](https://reactnative.dev/docs/flatlist) and [Linking](https://reactnative.dev/docs/linking).

## Lesson 09: persistent favourites - 12 December 2026

This section is the current status and supersedes historical pending-favourites statements in earlier lesson reports.

### Initial audit

The project already had working Redux auth, RTK Query discovery, typed native-stack/tab navigation, centralized theme tokens, local NASA image fallback and 47 passing prior tests. The untracked favouritesSlice.ts was empty; FavouritesScreen was only a placeholder. AsyncStorage was not installed. There were no existing favourite actions, buttons or persistence lifecycle. Git had no staged changes. Pre-existing tsconfig.json, .vscode and debug.log work remains untouched and excluded from lesson commits.

### Completed functionality and files

Home cards, Details and the saved list share FavouriteButton. It reads saved status from Redux, uses an accessible 48-point heart control with Save/Saved text, and dispatches toggleFavourite. SpaceCard's article Pressable and heart footer are siblings inside a plain View, avoiding nested Pressables. Existing astronomy visuals, article metadata, API requests, refresh/pagination, auth and SecureStore are preserved. Details' notes/photos placeholder remains for the next lesson.

FavouritesScreen now displays My Favourites, the saved count, real saved metadata and reusable cards in FlatList. Users can remove items through the same heart, open Details with only a numeric ID, or use Explore Articles in the empty state. A typed FavouritesStack keeps Details above its own saved list, so native Back returns to Favourites rather than unexpectedly moving to Home. NavigatorScreenParams types both nested tab stacks; CompositeScreenProps types the saved screen's local stack and parent-tab actions. Details accepts either stack's typed Details props without navigation type assertions.

New/completed files:

- `src/features/favourites/favouritesSlice.ts`: pure state/actions and selectors; completes the student's empty file.
- `src/features/favourites/services/favouritesStorage.ts`: JSON validation, account keys, AsyncStorage reads/writes and useful errors.
- `src/features/favourites/services/favouritesPersistence.ts`: app-lifetime Redux listener middleware and serialized storage queue.
- `src/features/favourites/components/FavouritesStatus.tsx`: restoring, saving, read/write errors and retry controls.
- `src/components/FavouriteButton.tsx`: shared accessible Redux heart control.
- `src/navigation/FavouritesStack.tsx`: saved-list/detail stack.
- Five test files: favouritesSlice.test.ts, services/favouritesStorage.test.ts, services/favouritesPersistence.test.ts, services/favouritesIntegration.test.ts and components/FavouriteButton.test.ts.

Modified files: src/store/store.ts, src/components/SpaceCard.tsx, discovery HomeScreen.tsx and DetailsScreen.tsx, favourites FavouritesScreen.tsx, navigation types.ts and MainTabs.tsx, the existing discovery component test, package.json, package-lock.json, README.md and AI_USAGE.md. The existing card test retains its content/navigation assertions and now calls the article's inner action after the non-interactive wrapper was introduced.

Dependency installed: `@react-native-async-storage/async-storage` **2.2.0**, selected by `npx expo install` for Expo SDK 58. No other application/test library was added. AsyncStorage is included in the SDK's Expo Go support; existing custom development builds need rebuilding to include newly added native modules. The installer still reports 22 moderate audit findings; no forced upgrades were applied.

### Redux state and storage architecture

The store now registers `auth`, `favourites` and `spaceApi`. Existing default middleware and RTK Query middleware are retained, with favourites listener middleware prepended. Tokens continue to live only in SecureStore. AsyncStorage contains only validated article metadata, under `@orbit/favourites/{userId}` using the stable authenticated numeric ID.

The slice tracks the active owner, article array, hydration status, read/write errors, session version, current revision and saved revision. The version distinguishes account transitions and retries, including A -> B -> A. Revisions distinguish a current collection from an older write acknowledgement. Selectors expose the original article array, an ID membership boolean, a count and readiness; they avoid creating a fresh derived array on every selection. Buttons subscribe to booleans so an unrelated article toggle does not require every button to update.

Reducers use IDs to prevent duplicates and provide addFavourite, removeFavourite, toggleFavourite, restoreFavourites and clearActiveFavourites actions. They contain no storage calls. Auth actions are also handled synchronously: a changed account clears visible data and starts loading, and logout clears active memory. Logout never deletes the account's stored collection. A profile update for the same account preserves its collection.

The storage service uses JSON.stringify to save and JSON.parse into unknown to restore. It checks the array, positive integer article IDs and string/null optional fields, deduplicates IDs, and whitelists only display metadata. Missing storage returns an empty collection. Malformed JSON or invalid records produce a visible hydration error and retain the original stored bytes; hydration failure never silently replaces a saved collection with an empty array. Read and write failures have distinct Retry controls. Damaged data is not automatically deleted; retry only succeeds after the underlying problem is resolved or the account's stored data is repaired.

### Pressing the heart: full data flow

1. FavouriteButton receives the typed article and reads selectIsFavourite and selectFavouritesReady with typed Redux hooks.
2. Before hydration succeeds, the native control is disabled and reducers also reject edits.
3. A press dispatches toggleFavourite(article). The pure reducer uses Array.some to check the ID, then Array.filter to remove it or Immer-backed Array.push to add it. It increments revision.
4. Redux immediately updates subscribed hearts and the Favourites list; no separate local saved-state flag exists.
5. The persistence listener captures the account ID, session version, revision and immutable article snapshot, then queues a write.
6. The storage service validates/whitelists metadata, converts it to JSON text and awaits AsyncStorage.setItem for the captured account key.
7. Success acknowledges the saved revision only if the session still matches. Failure leaves the collection visible with a Retry saving control. A retry saves the latest current snapshot, not an obsolete failed array.

### Restart and account restoration: full data flow

1. The existing startup flow retrieves the token from SecureStore and verifies the session through DummyJSON.
2. setAuthenticatedUser identifies the stable account. The favourites reducer immediately clears previous visible data, increments version and enters loading.
3. Listener middleware queues AsyncStorage.getItem for that user's key. All storage jobs are ordered, including reads, so a relogin cannot overtake the same user's unfinished write.
4. JSON is parsed, validated and deduplicated outside reducers.
5. restoreFavourites is accepted only for the matching user/version while loading. It changes hydration to ready without marking restored data dirty or queuing an initial write.
6. Saved cards appear and hearts become interactive. A failed restore shows Retry and keeps interactions disabled.

Storage jobs use a promise queue. Every job captures its key and snapshot before awaiting. A failed job is caught so the queue can continue. Earlier jobs finish before later ones, preventing rapid toggles from persisting out of order. Late results from an obsolete account/session are ignored by reducer guards. Middleware belongs to the store rather than a screen effect, so navigating away/unmounting a screen does not cancel a pending write or create a second listener. Auth changes require no new component subscriptions or effects.

### Beginner-friendly concepts in the actual code

| Concept | Orbit example |
| --- | --- |
| AsyncStorage | favouritesStorage.ts reads/writes non-sensitive string values on the device asynchronously. It is unencrypted. |
| Redux persistence | Listener middleware copies changed favourite metadata to storage; Redux itself is in-memory and does not survive restart. |
| Hydration | Loading the authenticated account's saved JSON and restoring it into the favourites slice before allowing edits. |
| JSON.stringify | Converts the metadata array to text for AsyncStorage.setItem. |
| JSON.parse | Converts saved text back to a value; runtime validation checks it before use. |
| Redux selectors | selectAllFavourites, selectIsFavourite, selectFavouritesCount and selectFavouritesReady read the shared state. |
| Array.some | Determines whether an article ID is already saved. |
| Array.filter | Produces the remaining collection when an ID is removed; restore also removes duplicate IDs. |
| Array.push | Adds an article in createSlice's Immer draft while keeping previous Redux states immutable. |
| Reusable components | FavouriteButton and SpaceCard give Home, Details and Favourites consistent behavior and presentation. |
| Nested navigation | Favourites tab contains FavouritesList and Details in its own typed native stack. |
| User-specific storage | Numeric auth user ID selects @orbit/favourites/1 versus @orbit/favourites/2. |
| Race condition | A delayed old write/read can otherwise overwrite newer state or expose the wrong account. Queue ordering and version checks prevent this. |
| Listener middleware | createFavouritesPersistence reacts to hydration transitions and favourite actions outside pure reducers. |
| Redux vs AsyncStorage vs SecureStore | Redux drives live shared UI; AsyncStorage persists non-sensitive collections; SecureStore protects the authentication token. |

### Evaluation practice

1. **Why use AsyncStorage here?** Favourites are non-sensitive local metadata that should survive restarts.
2. **Why keep tokens in SecureStore?** AsyncStorage is unencrypted and is not suitable for authentication secrets.
3. **Does Redux automatically persist?** No; listener middleware explicitly writes the collection to storage.
4. **What is hydration?** Restoring saved data into the active Redux state after the account is identified.
5. **Why disable Save during hydration?** An edit to an empty initial array could overwrite the stored collection before it is read.
6. **Why are there no storage calls in reducers?** Reducers must calculate state synchronously without side effects.
7. **How do you prevent duplicates?** Array.some checks the unique numeric article ID before adding it.
8. **How do you remove an article?** Array.filter keeps articles whose IDs differ from the selected ID.
9. **Why can you call push in a reducer?** createSlice uses Immer drafts and produces immutable next state.
10. **How do all hearts stay synchronized?** They select their status from one shared favourites slice and dispatch the same action.
11. **Why is the heart outside the article Pressable?** Tapping it must not also trigger article navigation.
12. **Why store metadata rather than IDs alone?** The saved list can show titles, source, summary and date without another list fetch.
13. **How do you isolate accounts?** Storage keys contain the stable user ID and account changes clear active Redux data immediately.
14. **Does logout erase saved favourites?** No; it clears in-memory state but leaves that user's stored collection.
15. **What do stringify and parse do?** They convert between JavaScript data and storage text; parsed data still needs validation.
16. **How are rapid toggles handled?** Immutable snapshots enter a serialized write queue in dispatch order.
17. **Why queue reads too?** A same-account relogin must wait for its earlier queued writes before reading saved state.
18. **What prevents a stale A -> B -> A result?** A session version, not user ID alone, guards hydration and save acknowledgements.
19. **What happens when storage fails?** Read failure blocks editing and shows restore Retry; write failure retains visible data and offers Retry saving.
20. **How does Details navigation work from Favourites?** The local typed stack receives Details { id }, and Details independently uses RTK Query.
21. **What is available offline?** Hydrated saved metadata and the bundled fallback image; fresh details and remote images are not guaranteed offline.
22. **How will notes/photos fit later?** User ID and article ID already identify a saved item; a later lesson can associate separate note/photo records with them.

### Actual checks and test limits

| Check | Result on 12 December 2026 |
| --- | --- |
| npm run typecheck | Passed |
| npm run lint | Passed, no errors or warnings |
| npm test -- --watch=false --runInBand | 13 suites, 76 tests passed; all 47 prior tests preserved |
| npx expo-doctor | 20/20 checks passed |

The 29 new tests cover reducer initialization/actions/duplicates/selectors, metadata restoration, invalid/missing storage, JSON read/write failures, account keys, pre-hydration edit protection, initial overwrite prevention, serialized rapid toggles, stale account results, logout/relogin ordering, retry, captured-account writes, a new-store restart through mocked AsyncStorage, shared button states and sibling press controls.

These are automated reducer/service/integration tests and static element checks with mocked native storage/hooks. They do not prove actual encrypted/native storage, touch propagation, navigation rendering, image decoding or physical restart behavior. No physical-device/emulator interaction or fresh live HTTP verification was performed in this lesson. Previous API/auth network checks remain historical. No Git push is performed.

### Known limitations and device checklist

AsyncStorage is local to the installation, not a server backup or cross-device sync. Storage failure leaves unsaved changes in memory; retry successfully before closing/logging out to ensure those changes survive. The app cannot finish pending JavaScript writes after the operating system kills its process. Remote publisher images and fresh Details requests need network or an already available runtime cache; ArticleImage shows the bundled Saturn fallback when loading fails. The existing authentication startup still verifies the token remotely, so a cold start offline can stop at session Retry even though favourites remain on disk. This lesson preserves that auth contract.

On Android and iOS where available:

- [ ] Log in, load real news, save from Home and confirm Saved in Details and Favourites.
- [ ] Open Details from Favourites and use native/hardware Back to return to the saved list.
- [ ] Remove from Details; confirm Home's heart and the saved list update immediately.
- [ ] Save multiple stories, wait for Saving to finish, restart, and check restoration.
- [ ] Logout and log back in to the same user; verify the collection returns.
- [ ] Login to a different user; verify an isolated collection and no previous-account flash.
- [ ] Toggle rapidly, wait for saving, restart, and confirm the final selected state.
- [ ] Remove every item; check count, empty heart illustration and Explore Articles.
- [ ] Test offline while authenticated: saved metadata remains, failed remote images use the local fallback, fresh details may fail with Retry.
- [ ] Simulate storage read/write errors and verify disabled hearts, useful errors and retry recovery.
- [ ] Verify authentication, simulated registration, logout, API refresh/pagination and both tabs still work.
- [ ] Review screen readers, 48-point hearts, long titles, large text, safe areas and tablet widths.

Remaining assignment work: Personal Notes editor, camera/gallery integration, persistent photo attachments, optional persistent theme/bonus features and device verification. No note/photo UI or fake functionality was added in this lesson.

References reviewed: [Expo SDK 58 AsyncStorage](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/), [Redux listener middleware](https://redux-toolkit.js.org/api/createListenerMiddleware) and [React Navigation nesting](https://reactnavigation.org/docs/nesting-navigators/).

Lesson 09 feature commits: `2b928a6` (account persistence/hydration), `800d428` (shared hearts, saved UI and typed navigation), `73993c2` (29 new tests). The accompanying documentation commit records this report and AI usage. No push was performed.

## Personal Notes & Photos - 12 December 2026

This is the current implementation report; it supersedes earlier lesson statements that the compulsory twist is pending.

### Audit findings and completed scope

The existing auth, Redux hooks/store, RTK Query, favourites persistence, typed navigation, theme and discovery screens were retained. No journal code or assignment PDF was found in the repository. There were 76 existing tests. Before AI edits, package.json/package-lock.json already contained the student's uncommitted SDK-compatible expo-image-picker ~58.0.10 and expo-file-system ~58.0.18 dependencies, and both were installed. AI reused them without reinstalling or upgrading them. Existing AsyncStorage 2.2.0 and Redux Toolkit are reused. The dependency changes are included in the feature commit with this provenance documented.

Problems addressed: Details previously depended on the live detail request to show personal content; it now falls back to saved article metadata (or retained journal title). Temporary picker files are copied to persistent app documents. Journal metadata is validated and account-scoped. Saves wait for successful storage, asynchronous operations capture article/account/version, and file cleanup is coordinated with metadata. The camera config plugin supplies purpose strings and disables the unrelated microphone permission.

Completed: note creation/edit/save/delete, 1,000-character limit, whitespace validation, local drafts and saved Redux state, delete/discard confirmations, save feedback, draft navigation protection, keyboard avoidance, camera/gallery selection, permission/settings handling, persistent photo copies, multiple-image thumbnails, full-size preview, individual removal, damaged/missing-file fallback, journal indicators in Favourites, offline saved-article fallback, safe hydration/account isolation and retained-journal management.

### Files and architecture

Created under `src/features/journal`:

- `types.ts`: JournalEntry, PhotoAttachment, Record-based JournalEntries, target/session types, validation and limits.
- `journalSlice.ts`, `selectors.ts`: pure committed journal state, hydration, async command lifecycle and typed selectors.
- `services/journalStorage.ts`: JSON validation and AsyncStorage metadata.
- `services/journalServices.ts`: injectable services and one serialized journal queue.
- `services/journalActions.ts`: typed async save/delete/attach/remove/cleanup commands.
- `services/journalPersistence.ts`: account-driven hydration listener using that same queue.
- `services/photoPicker.ts`: camera permissions, single image-only system picker and asset validation.
- `services/photoPaths.ts`, `services/photoStorage.ts`: restricted relative paths, document copies, existence checks and safe cleanup.
- `components/NoteEditor.tsx`, `PhotoAttachments.tsx`, `JournalPreview.tsx`, `JournalSection.tsx`, `JournalStatus.tsx`, `RetainedJournal.tsx`: reusable journal UI.
- Four test files in services: journalStorage.test.ts, journalIntegration.test.ts, photoPicker.test.ts and photoStorage.test.ts.

Modified: src/store/store.ts, discovery/screens/DetailsScreen.tsx, favourites/screens/FavouritesScreen.tsx, favourites/components/FavouriteButton.test.ts (adds the new RootState field), app.json, package.json/package-lock.json (the pre-existing dependency additions), README.md and AI_USAGE.md. Pre-existing tsconfig.json, .vscode and debug.log work is left unchanged and excluded from commits. Authentication services, reducers and tokens are unchanged. Navigation retains typed React Navigation as specifically requested for this existing application.

The store now has `auth`, `favourites`, `journal` and `spaceApi` reducers. Favourites keep their existing optimistic persistence behavior. Journal mutations deliberately use a different commit policy: a typed async thunk validates and persists the intended entry before dispatching its successful completion to the slice. This ensures a visible saved note or photo means its metadata save actually succeeded. Both use account versions and serialized queues; journal adds file coordination. Pure journal reducers never call AsyncStorage, ImagePicker, FileSystem or a clock.

JournalEntry contains articleId, title, note, photos and updatedAt. PhotoAttachment contains id, **relative path** and createdAt, rather than a temporary or installation-specific absolute URI. State is `Record<number, JournalEntry>` within one active account. User ID is in the active state, AsyncStorage key and file path. There is no Base64 image data in Redux or AsyncStorage.

### Persistence, permissions and storage policy

Metadata key: `@orbit/journal/{userId}`. File location: `Paths.document/orbit-photos/user-{userId}/article-{articleId}/{photoId}.{jpg|png|webp}`. SDK 58's modern `File`, `Directory` and `Paths` APIs are used, including awaited copy/delete; deprecated legacy file APIs are not used. File references are resolved against the current document directory, which avoids persisting an old app-container absolute path.

Limits: 1,000 note characters, four photographs per article, 40 photographs per account, 8 MB per image and 100 journal entries per account. These limits, retained-entry management and orphan cleanup bound storage growth. Picker quality is 0.75; PNG compression and output size remain platform-dependent, so the actual copied file size is also checked. Users replace a photo by removing it and selecting another. Supported attachments are JPG/JPEG, PNG and WebP; unsupported output, missing assets and oversized files have visible errors. Only one picker/operation runs at a time, and relevant controls are disabled while processing.

Camera checks existing permission, requests it when asking again is possible, and reports denial without crashing. Permanent denial offers Open Settings; opening Settings errors are also shown. Gallery uses image-only system selection without asking for broad library access. Cancellation performs no attachment or metadata write. Unexpected picker/camera errors remain visible and users can try again or use Gallery. SDK 58 documents ImagePicker and FileSystem as included in Expo Go; native permission/config changes apply to custom builds after rebuilding. No ios/android folders were created or edited.

Restoration validates object shape, positive numeric article IDs, note length/content, timestamps, bounded photo arrays, duplicate photo IDs and exact account/article-owned paths. Unknown fields are discarded. Missing storage loads an empty journal without writing it back. Invalid JSON or schema errors block editing, preserve the original stored bytes and offer Retry; damaged data requires repair before a retry can succeed. Tokens remain exclusively in SecureStore. Journal text and photos are local, unencrypted application data, not a cloud backup.

### Complete data flows

**1. Create or edit a note.** NoteEditor initializes a controlled multiline draft from the selected saved note. Each keystroke updates only local React state. Save dispatches changeJournal with kind saveNote, captured user ID, account version and article ID. Its condition requires completed journal/favourites hydration, matching authenticated account, saved article and no other operation. The queued command trims/validates text, builds an immutable metadata snapshot and awaits AsyncStorage. Only fulfilled persistence updates Redux. The editor then displays success; failure preserves the saved note and local draft. Delete Note confirms, saves an empty note while retaining photographs, then commits. Empty entries are removed. usePreventRemove warns before discarding an unsaved draft when leaving Details. Tab switching retains the mounted draft; removing the favourite does not discard the component's draft, and re-saving the article lets editing continue. Drafts are not durable against process termination.

**2. Capture a photograph.** Camera dispatches changeJournal with source camera and the same captured target. The app checks permission and opens ImagePicker. Cancellation or a changed account/favourite stops the operation. A valid local asset is copied into a uniquely named document file; existence/nonzero size and the 8 MB limit are checked. The relative reference is added to the entry and metadata is saved. Redux receives the photograph only after that save succeeds. If metadata fails, the new unused copy is removed. If rollback cannot remove it, an error offers cleanup; the next hydration also scans for unused copies.

**3. Select from gallery.** Gallery follows the same transaction, using launchImageLibraryAsync with mediaTypes images and no broad library permission request. Missing, nonlocal, unsupported or oversized assets are rejected. Pending picker results always remain tied to the original target. Account changes after selection/copy cause cancellation and removal of any abandoned copy, not attachment to the next user.

**4. Delete a photograph.** The confirmation explains that gallery originals stay. The command first saves metadata without the selected reference. If this write fails, Redux and the original app-owned file stay intact. After successful metadata persistence, cleanup removes unreferenced app copies. A deletion failure leaves an unused file and a visible warning, with Retry photo cleanup. It does not restore a reference to an image the user removed or delete other saved photos. All deletion paths are validated; absolute paths, traversal, foreign-account paths and non-generated filenames are rejected/ignored. Before making a new photo copy, cleanup must succeed so repeated failures cannot keep accumulating unused files.

**5. Restore after restart.** Existing SecureStore/DummyJSON session restoration identifies the account. Journal/favourites reducers clear active memory and enter loading. Each feature loads its account-specific storage; the journal queue serializes hydration with earlier journal transactions. Metadata is parsed/validated and known app-owned unreferenced files are cleaned up. Only matching user/version results hydrate Redux. Editors wait for both features to be ready. Photos resolve relative references against Paths.document; missing/damaged files show a removable unavailable tile. Initial empty Redux state is never written over stored content.

**6. Switch authenticated users.** Auth actions synchronously reset active journal/favourite state and increment versions. An A -> B -> A sequence gets distinct versions even though A's user ID repeats. Late hydration/command completions cannot update the wrong active journal. Every disk operation captures its account key and entry/article ID; writes already underway may finish for their original account, while new hydration waits in the journal queue. Logout clears memory without deleting notes or photographs. The same user sees their saved content on a later successful login.

### Favourite removal and retained entries

Removing a favourite **retains** its saved note and photographs. Re-saving the article restores editing access to the same personal content. Favourites includes a Retained personal journals section so this content is not hidden indefinitely: users can open it, read it, re-save the article or explicitly confirm Delete personal content. That command persists metadata removal before deleting unused Orbit photo copies. The 100-entry/40-photo limits include retained entries; no silent eviction occurs. Existing navigation accepts only numeric article IDs. Fresh article failures do not hide an already-hydrated saved/retained journal.

### Concepts in the actual code

| Concept | Orbit example |
| --- | --- |
| Controlled TextInput | NoteEditor's value is draft; onChangeText calls setDraft. |
| Local state vs Redux | Uncommitted text/preview modal state is local; successfully persisted notes/photo references are shared Redux state. |
| Journal slice | journalSlice.ts holds the active account's committed entries and operation/hydration status. |
| Record type | JournalEntries is Record<number, JournalEntry>, a typed lookup by article ID. |
| Conditional rendering | JournalSection enables editors only after hydration and only permits changes for a favourite. |
| Expo ImagePicker | photoPicker.ts launches the device camera or system image library. |
| Camera permissions | Existing permission is checked; denial prevents launching and permanent denial enables Settings. |
| Gallery selection | Image-only system selection returns an asset or cancellation without needing broad gallery access. |
| File URI | A local file:/// URI points to bytes on the phone; it is used to display a resolved persistent file. |
| Temporary vs persistent storage | Picker cache files can disappear; copied document files are intended to survive app restarts. |
| Expo FileSystem | File/Directory/Paths create app directories, copy images, check existence and delete owned files. |
| AsyncStorage | journalStorage stores small account-specific JSON metadata, not image bytes or tokens. |
| JSON.stringify / JSON.parse | Convert between metadata objects and stored strings; parsed values are validated before use. |
| Hydration | Restoring a verified account's saved metadata before enabling personal-content changes. |
| Account-specific persistence | Both @orbit/journal/userId and user-{id} directories separate accounts. |
| Async/await | Commands wait for permission, selection, file copy and metadata persistence in a defined order. |
| Try/catch/finally | Errors produce recoverable feedback; photoPicker's finally always releases its picker lock. |
| Storage race conditions | The queue orders operations; account versions and captured targets reject obsolete results. |
| File deletion | Metadata is saved first; only validated app-owned copies can be deleted afterward. |
| React Fragment | <>...</> groups adjacent editor or article elements without adding a layout View. |

### University evaluation practice

1. **What is the compulsory twist?** Personal Notes & Photos linked to saved space articles and the authenticated account.
2. **Why is the draft local state?** Typing is temporary; Redux should not receive an action for every character.
3. **What makes the input controlled?** Its value comes from draft and onChangeText updates draft.
4. **When does a note enter Redux?** After the queued AsyncStorage save succeeds.
5. **How do you prevent blank notes?** The UI and validNote reject whitespace-only text; deletion is a separate confirmed action.
6. **How is the 1,000-character rule enforced?** TextInput maxLength plus validation before saving/restoring.
7. **What does Record<number, JournalEntry> mean?** Each numeric article ID looks up its typed journal entry.
8. **Are reducers asynchronous?** No; async thunks/services perform I/O, and reducers apply the resulting state.
9. **Why store a relative photo path?** It can be resolved against the current document directory after restart/container relocation.
10. **Why not store Base64?** It creates large Redux/JSON payloads; files hold image bytes more appropriately.
11. **What happens if camera permission is denied?** Camera is not launched; an explanation appears and Gallery remains an option.
12. **What about permanent denial?** Open Settings is offered rather than repeatedly prompting.
13. **Why no gallery permission prompt?** This image-only system picker does not require broad library access.
14. **What happens if the user cancels?** No file is copied, no metadata is saved and no attachment appears.
15. **Why copy the picker file?** Its cache URI is temporary and may not survive.
16. **What are the attachment limits?** Four per article, 40 per account, 8 MB per photo and 100 journal entries.
17. **What happens if copying fails?** The error is shown and a partial owned copy is removed where possible.
18. **What if metadata saving fails after copy?** The new unused copy is removed and Redux does not show a saved attachment.
19. **Why save removal metadata before deleting an image?** A metadata failure must not destroy a still-saved photo.
20. **What if file deletion fails?** Metadata stays saved; an unused-file warning provides cleanup retry.
21. **How is arbitrary deletion prevented?** Paths must exactly match this account/article/photo ID under Orbit's document-photo directory.
22. **How are accounts isolated?** User-specific storage keys, directories and synchronous Redux reset/version guards.
23. **Why is user ID alone insufficient for stale results?** An old request from A could return after A -> B -> A; the version distinguishes sessions.
24. **What happens when removing a favourite?** Personal content is retained; a separate confirmed journal-delete action removes it.
25. **Can personal content be viewed when API details fail?** Yes, after hydration, using saved article metadata or a retained journal title.
26. **How are missing image files handled?** A fallback tile explains the photo is unavailable and allows removal/replacement.
27. **What are selectors for?** They read one entry, note, photo array, personal-content status or count from shared state.
28. **What survives logout?** Saved metadata and app-owned photographs remain; active Redux state is cleared.
29. **What does the queue prevent?** New reads/writes overtaking old operations and inconsistent file/metadata ordering.
30. **Why is a Fragment used?** To group adjacent JSX children without adding an unnecessary layout container.

### Actual verification results and limitations

| Check | Actual result |
| --- | --- |
| npm run typecheck | Passed |
| npm run lint | Passed without errors/warnings after removing UTF-8 BOMs in new files |
| npm test -- --watch=false --runInBand | 17 suites, 117 tests passed; all 76 prior tests preserved |
| npx expo-doctor | 20/20 checks passed |

The 41 new tests cover note validation/create/update/delete, separate articles, delayed successful commits, duplicate-operation protection, metadata failures/retry, cancellation, camera permission denial/permanent denial, gallery behavior, picker locking/errors, malformed metadata, account/path validation, photo copy/removal/cleanup, missing files, attachment limits, retained content, fresh-store restoration and account changes during picking, copying, writing and hydration. AsyncStorage, ImagePicker and FileSystem are mocked. These tests establish service/state behavior, not actual camera hardware, native dialogs, mounted UI/navigation, keyboard layout or image decoding. No physical-device/emulator interaction or fresh live API/auth request was performed during this phase.

Notes and photos are local to the installation, with no cloud backup, encryption guarantee or cross-device sync. Closing/killing the app before a save finishes cannot guarantee completion; the UI stays busy until it finishes. An interrupted native picker/activity may require reselecting the image; lost picker results are not automatically assigned to an account/article. Unsupported formats are rejected rather than silently converted. Photo permissions/native config in a custom app require rebuilding; Expo Go uses its own permission prompts. Native Android/iOS photo storage is the supported target; web photo persistence is not implemented.

Saved metadata/personal files work offline after a verified session and hydration, but the existing cold-start auth flow still calls DummyJSON, so restarting offline may stop at session Retry. Fresh article details/publisher images still need network or an available runtime cache. Corrupt stored metadata is preserved and requires repair, not silently erased. No assignment PDF was available, so exact rubric compliance still requires reviewing the supplied university brief. Optional theme, push, social, chatbot and cloud features were not implemented.

### Android phone checklist - not yet performed

- [ ] Use SDK-58-compatible Expo Go; log in, load a real article and save it.
- [ ] Create a note, test whitespace and 1,000 characters, edit/save, reopen Details and confirm it remains.
- [ ] Type an unsaved draft, press Back and test Keep editing/Discard; review keyboard/large-text layout.
- [ ] Grant Camera, capture and attach a photo; deny permission and test permanent denial/Open Settings.
- [ ] Choose Gallery, cancel it, select a supported image and test an unsupported/oversized file.
- [ ] Attach multiple photos, check limits, preview/close, remove one and confirm gallery originals stay.
- [ ] Delete a note while keeping attached photos; replace a photo by remove/add.
- [ ] Wait for processing to finish, restart the app and confirm notes/photo files restore.
- [ ] Logout/relogin to the same account, then another account; verify isolation.
- [ ] Remove/re-save a favourite; confirm retention and the retained-journal open/delete controls.
- [ ] Go offline while signed in; verify saved Details/journal fallback and missing-photo handling.
- [ ] Verify auth, simulated registration, session restore, logout, Home refresh/pagination, both tabs and native Back still work.

Remaining work: perform the physical-device checklist, review the actual assignment PDF/rubric, record genuine student review/corrections and prepare required submission evidence. Optional theme/bonus features remain separate. Implemented compulsory features should not be described as physically tested until the checklist is actually executed.

References reviewed: [SDK 58 ImagePicker](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/), [SDK 58 FileSystem](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/), [React Navigation draft protection](https://reactnavigation.org/docs/use-prevent-remove/) and [KeyboardAvoidingView](https://reactnative.dev/docs/keyboardavoidingview).

Feature commits for this phase: `97e57da` (journal state/storage/file transactions and existing photo dependencies), `b4ae177` (note and photograph UI), `c3214e5` (Details/Favourites integration), `fbd1ac5` (41 new tests). The accompanying documentation commit records this implementation report and AI usage. Nothing was pushed.

## Persistent dark/light mode - 12 December 2026

This section is the current theme status and supersedes historical statements that the theme bonus is pending. This is the final new feature phase; no unrelated feature was introduced.

### Audit and completed work

The working tree was clean after the student's `acb18e9` TypeScript/settings commit. Existing authentication, Spaceflight News RTK Query, favourites, journal/file persistence, typed navigation and 117 tests were present. No partial light-mode implementation existed. Shared `colors` and `ui` were fixed dark objects; AppButton had a hardcoded purple background, AuthLayout had a hardcoded image overlay, navigation always used DarkTheme, App.tsx fixed status icons to light, and app config forced dark appearance. No new serious compulsory-feature failure was identified in this audit or the preserved automated checks. Those features and layouts are retained.

Both modes now use one centralized typed palette/style architecture. Dark retains deep navy, purple and sky-blue; light uses soft lavender backgrounds, white cards, deep purple, dark cyan accents and readable slate text. Text over the auth photograph and primary-button text have dedicated contrast-safe tokens rather than blindly following the general text colour. There are no colour literals left in the application screen/component/navigator TSX files; palettes own the colour values. Existing spacing, radii, typography, astronomy images and layouts are retained.

A 48-point ThemeToggle displays a sun in dark mode and moon in light mode, with switch semantics, checked/disabled state, a next-mode accessibility hint and pressed feedback. It is available alongside Logout in Home/Details/Favourites headers and in the shared Login/Register layout. It updates Redux immediately and keeps the selected mode through logout/account changes.

### Files and dependencies

Created:

- `src/theme/colors.ts`: ThemeMode and strongly typed semantic palettes.
- `src/theme/tokens.ts`: existing spacing/radius/typography, cached per-mode shared StyleSheets and getTheme.
- `src/theme/themeSlice.ts`: pure mode/hydration/revision state, actions and typed selectors.
- `src/theme/useTheme.ts`: one shared Redux selection hook returning mode, colours, isDark, ui and design tokens.
- `src/theme/themeStorage.ts`: validated @orbit/theme reads/writes and bounded initial read.
- `src/theme/themePersistence.ts`: listener middleware with serialized preference reads/writes and revision-aware save acknowledgements.
- `src/components/ThemeToggle.tsx`, `src/components/ThemePersistence.tsx`: shared control, startup gate, visible storage error/retry UI and native/status-bar synchronization.
- Tests: theme/themeSlice.test.ts, theme/themeStorage.test.ts, theme/themePersistence.test.ts and components/ThemeToggle.test.ts.

Modified:

- `src/theme/index.ts`: exports the single dynamic theme architecture; removes frozen dark colours/styles.
- `src/store/store.ts`, `App.tsx`, `app.json`: theme reducer/listener, startup wrapper and automatic native appearance configuration.
- Shared components: AppButton, AppInput, AuthLayout, FavouriteButton, LoadingScreen, LogoutButton and SpaceCard.
- Auth LoginScreen/RegisterScreen; discovery HomeScreen/DetailsScreen, ArticleImage and ArticleState; FavouritesScreen and FavouritesStatus.
- All six journal UI components: NoteEditor, PhotoAttachments, JournalPreview, JournalSection, JournalStatus and RetainedJournal.
- Navigation RootNavigator, MainTabs, HomeStack and FavouritesStack.
- Existing discovery component test (mocks the theme hook for its static element checks), FavouriteButton test (adds theme to its typed RootState fixture), README.md and AI_USAGE.md. Prior assertions remain intact.

**No dependency was installed or upgraded.** Redux Toolkit, AsyncStorage, Feather, expo-status-bar and React Native Appearance already existed. The student's previous commits/settings remain unchanged.

### State, styling and persistence architecture

Theme state uses `ThemeMode = 'light' | 'dark'`, default dark, and pure toggleTheme/setTheme actions. UI changes are disabled until the first hydration finishes. The theme reducer joins auth, favourites, journal and spaceApi without removing or replacing their middleware. It does not handle auth actions, so this device-wide preference survives logout/account switching.

useTheme selects only the mode string with the existing typed Redux hook. getTheme returns one of two cached theme objects/StyleSheets, so unrelated Redux updates do not create new palette/style objects. Components use those colours and ui styles, with style arrays for dynamic overrides. Local form inputs, unsaved notes and photo preview state remain local; theme changes do not intentionally remount screens or navigators.

AsyncStorage stores a validated plain string `dark` or `light` at **@orbit/theme**. Missing/invalid values default safely to dark without automatically overwriting storage. A failed read produces visible retry feedback and allows app access using the current/default theme. The initial read has a five-second timeout so a stalled optional preference cannot permanently block authentication or compulsory features. Authentication tokens remain in SecureStore; account collections retain their existing storage keys.

ThemePersistence shows a small startup preparation view until the first read resolves or fails, avoiding a complete dark application rendering before a saved light preference is known. The native launch/brief preparation view cannot be made identical to a not-yet-read preference, but the actual app screens render after restoration. Retrying later never closes the mounted application gate, so an optional storage retry does not discard navigation state or a journal draft.

Listener middleware queues writes in dispatch order. Each job captures the selected mode and revision before awaiting storage. The UI changes immediately; a late success/failure cannot misreport a newer pending selection. Read/hydration actions never trigger an initial preference write. A failed write keeps the chosen UI mode active with a Retry saving theme action; retry saves the latest selection. Queue failure is caught so subsequent jobs can continue. Writes are not timed out and overtaken by later writes: a stalled write leaves the preference pending but does not block using the application.

### Complete toggle and restart flows

**Toggle:** ThemeToggle reads useTheme -> pressing dispatches toggleTheme -> the reducer changes the mode and revision -> subscribed components select the cached palette/styles -> the existing NavigationContainer receives its matching theme -> status icons and app-level native appearance update -> listener middleware captures and queues the mode -> AsyncStorage persists @orbit/theme -> the matching revision is acknowledged. Rapid presses remain ordered; failed persistence shows retry without undoing the selected colours.

**Restart:** Redux initially has dark mode and an unhydrated state -> ThemePersistence requests hydration once -> middleware reads @orbit/theme -> storage validates light/dark, falling back to dark for missing/invalid data -> restoreTheme updates Redux without writing -> the application gate opens and auth/session flow starts in the restored theme. Read failure/timeout opens the gate with an error and safe fallback; users can retry or choose a new mode. User/account IDs are never part of the theme key.

### Navigation, native UI and accessibility

RootNavigator retains the single NavigationContainer and the existing typed auth/tab/native-stack routes. Its memoized theme starts from React Navigation DarkTheme or DefaultTheme (including fonts), then applies semantic navigation colours. Headers/titles/back icons, tab backgrounds/active/inactive icons and borders follow the current palette. Header ThemeToggle sits beside the existing Logout control.

ThemePersistence renders expo-status-bar with light icons in dark mode and dark icons in light mode. React Native Appearance.setColorScheme applies the selected scheme at app level for supported native controls/dialogs/pickers; it does not change the phone's system preference. The override resets to auto when the root wrapper unmounts. App configuration no longer forces a single dark appearance. Form keyboard appearance/selection and Home's RefreshControl are themed explicitly. Photo preview Modal surfaces and missing-image placeholders use semantic tokens.

Automated WCAG luminance checks verify at least **4.5:1** for normal text, muted text, labels, success/warning/error text on the intended background/surface/input/elevated tokens, and primary button text/background in both modes. ThemeToggle has a 48-point target. Native/third-party camera/gallery interfaces and Android gesture/three-button navigation appearance remain platform/Expo-Go dependent and require device review; no extra native navigation-bar dependency was added solely for cosmetic control. These checks are not a claim that every rendered screen has passed a full accessibility audit.

### Beginner-friendly concepts in the code

| Concept | Orbit example |
| --- | --- |
| Design tokens | spacing, radius and typography in tokens.ts keep existing layout values consistent. |
| Semantic colours | colors.text, surface, error, buttonText and onImage describe a role instead of a fixed hex value in a screen. |
| Redux theme slice | themeSlice.ts stores the shared mode and persistence status with pure actions/reducers. |
| Global state | One mode controls auth, discovery, saved articles, journal and navigation. |
| Custom hook | useTheme combines the typed mode selector with the cached theme lookup. |
| Ternary operator | isDark ? 'sun' : 'moon' chooses the next-mode icon; status-bar style uses the same pattern. |
| Dynamic styling | AppInput takes its background/text/border from the active palette at render time. |
| Style arrays | [styles.text, { color: textColor }] combines stable layout with a semantic colour override. |
| Re-rendering | A changed selected mode causes subscribed UI to render with the other palette; a note keystroke does not change theme state. |
| Navigation themes | DarkTheme/DefaultTheme plus semantic overrides style the one NavigationContainer. |
| StatusBar | expo-status-bar selects readable system icon colours from isDark. |
| AsyncStorage | themeStorage stores the non-sensitive device preference as a short string. |
| Hydration | Load/validate the saved preference before showing full application screens. |
| Promise queue | Each preference job waits for the previous one to finish. |
| Storage race | Without ordering, an older slow dark write could finish after a newer light write; the queue prevents it. |
| Accessibility/contrast | Dark cyan on white and light cyan on navy are different semantic values chosen for readability, with computed contrast tests. |

### University evaluation practice

1. **Where is the theme stored while the app runs?** The theme reducer in the existing Redux store.
2. **What are the possible modes?** The TypeScript union light or dark.
3. **Why keep colour values centralized?** Each screen uses semantic roles and both palettes can be reviewed consistently.
4. **What does useTheme return?** Mode, colours, isDark, cached ui styles and existing design tokens.
5. **Does every screen keep its own mode?** No; all read the single global Redux mode.
6. **What does the sun icon mean?** Dark is active and pressing it switches to light; light mode shows a moon.
7. **Why retain white primary-button text in light mode?** The primary background remains dark purple and needs contrasting text.
8. **Why not use general text colour over a photograph?** Light-mode dark text could disappear over dark imagery; onImage is dedicated to that role.
9. **How does persistence work?** Listener middleware queues a captured mode and saves it with AsyncStorage.
10. **What is the storage key?** @orbit/theme, shared by this installation rather than tied to an account.
11. **Does logout reset the theme?** No; theme state and storage are independent of authentication actions.
12. **Why wait for hydration?** To avoid initially overwriting or rendering over an existing saved light preference with default dark.
13. **What if the saved value is missing or invalid?** Load dark safely and do not automatically write over storage.
14. **What if reading storage fails?** Show feedback, allow app access, and provide retry; a five-second read timeout also permits fallback.
15. **What if writing fails?** The chosen mode stays active and Retry saving theme is shown.
16. **Why queue rapid toggles?** Earlier writes must not finish after newer choices and leave an incorrect saved preference.
17. **Why keep revision numbers?** An old write result must not clear an error or pending state for a newer selection.
18. **How is navigation themed?** The same NavigationContainer receives DarkTheme/DefaultTheme with palette overrides.
19. **What changes in the status bar?** System icons become light on dark surfaces and dark on light surfaces.
20. **Why cache shared StyleSheets?** Stable objects avoid recreating the same palette/style structures on unrelated updates.
21. **How did you test accessibility?** Normal text/button token pairs pass computed 4.5:1 contrast checks; touch sizes and native rendering still need phone review.
22. **Does Appearance change the whole phone?** No; the call applies an app-level override and is reset on root unmount.

### Actual checks, limitations and Android checklist

| Check | Actual result on 12 December 2026 |
| --- | --- |
| npm run typecheck | Passed |
| npm run lint | Passed, no errors or warnings |
| npm test -- --watch=false --runInBand | 21 suites, 143 tests passed; all 117 existing tests preserved |
| npx expo-doctor | 20/20 checks passed |

The 26 new tests cover default/hydrated modes, both toggle directions, setTheme, palette/style lookup, contrast pairs, storage validation/failure/timeout, initial overwrite prevention, ordered rapid toggles, fallback/retry, device-wide logout behavior, toggle accessibility/icons and contrasting primary/secondary buttons. Existing static component test assertions remain; one mocks the hook so it can inspect returned elements without mounting React. Tests mock native storage/hooks and do not establish physical UI, gestures, native controls, system-bar appearance or visual polish on a phone.

No physical-device/emulator interaction, fresh live API/auth verification or Android production export was performed during this phase. Native launch screens and external camera/gallery UI can retain platform-controlled styling. In Expo Go, host/native appearance behavior may vary; custom builds need rebuilding for app-config changes. A successful UI change before persistence finishes is not a guarantee of survival if the process is immediately killed. Theme is a manual device preference, not a System/automatic mode option. No new theme dependencies or native folders were introduced.

On the Android phone:

- [ ] Launch without @orbit/theme; verify dark defaults, then switch with the sun and inspect immediate light colours.
- [ ] Review Login/Register fields, placeholders, password controls, errors and keyboard in both modes.
- [ ] Review Home cards, refresh indicator, Details, Favourites and all loading/error/empty states.
- [ ] Verify headers, back icons, tabs, status icons and Android gesture/three-button area remain readable.
- [ ] Create/edit a note, toggle theme without losing the draft, and review confirmation dialogs.
- [ ] Open Camera/Gallery, photo thumbnails/preview and missing-photo controls in both modes.
- [ ] Restart in light and dark modes after writes complete; confirm restoration.
- [ ] Logout, inspect auth screens, switch accounts and verify the preference remains device-wide.
- [ ] Toggle rapidly, wait for completion, restart and verify the final selection.
- [ ] Simulate preference storage errors and test fallback/retry without blocking compulsory features.
- [ ] Review large text, screen-reader switch labels, contrast and 48-point touch targets.
- [ ] Regression-check auth, live API, favourites, notes and persistent photos.

Remaining assignment work is device verification, review of the actual assignment rubric/PDF, genuine student review/corrections and required screenshots/report/submission evidence. No additional optional feature is planned by this phase.

References reviewed: [SDK 58 StatusBar](https://docs.expo.dev/versions/v58.0.0/sdk/status-bar/), [React Navigation themes](https://reactnavigation.org/docs/themes/), [React Native Appearance](https://reactnative.dev/docs/appearance) and [Expo app appearance configuration](https://docs.expo.dev/versions/v58.0.0/config/app/).

Theme feature commits: `192b5c6` (typed palettes and Redux/device persistence), `90b0344` (dynamic UI, toggles, navigation/status/native appearance), `ce36fcf` (26 new tests). The accompanying documentation commit records the implementation report and AI usage. No push was performed.
