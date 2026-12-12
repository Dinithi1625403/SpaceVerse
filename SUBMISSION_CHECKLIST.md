# Orbit final submission checklist

Prepared 12 December 2026 for IN3210 Assignment 2 using the actual requirements/marking table pasted by the user. No local PDF is available, but the governing core requirements and deliverables are now known. Deadline, portal and any file-naming/link rules were not supplied; confirm those in the LMS. Checked items describe evidence only, not physical-device verification.

## Requirements and evidence

- [x] Reconcile the supplied assignment text: 100-mark breakdown, eight core requirements, Personal Notes & Photos, minimum three tests, bonus options and two-part ≤3-minute video.
- [ ] Confirm deadline/timezone, portal, file names and link permissions in the LMS; no numerical commit minimum or coverage threshold was specified in the supplied text.
- [x] Space & Science implementation: real Spaceflight News list/detail endpoints and article screens present; automated/API evidence in TEST_REPORT.md.
- [x] Authentication implementation: validation, simulated registration disclosure, SecureStore session services and separate navigation flows present and service-tested.
- [x] Persistent favourites implementation: account-specific keys, hydration gating, ordered writes and duplicate prevention covered by automated tests.
- [x] Compulsory Personal Notes & Photos implementation: direct saved-card action, note create/edit/delete, camera/gallery attachments, app-owned copies, preview/removal and retained notes. Automated native calls are mocked.
- [x] Remembered dark/light mode implemented/tested and matches one listed bonus option. Additional RNTL component tests also exist; bonus is up to +5 total, not +5 per option. Actual award is the evaluator's decision.
- [ ] Complete real Android end-to-end/device checklist below; resolve any failures before claiming completion.
- [x] Actual rubric mapped to implementation/evidence in ASSIGNMENT_AUDIT.md; no grade or unverified device result claimed.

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
- [ ] Optional: register.png with form/simulation disclosure.
- [ ] Capture home.png: actual loaded space news in dark mode.
- [ ] Capture details.png: real title/source/date/summary and Save control.
- [ ] Capture favourites.png: saved card and Add/Edit Note & Photos action.
- [ ] Capture personal-note.png: genuinely saved/reopened note and edit controls.
- [ ] Capture photo-attachments.png: real harmless attachments and Camera/Gallery controls.
- [ ] Optional: light-mode.png showing the implemented remembered-theme bonus.
- [ ] Copy images to the exact docs/screenshots/ paths in README; integrate real images into a two-column README gallery only after files exist. Check all links on GitHub.
- [ ] Rewrite at least three README Key decisions in your own words, including their benefits/trade-offs. Current text is explicitly a review draft.
- [x] AI_USAGE includes an actual student-directed change case: replacing the prior AI feature naming with Notes and requiring data-preserving migration. No manually typed student fix/test is invented.
- [ ] Review that correction account and AI-use disclosure; explain the reason honestly in your own words. Add personal experiences only if real.

## Final quality evidence

- [x] TypeScript: `npm run typecheck` passed during this documentation phase.
- [x] ESLint: `npm run lint` passed during this documentation phase.
- [x] Latest Jest/coverage run: 26 suites / 184 tests, zero failures. The required minimum of three meaningful tests is met.
- [x] Expo Doctor: 20/20 checks passed using project-local npm cache and EXPO_NO_CACHE=1.
- [x] Latest product SDK compatibility and Android Hermes export passed (1039 modules). Export is not a signed/installable build; not repeated for this documentation-only reconciliation.
- [x] Latest exercised-file coverage: statements 87.91%, branches 81.25%, functions 84.38%, lines 90.96%. No coverage threshold is specified in the supplied assignment.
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

