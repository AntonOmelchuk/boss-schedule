# Respawn — Frontend context
Last reviewed: 2026-12-29, dev 61ace2c2 (1.12.9, PR #213 merged); owner requested the next public milestone 1.3.0.

## Offline handling

The offline boundary uses browser connectivity events and keeps already-mounted pages inert while disconnected, preserving in-memory form state until reconnect. On initial offline launch, network-dependent screen initialization is deferred. Installed service workers may serve the existing precached app shell for navigation failures only; API responses and private data are not cached. HTTP API failures are not interpreted as lost internet. Initial uncached visits still require connectivity.

## Shared project map

Respawn is the Lineage II alliance management project (The 3rd Side / Iron Gates), not a single repository.

| Repository | Responsibility | Integration branch / release branch |
| --- | --- | --- |
| [boss-schedule](https://github.com/AntonOmelchuk/boss-schedule) | React web app and PWA | dev / main |
| [alliance-analytics](https://github.com/AntonOmelchuk/alliance-analytics) | FastAPI analytics, OAuth, Web Push and Discord publishing | dev / main |
| [IronGatesManager](https://github.com/AntonOmelchuk/IronGatesManager) | Node.js Discord bot | topic branch / master |

Production: https://iron-gates.vercel.app/  
Stable shared development: https://iron-gates-git-dev-tobe-l2.vercel.app/

Both stable websites use the same live Firebase data and forward /api requests to the Render backend. A DEV label does not mean sandbox data. Verify the deployed versions independently of GitHub branch heads. The bot also uses the shared Firebase database. Never run write-oriented smoke tests, Discord broadcasts, real push sends, OAuth changes or sheet writes against live services without an explicitly approved test scope. Use mocks, fixtures and a dedicated test destination.

## Navigation count badges

New media and marketplace entries are counted by existing public record IDs; repeated edits/publication bumps are not new IDs. Epic badge reads `GET /api/epics/badge-count` from the existing public dashboard cache on a five-minute visible-tab cadence and uses net total-farmed increases. Device-local first successful snapshots are silent baselines, and the visible destination acknowledges them; no new Firebase writes or account tracking. The current Media page has video only, so audio needs a future source. Backend API must be deployed first.

**Settings → Notification badges** is available to guests and signed-in users, enabled by default,
and stored locally per browser/PWA with cross-tab synchronization. Turning it off hides all content
counts and siege registration highlights, discards the current baseline, pauses the badge-only
Media/Marketplace subscriptions and Epic polling, and stops the siege badge timer. Re-enabling
starts a new storage generation and uses the first successful snapshots as silent baselines;
old tab snapshots cannot restore disabled-period notifications. Existing users keep their
original baselines until opting out. Page-level Firebase data and personal Web Push reminders
are independent and unchanged.

## Cross-repository contracts

- Time calculations use UTC for schedules and statistics periods; Respawn Calendar displays seven exact local dates of the current Monday–Sunday week. User-facing times may be localized. Clan PVP is Mon–Fri 19:00–20:00 UTC, an independent recurring event. `regroups/clanPvp/skips/YYYY-MM-DD` suppresses only its automatic Discord reminder; `disabled/YYYY-MM-DD` cancels that occurrence on the site, in /event, in automatic Discord alerts and personal Web Push. Restore removes only the selected flag. Already sent messages are not deleted. All three apps must stay aligned.
- Firebase RTDB supplies live schedules, ownership, profiles/roles, CP directory, Marketplace and bot settings. Google Sheets/CSV supplies DKP, attendance and loot. The backend mediates protected access; clients must not be granted broad database writes. Never expose credentials, private identifiers, member records or live data snapshots in these public repositories.
- CP roster and attendance are different sources. The active/seasonal directory combines sheet and manual roster data; DKP overview and AllyActivities drive alliance points/attendance; a CP's linked AllyActivity sheet drives individual member statistics. No automatic nickname merging or sheet writes when reading statistics.
- Marketplace: public viewing, guests and Discord-linked accounts may post; maintain ownership rules and moderation. GB is default; 1 GB = 500,000,000 Adena, 1 KK = 1,000,000 Adena; decimal GB, multiple items, Sell/Buy/Trade and Offers. Bump is normally allowed after 24h (moderator exception in UI). Discord delivery is per subscribed guild; price edits update the existing card, not a new post; refresh does not re-post; deletion removes the linked Discord message. Keep website and embed conversion in sync.
- Schedule screenshots: website initiates; backend verifies Discord access and publishes to the guild's configured channel; bot manages /schedule set-channel and /schedule disable. Scheduled screenshot messages mention @everyone; Marketplace messages do not. Never use live pings for tests.
- Preserve existing access roles, identity flows, cache contracts, translations and responsive UX. Review cross-repo changes together, deploy compatible API and notification workers before clients that need them.

## Frontend architecture

React 19, JSX, Vite 8, React Router 7, Zustand 5, Firebase client SDK, Tailwind 4, Recharts; PWA via vite-plugin-pwa and Workbox. npm lockfile; ESLint/Husky and Node tests. Entry: src/main.jsx and src/App.jsx. Navigation in src/constants/routes.js; shared translations and feature dictionaries under src/constants and feature directories. Runtime hosts in src/constants/deployment.js and vercel.json. Local API defaults to port 8000; stable prod/dev use same-origin rewrites to Render. See README for env variable names and setup.

| Area | Code entry points |
| --- | --- |
| Respawn/timers/calendar | src/pages/MainPage/, src/utils/respawnHelper.js, clanPvp.js, clanHall.js |
| Schedule | src/pages/ScheduleBuilder/, src/utils/scheduleBuilder.js |
| Stats/CP | src/pages/StatsDashboard/, pages/PartyDetails/, pages/PartyComparison/ (within StatsDashboard), src/utils/partyAttendance.js, partyDetails.js, partyComparison.js, src/services/dashboard.js |
| Marketplace | src/pages/Marketplace/ (marketplace.js, marketplaceService.js, useMarketplace.js, components), firebase/marketplace.rules.json |
| Roster / loot / tournament | src/pages/CpManagement/, LootRandomizer/, TournamentPage/, src/services/allianceRoster.js, cpDirectory.js |
| Admin / identity | src/pages/AdminPage/modules/, src/guards/, src/store/useAuthStore.js, src/hooks/useAuthSync.js, src/components/FormControls/ |
| PWA / release | vite.config.js, public/sw.js, src/services/release.js, src/utils/pushNotifications.js |
| System Status | src/pages/AdminPage/modules/SystemStatusModule.jsx, src/services/activity.js, systemStatus.js, src/components/SettingsModal/ |
| Iron Gates / media | src/pages/IronGates/, src/pages/Media/ |

## Statistics behavior (dev)

- /statistics#points opens DKP; #epic, #compare, #castles and #clan-halls are other tabs. Mobile navigation keeps DKP first. Shared attendance filter is 7/30/90 UTC calendar days (30 default) or 0 (all time). Undated events appear only in all time; no empty CP ranked. Search/My CP must not re-rank results. Full Party is >=9 players; performance sums player counts without DKP bonuses; current DKP balance/priority remain full overview. Exact sorting and sample rules in README and partyAttendance.js.
- Dedicated /statistics/cp/:party?days=30: shareable CP page, summary, adjacent-period comparisons only with valid coverage, attendance history, weekday view, member stats and epic distribution history. Member metrics are calculated on that CP's own sheet; no sheet/period is an unavailable state, not zero. Epic loot has its own filter (all time default) based on distribution date. Large daily and member charts are desktop-only; member rankings before daily chart, bottom safe-area spacing.
- /statistics?days=30&cp=...&cp=...#compare: 2–5 CPs, one shared period, shareable selection, cached alliance/epic snapshots, no per-CP sheet reads. Compare attendance, avg online, Full Party, epic count and GB, daily and event breakdown. Preserve details links and reload state. The daily comparison chart is desktop/tablet only (>=768px); keep the rest of the mobile comparison.
- Server dashboard snapshots and browser cache use 5-minute freshness, 30-second forced-refresh cooldown, max 24-hour stale data with visible warning. Version check /version.json is outside service worker cache. In 1.12.9 a single update controller checks only active online sessions, follows app_update_policy in RTDB (shared dev/prod), and uses build IDs. Settings always offers manual check/update; automatic reload is restricted to idle read-only routes and blocked by dialogs or editing. Only ADMIN can set enabled and 5/15/30/60/120 minutes. The scoped app_update_policy rule was published and read back on 2026-12-29; ADMIN-only writes and public reads. Updates compare build IDs, not numeric version order; 1.3.0 is the owner-selected release milestone after 1.12.9. Native iOS splash is static, Android uses manifest, HTML startup animates the existing logo with no text.

## Other durable UX/business decisions

- Public site with guest settings, Discord login, nickname/CP pickers and manual fallback; auth enables cross-device listing edits. Profile role changes must be verified. A nickname is required but CP is optional; no assignment is stored as an empty cp_name string, not a synthetic CP. The onboarding check accepts any nonblank nickname; proof submissions still require a CP. Admin Users permits selecting and filtering No CP without changing role or nickname. CP directory supports manual active/seasonal records alongside sheet roster; removing manual roster must preserve sheet link. Clans board uses active parties; custom loot/tournament entries do not mutate shared roster.
- Marketplace main navigation after Schedule, mobile search/filter and compact cards, Offers label, GB default, 24h bump, clickable Discord contacts, support multiple items and +0…+16 where eligible. Validate last card contact panel on mobile and sorting cross-currency; previous reports do not prove a current bug.
- Holdings shows ownership and participant lists, independent of timer/event keys. Admin may mark registration closed for a dated siege using `regroups/events/{key}/siegeParticipants/registrationClosedFor` (UTC milliseconds). Public status is closed only when this equals the displayed upcoming occurrence; no closure carries forward. Save changes (including close/reopen) with `updatedAt`; Update alone only refreshes `updatedAt`. Old/undated events have no closed status; no registration or roster writes beyond the existing admin path. Keep artwork/crest fallback, shared UTC/local display conventions. Private admin bot tests are simulated, mention-free.
- System Status launch/member-version reporting is merged into dev (#198; backend #31 also merged). Settings uses a full-height mobile screen below 768px and a right-side drawer above that breakpoint as of merged PR #200 (1.12.1). Do not confuse launch counts with active unique people or telemetry with real-time presence.


## Loot history contract (proposed)

`GET /api/loot/stats` returns only CP name, played, won; `POST /api/loot/draws` verifies Discord token and
current allowed role server-side, validates active roster and round winners, and writes once by UUID
under `loot_history/v1/draws`. Clients never write the history directly. The roster is snapshotted at draw
time; one participation and at most one win per saved distribution, independent of number of lots.
Custom CPs remain session-only; mobile queue shuffle has no winners and is not saved. Classic selection and DKP balances are unchanged; weighted eligibility is described below.

## Weighted loot distribution

The Loot Randomizer defaults to Weighted (60% proportional weekly DKP / 40% equal base chance).
Weekly points are the sum of raw AllyActivities CP cells for the last completed Tuesday 00:00 UTC
to Tuesday 00:00 UTC (end date excluded). The eligibility reference is the **highest weekly CP
total** across active, non-excluded CPs with a sheet column, not the sum of per-event maxima or
the highest selected participant. The minimum defaults to 25% of that total, rounded to the nearest whole point (half up), inclusive.
ADMIN/CO_ADMIN can edit the shared 0–100% minimum in Admin → Loot Distribution.

The preview shows the week, leader points, threshold, each CP's raw points and first-lot chance.
CPs without data or below the threshold cannot enter Weighted. The backend resolves the result
and recalculates chance among remaining participants until the round resets. A changed snapshot
requires a fresh preview. On unavailable data, Weighted is blocked; Classic is an explicit option
and retains its existing behavior, including custom CPs without official history.
Authorized desktop draws can be saved exactly once; a new roll replaces that user's previous
unsaved server draft. Mobile generates a queue only and never records wins. Played / Won counts
include saved classic and weighted distributions; no DKP balances are changed.

Backend contract: GET/PUT /api/loot/policy, GET /api/loot/weighted/preview, POST /api/loot/weighted/roll, /queue and /save. Version 1.12.5 requires compatible backend deployed first.

## Loot administration and isolated Test Mode

ADMIN/CO_ADMIN (including legacy CO-ADMIN on the API) can open the Loot Distribution
Settings, Analytics and History views. Server-side authorization applies to all
admin routes. History and participation/win analytics filter by official/test scope,
UTC draw date (inclusive) and CP. Analytics always combines Classic and Weighted;
only History can filter by distribution mode. A draw detail retains
participants, lots, winners and the weighted snapshot with per-lot probabilities
when available. Analytics count one participation and at most one win per draw;
voided official draws and removed test draws never count.

Test Mode is enabled by default on the shared dev frontend only for administrators.
Its control is available only on stable dev and local development builds, never on the
production site or other production builds; local development defaults to off. The mode
is captured when a draw starts. Test draws and weighted drafts use
separate private RTDB paths `loot_history/v1/test_draws` and `loot_history/v1/test_pending`;
they cannot enter official aggregates. Test removal replaces the results with a
tombstone to prevent replay. Official history is retained: administrators may void
an incorrect draw with a required reason, actor and UTC timestamp. This is not a
hard delete and there is no restore action. Both Classic and Weighted retain their
existing selection logic, minimum and weekly DKP rules.

Before deployment verify effective RTDB rules deny client reads/writes throughout
`loot_history`, including inherited grants. Shared dev and production use the same
API/data, so test mode is not a separate Firebase project. Deploy backend first;
do not test official mutations against live data.

## System diagnostics contract

- System Status now has Overview, Logs and Versions tabs. Diagnostics use fixed anonymous event codes, client cooldown and stable dev/prod origins only. Admin reads grouped diagnostics via backend; service observations are not synthetic health probes. No version change or changes to existing activity reporting. Deploy compatible backend first; shared backend messages are not separated by frontend environment.

### Manual loot restoration

The Loot Distribution admin module includes Add manually for missed official draws.
It requires a UTC draw date, mode, entire historical participant pool, reason, and
each lot's items and winner. Restored records identify their date and audit reason;
weighted snapshots are not reconstructed. Backend access and duplicate protection
are authoritative. Do not use the UI for live testing against shared dev.

### Personal PWA alert state

The existing mobile/installed-PWA bell remains the only opt-in UI. The new client reads device-scoped state using POST `/api/push/state` and changes one alert using POST `/api/push/alert`; the request includes the existing PushSubscription endpoint and keys, with no new Firebase client permissions. The server is authoritative. Keep legacy `/subscribe` for earlier builds. Deploy a compatible backend before updating the frontend.


### Combined clan flags

Clan profiles under `clans/{id}` may include `crestMode: "combined"` and `combinedCrest` (HTTPS URL or PNG/WebP/JPEG data URL, max 100 KiB decoded). Missing mode means legacy separate flags; both sets are retained when switching. The existing roster permission boundary and RTDB live subscriptions remain unchanged. No production migration or rules deployment. Live RTDB field permissions must be verified before real writes.

### Siege content badges

Statistics navigation combines unseen Epic and Siege counts; Epic and Castles sub-tabs show their own count. Siege counts newly added clan names per upcoming castle occurrence, case-insensitive across both sides, using the existing Respawn store snapshot (no extra Firebase subscription). A first snapshot or changed siege timestamp establishes a silent baseline, since lists can carry across occurrences. An empty confirmed list is valid. Opening Statistics → Castles does not acknowledge registrations. Unread clans are shown per castle occurrence with a gold card ring and localized count; its participant dialog highlights the new clan names. Closing that dialog while visible/online acknowledges only the names actually displayed for that castle and occurrence, intersected with the latest loaded Respawn snapshot. Other castles remain unread. Checking timestamps, changing sides, removals and expired occurrences do not create new counts. Existing local storage is backward compatible. Desktop badges are in-flow; mobile icon slots contain their badges.

### DKP totals duplicate protection

Deduplicate CP totals rows by trimmed case-insensitive name before either DKP leaderboard mode sorts/filters. Use the first API row consistently; do not combine points. Preserve the >150 DKP ratio cutoff and >0 points roster cutoff, including the cached older API response. Backend corrects identical source rows prior to aggregates.
