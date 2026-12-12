# Orbit final submission checklist

Prepared 12 December 2026 for IN3210 Assignment 2. **The assignment PDF is unavailable in this repository.** This is a provisional checklist based on the supplied request and observed code, not a certified transcription of university submission rules. Obtain the PDF and replace unknown requirements before submitting. Checked items describe the stated evidence only; implementation does not imply phone verification.

## Requirements and evidence

- [ ] Obtain/read the entire assignment PDF: domain/twist, marking breakdown, minimum tests/commits, bonus criteria, deadline/timezone, naming, archive/build/video/link and AI-disclosure rules.
- [x] Space & Science implementation: real Spaceflight News list/detail endpoints and article screens present; automated/API evidence in TEST_REPORT.md.
- [x] Authentication implementation: validation, simulated registration disclosure, SecureStore session services and separate navigation flows present and service-tested.
- [x] Persistent favourites implementation: account-specific keys, hydration gating, ordered writes and duplicate prevention covered by automated tests.
- [x] Compulsory Personal Notes & Photos implementation: direct saved-card action, note create/edit/delete, camera/gallery attachments, app-owned copies, preview/removal and retained notes. Automated native calls are mocked.
- [x] Optional persistent dark/light theme implemented and automatically tested; whether it earns bonus marks is unknown.
- [ ] Complete real Android end-to-end/device checklist below; resolve any failures before claiming completion.
- [ ] Compare all implemented features against the actual rubric; do not infer requirements or marks from feature names.

## Source and GitHub

- [x] Source, package.json/package-lock.json, Expo config and scripts tracked; no dependency/application-code changes in this documentation phase.
- [x] Meaningful existing Git history and new selective documentation commits; inspect `git log --oneline`.
- [x] Current tracked-file/ignore review: node_modules, .expo, .cache, coverage, .env files and debug output excluded; no suspected private-key/JWT/provider-token patterns found in the bounded tracked-text scan. This is not a full historical secret scan.
- [x] Tracked images are app icons/artwork; no tracked user-attachment directory or personal photo export found. Do not add private photos when capturing evidence.
- [ ] Verify public repository access while signed out/incognito: configured origin is https://github.com/Dinithi1625403/SpaceVerse. Local app name is Orbit; the different remote name is documented. Browser fetch could not verify anonymous access; do not claim it is public yet.
- [ ] After reviewing changes and adding genuine screenshots, selectively stage/commit your remaining materials, then push the intended branch yourself. No automatic push has occurred.
- [ ] Open the remote branch and ensure the final commit, docs, source and lockfile are present; check university branch/commit-count requirements.
- [ ] Verify installation from a fresh clone with `npm ci` and `npm start`; the existing installed workspace alone does not prove a clean installation.

## Documentation and screenshots

- [x] README.md includes setup, stack, Mermaid architecture, typed navigation, data/storage flows, limits, tests and screenshot plan.
- [x] AI_USAGE.md distinguishes observed AI work, recorded prompts, inferred phase summaries, corrections and student reflections still required.
- [x] ASSIGNMENT_AUDIT.md, TEST_REPORT.md and EVALUATION_GUIDE.md available.
- [x] docs/screenshots/ directory prepared with .gitkeep; no fake image files or broken screenshot embeds added.
- [ ] Capture login.png: masked login controls/demo hint.
- [ ] Capture register.png: form and simulated-account disclosure.
- [ ] Capture home.png: actual loaded space news in dark mode.
- [ ] Capture details.png: real title/source/date/summary and Save control.
- [ ] Capture favourites.png: saved card and Add/Edit Note & Photos action.
- [ ] Capture personal-note.png: genuinely saved/reopened note and edit controls.
- [ ] Capture photo-attachments.png: real harmless attachments and Camera/Gallery controls.
- [ ] Capture light-mode.png: readable Home or notes in light mode.
- [ ] Copy images to the exact docs/screenshots/ paths in README; integrate real images into a two-column README gallery only after files exist. Check all links on GitHub.
- [ ] Review the three README design decisions and explain benefits/trade-offs in your own words.
- [ ] Complete the personal reflections and any genuine personal-correction section in AI_USAGE.md; do not invent experiences.

## Final quality evidence

- [x] TypeScript: `npm run typecheck` passed during this documentation phase.
- [x] ESLint: `npm run lint` passed during this documentation phase.
- [x] Jest: `npm test -- --watch=false --runInBand` passed, 22 suites / 160 tests; zero failures.
- [x] Expo Doctor: 20/20 checks passed using project-local npm cache and EXPO_NO_CACHE=1.
- [x] Prior audit SDK compatibility and Android Hermes export passed; not repeated for documentation-only changes. Export is not a signed/installable build.
- [x] Prior coverage available: statements 88.25%, branches 81.79%, functions 85.66%, lines 90.99% of exercised files; not recollected during this phase.
- [ ] Verify rubric-specific test/coverage minimums against PDF.
- [ ] If application code/dependencies change after these checks, rerun relevant checks and refresh evidence.

