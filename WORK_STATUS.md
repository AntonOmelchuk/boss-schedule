# Respawn — Frontend work status

## Notification badge preference — 2027-01-02

- [PR #233](https://github.com/AntonOmelchuk/boss-schedule/pull/233), branch `feat/content-badge-preference` from dev `bb0c61480c209863e3ecd8c93246ebfcf1d47c6a`, implementation `78cc1c90dede406b4ddf1002d79a4536244ec508`. Open, not merged; keep pending version 1.3.1 (main is 1.3.0).
- Settings offers a bilingual, accessible device-local toggle to guests and members. Off immediately clears navigation counts and castle/clan highlights and pauses badge-only subscriptions/polling/expiry timer; on starts new first-success silent baselines. Existing default-on baselines, cross-tab preference and acknowledgment sync, regular page data, registration status and personal Web Push are preserved. No additional Firebase reads/writes, rules, backend or bot changes.
- Validation: 152 Node tests (4 new), scoped ESLint and production Vite/PWA build passed on SHA-verified dev source with locally regenerated existing startup images. Mocked Chromium at 320/390/768/1440px (EN/UA, guest/member) verified Settings layout/toggle, existing counts, unsubscribing, reload persistence, silent re-enable, subsequent changes, cross-tab preference, and unchanged registration-closed status. Full lint still has two unrelated pre-existing max-len errors in FeatureAnnouncement and ScheduleBuilder. Actual deployed browser/PWA smoke testing pending. No live requests/writes, merge or release.

## Per-castle siege notifications — 2027-01-01

- Topic `feat/per-castle-siege-badges` targets dev `867e9c0b`. Gold card ring, localized +N new and highlighted new participant rows. Acknowledgment on closing the specific participant dialog, gated by matching occurrence, visible online page and names actually displayed. Existing device-local storage and cross-tab sync retained; no extra Firebase queries, backend or rules changes. Owner requested version 1.3.1; package manifest and lockfile updated together.
- Validation: 16 targeted Node tests passed (content badges and participant refresh), including exact event ID/occurrence mapping, independent castle counts, legacy storage, late arrivals and expiry. Full clone/build/lint and desktop/mobile visual preview remain unverified (TLS clone failure). No merge or deployment requested.

## Navigation badge stabilization — 2026-12-31

- Topic `fix/content-siege-badges` targets dev `184050b`. Owner confirmed unseen registered clan counts, not total registration count. Add Castle/Statistics badges using the existing loaded Respawn snapshot, canonical clan names, occurrence-scoped baselines, expiry and local acknowledgment on Castles. Keep Epic/Media/Marketplace behavior. Avoid text overlap by placing desktop counts in flow and using a reserved mobile icon slot. No additional RTDB subscription, rules, backend, data or version changes (1.3.0).
- Validation: seven focused Node tests passed against source files fetched from current dev with modified badge utilities. Full repo clone unavailable (TLS access failure), Chromium executable missing; full lint, Vite build and actual browser/device checks remain pending. Verify the preview at narrow mobile widths, 99+ counts, desktop dropdown, and Castles acknowledgment before release. No merge or deployment requested.

## Respawn clickable event details — 2026-12-31

[PR #229](https://github.com/AntonOmelchuk/boss-schedule/pull/229) targets dev from `ed5e200c`, branch `feat/respawn-event-details`, implementation `f0fee48c`. Open for review, not merged.

The next-event card, Grid and Calendar open a single responsive black dialog from the event icon. Countdown ticks locally, hall locations and castle clan lists come from the existing RTDB event snapshot; show the last check time and occurrence-specific registration closure. Independent alert buttons and existing event scheduling/filtering are preserved. No new network requests, Firebase writes/rules or backend changes.

Validation: 139 Node tests, scoped ESLint and Vite/PWA build passed on reconstructed dev with generated startup assets and existing dependencies. Full lint retains two unrelated max-len errors in FeatureAnnouncement and ScheduleBuilder. Browser/device smoke test remains pending; local Chromium unavailable. Loot Randomizer was reported working again by the owner; no 429 entries were returned in the Render status-code query and no fix was applied without a confirmed failing endpoint.

## CP Details rankings and modal theme — 2026-12-31

[PR #228](https://github.com/AntonOmelchuk/boss-schedule/pull/228) targets dev from `0470259b`, branch `fix/cp-dialog-member-rankings`, implementation `f7e0f4d1`. Open for review, not merged.

The points CP dialog uses the black application background. Member attendance, streak and activity rankings exclude zero-event rows for the selected period without changing the full CP roster, period totals, or Iron Gates roster matching. EN/UA empty state distinguishes zero attendance from unavailable data.

Validation: 137 Node tests, scoped ESLint and Vite/PWA build passed on reconstructed dev with existing dependencies and generated startup assets. Full lint retains two pre-existing max-len errors (FeatureAnnouncement and ScheduleBuilder). Local Chromium executable is missing; desktop/mobile visual smoke tests remain pending. No Firebase data/rules changes, backend dependency or production deployment.

## Calendar local-week dates — 2026-12-31

[PR #227](https://github.com/AntonOmelchuk/boss-schedule/pull/227) targets dev from `a0274bb1`, branch `fix/calendar-week-dates`, implementation `46e0cf43`. Open for review, not merged or deployed to production.

Calendar columns match exact local dates, including year/week boundaries and DST, not weekday alone. Current week advances as time ticks. Event IDs are forwarded to the existing cards. Existing filters and UTC event scheduling are unchanged.

Validation: focused regression tests, combined reconstructed dev 130 Node tests, scoped ESLint and Vite/PWA build passed. Full lint retains two pre-existing unrelated max-len errors. Chromium smoke test could not start because its executable is missing. Runtime checks pending; no live writes.

## Offline handler — 2026-12-30

[PR #220](https://github.com/AntonOmelchuk/boss-schedule/pull/220), implementation `fc4e1901`. Merged into dev; combined reconstructed dev source passed 115 Node tests and production PWA build.

- Proposed branch `feat/offline-handler` from dev 5f11c201. Browser online/offline/resume events drive a bilingual full-screen state. An initial offline launch defers the app; a mid-session interruption leaves mounted pages and unsaved inputs intact behind an inert screen. No cached boss/loot data is presented as current. An installed service worker falls back to its precached shell for navigation failures, not API or asset requests.
- Connectivity status reflects the browser network signal rather than individual API failures; 502/API errors remain existing errors. A first visit with no cached app shell still requires internet. Device/browser smoke test remains pending; focused Node test and changed-file ESLint passed.

## Current handoff — 2026-12-29: System diagnostics

- Branch `feat/system-diagnostics` from dev `365b5334f0fc1bc0395c162429e770884ae23622`. Proposed, not merged or deployed.
- System Status now has Overview, Logs and Versions tabs. Diagnostics use fixed anonymous event codes, client cooldown and stable dev/prod origins only. Admin reads grouped diagnostics via backend; service observations are not synthetic health probes. No version change or changes to existing activity reporting. Deploy compatible backend first; shared backend messages are not separated by frontend environment.
- Validation: 81 Node tests passed on local snapshot including two diagnostics tests; scoped ESLint passed. Full build blocked by missing unrelated AppUpdateManager in the local snapshot; current-dev CI and browser checks pending.


## Current handoff — 2026-12-29: instant Loot Randomizer mode switching

- Branch `fix/loot-mode-switch-loader` targets dev `ae6ed8d12db0dca288fc6c9fae3fcaf895323290` (merged #214). The weekly preview loads once per page session and is reused when switching between Classic and Weighted. Explicit Refresh, retry and stale-snapshot (409) recovery invalidate the preview and fetch updated data without the full-page overlay; weighted rolls remain disabled until valid eligible data arrives. Initial roster/preview loader and roll animation are unchanged. No additional version bump (1.3.0); no backend, roles, DKP, randomizer, or persistence changes.
- 103 Node tests passed, including two source-level lifecycle regression guards; scoped ESLint, Vite/PWA production build and diff check passed. Local Chromium executable is unavailable. Live mobile/desktop checks are pending; no official/test draw was saved.

## Selective content skeletons — 2026-12-30

[PR #219](https://github.com/AntonOmelchuk/boss-schedule/pull/219), implementation `52c969c1`. Merged into dev; combined reconstructed dev source passed 115 Node tests and production PWA build.

- Proposed branch `polish/selective-content-skeletons` from dev 5f11c201. Only Marketplace's loading listing grid and CP Management's initial board need new placeholders. Schedule and Media already use appropriate local skeletons. Keep the animated-logo loader for lazy routes, dashboard fetches, tournament bootstrap and loot randomizer, and preserve existing error/empty states.
- Two focused source tests and scoped ESLint passed; real responsive browser smoke test pending. No changes to data or business logic.

## Previous handoff — 2026-12-29: 1.3.0 milestone and Epic Stats polish (merged #214)

- Branch `fix/epic-stats-release-1-3` targets dev `61ace2c25e6fb846c7ea615e4ff7e713bfe1ac49` (merged #213). Owner requested 1.3 as the release checkpoint; manifest/lockfile use SemVer 1.3.0. Build-ID update detection handles a lower numeric version. Prior builds without the new controller may require one manual reload/update.
- Epic Stats: two compact mobile summary cards, full-row Treasury, enlarged non-desktop donut with non-overlapping swatch legend, adaptive desktop CP allocation scroll with wider category slots and persistent legend. CP comparison now uses five streak-inspired dark gradients, neutral labels/chips with small matching accent dots, and readable line accents. No business logic, API, roles, push, database or bot changes.
- Follow-up in [PR #214](https://github.com/AntonOmelchuk/boss-schedule/pull/214), on top of `40ba8655`: remove the automatic update enabled/interval row from public Settings; retain current version, manual update controls, automatic update behavior and ADMIN policy management. No additional version bump.
- 101 Node tests passed; scoped ESLint and Vite/PWA production build passed. Full lint retains two known unrelated max-len errors. Existing iOS launch assets regenerated locally for tests; not changed in the PR. Local Chromium executable is unavailable; actual responsive preview and native device checks remain pending.
- Prior checkpoint #213 was merged to dev. Effective Firebase app_update_policy rule was published with owner approval and reloaded/read back, with all other rules unchanged. No policy values or live data changed in this PR. Verify dev then production rollout separately.

## Previous handoff — 2026-12-29: smart updates and PWA startup

- [PR #213](https://github.com/AntonOmelchuk/boss-schedule/pull/213), implementation commit `7609aebb18e5a592a50fff1161b28cea89e45aa0`. Branch `feat/smart-app-updates` targets dev base `ebf6ab58604baada692754143cafd2c18c982a8d` (merged #211). Proposed version 1.12.9.
- Single metadata-check controller: default 5 min active/online, launch/resume/focus/reconnect with 60s minimum gap, no concurrent checks, build ID detection, safe-tab-only activation, session retry loop guard. Loot, editing, dialogs and other non-read-only routes defer auto reload. Settings always provides bilingual check/update and status; no persistent release toast.
- Admin App Updates (ADMIN only, owner's clarification) stores enabled and 5/15/30/60/120 min in shared RTDB `app_update_policy`. Missing policy uses default; denied or malformed read is manual-only. New scoped rule fragment `firebase/app-updates.rules.json` must be validated in isolation and merged into existing rules by owner; no live writes or rule changes performed.
- Native OS startup splash is static (iOS PNGs for 18 common device profiles, portrait/landscape; other sizes use OS fallback; Android manifest). HTML splash uses existing animated logo on black with reduced-motion support and no text or artificial delay; native images excluded from precache. Existing route loaders unchanged.
- Validation: 95 Node tests, scoped ESLint and production PWA build. Full ESLint retains two pre-existing max-len errors (FeatureAnnouncement and ScheduleBuilder). Browser UI harness was attempted but local Chromium binary is unavailable; actual deployed iOS/Android startup and service-worker lifecycle require device smoke testing. Firebase rules structurally tested, not emulator-tested. No backend/bot changes.
- Follow-up: Vercel Preview v1.12.9 deployed successfully; manual version check and Settings EN/UA confirmed in live browser. Logged-in Firebase console confirmed root read/write deny, administrator-only role writes, and absent app_update_policy. Owner requested ADMIN-only management; CO_ADMIN excluded from both tab and RTDB write. Updated rule and admin-tab regression tests passed, along with scoped ESLint. The new rule was subsequently published and verified in the Firebase Console; see current handoff.
- Next: review PR, validate and publish scoped Firebase rule changes independently, merge frontend to dev; verify Settings EN/UA, admin policy changes, two-build hotfix in ordinary browser/PWA and safe deferral during test loot on shared dev, then production. Do not test official writes.

## Previous handoff — 2026-12-28: hide Test Mode from production

- [PR #211](https://github.com/AntonOmelchuk/boss-schedule/pull/211), implementation commit `a47c69b22d5756d2bf7e5e85721fd8c8687e12ce`; branch `fix/loot-test-mode-visibility` targets dev `b900e455dab5211755018fa13585bc1d129de5a7` (merged #209). Owner explicitly requested no version bump; package and lockfile remain 1.12.8.
- Only administrators on stable dev/local development can see or activate the Loot Randomizer Test Mode switch. Stable dev defaults on, local development off. Production and other production builds have no switch and use official mode. Admin test history is unchanged; public Played / Won remains official-only.
- Validation: 85 Node tests, scoped ESLint, production PWA build. Chromium production-build harness intercepted both stable host origins and all network operations at 390/1440px EN/UA, verifying absence of PROD switch, correct DEV switch/default, role restriction, official versus test mocked roll endpoints. Full ESLint retains two pre-existing max-len errors in FeatureAnnouncement and ScheduleBuilder. No live writes.
- Next: review the frontend PR and validate deployed UI after merge; no backend/bot changes or new deploy performed.

## Previous handoff — 2026-12-28: loot confirmation and save feedback

- [PR #209](https://github.com/AntonOmelchuk/boss-schedule/pull/209), implementation commit `7e0893e27a60ef8044d73500b25dcd9453b3c4cb`; branch `feat/loot-confirmation-feedback` targets dev `62adca35a05141e59068206cd96985fddf0dcb43` (merged frontend #208), version 1.12.8. Owner confirms backend #37 resolves the false 500 during save.
- Loot Randomizer uses shared styled ConfirmDialog for official/test saves and Complete & Clear. Bilingual copy distinguishes scope and unsaved results; cancellation, Escape, close button and backdrop make no changes. Existing react-hot-toast displays confirmation only after the saved draw ID is validated. No distribution, role, persistence or endpoint changes; mobile queue remains unchanged.
- Validation: 84 Node tests (native confirmation regression guard), changed-file ESLint, production PWA build. Chromium component harness using the real LootResults, service adapter, store and Toaster with mocked Firebase/API at 320/390/768/1440px EN/UA: cancel/close/Escape/backdrop, keyboard focus restoration, official/test save, failed save and retry, duplicate-click guard, scope, clearing and responsive modal. Full lint has two existing max-len errors (FeatureAnnouncement and ScheduleBuilder). No live writes.
- Next: review frontend PR, verify actual dev UI after merge/deploy, including success toast and unchanged history. No new backend/bot changes.

## Previous handoff — 2026-12-28: loot administration

- [PR #208](https://github.com/AntonOmelchuk/boss-schedule/pull/208) opened against dev; implementation commit `3a6125e5b1eee9dac8ecfe644377cc60b9102f26`. Branch `feat/loot-administration` targets dev base `0f06c024584b0574fe20782a82e251bea95d5063`; frontend #207 and backend #35 are merged in dev. Runtime deployment is not verified.
- Version 1.12.7. Settings uses bg-black for the full drawer/screen and header; Loot Randomizer uses the existing page logo loader for roster and weighted preview, preserving result animation.
- Admin filters by date, CP, type and official/test scope; separate analytics/history, test data removal, void with audit. No changes to 60/40 weights, minimum or DKP balances, no bot changes.
- Validation: 83 Node tests; scoped ESLint, production PWA build; mocked Chromium EN/UA at 320/390/768/1440px including admin history/analytics, test delete, official void, black Settings and single logo loader, weighted test save after toggle change. Full ESLint retains two unrelated max-len errors (FeatureAnnouncement and ScheduleBuilder). No live Firebase/Sheets writes or rule changes.
- Companion backend: [PR #36](https://github.com/AntonOmelchuk/alliance-analytics/pull/36), implementation commit 568304de.
- Next: review companion PRs, verify effective private RTDB rules including test paths and inherited grants, deploy compatible backend first. Smoke test in shared dev with Test Mode on, then remove saved test draws. Do not test official mutations in shared dev.

## Previous handoff — 2026-12-28: loot UI polish

- Branch `fix/loot-weekly-summary` from dev `96b2bbc31fac6259a2e99d49d2004cb34883986e` (merged #206), version 1.12.6. Weekly leader Trophy and minimum Target tiles, larger DKP/first-lot chances/Played-Won counts, removed redundant week hint, compact responsive cards.
- Owner confirmed whole-point standard rounding (half up): 149 × 25% = 37.25 → 37, inclusive. Backend companion `fix/loot-minimum-rounding` must deploy first so displayed server minimum and eligible flags agree. No change to chance weighting, weekly points, history or bot.
- Tests: 81 Node tests, scoped lint and PWA build; Chromium mocked roster/stats/preview EN/UA 320/390/768/1440px, no overflow, threshold 37 shown and eligible, 36.99 excluded, enlarged counts. No live writes.
- Next: review both PRs and verify compatible dev deployment; implement admin history/analytics, isolated Test Mode and test-record removal as separate work.

## Previous handoff — 2026-12-28: weighted loot (merged into dev)

- [Frontend PR #206](https://github.com/AntonOmelchuk/boss-schedule/pull/206), branch `feat/loot-weighted-policy` from dev `5bace0e3`, implements weighted preview/selection/roll/queue/save and Admin threshold in EN/UA; version 1.12.5. Companion [backend #34](https://github.com/AntonOmelchuk/alliance-analytics/pull/34) targets dev. Both are merged into dev; runtime verification is separate.
- Confirmed owner decisions: 60% DKP / 40% equal random; threshold defaults to 25% of highest weekly active CP total, adjustable 0–100%; raw sheet cells only, no bonuses; completed Tuesday 00:00 UTC → next Tuesday 00:00 UTC exclusive, no Window Open column. Missing data blocks Weighted. Classic remains an explicit separate option.
- History PRs #205 and #33 are merged into dev (frontend `5bace0e3`, backend `e10d733f`); deployed state not assumed.
- Validation: 81 Node tests, scoped ESLint, Vite/PWA production build, mock Chromium EN/UA 320/390/1440px including eligibility, chances, roll/save and mobile queue. Full lint has pre-existing unrelated issues; no live Firebase or sheet writes.
- Next: verify effective RTDB rules and actual sheet data read-only; review backend #34 then deploy compatible API to dev; verify live preview and roles before merging/deploying #206. Run official save testing only against isolated data; obtain alliance agreement on policy and Classic availability. Consider a history browser/export and optional repeat-win rules only after owner approval. No bot change required.

## Latest handoff — 2026-12-28: loot history

- Previously merged PR [#205](https://github.com/AntonOmelchuk/boss-schedule/pull/205) (implementation commit 48f73c07); companion [#33](https://github.com/AntonOmelchuk/alliance-analytics/pull/33) (427e4c5a). Both have since merged into dev.
- Branch `feat/loot-history` off dev 6301b0cd (PR #203 merged). Adds official desktop draw Save results for the seven approved roles, immutable snapshot/ID and all-time Played / Won on desktop/mobile. Classic roulette, custom CP session behavior and mobile ordering remain unchanged. No automatic weekly save or weighted DKP/threshold changes.
- Backend companion [PR #33](https://github.com/AntonOmelchuk/alliance-analytics/pull/33), branch `feat/loot-history` at 427e4c5a off dev e41ee313, was merged into dev; confirm deployment first. Verify live RTDB rules deny direct client access to loot_history, including inherited permissions, before enabling. No live reads/writes or deployment performed.
- Validation: 79 frontend Node tests, scoped ESLint, production build, Chromium mock API at 320/390/1440px EN/UA (counts, save, reload idempotence, no overflow); full lint has existing FeatureAnnouncement/ScheduleBuilder max-len and local generated dev-dist errors.

## Latest handoff — 2026-12-27

- [PR #202](https://github.com/AntonOmelchuk/boss-schedule/pull/202) is merged into dev at [0bb07d6b](https://github.com/AntonOmelchuk/boss-schedule/commit/0bb07d6bc60e0765a0c58be25d649b866c1062e9), 1.12.3.
- Branch `chore/cp-analytics-release-announcement` prepares the consolidated EN/UA production-release digest, replacing the No CP-only notice with five concise entries. The first headline prompts users to click a CP name in DKP Points and select View full statistics; the CP Comparison headline links to Compare. Period filters, optional CP and performance improvements are included. The Statistics navigation item is highlighted, and the fresh digest ID makes it visible to browsers that have already seen previous notices. Version remains 1.12.3 for this content-only follow-up; no business logic or API changes.
- Validation: 76 Node tests, scoped ESLint, production PWA build, diff check; Chromium with outbound requests blocked, EN/UA at 320/390/1440px: all five entries, first CTA visible without scrolling, no horizontal overflow, reachable final entry, navigation and dismissal persistence. Full lint has the existing two unrelated source max-len errors and two local generated dev-dist errors. No live data writes.
- Next: review and merge the announcement PR into dev, then the owner can promote dev to production after checking compatible backend deployments and release diffs. No deployment or merge performed here.

## Previous handoff — optional profile CP

- [PR #201](https://github.com/AntonOmelchuk/boss-schedule/pull/201) is merged. Latest dev base [5b07d8a9](https://github.com/AntonOmelchuk/boss-schedule/commit/5b07d8a9a4fc53638715a0530d0b90940bac3a92), 1.12.2.
- Follow-up branch `feat/optional-profile-cp` proposes 1.12.3. A nickname is required; CP is optional in onboarding and Settings, with No CP stored as an empty string. Clearing CP preserves the nickname and role; existing solo accounts no longer repeat onboarding. Admin Users can clear/filter unassigned players with the same existing edit permissions. AFK proof still requires CP. No CP directory, DKP, history, backend/bot or database rule changes.
- Backend dev OAuth inspection confirmed auth creates empty cp_name and returns the full profile unchanged, including existing setup flag. Current profile write uses the existing authorized Firebase path; deployed rules were not checked or changed.
- Validation: 76 Node tests, scoped ESLint, production build, Chromium component smoke tests with mocked Firebase and API at 320/1440px in EN/UA (clear/save/error/reopen/rejoin, solo onboarding, admin row clearing/filtering, read-only permissions). No live data writes. Verify actual devices and deployed Firebase rules/read-back after authorized merge; do not loosen rules just to resolve an error.

## Previous handoff — native selects and CP headings

- [PR #200](https://github.com/AntonOmelchuk/boss-schedule/pull/200) merged into dev at [688f69ef](https://github.com/AntonOmelchuk/boss-schedule/commit/688f69ef6f0f2b130e7aed27f0641004fe7ea474); v1.12.1. Deployment not verified.
- Follow-up branch `fix/consistent-native-selects` targets that dev commit and proposes v1.12.2: all 22 native select call sites use shared NativeSelect with Lucide ChevronDown, 12px right inset, reserved text space, unique fallback id/name, accessible labels and forced-colors native fallback. Event history and Event Deep Dive have semantic names. CP heading is left-aligned beside its icon in the summary dialog and details page. No data, filter, permission or API contract changes.
- Validation: 73 Node tests (including a regression guard against raw select markup), scoped ESLint, production PWA build, Chromium with mocked data (EN/UA at 320/390/1440px: Event history filter, exact icon position, CP dialog alignment, and a Marketplace component harness with repeated unique IDs; Event Deep Dive selection and forced-colors fallback also passed). Full ESLint still has two pre-existing max-len errors in FeatureAnnouncement and ScheduleBuilder and two local generated dev-dist lint errors (not tracked). No live data writes. Actual iOS/Android and deployed dev remain unverified.
- Next: review the follow-up PR, then verify deployed dev on desktop and mobile, including Safari-native selection. No backend or bot changes required.

## Previous handoff — responsive Settings and statistics

- Frontend dev base [c9ee99dc](https://github.com/AntonOmelchuk/boss-schedule/commit/c9ee99dcdde87ea4c7589b9114bf3c269c4eb177), after documentation #199 and System Status #198 merged. Backend #31 is merged into dev at e41ee313; deployment is not verified.
- Proposed patch 1.12.1, branch `feat/responsive-settings-comparison` targeting dev: Settings uses a full-screen mobile surface (<768px) and full-height right drawer (>=768px), native modal focus and Escape/backdrop handling; safe-area/header scrolling; CP comparison mounts its daily online chart only >=768px. All Settings content and reporting behavior retained.
- Validated current source against GitHub blob hashes, 72 Node tests, scoped ESLint, production PWA build, diff check, Chromium with mocked data at 320/390/767/768/1440px (English/Ukrainian, guest and simulated member, PWA controls, resize, scroll and close). No live Firebase, Discord or API writes. Full ESLint has four existing max-len failures in unchanged FeatureAnnouncement, ScheduleBuilder and PartyDetails/History files; changed JSX lint passes. Actual iOS/Android devices and deployed dev still need a smoke check after merge.
- [PR #200](https://github.com/AntonOmelchuk/boss-schedule/pull/200) follow-up: DKP Points summary cards use a compact 2×2 mobile grid with wrapped titles, values and details, matching CP Details. PWA Push Lead Time slider tick labels now use actual range positions and thumb insets; native 5-minute steps preserved. Chromium verified EN/UA cards at 320/390/430/767/768/1440px and exact click alignment plus keyboard steps at 320/390/1440px.
- PR #200 is now merged; verify deployed Settings, comparison, DKP cards and slider (especially iOS Safari); preserve backend-first release dependency.

## Content count badges — 2026-12-30

[PR #221](https://github.com/AntonOmelchuk/boss-schedule/pull/221), implementation `9aa1da94`; paired backend [#41](https://github.com/AntonOmelchuk/alliance-analytics/pull/41). Prepared for owner-approved dev merge.

- Proposed branch `feat/content-count-badges` from dev 5f11c201. Existing public Firebase media/video and marketplace paths provide new-item IDs; Marketplace edits and bumps do not count as new posts. Epic badge uses net increase in the total farmed statistic, not the loot distribution status or regenerated sheet row IDs. Counts are browser-local, with a silent initial baseline, read on visiting the matching visible section, and cross-tab read acknowledgment. No Web Push, authentication changes, Firebase writes, new rules, or personal telemetry.
- Add lightweight backend `GET /api/epics/badge-count` (paired backend PR) with a five-minute visible-tab polling interval, never forcing a sheet refresh. The present Media page supports YouTube videos only; an audio badge awaits an audio content source. Epic count cannot distinguish corrections/deletions from net change.
- Four focused Node tests and scoped ESLint passed. The reconstructed dev source with push, offline, skeleton and badge changes passed 115 Node tests and Vite/PWA production build. Full lint retains two pre-existing max-len errors. Browser/device and production API smoke tests pending; deploy compatible API before frontend.

## Historical shared checkpoint — 2026-12-27 (GitHub snapshot before docs)

| Repo / branch | Head at audit | State |
| --- | --- | --- |
| Frontend main | [0cf1a079](https://github.com/AntonOmelchuk/boss-schedule/commit/0cf1a079b07f0502525ab2890769a3caff40b098) | #192 merged Dec 24 |
| Frontend dev | [7587ed88](https://github.com/AntonOmelchuk/boss-schedule/commit/7587ed8819fda723f8137707ea19f5e4a39a63e5) | #197 merged Dec 27; package version 1.12.0 |
| Backend main | [592fae54](https://github.com/AntonOmelchuk/alliance-analytics/commit/592fae546101f46a8baf5c3b6f27f93869ac34a7) | #21 merged Dec 23 |
| Backend dev | [3581ef7a](https://github.com/AntonOmelchuk/alliance-analytics/commit/3581ef7ac2a5125ebd923b334d235fcf35a73712) | #30 merged Dec 27 |
| Bot master | [f3305b7c](https://github.com/AntonOmelchuk/IronGatesManager/commit/f3305b7ce752757b3f2040f93c1656adbd2b52b2) | #16 merged Dec 27 |

GitHub compare (main...dev): frontend diverged, 16 ahead / 5 behind; backend diverged, 16 ahead / 10 behind. These are commit ancestry counts, not proof of missing features; review actual diffs and merge conflicts before a release. Do not reset or force-push either branch.

Open functional PRs at audit: [backend #31](https://github.com/AntonOmelchuk/alliance-analytics/pull/31) and [frontend #198](https://github.com/AntonOmelchuk/boss-schedule/pull/198), both target dev. No standalone open GitHub issues or bot PRs were returned. This does not mean there is no backlog; see below. Documentation PRs created after this snapshot are intentionally excluded.

## Resume sequence

1. Recheck the latest commits, open PRs, review comments and checks; the snapshot may be stale.
2. CP Comparison #197 is merged to dev, not pending implementation. Smoke test the shared dev UI against compatible API, including CP Details and member statistics; avoid production mutations.
3. System Status is separate from CP Comparison. Backend #31 and frontend #198 are now merged into dev; verify compatible runtime deployment. Prior owner requirements: aggregate launches, latest signed-in version and launch mode, nickname search, no visit history, guest aggregates only, and short Settings disclosure without mentioning the admin. The current feature-branch Settings copy was checked and omits that mention. Preserve private status authorization. Review transparency, data minimization, retention and abuse controls; do not expand telemetry without a new decision.
4. Verify the public Firebase read/admin-write rules for Clan PVP disabled dates, private telemetry paths and bot test requests in the actual deployed rules; repository code alone does not confirm them. Verify workers and API deployments before enabling the cancellation control. The stable dev rewrites currently point to the same Render API as production.
5. When authorized, coordinate release: compatible backend deployed first, matching bot deployed for alerts, then frontend. Verify exact hosts, /api/ping, version.json, API contracts, PWA update, Discord routing and UTC cancellations. Do not assume deployment just because a PR merged.

## Audit limits

Read GitHub repository metadata, branch lists, commit history, recent PRs, open issues, source trees, manifests, READMEs and selected source/feature-branch files; recovered prior owner decisions from earlier conversation context. This is not a line-by-line security audit. Runtime deployments, CI outcomes, Firebase Console rules and actual Discord/Google Sheets operations were not checked. Test counts below are quoted from existing PR reports, not re-run here. No app files, data, deployments or rules were changed by the documentation work.

## Frontend-specific state

Merged into dev:
- [#193](https://github.com/AntonOmelchuk/boss-schedule/pull/193): DKP rankings, loaders and Clan PVP cancellations, version 1.10.0.
- [#194](https://github.com/AntonOmelchuk/boss-schedule/pull/194): shareable CP Details, trends and epic history.
- [#195](https://github.com/AntonOmelchuk/boss-schedule/pull/195): full-width CP Details, epic artwork, member rankings (backend #30 prerequisite).
- [#196](https://github.com/AntonOmelchuk/boss-schedule/pull/196): independent epic filter and mobile compact details.
- [#197](https://github.com/AntonOmelchuk/boss-schedule/pull/197): CP Comparison and mobile details, bilingual announcement, 1.12.0. Reported 76 Node tests, changed-file ESLint, PWA build, diff check, Chromium at 320/360/390/1440px and share/reload. No new backend dependency for comparison itself.
- Marketplace GB default and 24h bump verified in dev source (marketplace.js, ListingCard.jsx); bot and database behavior still requires runtime verification.

Merged: [#198](https://github.com/AntonOmelchuk/boss-schedule/pull/198), feat/system-launches-and-versions @ 4e8bfc03 -> dev.
Replaces opt-in installation heartbeat with one count per visible online page load; reload counts, route changes do not. Separate verified signed-in report, two device classes, search/filter by build/mode and nickname, seven-day retention. No guest names, no persistent installation ID for new launches. Settings wording already omits admin mention. Reported 69 tests on branch, 72 combined with #197, changed-file lint/build and local Chromium checks; 72 tests were re-run on the responsive UI branch based on merged dev. Backend #31 must be deployed first.

## Manual siege participant verification time and registration closure — 2026-12-31

[PR #225](https://github.com/AntonOmelchuk/boss-schedule/pull/225) targets dev from `a0274bb1`, branch `feat/holdings-participant-check-time`, implementation `b3dd0834`, registration closure `b1c086cb`. Open for review, not merged or deployed to production.

Admin → Holdings Update confirms saved lists by writing only siegeParticipants/updatedAt with the server timestamp. Unsaved lists/conflicts disable the action; other draft fields are retained. Existing list saves still refresh the timestamp. The new checkbox persists registrationClosedFor (UTC milliseconds) for the exact upcoming siege, with a visible lock badge and final participant list, including empty lists. Reopening removes the field, and a new or changed siege date automatically makes the previous closure irrelevant. Undated sieges cannot be closed. Existing authorization path retained; deployed field validation and actual writes unverified. No live data/rule changes.

Validation: combined reconstructed dev 136 Node tests (including six new close/reopen/rollover/empty-list tests), scoped ESLint and Vite/PWA build passed. Full lint retains two pre-existing unrelated max-len errors. Chromium smoke test could not start because its executable is missing. Runtime checks pending; no live writes.

## Backlog / verification, not confirmed open defects
- Confirm #197 works on stable dev with API #30, correct links, member rankings, independent loot filters, mobile safe-area and no overflow. Confirm mobile Marketplace final-card contacts, currency and bump rules; older reports may have been addressed.
- Check dev/main release diffs and PR checks; do not assume main includes latest CP pages.
- Reconcile outdated README Bot tests channel description with current bot DM implementation before future documentation cleanup; verify actual site and bot runtime.
- AI screenshot DKP idea from earlier chat: recognize party names, map to CP and mark attendance in a chosen event. Existing backend OCR endpoint is respawn parsing, not evidence of full DKP write flow. Confirm design/permissions and dataset before implementing; no automatic writes until explicitly authorized.

## Manual loot restoration — 2026-12-30

Merged into dev via PR #222: branch feat/manual-loot-restoration from dev 5f11c201. Admin-only Add manually
form, EN/UK strings, restored history date and audit labels. Scoped ESLint passed;
full build/browser verification pending. Requires the matching backend endpoint.
No actual December 29 result was written; confirm the original mode and complete pool,
or recover a server-issued pending weighted draft before restoring history.

## Respawn OCR phone camera — 2026-12-31

[PR #226](https://github.com/AntonOmelchuk/boss-schedule/pull/226) targets dev from `a0274bb1`, branch `feat/respawn-ocr-camera`, implementation `d5f5b367`. Open for review, not merged or deployed to production.

Native rear-camera capture is separate from screenshot/gallery selection. Crop/rotate/zoom, bounded PNG/JPEG payload, visible errors and explicit preview/apply use the existing OCR API. No backend or automatic database writes. Real Android/iOS camera and OCR quality require device testing.

Validation: focused regression tests, combined reconstructed dev 130 Node tests, scoped ESLint and Vite/PWA build passed. Full lint retains two pre-existing unrelated max-len errors. Chromium smoke test could not start because its executable is missing. Runtime checks pending; no live writes.

## PWA alert reconciliation — 2026-12-30

[PR #218](https://github.com/AntonOmelchuk/boss-schedule/pull/218), implementation `1072fe98`; paired backend [#40](https://github.com/AntonOmelchuk/alliance-analytics/pull/40). Merged into dev via PR #218. The combined reconstructed dev source passed 115 Node tests and Vite/PWA production build; full lint has two known unrelated max-len errors.

Proposed branch `fix/pwa-alert-reconciliation` based on dev 5f11c201; coordinated backend branch `fix/pwa-alert-reconciliation` based on 0cb6d652. Mobile PWA only; no desktop web-push expansion. Restore state on launch/resume/notification/reconnect; one-shot alerts are removed after successful dispatch, recurring alerts remain armed. Active bells remain cancelable inside the lead window. Existing cache is retained on a failed read. Preserve prior local notification permissions and the five-alert limit.
Validation: three focused Node tests and changed-file ESLint; full current-dev build, real iOS/Android delivery and live Firebase not verified. Backend must be deployed before frontend rollout; no live sends, database/rule changes or deployment requested. Offline handler, selective skeletons and count badges are separate work.


## Unified loot counts — 2026-12-30

Branch `fix/loot-unified-statistics` targets dev `df47ad0e6068f484ec9bbd8fe31c48c0ad535093`.
Admin Analytics always requests both Classic and Weighted; its mode selector is removed.
History retains the optional mode filter. Date, CP and official/test filters remain independent.
Public Loot Randomizer counts already use the shared official endpoint, so no backend change is required.
Six focused Node tests and scoped ESLint passed. A local fixture using current backend aggregation
verified mixed Classic, Weighted and manual draws, void exclusion and test isolation.
No deployed UI/device verification, live data writes, rules changes, merge or deployment performed.


### Combined clan flags

Clan profiles under `clans/{id}` may include `crestMode: "combined"` and `combinedCrest` (HTTPS URL or PNG/WebP/JPEG data URL, max 100 KiB decoded). Missing mode means legacy separate flags; both sets are retained when switching. The existing roster permission boundary and RTDB live subscriptions remain unchanged. No production migration or rules deployment. Live RTDB field permissions must be verified before real writes.

Feature branch: `feat/combined-clan-flags`, based on `f0f73e0`. Targeted roster/crest tests: 14 passed; scoped ESLint passed. Live Firebase rules and real writes unverified. No changes to main or production data.

## DKP duplicate CP rows — 2026-12-31

- Topic `fix/dkp-duplicate-cps` targets dev `867e9c0b`. Deduplicate CP totals rows by trimmed case-insensitive name before either DKP leaderboard mode sorts/filters. Use the first API row consistently; do not combine points. Preserve the >150 DKP ratio cutoff and >0 points roster cutoff, including the cached older API response. Backend corrects identical source rows prior to aggregates.

- Validation: Three focused Node tests passed, including duplicate low-point CP, 150/151 threshold, alternating tabs, casing and unmodified input. Full Vite build, lint and browser preview not run (checkout/dependencies unavailable). No live data or version changes. Deploy compatible backend first; verify both ranking modes after preview is available. No merge or deployment requested.
