# Orbit final test report

12 December 2026, Asia/Colombo. Windows PowerShell/cmd, Node v22.17.1, npm 10.9.2, Expo ~58.1.3, React Native 0.88.2, Jest/jest-expo. Initial Git tree clean on dev at f75e6c9. No dependency versions changed. No emulator or physical device used.

## Executed checks

| Command / check | Actual result |
| --- | --- |
| npm.cmd run typecheck | PASS: tsc --noEmit, exit 0 |
| npm.cmd run lint | PASS: expo lint, exit 0; no lint errors/warnings reported |
| npm.cmd test -- --coverage --watch=false --runInBand (initial) | FAIL: 21 suites passed, 1 failed; 150 passed, 1 dark journal navigation test timed out after 5 seconds while Android bundling ran concurrently |
| npm.cmd test -- --watch=false --runInBand --json --outputFile=.cache/audit-tests.json | Jest PASS: 22 suites, 158 tests, zero failures; PowerShell stderr redirection produced a NativeCommandError wrapper despite JSON success:true |
| Final coverage command below, through cmd.exe | PASS, exit 0: 22 suites, 160 passed, 0 failed, 0 snapshots; 27.407 seconds |
| npx.cmd expo-doctor (initial) | Blocked by EPERM writing global npm cache |
| npx.cmd --yes expo-doctor with npm_config_cache=$PWD/.cache/npm and EXPO_NO_CACHE=1 | PASS, exit 0: 20/20 checks; no issues detected |
| npx.cmd expo install --check (initial) | Blocked by EPERM writing global Expo native-module cache |
| Same compatibility command with EXPO_NO_CACHE=1 | PASS: Dependencies are up to date |
| npx.cmd expo export --platform android --output-dir .cache/audit-android (initial) | FAIL: sandbox denied hermesc.exe execution |
| Same export with required execution permission | PASS, exit 0: 1026 modules, 2.9 MB Hermes .hbc and metadata exported |
| Live valid DummyJSON POST /auth/login | HTTP 200 |
| Live /auth/me with returned token held in memory | HTTP 200, profile ID 1; token not printed or written |
| Live invalid login / invalid token | HTTP 400 / HTTP 401 |
| Live Spaceflight articles/?limit=1 and articles/{returned ID}/ | Both HTTP 200; detail ID matched list ID |
| Fresh live simulated registration | NOT RUN; request contract tested with a mock |
| Device/emulator, real camera/gallery, SecureStore/FileSystem restart | NOT RUN |
| Signed APK/AAB build and installation | NOT RUN |

```sh
npm.cmd test -- --coverage --watch=false --runInBand --coverageReporters=json-summary --coverageReporters=lcov --coverageReporters=text-summary --json --outputFile=.cache/audit-coverage-tests.json
```

The final command ran under cmd.exe with output redirected to `.cache/audit-coverage.log`, avoiding PowerShell's native stderr wrapper. Raw JSON and logs remain ignored local evidence. No tests were removed, assertions weakened or timeouts increased. The original timeout did not reproduce in isolated runs. The journal test's raw React act was replaced with Testing Library's environment-aware wrapper; final log had no act environment warnings.

## Actual coverage

| Metric | Covered / total | Percentage |
| --- | --- | --- |
| Statements | 789 / 894 | 88.25% |
| Branches | 620 / 758 | 81.79% |
| Functions | 239 / 279 | 85.66% |
| Lines | 606 / 666 | 90.99% |

Evidence: `coverage/coverage-summary.json`, `coverage/lcov.info`, `coverage/lcov-report/index.html`. Jest measures files loaded by tests; these are **not whole-repository coverage** percentages. Login/Register and RootNavigator do not have complete mounted UI coverage. The assignment minimum remains unknown without the PDF.

## Verification scope

- Auth validation, secure storage contracts and ordering, invalid sessions versus network failure, profile whitelisting and logout behavior.
- API endpoints/cache/retry/empty states; runtime parsing, malformed metadata, wrong detail identity and duplicate list IDs.
- Favourite reducers, storage roundtrip, hydration gates, ordered writes, failures/retry and account isolation.
- Mounted Favourites → Details journal access in both themes; note create/edit/delete; mocked photo attach/preview/remove; fresh-store restoration; failed hydration/retry and slow cleanup.
- Journal transaction rollback, file/path safety, permission denial/permanent denial/cancel branches, photo limits, stale picker/copy/save completions and retained personal content.
- Theme switching, invalid storage values, errors/retry, queued persistence, logout retention and tested contrast pairs.

Native modules and storage are mocked in automated tests. The requested 24-step flow is only partially verified: rendered journal flow and fresh-store persistence are automated, live auth/news contracts checked separately. No single physical end-to-end run joined all steps.

## Bugs found and fixed