## Android manual verification — pending

- [ ] Valid/invalid/empty/whitespace login, password visibility, rapid-submit prevention; registration email/password confirmation and simulated-success disclosure.
- [ ] Home/Favourites/Details/back navigation; original article opening; offline/error/retry/empty/image fallback and pull-refresh.
- [ ] Add/remove favourites and verify synchronized hearts. Remove a favourite and confirm its personal content is retained.
- [ ] Create/view/edit/save/delete note; blank/max-length checks and unsaved-draft navigation.
- [ ] Camera permission grant/deny/permanent deny/Settings; gallery selection/cancellation; capture/select several harmless photos, preview/remove; original gallery files remain.
- [ ] Kill/relaunch without clearing data: verified session, favourites, updated note, photos and chosen theme persist. Repeat offline then reconnect.
- [ ] Logout then hardware Back cannot reopen protected screens. A different real demo account has separate personal content; switching back restores the original account.
- [ ] Theme contrast, screen-reader labels, large fonts, safe areas, small-screen layout, scrolling and keyboard visibility.
- [ ] Record device model, Android version, client/build, date and actual failures/results in TEST_REPORT.md. No phone checks have yet been claimed.

## Demo and required links

- [x] DEMO_SCRIPT.md prepared for a rehearsed 2:55 narrated demonstration with exact screen actions.
- [ ] Record the actual demo; show both photo sources, note edit and genuine full-restart persistence. Keep within actual PDF duration.
- [ ] Watch the exported video, check narration/readability and remove notifications/private information; ensure no token/password disclosure.
- [ ] Upload to the university-approved location; verify marker access from a signed-out browser or permitted test account.
- [ ] Repository URL: configured candidate above; final public access/branch still to verify.
- [ ] Demo URL: **student to supply after upload**.
- [ ] Signed APK/AAB/build URL: **requirement unknown; student to supply if PDF requires it**. No signed build has been produced.
- [ ] University submission portal, file naming, archive format and any report/reflection URLs: **copy exact requirements from PDF/LMS**.

## Ordered submission procedure

1. Obtain PDF/LMS instructions and record the exact deadline, required artefacts, names and permitted links. Reconcile this checklist first.
2. Complete Android verification, resolve failures and record actual device evidence; review AI attribution/design decisions and write required personal reflections.
3. Capture the eight genuine screenshots, place them in docs/screenshots/, integrate only existing images into README and check links.
4. Rehearse DEMO_SCRIPT.md, record a real run under the permitted duration, upload and verify access.
5. Produce any required signed build/archive/report using the actual instructions; do not submit the Metro export as an APK. Exclude caches, node_modules, secrets and private photos from source archives.
6. Review `git status` and `git diff`, commit remaining submission material selectively, push the intended branch yourself and verify anonymous repository access and final content.
7. Enter the verified repository/demo/build links and upload required files to the exact university portal. Preview/download the uploaded artefacts and check permissions before final submission.
8. Save the submission confirmation and timestamp. Mark this checklist complete only after those actions actually succeed.

## Four-tab Notes enhancement update

- [x] Home | Favourites | Notes | Profile implemented with typed routes; Notes selection/editor and Profile are inside the authenticated flow.
- [x] Home loaded-page search/inferred categories and Favourites search implemented; no extra API or private-key dependency.
- [x] Notes text/title search, actual-date/title sorting, text/photo filters, photo-only cards and shared Profile statistics covered by selector/mounted tests.
- [x] Account-specific Notes migration verifies the new copy before old-key removal; tests cover failure/retry, isolation, idempotence and unchanged photo references. Conflicting same-article versions remain preserved and visibly blocked for explicit recovery.
- [x] Latest checks: 26 suites / 184 tests; TypeScript/lint passed; Doctor 20/20; compatible SDK dependencies; Android Hermes export passed (1039 modules). Coverage: statements 87.91%, branches 81.25%, functions 84.38%, lines 90.96% of exercised files.
- [x] README, AI record, audit, test report, evaluation guide and provisional 2:55 demo/source walkthrough updated. No PDF was found; exact assignment video rules remain unverified.
- [ ] Capture `docs/screenshots/notes.png` and `profile.png` in addition to the eight existing destinations; refresh all actual screenshots after the new navigation is verified.
- [ ] On an existing installation, back up appropriately, launch without clearing app data and verify migrated note text/association/timestamps/photos survive. Never clear data to resolve a migration error.
- [ ] Test all four tabs, Add Note favourite selection, edit/delete-text versus delete-entry, camera/gallery, search/sort/filter, Profile live counts/theme/logout and restart/account isolation on Android.
- [ ] If a migration conflict is reported, preserve both original keys/photos and recover the conflicting records explicitly; no in-app conflict merging is provided.
- [ ] Complete personal reflections, actual device results and final screenshot/video/public-repository/submission access checks. Optional APOD/facts/extra animation were deliberately skipped.