- [x] DEMO_SCRIPT.md now budgets approximately 1 minute app flow and 2 minutes narrated code walkthrough, total ≤3 minutes.
- [ ] Record the real app flow: login → list → details → add favourite → genuine restart → favourite retained → twist. Show saved note/photo evidence; rehearse timing rather than stretching the video.
- [ ] Record about two minutes of voice-narrated technology/library locations and twist code explanation; do not substitute an app-only tour or a silent code scroll.
- [ ] Watch the exported video, check narration/readability and remove notifications/private information; ensure no token/password disclosure.
- [ ] Upload to the university-approved location; verify marker access from a signed-out browser or permitted test account.
- [ ] Repository URL: configured candidate above; final public access/branch still to verify.
- [ ] Demo URL: **student to supply after upload**.
- [ ] Optional: attach a release APK to a GitHub release. Not a required submission blocker; no signed APK has been produced. The supplied assignment does not require an AAB.
- [ ] University submission portal, file naming, archive format and any report/reflection URLs: **copy exact requirements from PDF/LMS**.

## Ordered submission procedure

1. Use the supplied deliverable list; confirm the exact deadline, portal, any file names and permitted links in the LMS.
2. Complete Android verification, resolve failures and record actual device evidence; review AI attribution/design decisions and write required personal reflections.
3. Capture the required Login, Home, Details, Favourites and Notes & Photos evidence, place genuine images in docs/screenshots/, embed existing files in README and check links. Extra screenshots are optional.
4. Rehearse DEMO_SCRIPT.md, record about 1 minute app flow plus 2 minutes narrated technical walkthrough (≤3 minutes total), upload and verify marker access.
5. Optionally create a release APK/GitHub release if useful. Do not submit a Metro export as an APK. Any source archive must exclude caches, node_modules, secrets and private photos; an archive is not a stated mandatory deliverable.
6. Review `git status` and `git diff`, commit remaining submission material selectively, push the intended branch yourself and verify anonymous repository access and final content.
7. Enter the verified repository/demo/build links and upload required files to the exact university portal. Preview/download the uploaded artefacts and check permissions before final submission.
8. Save the submission confirmation and timestamp. Mark this checklist complete only after those actions actually succeed.

## Four-tab Notes enhancement update

- [x] Home | Favourites | Notes | Profile implemented with typed routes; Notes selection/editor and Profile are inside the authenticated flow.
- [x] Home loaded-page search/inferred categories and Favourites search implemented; no extra API or private-key dependency.
- [x] Notes text/title search, actual-date/title sorting, text/photo filters, photo-only cards and shared Profile statistics covered by selector/mounted tests.
- [x] Account-specific Notes migration verifies the new copy before old-key removal; tests cover failure/retry, isolation, idempotence and unchanged photo references. Conflicting same-article versions remain preserved and visibly blocked for explicit recovery.
- [x] Latest checks: 26 suites / 184 tests; TypeScript/lint passed; Doctor 20/20; compatible SDK dependencies; Android Hermes export passed (1039 modules). Coverage: statements 87.91%, branches 81.25%, functions 84.38%, lines 90.96% of exercised files.
- [x] README, AI record, audit, report and evaluation/demo guidance reconciled with the supplied actual rubric and 1-minute/2-minute video split.
- [ ] Optional supplementary captures: `docs/screenshots/notes.png` and `profile.png`. Prioritize the actual required screenshot subjects listed above and refresh images after navigation is verified.
- [ ] On an existing installation, back up appropriately, launch without clearing app data and verify migrated note text/association/timestamps/photos survive. Never clear data to resolve a migration error.
- [ ] Test all four tabs, Add Note favourite selection, edit/delete-text versus delete-entry, camera/gallery, search/sort/filter, Profile live counts/theme/logout and restart/account isolation on Android.
- [ ] If a migration conflict is reported, preserve both original keys/photos and recover the conflicting records explicitly; no in-app conflict merging is provided.
- [ ] Complete personal reflections, actual device results and final screenshot/video/public-repository/submission access checks. Optional APOD/facts/extra animation were deliberately skipped.