1. API compile-time types trusted unchecked JSON: invalid values could reach UI, duplicates could reach FlatList, and Details could receive the wrong ID. Added runtime parsers and nine regression cases.
2. Journal test used raw React act and generated environment warnings. Replaced with Testing Library's wrapper.
3. README contained obsolete statements that API/journal/theme functionality was pending. Replaced with current behavior and evidence.
4. Broadened environment-file ignores and ignored coverage/debug output. Removed tracked debug.log from the index while retaining the local file.
5. Added audit/test/evaluation reports and current AI attribution. No UI redesign or dependency change.

Known limits: no token refresh; simulated registration; native-focused secure auth; local unencrypted personal metadata, no cloud sync; unsupported image formats rejected; hung native operations may stall persistence queues. Unused sampleDiscoveries.ts remains outside the active API path. No final screenshot archive, personal reflection or submission package verified.

## Required physical-device checklist — all NOT RUN

Record device/OS/build and real outcomes. Repeat applicable checks on Android and iOS.

1. Launch and inspect loading gate. Navigate Login/Register; test empty/whitespace inputs, invalid email, short/mismatched password, valid simulated registration and disclosure. Toggle passwords and rapidly tap submit.
2. Log in with emilys/emilyspass; confirm Home, tabs, real article fields/images, refresh, pagination, Details, original browser link and Back.
3. Test offline startup, stored-session offline retry, reconnect, invalid/expired token, timeouts and network errors. Confirm no unauthorized protected access.
4. Save a favourite, confirm synchronized hearts, open Add Note & Photos above long content. Create/save/view/edit/delete notes; test spaces, 1000-character limit and unsaved-draft alerts.
5. Grant/deny/permanently deny camera permission; open Settings; cancel picker. Capture and select gallery photos, attach several individually, preview/close/remove. Test oversized and unsupported images.
6. Check dark/light auth screens, headers/tabs/status bar, inputs, journal, photo modal and dialogs. Check large text, screen readers, small phones/tablets, safe areas, scrolling and keyboard clipping.
7. Save favourite/note/photos/theme; completely kill and relaunch. Verify real SecureStore restoration and disk persistence of every feature. Repeat offline then reconnect.
8. Remove favourite and confirm retained journal. Re-save to edit; explicitly delete retained personal content. Remove Orbit attachments and confirm gallery originals remain.
9. In a test build simulate missing/damaged files, AsyncStorage failures, copy/deletion failures; verify error/retry and preservation of committed content.
10. Logout; hardware Back must not reopen protected screens. Log in with another existing account and verify isolation, then return to first account. Theme remains device-wide.

## Git and remaining submission tasks

Fix commit: 83eddec. Test/ignore commit: 91edd8f. Documentation commit follows in git log. Selective staging; no push or history rewrite. No dependency changes.

Obtain the missing PDF and reconcile every marking/submission/Git requirement. Complete device checks; capture genuine screenshots/demo evidence; write personal reflections and review AI disclosure. Prepare any required signed build, archive or video and submit through the university's required channel. No grade or total compliance guarantee is made.

## Documentation preparation recheck — 12 December 2026

Application code/dependencies were unchanged in this phase. Fresh commands completed:

| Command | Result |
| --- | --- |
| npm.cmd run typecheck | PASS, exit 0 |
| npm.cmd run lint | PASS, exit 0; no errors/warnings reported |
| npm.cmd test -- --watch=false --runInBand --json --outputFile=.cache/submission-tests.json | PASS, exit 0; 22 suites / 160 tests; zero failures |
| npx.cmd --yes expo-doctor | PASS, exit 0; 20/20 checks with npm_config_cache set to project .cache/npm and EXPO_NO_CACHE=1 |

Typecheck/lint/test logs are `.cache/submission-typecheck.log`, `.cache/submission-lint.log`, `.cache/submission-tests.log`; machine-readable results are `.cache/submission-tests.json`. These are ignored generated evidence. Coverage, live HTTP and Android export were not repeated; their earlier results above remain historical audit evidence.

Repository cleanliness review checked tracked filenames, ignore behavior for dependencies/caches/env/debug output and bounded tracked-text patterns for private keys, provider tokens and JWT-like values. No matching suspected credential patterns found; only bundled app icons/NASA artwork are tracked images. No personal photo exports or generated dependency/cache directories were tracked. This is not an exhaustive security scan or historical secret audit. Documentation references to local files were checked; planned screenshots remain plain text destinations without broken image embeds. No application screenshot exists yet; docs/screenshots/.gitkeep only preserves the directory.

Configured origin: https://github.com/Dinithi1625403/SpaceVerse. Public/anonymous access could not be confirmed by browser fetch. The PDF remains absent. Fresh-clone installation, actual Android checks, screenshot capture, personal reflection, demo recording/upload, any signed build and final university submission are still NOT RUN. Follow SUBMISSION_CHECKLIST.md and DEMO_SCRIPT.md.

## UI redesign regression — 12 December 2026

