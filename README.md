# 🛡️ Iron Gates — Alliance Management & Epic Boss Tracker

> **Iron Gates** is a modern web application designed for gaming clans (tailored for Lineage 2 and MMORPG communities) to track clan statistics, Pareto charts, timelines, epic boss respawns, drop distributions, and automated real-time Web Push notifications.

🌐 **Live Applications:**

- **Frontend (Vercel):** https://iron-gates.vercel.app
- **Backend Repository:** https://github.com/AntonOmelchuk/alliance-analytics

---

## Respawn OCR from a phone

In Admin → Respawn, select a screenshot or choose **Take photo** to open the rear camera on supported devices. Crop to the boss list, rotate or zoom if necessary, and recognize the selected area. Large crops are resized or compressed before upload to the existing OCR endpoint. Review the detected UTC dates and explicitly apply them; no data is saved by OCR alone. On devices without native camera capture, use the ordinary image picker.

## 🏗️ Architecture & Tech Stack

- **Backend:** Python, FastAPI, Pandas, Firebase Admin SDK, APScheduler, PyWebPush (`alliance-analytics`)
- **Frontend:** React, Vite, TailwindCSS, Zustand, Service Workers
- **Database & Storage:** Firebase Realtime Database (RTDB)
- **Notifications:** Web Push API (FCM & APNs for Android/iOS PWA support)
- **Hosting:**
  - **Backend:** Render (FastAPI Web Service)
  - **Frontend:** Netlify / Vercel

---

## ⚙️ Core Features

1. **Alliance Analytics & CP Stats:** Processes CSV sheets to analyze clan member activities, Pareto distribution, and drop shares.
2. **Timeline & Epic Tracker:** Real-time tracking of Epic Boss respawns (Queen Ant, Zaken, Baium, Valakas, Antharas, etc.) and daily PvP events (Multi Team Battle, Capture The Base, Death Match, Epic Boss Challenge).
3. **Automated Web Push Notifications:**
   - Background `AsyncIOScheduler` worker checking respawn timers every minute.
   - Multi-language support (English & Ukrainian).
   - **Smart Alerts Cleanup:** Epic boss alerts automatically delete from Firebase once triggered (one-time dynamic events), while daily recurring PvP alerts persist in the database for upcoming days.
4. **PWA Support:** Full Progressive Web App capability for Android and iOS with native-like push notifications.
5. **Marketplace (Beta):** Browse listings and buy, sell, or trade items. Publish through Discord or as a guest.
6. **CP directory and profiles:** Admins and co-admins manage CP names and Google Sheets roster links under **Admin → CP**.
   Discord users enter their nickname during onboarding and can select a CP or No CP. They can update either
   field in Settings. Admins can clear a user’s CP and filter unassigned players under Admin → Users.

