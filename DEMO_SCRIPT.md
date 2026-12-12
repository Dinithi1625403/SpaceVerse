# Orbit assignment demo: app flow + narrated code walkthrough

**Required duration: at most 3 minutes. Required split: about 1 minute app flow and 2 minutes code walkthrough/technical explanation.** This schedule follows the assignment text supplied by the user; it supersedes the earlier app-heavy script. It is a recording plan, not completed device-test evidence.

Prepare editor tabs listed below and a real Android client with internet, public DummyJSON credentials and a harmless gallery photo. Rehearse with a timer. Keep passwords masked and notifications hidden. Use only actual running screens/code. Record genuine app restart without clearing its data. If the real restart or picker takes longer, shorten narration/taps and rehearse again; never fake persistence or accelerate the explanation into an unreadable video.

## Part 1 — actual app flow, approximately 0:00–1:00

| Time | Exact actions | Short narration |
| --- | --- | --- |
| 0:00–0:08 | Show Login; enter emilys / emilyspass and Sign In. | “Orbit is my Space and Science discovery app. I sign in using DummyJSON.” |
| 0:08–0:18 | Show real Home cards; open one article's Details, then Save. | “Home loads live Spaceflight News articles. Details fetches by ID, and I save this article to Favourites.” |
| 0:18–0:35 | In the same Details Notes section, enter a short thought, Save Note, then Gallery and select a harmless real image. | “My compulsory twist attaches a short note and a photo to a favourite. Here I save the text and a gallery photograph.” |
| 0:35–0:48 | Wait for save/processing feedback to finish; fully stop/reopen the same app/client without clearing data. | “I now restart the application without clearing its saved data.” |
| 0:48–1:00 | Open Favourites, show retained favourite, use Edit Note & Photos to show restored text/photo in Details. Briefly open the existing note's Edit control. | “The favourite, personal note and photograph remain. The same saved content can be edited or removed from Details and the Notes tab.” |

Use a very short genuine note and rehearse the picker/relaunch. If 60 seconds is not practical, modestly adjust the split while retaining approximately one minute of flow, approximately two minutes of explanation and a total no longer than three minutes. The required flow is login → list → Details → save favourite → restart → favourite retained → twist; saving the note/photo before restart also demonstrates their persistence. Camera capture and denial cases still require manual testing; the gallery demonstration must not be described as a camera test.

## Part 2 — narrated technical explanation, approximately 1:00–2:58

Show the actual code at the named functions; do not silently scroll or read whole files. These are suggested beginner-friendly words to review and explain in your own voice.

| Time | Source to show | Suggested explanation |
| --- | --- | --- |
| 1:00–1:18 | src/navigation/RootNavigator.tsx and types.ts; briefly MainTabs.tsx | “This is an Expo React Native application written in TypeScript. RootNavigator separates signed-out and signed-in screens. MainTabs registers Home, Favourites, Notes and Profile. Typed route parameters pass only an article ID to Details, so the destination loads its own data.” |
| 1:18–1:38 | src/store/store.ts and src/features/discovery/services/spaceAPI.ts | “Redux Toolkit owns shared application state. The store registers feature reducers and middleware. RTK Query handles news requests and caching; these list and detail endpoints generate hooks used by the screens. Loading, error and empty states come from actual request state.” |
| 1:38–1:52 | src/features/auth/services/authSession.ts and tokenStorage.ts | “The login service saves the access token in Expo SecureStore before updating the public Redux profile. Tokens are not persisted in AsyncStorage. Startup verifies the saved token. Logout removes it before clearing authenticated state. Registration is explicitly simulated.” |
| 1:52–2:18 | src/features/notes/components/NoteEditor.tsx; services/notesActions.ts; notesSlice.ts; notesStorage.ts | “For the twist, useState holds an unsaved draft. Save dispatches changeNotes with the account, session version and article ID. The thunk validates and writes account-specific metadata through AsyncStorage before publishing the result. The slice and selectors share this saved entry across Notes, Favourites and Details. Deleting text preserves attached photos.” |
| 2:18–2:38 | src/features/notes/services/photoPicker.ts and photoStorage.ts | “ImagePicker handles camera or gallery selection, cancellation and camera permission denial. FileSystem copies the selected file into Orbit's document directory. Redux and AsyncStorage store metadata, not Base64 images. Only validated app-owned copies can be removed; gallery originals remain untouched.” |
| 2:38–2:51 | services/notesMigration.test.ts, notesIntegration.test.ts or auth/utils/validation.test.ts | “Tests cover validation, storage failure, migration, account isolation and note/photo operations. The current suite has 184 passing tests. Native services are mocked, so actual Android permission and restart checks are separate. Migration verifies the new copy before removing old metadata.” |
| 2:51–2:58 | src/theme/themePersistence.ts or return to app | “Theme tokens keep the interface consistent, and AsyncStorage remembers the selected dark or light mode. The README explains my key decisions and AI_USAGE records the assistance and the naming change I requested.” |

Target total 2:58, leaving a small margin before 3:00. Rehearse rather than assume this text automatically fits your speaking speed. Do not claim you personally wrote/tested AI-assisted code unless true. Study and rephrase the explanations; the student is responsible for understanding every submitted line.

## Source-study checklist before recording

- Navigation: RootNavigator restore/retry; MainTabs; AuthStack; NotesStack; typed route lists in navigation/types.ts.
- State/API: configureStore in store/store.ts; spaceApi endpoints/hooks; notesSlice, changeNotes and selectors.
- Secure auth: signInSession/restoreSession/signOutSession and saveToken/getToken/removeToken.
- Metadata/persistence: notesStorage.load/save, account keys, migration validation/readback and queued transactions.
- Twist: NoteEditor local draft/save; NotesSection reuse; photoPicker.pick; photoStorage.copy/remove/cleanup/resolvePhotoUri.
- Testing: one meaningful validation/reducer test plus a photo/persistence or migration case; explain mocks honestly.

Before upload, watch the exported video: audible voice, readable actual code/screens, required app flow, clear twist explanation and total ≤3 minutes. Verify marker access to its link. A release APK is optional; a public repository and narrated video are required. If the LMS supplies extra instructions, follow those without inventing a longer duration or additional deliverables.