Observed source-level problems: repeated large heading styles, weak hierarchy between metadata/body/actions, excessive auth/card padding, detached journal presentation, percentage-based photo tiles vulnerable to crowding, and a photo modal relying on a fixed top inset. No device layout failure is claimed from inspection alone.

Presentation changes: centralized type/weight/icon/control/card/input/photo/navigation styles; navy/lavender journal surfaces and subtle native gradients; a compact branded Saturn authentication hero and focused form panel; input focus borders; labelled loading/icon actions; real first-article spotlight; source/date badges and editorial summary typography; collection header/count/journal preview; distinct My Space Journal, compact note/photo headings and destructive actions; wrapping photo tiles/actions; safe-area full-size preview without a forced fade; active tab surfaces and consistent headers. Journal-first navigation remains intact. No business service, reducer, route type, dependency or bundled asset changed.

| Final command / check | Result |
| --- | --- |
| npm.cmd run typecheck | PASS, exit 0 |
| npm.cmd run lint | PASS, exit 0; no errors/warnings |
| npm.cmd test -- --watch=false --runInBand --json --outputFile=.cache/ui-tests.json | PASS, exit 0: 23 suites / 166 tests, zero failures |
| npx.cmd --yes expo-doctor | PASS, exit 0: 20/20 using project-local npm cache and EXPO_NO_CACHE=1 |
| git diff --check | PASS |
| Native/device visual, keyboard, permissions and physical restart checks | NOT RUN |
| New coverage, live HTTP and Android export | NOT RUN this phase; earlier results are historical |

All 160 previous tests passed after the redesign. Six new mounted tests exercise icon-action labels, loading actions retaining their accessible name/blocking another submission, and reversible password visibility/inline validation in both themes. Existing contrast checks now include journal backgrounds. The first typecheck of the new test found an unavailable matcher; its assertion was corrected to the installed library's supported toHaveProp form, then checks passed. Existing tests/assertions were not weakened. Raw logs: `.cache/ui-typecheck.log`, `.cache/ui-lint.log`, `.cache/ui-tests.log`; test JSON: `.cache/ui-tests.json`.

Changed source groups (exact files):

- `src/theme/{tokens.ts,colors.ts,index.ts,themeSlice.test.ts}`.
- `src/components/{AppButton.tsx,AppInput.tsx,AuthLayout.tsx,SpaceCard.tsx,FavouriteButton.tsx,ThemeToggle.tsx,LogoutButton.tsx,LoadingScreen.tsx}`; new `controls.test.tsx`.
- `src/features/auth/screens/{LoginScreen.tsx,RegisterScreen.tsx}`.
- `src/features/discovery/screens/{HomeScreen.tsx,DetailsScreen.tsx}` and `components/ArticleState.tsx`.
- `src/features/favourites/screens/FavouritesScreen.tsx`.
- `src/features/journal/components/{JournalPreview.tsx,JournalSection.tsx,NoteEditor.tsx,PhotoAttachments.tsx,RetainedJournal.tsx}`.
- `src/navigation/{HomeStack.tsx,FavouritesStack.tsx,MainTabs.tsx}`.
- README.md, AI_USAGE.md and this report record current results/attribution. No dependencies installed.

Accessibility/performance: 48-point icon controls, 52-point minimum shared buttons, expanding text/buttons, explicit loading labels, decorative icons excluded where appropriate, focus/error cues and safe-area photo preview. Cards and camera/gallery actions remain separate press targets; lists remain virtualized without nested scrolling/new requests. Theme StyleSheets are cached once, imagery remains local fallback/real API, no Base64 or animation libraries introduced. This is not a full accessibility certification. Gradients/shadows, photo decoding and native theme behavior need actual device inspection; solid surfaces remain usable if decorative gradients are unsupported.

Image evidence: existing Saturn PIA11141, NASA/JPL/Space Science Institute; source and usage links in README. No fake imagery/screenshots or newly downloaded assets. Article images remain supplied by the real API.

UI-specific device checklist (all pending, in addition to the earlier full regression checklist):

- [ ] On a small Android phone, open Login/Register with keyboard and large system font; every field, error, submit and navigation control remains reachable.
- [ ] In both themes, inspect hero overlays, source badges, long titles, featured card, safe areas, headers/tabs and loading/error/empty panels; pull-refresh and pagination still work.
- [ ] Check TalkBack order/labels, password toggles, loading button name and separate Save/card navigation targets.
- [ ] Favourites → Add/Edit Note & Photos opens the journal first; create/edit/delete notes and verify no clipped buttons/counter at large font sizes.
- [ ] Attach camera/gallery images, inspect wrapping tiles/actions, preview/close with device cutouts/navigation bars and remove individual copies. Check permission/cancellation errors.
- [ ] Toggle theme while editing without losing the draft; save content, fully restart, verify session/favourites/notes/photos/theme; switch accounts and verify isolation.
- [ ] Re-capture the planned submission screenshots from the actual redesigned app and rehearse the demo. No device screenshots were produced by this phase.