The [alliance roster](https://docs.google.com/spreadsheets/d/19F-fN-Tz42zVq4KJeAk3kb8uZjk0g9PKHK7xs-4tcJM/edit?gid=1797228183)
supplies Active and Seasonal names for profiles. Manual entry and existing profile values remain available.

**Profile → Alliance Admin Panel** opens the admin page in the same window, including in the installed PWA.
The shortcut and the route share the same access check. Each role sees its permitted tabs.

**Admin → System Status** shows API latency and launch counts for today or the last seven
calendar days (UTC). Select a metric to filter by build or mobile launch mode. The current
build is based on `version.json`. A different build can also be a rollback.

Each visible online page load on stable dev and production automatically
reports the build, version, mobile flag and PWA/browser mode to `POST /api/system/launch`.
No account, cookies, installation ID or periodic heartbeat is sent by the launch reporter.
Reloads count again. A running PWA, an older cached client or an offline visit may not
report. Use these totals to compare launches, not to identify people or count installations.

Guests open Settings using the gear next to Discord login; signed-in users use their profile icon.
The **Notification badges** switch controls new Epic, Media, Marketplace and Siege registration
counts, including new-castle and participant highlights. It is enabled by default and saved in
the current browser/PWA. Turning it off clears counts and pauses badge-only reads; turning it
back on starts at zero from fresh snapshots. It does not disable personal push reminders,
event details or registration status.
Both can change language and check the app version, including in PWA mode.
Settings fills the screen below 768px, with a fixed back button and independently scrollable
content. At 768px and above it opens as a right-hand drawer. Escape or the close button
dismisses it; clicking the backdrop also closes the desktop drawer.

After sign-in, a separate authenticated request to `/api/system/member-version` updates
one latest build and launch mode per account for mobile and desktop separately. The server
uses the verified profile nickname. The member table supports name and build filters.
Snapshots expire after seven calendar days (UTC). There is no per-user launch history.
Earlier opt-in snapshots remain separate and age out after seven days of inactivity.
The API also counts requests and 5xx errors per server process since its last restart.
Deploy the system status API first. Only ADMIN can read these counters. Keep the Firebase
node `client_activity_v1` closed to direct client access.

**Admin → CP List** matches current parties to their optional Firebase `cp_list` links. Search by CP or clan,
filter missing links or add a link directly to a party. The Firebase directory also keeps older records.
Use **Alliance roster → Add CP to roster** to create an active or seasonal party. Only the name
is required. Existing directory entries can be added using **+**. Manual entries are stored in
`cp_list/{name}/manualRoster`. The alliance sheet wins on matching names. The minus button
removes manual membership while keeping the nickname link. Deploy the roster API update to
include manual CPs in profiles, the clan board, loot draws and tournaments.
**Import CP names** adds missing names without overwriting roster links.
Those links select a nickname sheet by `gid`. Editing the Firebase directory does not change the alliance sheet.

**Alliance → Clans** groups active parties by clan using `GET /api/alliance/parties`. Edit clan assignments,
leaders and classes in the sheet. Crests and member counts (default 9) still come from Firebase.
If the roster is unavailable, the board uses the previous CP list and Firebase assignments. Attendance analytics
keeps its existing data source. Deploy the updated alliance-analytics API first.

**Tools → Tournament** loads active CPs from the same alliance roster when an organizer creates a
tournament. Organizers can add and remove custom CPs, even during a roster outage. Retrying preserves
selections. Starting either format saves the selected names with the matches in `active_tournament`.
Roster changes never reseed an ongoing tournament. Resetting it clears the custom entries.
Tournament setup never writes to the alliance sheet, Firebase CP directory or Loot Randomizer.

**Loot Randomizer** uses the same Active parties, including those without an assigned clan. The desktop
draw and mobile shuffle require a successful roster load. Checkboxes are remembered by CP name.
Anyone, including guests, can add a missing CP for the current draw. Custom CPs and draws involving
them stay in memory only. Completing, leaving or reloading the page clears them. Saved lots and
official-only results still survive a reload. A roster update during a draw keeps custom CPs and
promotes matching entries without duplicates.

Authorized Discord users (ADMIN, CO_ADMIN, ASSISTANT, ALLY_HEAD, ALLY_GENERAL, RAID_CALLER and CP_LEADER)
can explicitly **Save results** after a new desktop distribution with official active CPs. The API records
the roll-time participants and lot winners with an immutable draw ID. Repeated saves of the same draw
are idempotent. The party selector shows all-time Played / Won counts, including for guests: each saved
distribution counts once per participant and once per CP that won at least one lot. Mobile shuffle is
only an order, not a finalized result; it does not save history. Custom or legacy unsnapshotted results
cannot be saved. The classic roll algorithm has not changed. Backend deployment is required first.

**What’s new** shows one bilingual digest per browser for each public release. For user-facing changes,
update `currentAnnouncement` in `src/constants/announcements.js` with a fresh ID and one entry per feature.
Include English and Ukrainian copy, an icon and its route. Mark desktop-only links with `desktopOnly`
and provide `mobileDescription` when mobile behavior differs. Keep the ID unchanged for copy fixes
and skip admin-only changes. A new digest replaces the previous one.

**Admin → Holdings** lets admins and co-admins save up to 240 characters of teleport directions
for each clan hall. Clear **Location** to remove them. The nearest event and the Discord bot read
`regroups/events/<event key>/location`. Editing only directions leaves ownership and timers unchanged.

**Admin → Bot tests** lets an ADMIN send an event preview to the designated Discord test channel.
Select an event and a future test time in UTC. This tests the Out prime label and saved directions
without updating the schedule or mentioning anyone. Deploy the matching IronGatesManager update
and grant the bot View Channel, Send Messages and Embed Links in the test channel. The signed-in
admin needs read/write access to `users/<their Discord ID>/botAlertTest`. The bot confirms
delivery there and returns a link to the message.

**Admin → Clan roster** lets admins and co-admins edit leaders, in-game names and HTTPS crest links.
The sheet name stays fixed for matching. Only clans with active parties appear on the automatic public
board. Castles and clan halls use the same ownership data as **Holdings**. Review the proposed transfers
before saving. Removing an assignment returns it to neutral NPC ownership. Clan edits leave event
keys, names, schedules and respawn timestamps intact. **Timers / Respawn** groups events by category
and shortens siege labels for display only.

---

## 🚀 Getting Started Locally

### 1. Backend Setup (`alliance-analytics`)

Clone the repository and navigate to the backend directory:

```bash
git clone https://github.com/AntonOmelchuk/alliance-analytics.git
cd alliance-analytics

python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

# Create a .env file in the root of the backend directory:

FIREBASE_DATABASE_URL=https://your-firebase-database-default-rtdb.firebaseio.com/
FIREBASE_CREDENTIALS_PATH=firebase-credentials.json
VAPID_PRIVATE_KEY=your_web_push_vapid_private_key
VAPID_MAILTO=mailto:your-email@gmail.com

# ⚠️ Place your firebase-credentials.json file from Firebase Console into the root backend folder.

```bash
uvicorn main:app --reload --port 8000
```

The server will start at http://localhost:8000.
It includes an integrated AsyncIOScheduler executing the push notification check every 60 seconds.

### 2. Frontend Setup (React & Vite)

Navigate to your frontend project directory:

```bash
cd frontend
npm install
```

# Create a .env.local file:

VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=yourdomain.firebaseapp.com
VITE_FIREBASE_DATABASE_URL=https://your-database.firebasedatabase.app
VITE_API_URL=http://localhost:8000
VITE_VAPID_PUBLIC_KEY=your-vapid-public-key

```bash
npm run dev
```

### ☁️ Production Deployment

# Backend (Render)

- Link your GitHub repository https://github.com/AntonOmelchuk/alliance-analytics to Render.
- Configure Build & Start Commands:
  - Command: pip install -r requirements.txt
  - Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
  - Add environment variables (FIREBASE_DATABASE_URL, VAPID_PRIVATE_KEY, VAPID_MAILTO, etc.) in the Render dashboard.
  - Set up an external Uptime service (e.g., UptimeRobot) to hit /api/ping every 5–10 minutes to prevent the free instance from sleeping.

### Stable dev site (live data)

Use https://iron-gates-git-dev-tobe-l2.vercel.app for the latest successful dev build.
In Vercel, set the dev branch Preview values for VITE_DISCORD_CLIENT_ID,
VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_DATABASE_URL and
VITE_VAPID_PUBLIC_KEY to match Production. Redeploy after changing variables.
Keep the Discord client secret on Render only.

Register https://iron-gates-git-dev-tobe-l2.vercel.app/auth/callback as an additional
Discord OAuth2 redirect. Keep the production callback. Sign in from the branch URL
itself so the callback can validate the original session state. The API must also
support this exact origin. Other preview domains do not gain access.

The DEV badge indicates a shared live environment. Admin writes, marketplace changes,
push subscriptions and Discord actions are real. For a read-only check, open the CP
list after login and compare it with production without saving.

### Frontend (Netlify / Vercel)

# Deploy the frontend repository to Netlify or Vercel.

- Set Build Settings:
  - Build Command: npm run build
  - Publish Directory: dist
  - Set VITE_VAPID_PUBLIC_KEY and the Firebase and Discord variables above.

Production and the stable dev alias call `/api/*` on their own origin. The host-specific
rewrites in `vercel.json` forward these requests to Render before the SPA fallback.
These two hosts ignore VITE_API_URL. Local development, Netlify and other previews
keep the configured API origin (default `http://localhost:8000`) and existing CORS rules.
To check a deployment, open `/api/ping` on the stable host and verify the JSON status
is `ok`. When changing hosts, update both `vercel.json` and `src/constants/deployment.js`.

### 📡 API Endpoints Overview

- GET /api/alliance-stats — Returns DKP totals, the attendance timeline and summary cards together.
- GET /api/cp-stats — Calculates CP statistics and Pareto analysis.
- GET /api/timeline — Returns clan timeline events and summary cards from the same sheet read.
- GET /api/epics — Processes epic boss drop history, warehouse loot, and CP distribution.
- GET /api/summary — Returns summary cards metrics.
- POST /api/push/subscribe — Registers or updates a device Web Push subscription and its alerts.
- DELETE /api/push/unsubscribe — Unsubscribes a device from notifications.
- POST /api/push/broadcast — Broadcasts notifications to all registered subscribers.
- GET /api/ping — Lightweight health-check endpoint to keep the server awake.

### 🤝 License & Author

Developed for alliance and clan event management by Anton Omelchuk.

### Castle and clan hall artwork

Nine custom castle icons and six clan hall icons are bundled in `public/castles/` and
`public/clan-halls/` and displayed in the respawn list,
nearest event, calendar, Schedule Builder, clan roster and admin event selector. The square
frames crop the older castle artwork’s top and bottom padding while retaining diplomacy colors.
Rune and clan hall artwork is square and needs no additional zoom. Schedule ownership and Out prime
labels occupy a dedicated aligned status column.
Local assets also avoid cross-origin image downloads when exporting a Schedule screenshot.

### CP attendance rankings

[Statistics → DKP Points](https://iron-gates.vercel.app/statistics#points) uses the DKP overview for
points and the AllyActivities timeline for attendance. Each party counts an event only when at least
one player attended. Both rankings include parties that first appear later in the timeline.

The attendance filter defaults to 30 calendar days, including today in UTC. You can also
select 7 days, 90 days or all history. Cards, attendance rankings, event details and timeline
charts use the same events. MVP is the party with the highest sum of player counts. Turnout
uses the sheet's total players per event. Only parties with attendance appear in rankings.
Performance sums player counts per CP across the selected events, without DKP bonuses.
The balance and priority queue always use the full overview.

Search across the three rankings without changing positions or tiers. Signed-in members
with a CP in their profile see their rows highlighted and can use **My CP** for an exact match.

Filtering runs locally using the API's parallel `event_dates` array. Undated rows appear only
in All Time. Older cached responses without dates stay in All Time until the next refresh.

- **Full Party** ranks by events with 9 or more players, then by their percentage of attended events.
  **Efficiency** ranks by the unrounded percentage, then by attendance count. CPs with at
  least 10 attended events in the period appear before smaller samples.
- **CP Average Online Capacity** averages players across attended events. Parties with at least 10
  attended events come first. Each group sorts by average, then by events attended.
- **Consistency** measures attendance against all recorded events, including those a party missed.

### CP details

Select a CP name in the DKP, Full Party or Average Online ranking to preview its statistics.
**View full statistics** opens [the CP page](https://iron-gates.vercel.app/statistics/cp/IronGates?days=30).
**Copy link** preserves the selected period in the URL (`days=7`, `30`, `90` or `0` for all history).
Signed-in users with a CP can also open it from Settings.

- The DKP balance, rank and roster reflect the current snapshot. Members appear where available.
- Changes compare adjacent UTC periods of equal length. Percentages change in percentage points.
  There is no comparison for all history, incomplete coverage or no prior attendance.
- Daily online averages count participating parties per event. The weekday view and event history
  include missed events. The source has no join dates, so a missing entry counts as a missed event.
- Epic counts and GB totals use the **distribution date**. The sheet starts in 2026 and lists
  drops in farm order. For dates without a year, a late-to-early month rollover advances the year.
  A December drop distributed in January belongs to the new year. Undated distributions appear
  only in All Time. The sheet must retain its chronological archive for year inference.

Epic loot opens on All Time and has an independent date filter on CP details.
The daily alliance chart and member activity chart are desktop-only.

### CP comparison

Under **Statistics → CP Comparison**, select 2–5 parties from the DKP timeline.
Attendance, online, Full Party, epic loot and event breakdowns share one UTC period.
The link includes repeated `cp` parameters and `days`, for example
[IronGates and BrB1](https://iron-gates.vercel.app/statistics?days=30&cp=IronGates&cp=BrB1#compare).
Select a name in the results to open that CP's details. Daily gaps mean no attendance.
Comparison uses the cached alliance and epic snapshots without fetching each CP's sheet.
The Online per attended event chart renders only at 768px and wider. Mobile retains the
summary bars and attendance by event without mounting the line chart.

### Member attendance on CP pages

In **Admin → CP list**, edit the party and paste a readable Google Sheets link. A standard share
link works with the **AllyActivity** tab. The existing nickname-only format still works for profiles.
Members, attendance rankings, longest consecutive event streaks and the activity chart use
`/api/cp-activity?cp=<name>`. The API returns all four periods in one request. Switching periods
does not reload the sheet. The chart for Iron Gates uses the current main roster as on its activity page.

The individual rankings use the CP sheet's event count, displayed above the rankings. It may
differ from the overall alliance timeline. Missing sheets or periods do not generate zero scores.

### Loading and refreshing statistics

DKP Points and Epic Stats each keep their latest public snapshot in browser storage for
quick return visits. Visible tabs check for updates after five minutes. **Refresh** requests
a server update, subject to a 30-second server cooldown. The displayed time is the last
successful fetch in local time. If an update fails, a warning identifies cached data.
Snapshots expire after 24 hours. Browsers that block storage still support live updates.

Deploy the analytics API before the frontend. Clients fall back to the existing DKP endpoints
if the new combined endpoint returns 404. Castles and Clan Halls still use live data.

Every deployed build emits `/version.json` with the app version and a build ID.
It stays outside the service worker cache; the build ID detects hotfixes even when
the version number is unchanged. Active, online sessions check every 5 minutes
by default, on launch, resume, focus and reconnect, with a minimum 60-second gap
between automatic attempts and no concurrent checks. The app activates a waiting
service worker and reloads only an idle tab on Respawn or read-only Statistics
pages; it defers when a dialog/editor is open or on Loot Randomizer, Admin,
Schedule, Marketplace and other routes. Manual **Check for updates** and **Update
now** are in Settings, including when automatic checks are disabled. Manual
update reloads the current tab; finish unsaved work first. There is no global
controller-change reload. Other open tabs may still acquire the new worker.
A per-build session guard prevents repeated automatic reloads of stale clients.
Older clients need to load this release once to acquire the new mechanism.

**Admin → App Updates** (ADMIN only) changes the shared Firebase
`app_update_policy` policy in real time: `enabled` (boolean) and
`intervalMinutes` (5, 15, 30, 60 or 120). A successful read of an absent node
uses enabled/5 minutes; unavailable or malformed policy stays manual-only.
This uses the existing RTDB connection; polling only fetches the tiny metadata
file from the frontend host, not the analytics API. Dev and production share
the same policy.

Before deployment, review and merge only `rules.app_update_policy` from
`firebase/app-updates.rules.json` into the **existing** RTDB rules. Do not replace
the full ruleset. Ensure no ancestor grants allow unauthorized writes and that
users cannot self-assign privileged roles. The fragment allows a public read,
Discord custom-auth ADMIN writes only, the two expected fields, bounded
intervals and no deletion. Test rules in an isolated emulator before publishing.
No live rules or data are changed by this repository.

**PWA startup:** black native splash and alliance logo. Android uses the
manifest theme/background and existing icons; iOS uses static startup PNGs for
common iPhone/iPad portrait and landscape resolutions. Unsupported resolutions
use the OS fallback. The HTML shell shows the animated logo with no Loading text
until React replaces it, with reduced-motion support and no artificial delay.
Native OS splash animation is not controlled by web apps. Startup PNGs are not
pre-cached; only the matching platform image is used. Run
`bash scripts/generate-startup-images.sh` (ImageMagick) to regenerate them.

The PWA downloads large optional modules on demand, including admin tools, Iron Gates,
tournaments and chart libraries. Opening a feature for the first time needs a connection.
The service worker caches previously requested modules separately from the app shell.
Attendance charts start rendering as they approach the viewport.

### Territory statistics

**Statistics → [Castles](https://iron-gates.vercel.app/statistics#castles)** and **[Clan Halls](https://iron-gates.vercel.app/statistics#clan-halls)** show
live ownership from `regroups/events` and match clan names or display names against `clans`.
Use the emblems or bar segments to filter by side. Counts always cover the full territory list.
Weekly schedules use UTC and dates display in the viewer's time zone. Undated holdings stay visible.
Castle cards lazy-load 1586 × 992 WebP files from Cloudflare R2 under `holdings/hd-v1/` by default.
To override the public origin, set `VITE_CASTLE_ART_ORIGIN` to an HTTPS origin without a path and rebuild.
An explicitly empty value selects local artwork only.
Each card falls back to bundled HD, then the original illustration, then a placeholder.
Clan halls and square schedule icons keep their existing paths.

Castle illustrations use the
[Deiceland gallery](https://deiceland.org/en/castle-x30) as visual reference.

**Admin → Clan roster → Enemy clans** lists current enemy owners and previously saved opponents.
Use the pencil to enter the leader and HTTPS links for the alliance crest (left) and clan crest
(right). Use **Add clan** to register a future opponent. New enemy profiles carry `enemy: true`
under `clans` and stay out of the alliance directory. The editor never changes siege ownership.

### Siege participants

Mobile Statistics opens DKP Points first, followed by Epic Stats, Castles and Clan Halls.
Desktop also opens DKP Points. Direct links to each tab work on both layouts.

In **Admin → Holdings**, select a castle or clan hall and paste participating clans
on each side, separated by commas or line breaks. Save to publish or clear a list.
Entries under `regroups/events/{key}/siegeParticipants/{alliance,enemy}` remain public
until changed. Review them before each siege. Check **Registration closed** and Save to mark the
current dated siege's list final, or uncheck and Save to reopen it. The stored UTC occurrence
`registrationClosedFor` (milliseconds) applies only to that siege; new/changed dates never inherit it.
The participant button appears when either side has entries or registration is closed, even for
an empty final list. This is an informational flag, not an in-game registration control.
These lists do not change territory control or the siege schedule. Closing/reopening also refreshes the check time.

### Clan PVP

Monday through Friday, 19:00–20:00 UTC. Respawn shows a live countdown during the hour.
The upcoming regroup appears in the independent Clan Events category, including Schedule Builder, and supports
personal PWA reminders through the `clan-pvp` push key.

In **Admin → Respawn → Clan PVP**, choose a UTC date and click **Skip** before the reminder window.
This sets `regroups/clanPvp/skips/YYYY-MM-DD` to boolean `true`. **Restore** removes only that date.
The Discord bot checks this flag around 18:30 UTC. It does not cancel an already posted message,
other alerts, the live timer, or personal Web Push reminders.

**Disable** sets `regroups/clanPvp/disabled/YYYY-MM-DD` to boolean `true`. This removes the
UTC occurrence from Respawn, Calendar, Schedule Builder, Discord and personal PWA reminders.
The next enabled weekday is calculated automatically. Restore removes only the selected flag.
An independently set Skip stays in effect. Already sent messages are unchanged.
Deploy both notification workers before enabling cancellations on the website.
Apply the same Firebase public read and admin-only write access as for `skips`.

### Previewing Clan PVP and checking registration freshness

Admin → Bot tests → Clan PVP shows the live indicator with a simulated elapsed time.
Moving the slider only changes the preview. The send button separately requests a private
TEST embed from IronGatesManager using the chosen UTC start. No scheduled alerts are modified.
For the actual Respawn layout, run npm run dev and append /?clanPvpPreview=30 to the local
origin (0–59 elapsed minutes). The query override is disabled in production builds.

Saving a changed participant list writes siegeParticipants/updatedAt in Firebase server
milliseconds. Use Update in Admin → Holdings to confirm unchanged participant lists and refresh only
that timestamp. Ownership or teleport edits leave it untouched. For manual Firebase imports,
set that timestamp with the lists. Older lists without a timestamp show an unknown update time.

### Weighted loot distribution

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


### Combined clan flags

Clan profiles under `clans/{id}` may include `crestMode: "combined"` and `combinedCrest` (HTTPS URL or PNG/WebP/JPEG data URL, max 100 KiB decoded). Missing mode means legacy separate flags; both sets are retained when switching. The existing roster permission boundary and RTDB live subscriptions remain unchanged. No production migration or rules deployment. Live RTDB field permissions must be verified before real writes.
