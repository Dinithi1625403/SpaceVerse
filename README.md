# Orbit ? Space & Science Discovery

IN3210 Mobile Applications Development, Assignment 2. Assigned domain: **2 ? Space & Science**. Assigned twist: **4 ? Personal Notes & Photos** (pending).

Orbit currently covers authentication and navigation for Lessons 01-07. Discovery content is explicitly local sample data, not a live news feed.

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
- `src/features/discovery`: local sample data and Home/Details screens.
- `src/features/favourites`: honest empty state; no persistence yet.
- `src/store`: configureStore, inferred RootState/AppDispatch and typed Redux hooks.
- `src/navigation`: typed route lists and navigators.
- `src/components`: reusable controls, auth layout, loading, logout and SpaceCard.
- `src/theme/index.ts`: colours, spacing, radius, typography and shared styles.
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
6. **Navigation:** route types catch invalid names and parameters during typechecking. Details receives only an ID and looks up the local sample. Missing IDs show a fallback. Native headers provide back navigation.
7. **UI:** shared tokens and components provide a consistent dark palette, labelled inputs, visible errors, password toggles, minimum 48-point controls, safe areas and keyboard-aware scrolling. Content width is capped for tablets. Device accessibility and responsive behavior still need manual review.

## Key decisions ? drafts for student review

Rewrite these explanations in your own words after reviewing the code.

- Retained the existing React Navigation architecture because this phase explicitly requires native stack and bottom tabs; did not migrate to Expo Router.
- Kept UI, validation, HTTP and token storage separate so each responsibility is understandable and service logic is testable.
- Redux Toolkit now owns the shared authenticated profile. AuthContext was removed. Authentication status is derived from the presence of the user, avoiding contradictory flags. Async session services finish secure storage work before components dispatch pure profile actions.
- Do not remove a potentially valid token when the network is unavailable. Only explicit authentication failures trigger removal.
- Do not claim favourites or registration persistence. Future features are labelled as pending.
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

Pending: real Spaceflight News API with RTK Query, persistent favourites, personal notes, camera/gallery attachments and bonus features. No fake implementations are included. Token refresh is not implemented; expired sessions require login. SecureStore targets Android/iOS; browser authentication is not implemented. No physical device, emulator or interactive UI validation was performed during this audit.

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
