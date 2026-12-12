# Orbit demo script and source walkthrough

Provisional duration: 2:55, stop before 3:00. The assignment PDF is unavailable, so its exact video requirements/duration remain UNVERIFIED. Confirm the PDF/LMS first and adjust this schedule if required. This is a recording plan, not device-test evidence.

Rehearse on Android with working internet, a compatible Expo Go/build, public demo credentials and two harmless photos. Turn off notification previews. Keep passwords masked. Allow real permission prompts; do not simulate capture or restart. Record phone interactions and a brief real desktop source view; no fabricated screens. Re-record if an operation fails or exceeds the time limit.

| Time | Exact actions | Natural narration |
| --- | --- | --- |
| 0:00–0:10 | Show Login and briefly open Register/disclosure, then return. | “Orbit is a Space and Science discovery app: discover the universe, capture your thoughts. DummyJSON registration is simulated; new accounts cannot log in.” |
| 0:10–0:25 | Sign in as emilys / emilyspass; show Home. | “I use an existing demo account. Orbit validates the form and saves the session token securely before opening the protected screens.” |
| 0:25–0:45 | Type NASA in Search articles, clear it, select NASA then All; open the spotlight article by tapping its card, show Details and Save. | “These are real Spaceflight News articles. Search and inferred categories apply to the loaded page. Details fetches by article ID, and I save this discovery.” |
| 0:45–0:55 | Open Favourites and show saved card; open Notes, Add Note, choose the favourite with Add or Edit Note. | “Favourites and Notes share the same personal content. Notes lets me choose a saved article and open its editor directly.” |
| 0:55–1:20 | Type a short note, Save Note, Edit Note, add a short sentence and Save Note. | “I create and edit an account-specific note. A successful save means its metadata has reached local storage, rather than just changing the screen.” |
| 1:20–1:50 | Camera: capture/confirm a harmless object. Gallery: select another image. Open/close a photo preview. | “Camera and gallery attachments are copied into Orbit's persistent file storage. I can preview or remove individual copies without deleting gallery originals.” |
| 1:50–2:00 | Open Profile; show actual counts; select Light mode. | “Profile derives saved-article, text-note and photo totals from Redux. This theme preference is saved across logout and restart.” |
| 2:00–2:25 | Fully stop/reopen the same app/client without clearing data, wait for session verification; open Notes and the saved entry. | “After a genuine restart, the account session, favourite, edited note, photograph copies and selected theme remain. The same note is also available from Details.” |
| 2:25–2:55 | Switch recording to actual source files listed below, using prepared editor tabs; point to the functions while narrating. | “MainTabs defines four typed tabs. The Notes slice holds saved state; changeNotes coordinates transactions. RTK Query fetches articles. Session services use SecureStore. Notes storage uses AsyncStorage, while ImagePicker and FileSystem handle capture and durable copies. Migration verifies the new account copy before removing old metadata.” |

## Exact source tabs/functions for the 30-second walkthrough

Open these beforehand and highlight the important lines; avoid trying to read entire files aloud:

- `src/navigation/MainTabs.tsx` and `types.ts`: MainTabs, MainTabParamList, NotesStackParamList.
- `src/features/notes/notesSlice.ts`: notesSlice and restoreNotes; `services/notesActions.ts`: changeNotes.
- `src/features/discovery/services/spaceAPI.ts`: spaceApi endpoints/generated query hooks.
- `src/features/auth/services/authSession.ts`: signInSession/restoreSession; tokenStorage.ts: saveToken/getToken/removeToken (do not show real values).
- `src/features/notes/services/notesStorage.ts`: notesStorage.load/save; notesMigration.ts: migrateNotesStorage and verified removal ordering.
- `src/features/notes/components/NoteEditor.tsx`: local draft and save; services/photoPicker.ts: photoPicker.pick; services/photoStorage.ts: copy/remove/resolvePhotoUri.

The last segment can use a short prepared split view of real code; the source list is a study guide, not a claim every function can be explained deeply in 30 seconds. If the rubric requires a longer walkthrough, follow its duration and expand this section.

Swiping away Expo Go must actually restart its JavaScript session on your device. If it does not, use Android Force stop and reopen the project, preserving its data. Do not uninstall/clear storage. If authentication expires, content fails to restore or camera permissions delay the run, resolve the problem and rehearse again before claiming success. Omit optional preview/theme commentary first if needed; preserve compulsory auth/API/favourites/Notes/both photo sources/persistence evidence. Never claim physical verification from automated tests.