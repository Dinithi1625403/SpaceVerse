# Orbit ? Space & Science Discovery

IN3210 Mobile Applications Development, Assignment 2. Assigned domain: **2 ? Space & Science**. Assigned twist: **4 ? Personal Notes & Photos** (pending).

Orbit currently covers authentication and navigation for Lessons 01?06. Discovery content is explicitly local sample data, not a live news feed.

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

Expo 58, React Native 0.88, React 19, TypeScript, React Navigation 7 native stack and bottom tabs, Expo SecureStore, Feather via @expo/vector-icons, ESLint and Jest with jest-expo.

- `src/features/auth`: screens, AuthContext, API, secure storage, types, pure validation and tests.
- `src/features/discovery`: local sample data and Home/Details screens.
- `src/features/favourites`: honest empty state; no persistence yet.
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
- Used a small AuthContext as the current session boundary. **Redux Toolkit is still required by the final assignment and is not installed or implemented.** Feature services/types can be reused when moving user/session state to a slice and async actions later.
- Do not remove a potentially valid token when the network is unavailable. Only explicit authentication failures trigger removal.
- Do not claim favourites or registration persistence. Future features are labelled as pending.
- The scoped lint exception in AuthContext documents startup synchronization with secure storage and the server; state updates happen after asynchronous work.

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

Pending: real Spaceflight News API, Redux Toolkit migration, persistent favourites, personal notes, camera/gallery attachments and bonus features. No fake implementations are included. Token refresh is not implemented; expired sessions require login. SecureStore targets Android/iOS; browser authentication is not implemented. No physical device, emulator or interactive UI validation was performed during this audit.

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

**Where will Redux fit?** The auth feature's state and async workflows can move to Redux Toolkit while retaining service, validation and screen boundaries. That migration remains future work.

**What do the tests prove?** Pure validation and mocked service contracts behave as asserted. Device navigation, layout and real encrypted storage still require manual testing.
